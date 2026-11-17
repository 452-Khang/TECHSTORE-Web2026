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

        public async Task<OrderResponseDto> PlaceOrderAsync(int userId, PlaceOrderRequestDto request)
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
                    if (item.Product == null || !item.Product.IsActive)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{item.Product?.Title ?? "Không xác định"}' đã ngừng kinh doanh.");
                    }

                    if (item.Product.Stock <= 0)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{item.Product.Title}' đã hết hàng.");
                    }

                    if (item.Product.Stock < item.Quantity)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{item.Product.Title}' không đủ tồn kho (chỉ còn {item.Product.Stock} sản phẩm, bạn đang đặt {item.Quantity}).");
                    }
                }

                // 3. Tạo đơn hàng với trạng thái "Chờ xác nhận"
                var order = new Order
                {
                    UserId = userId,
                    ReceiverName = request.ReceiverName.Trim(),
                    ReceiverPhone = request.ReceiverPhone.Trim(),
                    ShippingAddress = request.ShippingAddress.Trim(),
                    Status = "Chờ xác nhận",
                    PaymentMethod = request.PaymentMethod,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // 4. Trừ tồn kho nguyên tử (khóa dòng & kiểm tra Stock >= Quantity) + tạo chi tiết đơn hàng
                var orderItems = new List<OrderItem>();
                var itemDtos = new List<OrderItemResponseDto>();
                decimal totalAmount = 0;

                foreach (var item in cartItems)
                {
                    var product = item.Product!;

                    // SQL Server tự đặt khóa độc quyền trên dòng sản phẩm khi chạy UPDATE có điều kiện Stock >= Quantity
                    int affectedRows = await _context.Products
                        .Where(p => p.Id == product.Id && p.IsActive && p.Stock >= item.Quantity)
                        .ExecuteUpdateAsync(setters => setters
                            .SetProperty(p => p.Stock, p => p.Stock - item.Quantity));

                    if (affectedRows == 0)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm '{product.Title}' không đủ tồn kho hoặc vừa có khách hàng khác đặt mua.");
                    }

                    orderItems.Add(new OrderItem
                    {
                        OrderId = order.Id,
                        ProductId = product.Id,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price
                    });

                    totalAmount += item.Quantity * product.Price;

                    itemDtos.Add(new OrderItemResponseDto
                    {
                        ProductId = product.Id,
                        ProductTitle = product.Title,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price
                    });
                }

                _context.OrderItems.AddRange(orderItems);

                // 5. Xóa giỏ hàng & xác nhận Transaction
                _context.CartItems.RemoveRange(cartItems);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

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