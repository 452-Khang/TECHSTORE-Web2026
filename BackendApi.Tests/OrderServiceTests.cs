using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Primitives;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using Xunit;

namespace BackendApi.Tests
{
    // DbContext dành riêng cho môi trường test SQLite: chuyển kiểu cột (max) của SQL Server sang TEXT
    public class TestAppDbContext : AppDbContext
    {
        public TestAppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                foreach (var property in entityType.GetProperties())
                {
                    var columnType = property.GetColumnType();
                    if (!string.IsNullOrEmpty(columnType) &&
                        columnType.Contains("(max)", StringComparison.OrdinalIgnoreCase))
                    {
                        property.SetColumnType("TEXT");
                    }

                    var defaultSql = property.GetDefaultValueSql();
                    if (!string.IsNullOrEmpty(defaultSql) &&
                        (defaultSql.Contains("GETUTCDATE", StringComparison.OrdinalIgnoreCase) ||
                         defaultSql.Contains("GETDATE", StringComparison.OrdinalIgnoreCase)))
                    {
                        property.SetDefaultValueSql("CURRENT_TIMESTAMP");
                    }
                }
            }
        }
    }

    public class OrderServiceTests : IDisposable
    {
        private readonly SqliteConnection _connection;
        private readonly TestAppDbContext _context;
        private readonly OrderService _orderService;

        public OrderServiceTests()
        {
            _connection = new SqliteConnection("DataSource=:memory:");
            _connection.Open();

            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseSqlite(_connection)
                .Options;

            _context = new TestAppDbContext(options);
            _context.Database.EnsureCreated();

            _orderService = new OrderService(_context);
        }

        private async Task<(User user, Product product)> SeedCartDataAsync(int stock, int cartQuantity)
        {
            var user = new User
            {
                FullName = "Nguyễn Văn Test",
                Email = "test@techstore.vn",
                PasswordHash = "hashed_password",
                Role = "customer",
                CreatedAt = DateTime.UtcNow
            };
            _context.Users.Add(user);

            var category = new Category
            {
                Name = "Laptop"
            };
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            var product = new Product
            {
                Name = "Laptop Test",
                Slug = "laptop-test",
                Price = 250000m,
                StockQuantity = stock,
                IsVisible = true,
                CategoryId = category.Id
            };
            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            if (cartQuantity > 0)
            {
                _context.CartItems.Add(new CartItem
                {
                    UserId = user.Id,
                    ProductId = product.Id,
                    Quantity = cartQuantity
                });
                await _context.SaveChangesAsync();
            }

            return (user, product);
        }

        [Fact]
        public async Task VnpayOrder_HonorsCouponAndOnlyVerifiedIpnMarksItPaid()
        {
            const string secret = "sandbox-unit-test-secret";
            var (user, product) = await SeedCartDataAsync(5, 1);
            product.Price = 250005m;
            _context.Coupons.Add(new Coupon
            {
                Code = "TECH10", DiscountType = "percent", DiscountValue = 10,
                StartsAt = DateTime.UtcNow.AddDays(-1), ExpiresAt = DateTime.UtcNow.AddDays(1), IsActive = true
            });
            await _context.SaveChangesAsync();
            var order = await _orderService.PlaceOrderAsync(user.Id, new PlaceOrderRequestDto
            {
                ReceiverName = "Nguyễn Văn Test", ReceiverPhone = "0901234567", ShippingAddress = "123 Nguyễn Văn Cừ, TP.HCM",
                PaymentMethod = "VNPAY", CouponCode = " tech10 ", ExpectedTotal = 225005m, ExpectedDiscount = 25000m
            });
            Assert.Equal("TECH10", order.CouponCode);
            Assert.Equal(225005m, order.TotalAmount);

            var payments = new PaymentService(_context, new ConfigurationBuilder().AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["Vnpay:TmnCode"] = "TESTCODE",
                    ["Vnpay:HashSecret"] = secret,
                    ["Vnpay:BaseUrl"] = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
                    ["Vnpay:ReturnUrl"] = "http://localhost:5173/api/payments/vnpay-return"
                }).Build());
            var (link, error) = await payments.CreateVnpayUrlAsync(user.Id, order.Id, "127.0.0.1");
            Assert.Null(error);
            var paymentQuery = QueryHelpers.ParseQuery(new Uri(link!.Url).Query);
            Assert.Equal("22500500", paymentQuery["vnp_Amount"].ToString());
            var (retry, retryError) = await payments.CreateVnpayUrlAsync(user.Id, order.Id, "127.0.0.1");
            Assert.Null(retryError);
            Assert.Equal(link.Url, retry!.Url);
            Assert.Equal(1, await _context.Payments.CountAsync());

            var fields = new SortedDictionary<string, string>(StringComparer.Ordinal)
            {
                ["vnp_Amount"] = "1", ["vnp_TmnCode"] = "TESTCODE", ["vnp_ResponseCode"] = "00",
                ["vnp_TransactionStatus"] = "00", ["vnp_TransactionNo"] = "12345",
                ["vnp_TxnRef"] = paymentQuery["vnp_TxnRef"].ToString()
            };
            QueryCollection SignedCallback()
            {
                var data = string.Join("&", fields.Select(field => $"{field.Key}={WebUtility.UrlEncode(field.Value)}"));
                var query = fields.ToDictionary(field => field.Key, field => new StringValues(field.Value));
                query["vnp_SecureHash"] = Convert.ToHexString(HMACSHA512.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes(data)));
                return new QueryCollection(query);
            }

            Assert.Equal("04", (await payments.HandleVnpayCallbackAsync(SignedCallback(), true, default)).Code);
            fields["vnp_Amount"] = "22500500";
            Assert.Equal(order.Id, (await payments.HandleVnpayCallbackAsync(SignedCallback(), false, default)).OrderId);
            Assert.Equal("pending", (await _context.Orders.AsNoTracking().SingleAsync()).PaymentStatus);
            Assert.Equal("00", (await payments.HandleVnpayCallbackAsync(SignedCallback(), true, default)).Code);
            Assert.Equal("02", (await payments.HandleVnpayCallbackAsync(SignedCallback(), true, default)).Code);
            Assert.Equal("paid", (await _context.Orders.AsNoTracking().SingleAsync()).PaymentStatus);
            Assert.Equal("success", (await _context.Payments.AsNoTracking().SingleAsync()).Status);
        }

        // UNIT TEST 1: Đặt hàng thành công
        [Theory]
        [InlineData("customer")]
        [InlineData("Customer")]
        public async Task PlaceOrderAsync_ValidCart_CreatesOrderChoXacNhanDeductsStockAndClearsCart(string role)
        {
            var (user, product) = await SeedCartDataAsync(stock: 10, cartQuantity: 3);
            user.Role = role;
            await _context.SaveChangesAsync();
            var request = new PlaceOrderRequestDto
            {
                ReceiverName = "Lâm Thành Phúc",
                ReceiverPhone = "0901234567",
                ShippingAddress = "123 Nguyễn Văn Cừ, Q.5, TP.HCM",
                PaymentMethod = "COD"
            };

            var result = await _orderService.PlaceOrderAsync(user.Id, request);

            Assert.NotNull(result);
            Assert.Equal("Chờ xác nhận", result.Status);
            Assert.Equal(750000m, result.TotalAmount);
            Assert.Single(result.Items);

            var savedOrder = await _context.Orders.Include(o => o.OrderItems).FirstOrDefaultAsync();
            Assert.NotNull(savedOrder);
            Assert.Equal("Chờ xác nhận", savedOrder!.Status);
            Assert.Equal(Assert.Single(savedOrder.OrderItems).Id, Assert.Single(result.Items).OrderItemId);

            var updatedProduct = await _context.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id);
            Assert.Equal(7, updatedProduct!.StockQuantity);
            Assert.Empty(await _context.CartItems.Where(c => c.UserId == user.Id).ToListAsync());
        }

        // UNIT TEST 2: Đặt vượt tồn kho bị từ chối và rollback
        [Fact]
        public async Task PlaceOrderAsync_ExceedsStock_ThrowsClearErrorAndRollsBack()
        {
            var (user, product) = await SeedCartDataAsync(stock: 2, cartQuantity: 5);
            var request = new PlaceOrderRequestDto
            {
                ReceiverName = "Lâm Thành Phúc",
                ReceiverPhone = "0901234567",
                ShippingAddress = "123 Nguyễn Văn Cừ, Q.5, TP.HCM",
                PaymentMethod = "COD"
            };

            var ex = await Assert.ThrowsAsync<InvalidOperationException>(
                () => _orderService.PlaceOrderAsync(user.Id, request));

            Assert.Contains("không đủ tồn kho", ex.Message);

            Assert.Equal(0, await _context.Orders.CountAsync());
            var unchangedProduct = await _context.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id);
            Assert.Equal(2, unchangedProduct!.StockQuantity);
            Assert.Single(await _context.CartItems.Where(c => c.UserId == user.Id).ToListAsync());
        }

        // UNIT TEST 3 (Gợi ý AI): Ném lỗi giữa chừng sau khi tạo Order -> Rollback toàn bộ
        [Fact]
        public async Task PlaceOrderAsync_ExceptionAfterOrderCreated_RollsBackEntireTransaction()
        {
            var (user, product) = await SeedCartDataAsync(stock: 10, cartQuantity: 2);
            var orderItemsTable = _context.Model.FindEntityType(typeof(OrderItem))!.GetTableName();

           string triggerSql = $@"
    CREATE TRIGGER simulate_mid_transaction_error
    BEFORE INSERT ON [{orderItemsTable}]
    BEGIN
        SELECT RAISE(ABORT, 'Lỗi giả lập sau khi đã tạo Order');
    END;";

await _context.Database.ExecuteSqlRawAsync(triggerSql);
            var request = new PlaceOrderRequestDto
            {
                ReceiverName = "Lâm Thành Phúc",
                ReceiverPhone = "0901234567",
                ShippingAddress = "123 Nguyễn Văn Cừ, Q.5, TP.HCM",
                PaymentMethod = "COD"
            };

            await Assert.ThrowsAnyAsync<Exception>(
                () => _orderService.PlaceOrderAsync(user.Id, request));

            _context.ChangeTracker.Clear();
            Assert.Equal(0, await _context.Orders.CountAsync());
            Assert.Equal(0, await _context.OrderItems.CountAsync());

            var unchangedProduct = await _context.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id);
            Assert.Equal(10, unchangedProduct!.StockQuantity);
            Assert.Single(await _context.CartItems.Where(c => c.UserId == user.Id).ToListAsync());
        }

        [Fact]
        public async Task PlaceOrderAsync_ChangedPrice_RollsBackStockOrderAndCart()
        {
            var (user, product) = await SeedCartDataAsync(stock: 10, cartQuantity: 3);
            var error = await Assert.ThrowsAsync<InvalidOperationException>(() => _orderService.PlaceOrderAsync(user.Id,
                new PlaceOrderRequestDto { ReceiverName = "Người nhận", ReceiverPhone = "0901234567",
                    ShippingAddress = "123 Nguyễn Văn Cừ, TP.HCM", ExpectedTotal = 1 }));
            Assert.Contains("Giá sản phẩm đã thay đổi", error.Message);
            _context.ChangeTracker.Clear();
            Assert.Empty(await _context.Orders.ToListAsync());
            Assert.Single(await _context.CartItems.ToListAsync());
            Assert.Equal(10, (await _context.Products.FindAsync(product.Id))!.StockQuantity);
        }

        [Fact]
        public async Task PlaceOrderAsync_ExpectedSalePrice_UsesDatabasePriceAndClearsCart()
        {
            var (user, product) = await SeedCartDataAsync(stock: 10, cartQuantity: 3);
            product.SalePrice = 100000m;
            await _context.SaveChangesAsync();
            var result = await _orderService.PlaceOrderAsync(user.Id, new PlaceOrderRequestDto
            {
                ReceiverName = "Người nhận", ReceiverPhone = "0901234567",
                ShippingAddress = "123 Nguyễn Văn Cừ, TP.HCM", ExpectedTotal = 300000m
            });
            Assert.Equal(300000m, result.TotalAmount);
            Assert.Equal("COD", result.PaymentMethod);
            Assert.Empty(await _context.CartItems.ToListAsync());
        }

        [Theory]
        [InlineData("admin", false, false)]
        [InlineData("Admin", false, false)]
        [InlineData("customer", true, false)]
        [InlineData("customer", false, true)]
        [InlineData("staff", false, false)]
        public async Task PlaceOrderAsync_CurrentAccountCannotOrder_PreservesCartStockAndOrders(
            string role, bool isLocked, bool isDeleted)
        {
            var (user, product) = await SeedCartDataAsync(stock: 10, cartQuantity: 3);
            // Khách hàng có sẵn giỏ hàng rồi được đổi quyền/khóa tài khoản.
            await _context.Users.Where(u => u.Id == user.Id).ExecuteUpdateAsync(updates => updates
                .SetProperty(u => u.Role, role)
                .SetProperty(u => u.IsLocked, isLocked)
                .SetProperty(u => u.IsDeleted, isDeleted));

            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _orderService.PlaceOrderAsync(user.Id,
                new PlaceOrderRequestDto { ReceiverName = "Người nhận", ReceiverPhone = "0901234567",
                    ShippingAddress = "123 Nguyễn Văn Cừ, TP.HCM", PaymentMethod = "COD" }));

            _context.ChangeTracker.Clear();
            Assert.Empty(await _context.Orders.ToListAsync());
            Assert.Empty(await _context.OrderItems.ToListAsync());
            Assert.Equal(10, (await _context.Products.FindAsync(product.Id))!.StockQuantity);
            Assert.Equal(3, (await _context.CartItems.SingleAsync()).Quantity);
        }

        [Fact]
        public async Task PlaceOrderAsync_UnknownAccount_IsForbidden()
        {
            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _orderService.PlaceOrderAsync(999,
                new PlaceOrderRequestDto()));
            Assert.Empty(await _context.Orders.ToListAsync());
        }

        [Theory]
        [InlineData("percent", 10, null, 75000)]
        [InlineData("percent", 20, 50000L, 50000)]
        [InlineData("fixed", 1000000, null, 750000)]
        public async Task PlaceOrderAsync_Coupon_UsesDiscountedExpectedTotalAndPersistsReceipt(
            string type, int value, long? maxDiscount, int expectedDiscount)
        {
            var (user, product) = await SeedCartDataAsync(stock: 10, cartQuantity: 3);
            var coupon = new Coupon { Code = "SAVE", DiscountType = type, DiscountValue = value,
                MaxDiscountAmount = maxDiscount, StartsAt = DateTime.UtcNow.AddDays(-1), ExpiresAt = DateTime.UtcNow.AddDays(1) };
            _context.Coupons.Add(coupon);
            await _context.SaveChangesAsync();
            var result = await _orderService.PlaceOrderAsync(user.Id, new PlaceOrderRequestDto
            {
                ReceiverName = "Người nhận", ReceiverPhone = "0901234567",
                ShippingAddress = "123 Nguyễn Văn Cừ, TP.HCM", CouponCode = " save ", ExpectedTotal = 750000m - expectedDiscount
            });
            Assert.Equal(750000m, result.Subtotal);
            Assert.Equal(expectedDiscount, result.DiscountAmount);
            Assert.Equal(750000m - expectedDiscount, result.TotalAmount);
            _context.ChangeTracker.Clear();
            var saved = await _context.Orders.SingleAsync();
            Assert.Equal(result.TotalAmount, saved.TotalAmount);
            Assert.Equal(coupon.Id, saved.CouponId);
            Assert.Equal("SAVE", saved.CouponCodeSnapshot);
            Assert.Empty(await _context.CartItems.ToListAsync());
            Assert.Equal(7, (await _context.Products.FindAsync(product.Id))!.StockQuantity);
        }

        [Fact]
        public async Task PlaceOrderAsync_ChangedCouponQuote_RollsBackStockAndPreservesCart()
        {
            var (user, product) = await SeedCartDataAsync(stock: 10, cartQuantity: 3);
            _context.Coupons.Add(new Coupon { Code = "SAVE", DiscountType = "percent", DiscountValue = 10,
                StartsAt = DateTime.UtcNow.AddDays(-1), ExpiresAt = DateTime.UtcNow.AddDays(1) });
            await _context.SaveChangesAsync();
            await Assert.ThrowsAsync<InvalidOperationException>(() => _orderService.PlaceOrderAsync(user.Id, new PlaceOrderRequestDto
            {
                ReceiverName = "Người nhận", ReceiverPhone = "0901234567", ShippingAddress = "123 Nguyễn Văn Cừ, TP.HCM",
                CouponCode = "SAVE", ExpectedTotal = 750000m
            }));
            _context.ChangeTracker.Clear();
            Assert.Empty(await _context.Orders.ToListAsync());
            Assert.Single(await _context.CartItems.ToListAsync());
            Assert.Equal(10, (await _context.Products.FindAsync(product.Id))!.StockQuantity);
        }

        public void Dispose()
        {
            _context.Dispose();
            _connection.Dispose();
        }
    }
}
