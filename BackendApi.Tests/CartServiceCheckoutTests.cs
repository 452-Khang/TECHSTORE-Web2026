using BackendApi.Models;
using BackendApi.Repositories;
using BackendApi.Services;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    private async Task<(User User, Product Product, CartService Cart)> CheckoutCartAsync()
    {
        var categoryId = await AddCategoryAsync();
        var user = new User { FullName = "Cart customer", Email = "checkout-cart@example.test", PasswordHash = "test-hash" };
        var product = new Product { Name = "Cart product", Slug = "cart-product", CategoryId = categoryId,
            Price = 1000, SalePrice = 800, StockQuantity = 150, ImagePath = "/images/cart-product.png", IsVisible = true };
        _db.Users.Add(user);
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        return (user, product, new CartService(new CartRepository(_db)));
    }

    [Fact]
    public async Task Cart_UsesSalePriceAndAvailability_StillAllowsRemovingHiddenItems()
    {
        var (user, product, service) = await CheckoutCartAsync();
        var added = await service.AddAsync(user.Id, product.Id, 2);
        var item = Assert.Single(added.Items);
        Assert.Equal(1600m, added.TotalAmount);
        Assert.Equal(product.Slug, item.ProductSlug);
        Assert.Equal(product.ImagePath, item.ImageUrl);
        Assert.True(item.IsAvailable);
        product.IsVisible = false;
        await _db.SaveChangesAsync();
        var hidden = await service.GetCartAsync(user.Id);
        Assert.False(Assert.Single(hidden.Items).IsAvailable);
        Assert.Empty((await service.RemoveAsync(user.Id, product.Id)).Items);
    }

    [Fact]
    public async Task Cart_RejectsAccumulatedOrUpdatedQuantityOver99()
    {
        var (user, product, service) = await CheckoutCartAsync();
        await service.AddAsync(user.Id, product.Id, 99);
        await Assert.ThrowsAsync<InvalidOperationException>(() => service.AddAsync(user.Id, product.Id, 1));
        await Assert.ThrowsAsync<InvalidOperationException>(() => service.UpdateQuantityAsync(user.Id, product.Id, 100));
        Assert.Equal(99, Assert.Single((await service.GetCartAsync(user.Id)).Items).Quantity);
    }
}
