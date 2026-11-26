using System.ComponentModel.DataAnnotations;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace BackendApi.Tests;

public class AdminOrderServiceTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly TestAppDbContext _context;
    private readonly AdminOrderService _service;

    public AdminOrderServiceTests()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options;
        _context = new TestAppDbContext(options);
        _context.Database.EnsureCreated();
        _service = new AdminOrderService(_context);
    }

    private async Task<(Order order, Product product)> SeedOrderAsync(string status, int quantity = 2, int stock = 10,
        string paymentMethod = "COD")
    {
        var user = new User
        {
            FullName = "Nguyễn Văn Test", Email = $"u{Guid.NewGuid():N}@techstore.vn",
            PasswordHash = "hashed_password", Role = "customer", CreatedAt = DateTime.UtcNow
        };
        var category = new Category { Name = "Tai nghe" };
        _context.Users.Add(user);
        _context.Categories.Add(category);
        await _context.SaveChangesAsync();

        var product = new Product
        {
            CategoryId = category.Id, Name = "Tai nghe Sony", Slug = "tai-nghe-sony",
            Price = 5_490_000, StockQuantity = stock, IsVisible = true
        };
        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        var order = new Order
        {
            UserId = user.Id, ReceiverName = "Người nhận", ReceiverPhone = "0900000000",
            ShippingAddress = "1 Đường Test", Status = status, PaymentMethod = paymentMethod,
            OrderItems = new List<OrderItem>
            {
                new()
                {
                    ProductId = product.Id, ProductName = product.Name, SkuSnapshot = product.Sku,
                    Quantity = quantity, OriginalUnitPrice = product.Price,
                    UnitPrice = product.Price, LineTotal = product.Price * quantity
                }
            }
        };
        _context.Orders.Add(order);
        await _context.SaveChangesAsync();
        _context.ChangeTracker.Clear();
        return (order, product);
    }

    [Theory]
    [InlineData(OrderStatus.Confirmed, true)]
    [InlineData(OrderStatus.Shipping, true)]
    [InlineData(OrderStatus.Completed, true)]
    [InlineData(OrderStatus.Cancelled, true)]
    [InlineData(OrderStatus.Pending, false)]
    [InlineData("unknown", false)]
    public void UpdateOrderStatusRequestDto_ValidateStatus(string status, bool expected)
    {
        var request = new UpdateOrderStatusRequestDto { Status = status };
        Assert.Equal(expected, Validator.TryValidateObject(request, new ValidationContext(request), [], validateAllProperties: true));
    }

    [Theory]
    [InlineData(OrderStatus.Pending)]
    [InlineData(OrderStatus.LegacyPending)]
    public async Task UpdateStatusAsync_ChoXacNhan_PhaiXacNhanTruocKhiGiao(string pendingStatus)
    {
        var (order, _) = await SeedOrderAsync(pendingStatus);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateStatusAsync(order.Id, OrderStatus.Shipping));
        Assert.Equal(pendingStatus, await _context.Orders.Select(o => o.Status).SingleAsync());

        var confirmed = await _service.UpdateStatusAsync(order.Id, OrderStatus.Confirmed);
        Assert.Equal(OrderStatus.Confirmed, confirmed!.Status);

        var shipping = await _service.UpdateStatusAsync(order.Id, OrderStatus.Shipping);
        Assert.Equal(OrderStatus.Shipping, shipping!.Status);
        Assert.Equal("unpaid", shipping.PaymentStatus);
    }

    [Fact]
    public async Task UpdateStatusAsync_NhayCoc_BiTuChoi()
    {
        var (order, _) = await SeedOrderAsync(OrderStatus.Pending);
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateStatusAsync(order.Id, OrderStatus.Completed));
    }

    [Fact]
    public async Task UpdateStatusAsync_DiNguoc_BiTuChoi()
    {
        var (order, _) = await SeedOrderAsync(OrderStatus.Completed);
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateStatusAsync(order.Id, OrderStatus.Shipping));
    }

    [Fact]
    public async Task UpdateStatusAsync_Huy_HoanTonKho()
    {
        var (order, product) = await SeedOrderAsync(OrderStatus.Pending, quantity: 2, stock: 10);
        await _service.UpdateStatusAsync(order.Id, OrderStatus.Cancelled);

        var stock = (await _context.Products.AsNoTracking().FirstAsync(p => p.Id == product.Id)).StockQuantity;
        Assert.Equal(12L, stock);
    }

    [Theory]
    [InlineData(OrderStatus.Shipping)]
    [InlineData(OrderStatus.Delivered)]
    [InlineData(OrderStatus.Completed)]
    [InlineData("Đã giao hàng")]
    public async Task ConfirmCodPayment_MarksPaidWithoutChangingFulfillmentOrCreatingPayment(string status)
    {
        var (order, product) = await SeedOrderAsync(status);

        var updated = await _service.ConfirmCodPaymentAsync(order.Id);

        Assert.Equal("paid", updated!.PaymentStatus);
        Assert.Equal(OrderStatus.Normalize(status), updated.Status);
        var paymentUpdatedAt = await _context.Orders.AsNoTracking().Select(o => o.UpdatedAt).SingleAsync();
        Assert.Equal("paid", (await _service.ConfirmCodPaymentAsync(order.Id))!.PaymentStatus);
        Assert.Equal(paymentUpdatedAt, await _context.Orders.AsNoTracking().Select(o => o.UpdatedAt).SingleAsync());
        Assert.Equal("paid", Assert.Single((await _service.GetOrdersAsync(null, null, 1, 10)).Items).PaymentStatus);
        Assert.Equal(product.StockQuantity, await _context.Products.AsNoTracking().Select(p => p.StockQuantity).SingleAsync());
        Assert.Empty(await _context.Payments.AsNoTracking().ToListAsync());
    }

    [Theory]
    [InlineData(OrderStatus.Pending, "COD")]
    [InlineData(OrderStatus.Confirmed, "COD")]
    [InlineData(OrderStatus.Cancelled, "COD")]
    [InlineData(OrderStatus.Returned, "COD")]
    [InlineData(OrderStatus.Shipping, "VNPAY")]
    [InlineData(OrderStatus.Shipping, "MOMO")]
    public async Task ConfirmCodPayment_RejectsIneligibleOrders(string status, string method)
    {
        var (order, _) = await SeedOrderAsync(status, paymentMethod: method);

        await Assert.ThrowsAsync<InvalidOperationException>(() => _service.ConfirmCodPaymentAsync(order.Id));
        Assert.Equal("unpaid", await _context.Orders.AsNoTracking().Select(o => o.PaymentStatus).SingleAsync());
    }

    [Fact]
    public async Task UpdateStatus_PaidCodOrderCanCompleteButCannotBeCancelled()
    {
        var (order, _) = await SeedOrderAsync(OrderStatus.Shipping);
        await _service.ConfirmCodPaymentAsync(order.Id);

        await Assert.ThrowsAsync<InvalidOperationException>(() => _service.UpdateStatusAsync(order.Id, OrderStatus.Cancelled));
        var completed = await _service.UpdateStatusAsync(order.Id, OrderStatus.Completed);

        Assert.Equal(OrderStatus.Completed, completed!.Status);
        Assert.Equal("paid", completed.PaymentStatus);
    }

    public void Dispose()
    {
        _context.Dispose();
        _connection.Dispose();
    }
}
