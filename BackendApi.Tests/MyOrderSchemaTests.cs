using BackendApi.Models;
using BackendApi.Services;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    private async Task<(User User, Product Product, Order Order)> SeedMyOrderAsync(string status = OrderStatus.Pending)
    {
        var categoryId = await AddCategoryAsync();
        var user = new User
        {
            FullName = "Order customer", Email = "my-order@example.local", PasswordHash = "hashed"
        };
        var product = new Product
        {
            Id = (long)int.MaxValue + 100, CategoryId = categoryId,
            Name = "Laptop for my orders", Slug = "my-orders-laptop",
            Price = 2000.99m, SalePrice = 1800.50m, StockQuantity = 7
        };
        _db.AddRange(user, product);
        await _db.SaveChangesAsync();
        var order = new Order
        {
            UserId = user.Id, ReceiverName = user.FullName, ReceiverPhone = "0901234567",
            ShippingAddress = "Test", Status = status, PaymentMethod = "COD",
            OrderItems =
            [
                new OrderItem
                {
                    ProductId = product.Id, ProductName = product.Name, SkuSnapshot = product.Sku,
                    Quantity = 2, OriginalUnitPrice = product.Price,
                    UnitPrice = 850.50m, LineTotal = 1701m
                }
            ]
        };
        _db.Orders.Add(order);
        await _db.SaveChangesAsync();
        return (user, product, order);
    }

    [Fact]
    public async Task MyOrders_ReadsNewProductNameAndBigintId_AndKeepsHistoricalPrice()
    {
        var (user, product, order) = await SeedMyOrderAsync(OrderStatus.LegacyPending);
        var service = new MyOrderService(_db);
        var summary = Assert.Single(await service.GetMyOrdersAsync(user.Id));
        var detail = await service.GetMyOrderAsync(user.Id, order.Id);
        Assert.NotNull(detail);
        Assert.Equal(OrderStatus.Pending, detail.Status);
        Assert.Equal(1701m, summary.TotalAmount);
        Assert.Equal(1701m, detail.TotalAmount);
        var item = Assert.Single(detail.Items);
        Assert.Equal(Assert.Single(order.OrderItems).Id, item.OrderItemId);
        Assert.Equal(product.Id, item.ProductId);
        Assert.Equal(product.Name, item.ProductTitle);
        Assert.Equal(product.Slug, item.ProductSlug);
        Assert.Equal(product.Slug, Assert.Single(summary.Items).ProductSlug);
        Assert.Equal(850.50m, item.UnitPrice);
    }

    [Fact]
    public async Task MyOrders_CannotReadOrCancelAnotherCustomersOrder()
    {
        var (_, product, order) = await SeedMyOrderAsync();
        var stranger = new User { FullName = "Other", Email = "other@example.local", PasswordHash = "hashed" };
        _db.Users.Add(stranger);
        await _db.SaveChangesAsync();
        var service = new MyOrderService(_db);
        Assert.Empty(await service.GetMyOrdersAsync(stranger.Id));
        Assert.Null(await service.GetMyOrderAsync(stranger.Id, order.Id));
        Assert.Null(await service.CancelAsync(stranger.Id, order.Id));
        Assert.Equal(7, (await _db.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id)).StockQuantity);
        Assert.Equal(OrderStatus.Pending, (await _db.Orders.AsNoTracking().SingleAsync()).Status);
    }

    [Theory]
    [InlineData(OrderStatus.Pending)]
    [InlineData(OrderStatus.LegacyPending)]
    public async Task Cancel_RestoresNewStockColumnOnceAndUpdatesTimestamp(string status)
    {
        var (user, product, order) = await SeedMyOrderAsync(status);
        var previousUpdate = DateTime.UtcNow.AddDays(-1);
        await _db.Products.Where(p => p.Id == product.Id)
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.UpdatedAt, previousUpdate));
        var service = new MyOrderService(_db);
        var result = await service.CancelAsync(user.Id, order.Id);
        Assert.NotNull(result);
        Assert.Equal(OrderStatus.Cancelled, result.Status);
        Assert.Equal(1701m, result.TotalAmount);
        var restored = await _db.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id);
        Assert.Equal(9, restored.StockQuantity);
        Assert.True(restored.UpdatedAt > previousUpdate);
        await Assert.ThrowsAsync<InvalidOperationException>(() => service.CancelAsync(user.Id, order.Id));
        Assert.Equal(9, (await _db.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id)).StockQuantity);
    }

    [Theory]
    [InlineData(OrderStatus.Confirmed)]
    [InlineData(OrderStatus.Shipping)]
    [InlineData(OrderStatus.Completed)]
    [InlineData(OrderStatus.Cancelled)]
    public async Task Cancel_NonPendingOrder_DoesNotChangeStockOrStatus(string status)
    {
        var (user, product, order) = await SeedMyOrderAsync(status);
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => new MyOrderService(_db).CancelAsync(user.Id, order.Id));
        Assert.Equal(status, (await _db.Orders.AsNoTracking().SingleAsync()).Status);
        Assert.Equal(7, (await _db.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id)).StockQuantity);
    }

    [Fact]
    public async Task Cancel_UnsignedStockOverflow_RollsBackStatusAndAllStockChanges()
    {
        var (user, product, order) = await SeedMyOrderAsync();
        var fullProduct = new Product
        {
            CategoryId = product.CategoryId, Name = "Full warehouse", Slug = "full-warehouse",
            Price = 100, StockQuantity = uint.MaxValue
        };
        _db.Products.Add(fullProduct);
        await _db.SaveChangesAsync();
        _db.OrderItems.Add(new OrderItem
        {
            OrderId = order.Id, ProductId = fullProduct.Id, Quantity = 1, UnitPrice = 100
        });
        await _db.SaveChangesAsync();

        var error = await Assert.ThrowsAsync<InvalidOperationException>(
            () => new MyOrderService(_db).CancelAsync(user.Id, order.Id));
        Assert.Contains("tồn kho vượt giới hạn", error.Message);
        Assert.Equal(OrderStatus.Pending, (await _db.Orders.AsNoTracking().SingleAsync()).Status);
        Assert.Equal(7, (await _db.Products.AsNoTracking().SingleAsync(p => p.Id == product.Id)).StockQuantity);
        Assert.Equal((long)uint.MaxValue,
            (await _db.Products.AsNoTracking().SingleAsync(p => p.Id == fullProduct.Id)).StockQuantity);
    }
}
