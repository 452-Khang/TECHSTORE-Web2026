using BackendApi.Data;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public sealed class StatisticsServiceTests : IDisposable
{
    private static readonly DateTime Now = new(2026, 11, 25, 12, 0, 0, DateTimeKind.Utc);
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private readonly TestAppDbContext _db;
    private readonly StatisticsService _service;

    private sealed class FixedClock : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => new(Now);
    }

    public StatisticsServiceTests()
    {
        _connection.Open();
        _db = new TestAppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);
        _db.Database.EnsureCreated();
        _service = new StatisticsService(_db, new FixedClock());
    }

    private async Task<Order> AddOrder(string status = OrderStatus.Completed, decimal total = 100m, DateTime? completedAt = null,
        Product? product = null, int quantity = 1)
    {
        var order = new Order
        {
            User = new User { FullName = "Khách thống kê", Email = $"{Guid.NewGuid():N}@example.test", PasswordHash = "test" },
            OrderCode = Guid.NewGuid().ToString("N")[..28], ReceiverName = "Người nhận", ReceiverPhone = "0901234567",
            ShippingAddress = "123 Nguyễn Văn Cừ", Status = status, TotalAmount = total, CompletedAt = completedAt,
            CreatedAt = Now.AddMonths(-15)
        };
        if (product != null) order.OrderItems.Add(new OrderItem { Product = product, ProductName = "Tên cũ khi mua",
            Quantity = quantity, UnitPrice = 1000m, OriginalUnitPrice = 1000m, LineTotal = 1000m * quantity });
        _db.Orders.Add(order);
        await _db.SaveChangesAsync();
        return order;
    }

    private async Task<Product> AddProduct(string name)
    {
        var product = new Product { Name = name, Slug = Guid.NewGuid().ToString("N"), Sku = Guid.NewGuid().ToString("N"),
            Category = new Category { Name = Guid.NewGuid().ToString("N"), Slug = Guid.NewGuid().ToString("N") }, Price = 1000m };
        _db.Products.Add(product); await _db.SaveChangesAsync(); return product;
    }

    [Fact]
    public async Task EmptyDatabase_ReturnsTwelveMonthsAndAllSevenStatusesWithZeros()
    {
        var result = await _service.GetOverviewAsync();
        Assert.Equal(12, result.MonthlyRevenue.Count);
        Assert.Equal(new DateTime(2025, 12, 1, 0, 0, 0, DateTimeKind.Utc), result.PeriodStart);
        Assert.Equal(Now, result.PeriodEnd);
        Assert.Equal((2025, 12), (result.MonthlyRevenue[0].Year, result.MonthlyRevenue[0].Month));
        Assert.Equal((2026, 11), (result.MonthlyRevenue[^1].Year, result.MonthlyRevenue[^1].Month));
        Assert.All(result.MonthlyRevenue, month => Assert.Equal(0m, month.Revenue));
        Assert.Equal(7, result.OrdersByStatus.Count);
        Assert.All(result.OrdersByStatus, status => Assert.Equal(0, status.Count));
        Assert.Empty(result.TopProducts);
    }

    [Fact]
    public async Task Revenue_UsesCompletionDateAndDiscountedOrderTotalWithinUtcWindow()
    {
        var start = new DateTime(2025, 12, 1, 0, 0, 0, DateTimeKind.Utc);
        var product = await AddProduct("Laptop");
        await AddOrder(total: 500m, completedAt: start, product: product, quantity: 2);
        await AddOrder("Hoàn thành", 250m, Now.AddDays(-1));
        await AddOrder("Hoàn tất", 125m, Now);
        await AddOrder(total: 900m, completedAt: start.AddTicks(-1));
        await AddOrder(total: 900m, completedAt: Now.AddTicks(1));
        await AddOrder(total: 900m); // No completion date: no invented revenue month.
        foreach (var status in new[] { OrderStatus.Pending, OrderStatus.Shipping, OrderStatus.Delivered, OrderStatus.Cancelled, OrderStatus.Returned })
            await AddOrder(status, 900m, Now);
        var result = await _service.GetOverviewAsync();
        Assert.Equal(500m, result.MonthlyRevenue[0].Revenue);
        Assert.Equal(375m, result.MonthlyRevenue[^1].Revenue);
        Assert.Equal(875m, result.MonthlyRevenue.Sum(month => month.Revenue));
        Assert.All(result.MonthlyRevenue.Skip(1).Take(10), month => Assert.Equal(0m, month.Revenue));
    }

    [Fact]
    public async Task TopProducts_CountsOnlyCompletedSalesAndKeepsProductHistory()
    {
        var product = await AddProduct("Tên sản phẩm hiện tại");
        await AddOrder(product: product, quantity: 2);
        await AddOrder("Hoàn tất", product: product, quantity: 3);
        await AddOrder(OrderStatus.Cancelled, product: product, quantity: 100);
        await AddOrder(OrderStatus.Returned, product: product, quantity: 100);
        product.IsDeleted = true; product.IsVisible = false;
        await _db.SaveChangesAsync();
        var result = await _service.GetOverviewAsync();
        var top = Assert.Single(result.TopProducts);
        Assert.Equal(product.Id, top.ProductId);
        Assert.Equal("Tên sản phẩm hiện tại", top.ProductName);
        Assert.Equal(5, top.QuantitySold);
    }

    [Fact]
    public async Task TopProducts_ReturnsFiveByQuantityWithDeterministicTies()
    {
        var products = new List<Product>();
        for (var index = 0; index < 7; index++)
        {
            var product = await AddProduct($"Sản phẩm {index}"); products.Add(product);
            await AddOrder(product: product, quantity: index < 2 ? 20 : index);
        }
        var result = await _service.GetOverviewAsync();
        Assert.Equal(new[] { products[0].Id, products[1].Id, products[6].Id, products[5].Id, products[4].Id }, result.TopProducts.Select(item => item.ProductId));
    }

    [Fact]
    public async Task StatusCounts_MergeLegacyValuesAndPreserveEveryOrder()
    {
        foreach (var status in new[] { "pending", "Chờ xác nhận", "confirmed", "shipping", "Đang giao hàng", "delivered",
            "completed", "Hoàn thành", "Hoàn tất", "cancelled", "Đã hủy", "returned", "Trả hàng", "other" })
            await AddOrder(status);
        var statuses = (await _service.GetOverviewAsync()).OrdersByStatus;
        Assert.Equal(14, statuses.Sum(status => status.Count));
        Assert.Equal(3, statuses.Single(status => status.Code == OrderStatus.Completed).Count);
        Assert.Equal(2, statuses.Single(status => status.Code == OrderStatus.Pending).Count);
        Assert.Equal(2, statuses.Single(status => status.Code == OrderStatus.Returned).Count);
        Assert.Equal(1, statuses.Single(status => status.Code == "other").Count);
        Assert.Equal(statuses.Count, statuses.Select(status => status.Code).Distinct().Count());
    }

    public void Dispose() { _db.Dispose(); _connection.Dispose(); }
}
