using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services
{
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;

        public OrderService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<OrderResponseDto> PlaceOrderAsync(long userId, PlaceOrderRequestDto request)
        {
            // Kiểm tra quyền hiện tại trong CSDL, kể cả khi token vẫn mang quyền khách hàng cũ.
            var user = await _context.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Id == userId);
            if (user == null || !user.IsActive || !user.Role.Equals("customer", StringComparison.OrdinalIgnoreCase))
            {
                throw new UnauthorizedAccessException("Chỉ tài khoản khách hàng đang hoạt động mới được phép đặt hàng.");
            }

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // 1. Đọc giỏ hàng hiện tại của người dùng
                var cartItems = await _context.CartItems
                    .Include(c => c.Product)
                    .Where(c => c.UserId == userId)
                    .ToListAsync();

                if (cartItems.Count == 0)
                {
                    throw new InvalidOperationException("Giỏ hàng của bạn đang trống.");
                }

                // 2. Kiểm tra trạng thái bán & tồn kho sơ bộ
                foreach (var item in cartItems)
                {
                    if (item.Product == null || !item.Product.IsVisible || item.Product.IsDeleted)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{item.Product?.Name ?? "Không xác định"}' đã ngừng kinh doanh.");
                    }

                    if (item.Product.StockQuantity <= 0)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{item.Product.Name}' đã hết hàng.");
                    }

                    if (item.Product.StockQuantity < item.Quantity)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{item.Product.Name}' không đủ tồn kho (chỉ còn {item.Product.StockQuantity} sản phẩm, bạn đang đặt {item.Quantity}).");
                    }
                }

                // 3. Kiểm tra và áp mã giảm giá theo CSDL V2
                var subtotal = cartItems.Sum(item => item.Quantity * item.Product!.EffectivePrice);
                Coupon? coupon = null;
                if (!string.IsNullOrWhiteSpace(request.CouponCode))
                {
                    var code = request.CouponCode.Trim().ToUpperInvariant();
                    // Giữ khóa mã đến khi tạo đơn xong để các đơn đồng thời không vượt số lượt dùng.
                    var coupons = _context.Database.IsSqlServer()
                        ? _context.Coupons.FromSql($"SELECT * FROM dbo.coupons WITH (UPDLOCK) WHERE code = {code}")
                        : _context.Coupons.AsQueryable();
                    coupon = await coupons.SingleOrDefaultAsync(c => c.Code == code && c.IsActive && !c.IsDeleted);
                    if (coupon == null)
                        throw new InvalidOperationException("Mã giảm giá không hợp lệ hoặc không còn kích hoạt.");
                    var now = DateTime.UtcNow;
                    if (now < coupon.StartsAt || now > coupon.ExpiresAt)
                        throw new InvalidOperationException("Mã giảm giá chưa bắt đầu hoặc đã hết hạn.");
                    var usedCount = await _context.Orders.CountAsync(o => o.CouponId == coupon.Id);
                    if (coupon.UsageLimit.HasValue && usedCount >= coupon.UsageLimit.Value)
                        throw new InvalidOperationException("Mã giảm giá đã hết lượt sử dụng.");
                }

                // 4. Tạo đơn hàng với trạng thái "Chờ xác nhận"
                var order = new Order
                {
                    OrderCode = $"ORD{DateTime.UtcNow:yyMMddHHmmssfff}{Guid.NewGuid():N}"[..28],
                    UserId = userId,
                    ReceiverName = request.ReceiverName.Trim(),
                    ReceiverPhone = request.ReceiverPhone.Trim(),
                    ShippingAddress = request.ShippingAddress.Trim(),
                    Status = _context.Database.IsSqlServer() ? OrderStatus.Pending : OrderStatus.LegacyPending,
                    PaymentMethod = request.PaymentMethod,
                    Subtotal = subtotal,
                    TotalAmount = subtotal,
                    CouponId = coupon?.Id,
                    CouponCodeSnapshot = coupon?.Code,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // 4. Trừ tồn kho nguyên tử (khóa dòng & kiểm tra StockQuantity >= Quantity) + tạo chi tiết đơn hàng
                var orderItems = new List<OrderItem>();
                var itemDtos = new List<OrderItemResponseDto>();
                decimal lockedSubtotal = 0;

                foreach (var item in cartItems)
                {
                    var product = item.Product!;

                    // SQL Server tự đặt khóa độc quyền trên dòng sản phẩm khi chạy UPDATE có điều kiện StockQuantity >= Quantity
                    int affectedRows = await _context.Products
                        .Where(p => p.Id == product.Id && p.IsVisible && !p.IsDeleted && p.StockQuantity >= item.Quantity)
                        .ExecuteUpdateAsync(setters => setters
                            .SetProperty(p => p.StockQuantity, p => p.StockQuantity - item.Quantity)
                            .SetProperty(p => p.UpdatedAt, DateTime.UtcNow));

                    if (affectedRows == 0)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{product.Name}' không đủ tồn kho hoặc vừa có khách hàng khác đặt mua.");
                    }

                    // ExecuteUpdate bypasses tracking. Reload while the transaction holds the row lock
                    // so subsequent reads and the saved unit price match the database.
                    await _context.Entry(product).ReloadAsync();

                    orderItems.Add(new OrderItem
                    {
                        OrderId = order.Id,
                        ProductId = product.Id,
                        ProductName = product.Name,
                        SkuSnapshot = product.Sku,
                        Quantity = item.Quantity,
                        OriginalUnitPrice = product.Price,
                        UnitPrice = product.EffectivePrice,
                        LineTotal = item.Quantity * product.EffectivePrice
                    });

                    lockedSubtotal += item.Quantity * product.EffectivePrice;

                    itemDtos.Add(new OrderItemResponseDto
                    {
                        ProductId = product.Id,
                        ProductTitle = product.Name,
                        Quantity = item.Quantity,
                        UnitPrice = product.EffectivePrice
                    });
                }

                // Use the product prices read under the transaction's row locks for the final quote.
                if (coupon != null && lockedSubtotal < coupon.MinOrderAmount)
                    throw new InvalidOperationException("Giá trị đơn hàng chưa đủ điều kiện của mã.");
                order.Subtotal = lockedSubtotal;
                order.DiscountAmount = coupon == null ? 0m : CouponService.CouponDiscount(coupon, lockedSubtotal);
                order.TotalAmount = order.Subtotal - order.DiscountAmount;

                if (request.ExpectedDiscount.HasValue && request.ExpectedDiscount.Value != order.DiscountAmount)
                    throw new InvalidOperationException("Mức giảm giá đã thay đổi. Vui lòng kiểm tra lại mã giảm giá.");
                if (lockedSubtotal != subtotal || (request.ExpectedTotal.HasValue && request.ExpectedTotal.Value != order.TotalAmount))
                    throw new InvalidOperationException("Giá sản phẩm đã thay đổi. Vui lòng kiểm tra lại giỏ hàng trước khi đặt hàng.");
                if (request.PaymentMethod == "VNPAY" && order.TotalAmount < PaymentService.MinimumVnpayAmount)
                    throw new InvalidOperationException("VNPAY yêu cầu thanh toán tối thiểu 5.000 ₫.");
                if (request.PaymentMethod == "MOMO"
                    && (order.TotalAmount is < MomoPaymentService.MinimumAmount or > MomoPaymentService.MaximumAmount))
                    throw new InvalidOperationException("MoMo hỗ trợ đơn từ 1.000 ₫ đến 50.000.000 ₫.");

                _context.OrderItems.AddRange(orderItems);

                // 5. Xóa giỏ hàng & xác nhận Transaction
                _context.CartItems.RemoveRange(cartItems);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                for (var index = 0; index < orderItems.Count; index++)
                    itemDtos[index].OrderItemId = orderItems[index].Id;

                return new OrderResponseDto
                {
                    Id = order.Id,
                    ReceiverName = order.ReceiverName,
                    ReceiverPhone = order.ReceiverPhone,
                    ShippingAddress = order.ShippingAddress,
                    Status = order.Status,
                    PaymentMethod = order.PaymentMethod,
                    PaymentStatus = order.PaymentStatus,
                    CouponCode = order.CouponCodeSnapshot,
                    Subtotal = order.Subtotal,
                    DiscountAmount = order.DiscountAmount,
                    TotalAmount = order.TotalAmount,
                    CreatedAt = order.CreatedAt,
                    Items = itemDtos
                };
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
