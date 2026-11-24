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

                // 3. Tạo đơn hàng với trạng thái "Chờ xác nhận"
                var order = new Order
                {
                    OrderCode = $"ORD{DateTime.UtcNow:yyMMddHHmmssfff}{Guid.NewGuid():N}"[..28],
                    UserId = userId,
                    ReceiverName = request.ReceiverName.Trim(),
                    ReceiverPhone = request.ReceiverPhone.Trim(),
                    ShippingAddress = request.ShippingAddress.Trim(),
                    Status = _context.Database.IsSqlServer() ? OrderStatus.Pending : OrderStatus.LegacyPending,
                    PaymentMethod = request.PaymentMethod,
                    Subtotal = cartItems.Sum(item => item.Quantity * item.Product!.EffectivePrice),
                    TotalAmount = cartItems.Sum(item => item.Quantity * item.Product!.EffectivePrice),
                    CreatedAt = DateTime.UtcNow
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // 4. Trừ tồn kho nguyên tử (khóa dòng & kiểm tra StockQuantity >= Quantity) + tạo chi tiết đơn hàng
                var orderItems = new List<OrderItem>();
                var itemDtos = new List<OrderItemResponseDto>();
                decimal totalAmount = 0;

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

                    totalAmount += item.Quantity * product.EffectivePrice;

                    itemDtos.Add(new OrderItemResponseDto
                    {
                        ProductId = product.Id,
                        ProductTitle = product.Name,
                        Quantity = item.Quantity,
                        UnitPrice = product.EffectivePrice
                    });
                }

                if (request.ExpectedTotal.HasValue && request.ExpectedTotal.Value != totalAmount)
                    throw new InvalidOperationException("Giá sản phẩm đã thay đổi. Vui lòng kiểm tra lại giỏ hàng trước khi đặt hàng.");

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
                    TotalAmount = totalAmount,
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
