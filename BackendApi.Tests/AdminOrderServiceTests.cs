using BackendApi.Data;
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

    private async Task<(Order order, Product product)> SeedOrderAsync(string status, int quantity = 2, int stock = 10)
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
            ShippingAddress = "1 Đường Test", Status = status, PaymentMethod = "COD",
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

    [Fact]
    public async Task UpdateStatusAsync_PendingSangShipping_ThanhCong()
    {
        var (order, _) = await SeedOrderAsync(OrderStatus.Pending);
        var result = await _service.UpdateStatusAsync(order.Id, OrderStatus.Shipping);
        Assert.Equal(OrderStatus.Shipping, result!.Status);
    }

    [Fact]
    public async Task UpdateStatusAsync_DonCuGhiChoXacNhan_VanChuyenDuoc()
    {
        var (order, _) = await SeedOrderAsync(OrderStatus.LegacyPending);
        var result = await _service.UpdateStatusAsync(order.Id, OrderStatus.Shipping);
        Assert.Equal(OrderStatus.Shipping, result!.Status);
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

    public void Dispose()
    {
        _context.Dispose();
        _connection.Dispose();
    }
}