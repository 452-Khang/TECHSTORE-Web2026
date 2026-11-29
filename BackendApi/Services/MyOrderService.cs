using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public class MyOrderService : IMyOrderService
{
    private readonly AppDbContext _context;

    public MyOrderService(AppDbContext context) => _context = context;

    public async Task<List<OrderResponseDto>> GetMyOrdersAsync(long userId)
    {
        var orders = await _context.Orders.AsNoTracking()
            .Include(o => o.OrderItems).ThenInclude(i => i.Product)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
        return orders.Select(ToDto).ToList();
    }

    // TM-NFR4: điều kiện UserId nằm ngay trong truy vấn; đơn của người khác trả null (404).
    public async Task<OrderResponseDto?> GetMyOrderAsync(long userId, long orderId)
    {
        var order = await _context.Orders.AsNoTracking()
            .Include(o => o.OrderItems).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);
        return order == null ? null : ToDto(order);
    }

    public async Task<OrderResponseDto?> CancelAsync(long userId, long orderId)
    {
        await using var transaction = await _context.Database.BeginTransactionAsync();

        var exists = await _context.Orders.AnyAsync(o => o.Id == orderId && o.UserId == userId);
        if (!exists) return null;

        // Chuyển trạng thái nguyên tử: chỉ một yêu cầu hủy thành công, không hoàn kho hai lần.
        var updated = await _context.Orders
            .Where(o => o.Id == orderId && o.UserId == userId
                        && ((o.PaymentMethod != "VNPAY" && o.PaymentMethod != "MOMO")
                            || (o.PaymentStatus != "pending" && o.PaymentStatus != "paid"))
                        && (o.Status == OrderStatus.Pending || o.Status == OrderStatus.LegacyPending))
            .ExecuteUpdateAsync(s => s
                .SetProperty(o => o.Status, OrderStatus.Cancelled)
                .SetProperty(o => o.CanceledAt, DateTime.UtcNow)
                .SetProperty(o => o.UpdatedAt, DateTime.UtcNow));
        if (updated == 0)
            throw new InvalidOperationException("Chỉ hủy được đơn hàng đang chờ xác nhận và không có giao dịch online đang xử lý hoặc đã thanh toán.");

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

        await transaction.CommitAsync();
        return await GetMyOrderAsync(userId, orderId);
    }

    private OrderResponseDto ToDto(Order o) => new()
    {
        Id = o.Id,
        ReceiverName = o.ReceiverName,
        ReceiverPhone = o.ReceiverPhone,
        ShippingAddress = o.ShippingAddress,
        Status = OrderStatus.Normalize(o.Status),
        PaymentMethod = o.PaymentMethod,
        PaymentStatus = o.PaymentStatus,
        CouponCode = o.CouponCodeSnapshot,
        Subtotal = o.Subtotal,
        DiscountAmount = o.DiscountAmount,
        TotalAmount = _context.Database.IsSqlServer()
            ? o.TotalAmount
            : o.OrderItems.Sum(i => i.Quantity * i.UnitPrice) - o.DiscountAmount + o.ShippingFee,
        CreatedAt = o.CreatedAt,
        Items = o.OrderItems.Select(i => new OrderItemResponseDto
        {
            OrderItemId = i.Id,
            ProductId = i.ProductId,
            ProductTitle = i.Product?.Name ?? string.Empty,
            ProductSlug = i.Product is { IsVisible: true, IsDeleted: false } product ? product.Slug : null,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice
        }).ToList()
    };
}
