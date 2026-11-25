using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public class AdminOrderService : IAdminOrderService
{
    // Không đi ngược: completed và cancelled là trạng thái cuối.
    private static readonly Dictionary<string, string[]> Transitions = new()
    {
        [OrderStatus.Pending] = new[] { OrderStatus.Shipping, OrderStatus.Cancelled },
        [OrderStatus.Confirmed] = new[] { OrderStatus.Shipping, OrderStatus.Cancelled },   // trạng thái cũ từ dữ liệu seed
        [OrderStatus.Shipping] = new[] { OrderStatus.Completed, OrderStatus.Cancelled },
        [OrderStatus.Completed] = Array.Empty<string>(),
        [OrderStatus.Cancelled] = Array.Empty<string>()
    };

    private static readonly Dictionary<string, string> Labels = new()
    {
        [OrderStatus.Pending] = "Chờ xác nhận",
        [OrderStatus.Confirmed] = "Đã xác nhận",
        [OrderStatus.Shipping] = "Đang giao",
        [OrderStatus.Completed] = "Hoàn thành",
        [OrderStatus.Cancelled] = "Đã hủy"
    };

    private readonly AppDbContext _context;

    public AdminOrderService(AppDbContext context) => _context = context;

    public async Task<AdminOrderPageDto> GetOrdersAsync(string? status, string? q, int page, int pageSize)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 20);

        var query = _context.Orders.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(status))
            query = FilterByStatus(query, status);

        var keyword = q?.Trim().TrimStart('#');
        if (!string.IsNullOrEmpty(keyword))
            query = query.Where(o => o.Id.ToString().Contains(keyword) || o.OrderCode.Contains(keyword));

        var total = await query.CountAsync();
        var orders = await query
            .Include(o => o.User)
            .Include(o => o.OrderItems).ThenInclude(i => i.Product)
            .OrderByDescending(o => o.CreatedAt).ThenByDescending(o => o.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new AdminOrderPageDto
        {
            Items = orders.Select(ToDto).ToList(),
            TotalCount = total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<AdminOrderSummaryDto> GetSummaryAsync()
    {
        var orders = _context.Orders.AsNoTracking();
        var revenue = _context.Database.IsSqlServer()
            ? await orders.Where(o => o.Status == OrderStatus.Completed)
                .SumAsync(o => (decimal?)o.TotalAmount) ?? 0
            : await orders.Where(o => o.Status == OrderStatus.Completed)
                .SelectMany(o => o.OrderItems)
                .SumAsync(i => (decimal?)(i.Quantity * i.UnitPrice)) ?? 0;

        return new AdminOrderSummaryDto
        {
            TotalOrders = await orders.CountAsync(),
            Pending = await FilterByStatus(orders, OrderStatus.Pending).CountAsync(),
            Shipping = await orders.CountAsync(o => o.Status == OrderStatus.Shipping),
            Revenue = revenue
        };
    }

    public async Task<AdminOrderDto?> UpdateStatusAsync(long orderId, string newStatus)
    {
        await using var transaction = await _context.Database.BeginTransactionAsync();

        var current = await _context.Orders
            .Where(o => o.Id == orderId)
            .Select(o => new { o.Status, o.PaymentMethod, o.PaymentStatus })
            .FirstOrDefaultAsync();
        if (current == null) return null;

        var from = OrderStatus.Normalize(current.Status);
        if (!Transitions.TryGetValue(from, out var allowed) || !allowed.Contains(newStatus))
            throw new InvalidOperationException(
                $"Không thể chuyển đơn hàng từ '{LabelOf(from)}' sang '{LabelOf(newStatus)}'.");
        if (newStatus == OrderStatus.Cancelled && current.PaymentMethod == "COD" && current.PaymentStatus == "paid")
            throw new InvalidOperationException("Đơn COD đã thu tiền không thể hủy.");

        // Đổi trạng thái nguyên tử theo đúng giá trị vừa đọc: hai admin bấm cùng lúc thì chỉ một lần thành công.
        var now = DateTime.UtcNow;
        var updated = await _context.Orders
            .Where(o => o.Id == orderId && o.Status == current.Status)
            .Where(o => newStatus != OrderStatus.Cancelled || o.PaymentMethod != "COD" || o.PaymentStatus != "paid")
            .Where(o => (o.PaymentMethod != "VNPAY" && o.PaymentMethod != "MOMO")
                || (newStatus == OrderStatus.Cancelled
                    ? o.PaymentStatus != "pending" && o.PaymentStatus != "paid"
                    : from != OrderStatus.Pending || o.PaymentStatus == "paid"))
            .ExecuteUpdateAsync(s => s
                .SetProperty(o => o.Status, newStatus)
                .SetProperty(o => o.UpdatedAt, now)
                .SetProperty(o => o.CompletedAt, newStatus == OrderStatus.Completed ? now : (DateTime?)null)
                .SetProperty(o => o.CanceledAt, newStatus == OrderStatus.Cancelled ? now : (DateTime?)null));
        if (updated == 0)
            throw new InvalidOperationException("Trạng thái đơn hoặc thanh toán chưa cho phép thao tác này. Vui lòng tải lại trang.");

        if (newStatus == OrderStatus.Cancelled)
        {
            var items = await _context.Orders
                .Where(o => o.Id == orderId)
                .SelectMany(o => o.OrderItems)
                .Select(i => new { i.ProductId, i.Quantity })
                .ToListAsync();

            foreach (var item in items)
            {
                var restored = await _context.Products
                    .Where(p => p.Id == item.ProductId
                        && p.StockQuantity <= (_context.Database.IsSqlServer() ? int.MaxValue : uint.MaxValue) - item.Quantity)
                    .ExecuteUpdateAsync(s => s
                        .SetProperty(p => p.StockQuantity, p => p.StockQuantity + item.Quantity)
                        .SetProperty(p => p.UpdatedAt, DateTime.UtcNow));
                if (restored == 0)
                    throw new InvalidOperationException("Không thể hoàn kho vì số lượng tồn kho vượt giới hạn cho phép.");
            }
        }

        await transaction.CommitAsync();

        var order = await LoadOrderAsync(orderId);
        return order == null ? null : ToDto(order);
    }

    public async Task<AdminOrderDto?> ConfirmCodPaymentAsync(long orderId)
    {
        var now = DateTime.UtcNow;
        // A concurrent cancellation and a collection confirmation cannot both succeed.
        await _context.Orders
            .Where(o => o.Id == orderId && o.PaymentMethod == "COD" && o.PaymentStatus == "unpaid")
            .Where(o => o.Status == OrderStatus.Shipping || o.Status == "Đang giao" || o.Status == "Đang giao hàng"
                || o.Status == OrderStatus.Delivered || o.Status == "Đã giao hàng"
                || o.Status == OrderStatus.Completed || o.Status == "Hoàn thành" || o.Status == "Hoàn tất")
            .ExecuteUpdateAsync(s => s.SetProperty(o => o.PaymentStatus, "paid").SetProperty(o => o.UpdatedAt, now));

        var order = await LoadOrderAsync(orderId);
        if (order == null) return null;
        if (order.PaymentMethod != "COD")
            throw new InvalidOperationException("Chỉ xác nhận thu tiền cho đơn COD.");
        if (OrderStatus.Normalize(order.Status) is not (OrderStatus.Shipping or OrderStatus.Delivered or OrderStatus.Completed))
            throw new InvalidOperationException("Chỉ xác nhận thu tiền COD khi đơn đang giao, đã giao hoặc đã hoàn thành.");
        if (order.PaymentStatus != "paid")
            throw new InvalidOperationException("Trạng thái thanh toán chưa cho phép xác nhận thu tiền COD.");
        return ToDto(order);
    }

    private Task<Order?> LoadOrderAsync(long orderId) => _context.Orders.AsNoTracking()
            .Include(o => o.User)
            .Include(o => o.OrderItems).ThenInclude(i => i.Product)
            .SingleOrDefaultAsync(o => o.Id == orderId);

    // "pending" gồm cả đơn cũ ghi "Chờ xác nhận".
    private static IQueryable<Order> FilterByStatus(IQueryable<Order> query, string status) =>
        status == OrderStatus.Pending
            ? query.Where(o => o.Status == OrderStatus.Pending || o.Status == OrderStatus.LegacyPending)
            : query.Where(o => o.Status == status);

    private static string LabelOf(string status) => Labels.TryGetValue(status, out var label) ? label : status;

    private AdminOrderDto ToDto(Order o) => new()
    {
        Id = o.Id,
        CustomerName = o.User?.FullName ?? string.Empty,
        CustomerEmail = o.User?.Email ?? string.Empty,
        ReceiverName = o.ReceiverName,
        ReceiverPhone = o.ReceiverPhone,
        ShippingAddress = o.ShippingAddress,
        Status = OrderStatus.Normalize(o.Status),
        PaymentMethod = o.PaymentMethod,
        PaymentStatus = o.PaymentStatus,
        TotalAmount = _context.Database.IsSqlServer()
            ? o.TotalAmount
            : o.OrderItems.Sum(i => i.Quantity * i.UnitPrice),
        CreatedAt = o.CreatedAt,
        Items = o.OrderItems.Select(i => new OrderItemResponseDto
        {
            ProductId = i.ProductId,
            ProductTitle = i.Product?.Name ?? string.Empty,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice
        }).ToList()
    };
}
