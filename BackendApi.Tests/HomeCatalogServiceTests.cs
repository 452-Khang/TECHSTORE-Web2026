using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    private async Task<Product> HomeProductAsync(long categoryId, string name, string? brand = "Test",
        decimal? salePrice = null, bool visible = true)
    {
        var product = new Product
        {
            CategoryId = categoryId, Name = name, Slug = Guid.NewGuid().ToString("N"), Brand = brand,
            Price = 100, SalePrice = salePrice, StockQuantity = 8, IsVisible = visible,
            ImagePath = "/uploads/products/database.jpg"
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        return product;
    }

    private async Task HomePurchaseAsync(Product product, string status, int quantity, byte? rating = null)
    {
        var item = new OrderItem
        {
            ProductId = product.Id, Quantity = quantity, UnitPrice = product.EffectivePrice,
            Order = new Order
            {
                User = new User { FullName = "Catalog customer", Email = $"{Guid.NewGuid():N}@example.local", PasswordHash = "hashed" },
                ReceiverName = "Test", ReceiverPhone = "0901234567", ShippingAddress = "Test", Status = status
            }
        };
        _db.OrderItems.Add(item);
        await _db.SaveChangesAsync();
        if (rating.HasValue)
        {
            _db.Reviews.Add(new Review
            {
                OrderItemId = item.Id,
                UserId = item.Order!.UserId,
                ProductId = item.ProductId,
                Rating = rating.Value
            });
            await _db.SaveChangesAsync();
        }
    }

    [Fact]
    public async Task Home_EmptyDatabase_ReturnsEmptyGroupsAndNoPromotion()
    {
        var home = await new CatalogService(_db).GetHomeAsync();
        Assert.Empty(home.Categories);
        Assert.Empty(home.NewestProducts);
        Assert.Empty(home.DiscountedProducts);
        Assert.Empty(home.BestSellingProducts);
        Assert.Empty(home.Brands);
        Assert.Null(home.MaximumDiscountPercent);
    }

    [Fact]
    public async Task Home_UsesPersistedPricesReviewsAndCompletedSales()
    {
        var product = await HomeProductAsync(await AddCategoryAsync(), "Real catalog laptop", "Database Brand", 75);
        await HomePurchaseAsync(product, OrderStatus.Completed, 2, 5);
        await HomePurchaseAsync(product, "Hoàn thành", 3, 3);
        await HomePurchaseAsync(product, OrderStatus.Pending, 90);
        await HomePurchaseAsync(product, OrderStatus.Confirmed, 80);
        await HomePurchaseAsync(product, OrderStatus.Shipping, 70);
        await HomePurchaseAsync(product, OrderStatus.Cancelled, 60);
        var home = await new CatalogService(_db).GetHomeAsync();
        var data = Assert.Single(home.NewestProducts);
        Assert.Equal(product.Name, data.Name);
        Assert.Equal(product.ImagePath, data.ImagePath);
        Assert.Equal(75m, data.Price);
        Assert.Equal(100m, data.OriginalPrice);
        Assert.Equal(5, data.Sold);
        Assert.Equal(2, data.ReviewCount);
        Assert.Equal(4d, data.Rating);
        Assert.Equal(25m, home.MaximumDiscountPercent);
        Assert.Equal("Database Brand", Assert.Single(home.Brands));
        Assert.Equal(product.Id, Assert.Single(home.BestSellingProducts).Id);
    }

    [Fact]
    public async Task CatalogAndDetails_ExcludeHiddenAndDeletedReviews_AndCountOnlyCompletedQuantities()
    {
        var product = await HomeProductAsync(await AddCategoryAsync(), "Reviewed product");
        await HomePurchaseAsync(product, OrderStatus.Completed, 2, 5);
        await HomePurchaseAsync(product, "Hoàn tất", 3, 3);
        await HomePurchaseAsync(product, OrderStatus.Completed, 1, 1);
        await HomePurchaseAsync(product, OrderStatus.Completed, 1, 2);
        await HomePurchaseAsync(product, OrderStatus.Delivered, 90);
        await HomePurchaseAsync(product, OrderStatus.Returned, 80);
        await HomePurchaseAsync(product, OrderStatus.Cancelled, 70);
        var reviews = await _db.Reviews.OrderBy(r => r.Id).ToListAsync();
        reviews[2].IsVisible = false;
        reviews[3].IsDeleted = true;
        await _db.SaveChangesAsync();

        var catalog = new CatalogService(_db);
        var home = await catalog.GetHomeAsync();
        var search = await catalog.SearchAsync(new());
        var detail = await catalog.GetProductAsync(product.Id);
        var reviewPage = await new ReviewService(_db).GetProductReviewsAsync(product.Id, new());
        foreach (var data in new[] { Assert.Single(home.NewestProducts), Assert.Single(search.Items), detail! })
        {
            Assert.Equal(7, data.Sold);
            Assert.Equal(2, data.ReviewCount);
            Assert.Equal(4d, data.Rating);
            Assert.Equal(reviewPage!.TotalCount, data.ReviewCount);
            Assert.Equal(reviewPage.AverageRating, data.Rating);
        }
    }

    [Fact]
    public async Task Home_DoesNotInventDiscountsRatingsOrSales()
    {
        var categoryId = await AddCategoryAsync();
        var product = await HomeProductAsync(categoryId, "Plain product", null);
        var home = await new CatalogService(_db).GetHomeAsync();
        var data = Assert.Single(home.NewestProducts);
        Assert.Equal(product.Price, data.Price);
        Assert.Null(data.OriginalPrice);
        Assert.Null(data.Rating);
        Assert.Equal(0, data.ReviewCount);
        Assert.Equal(0, data.Sold);
        Assert.Empty(home.DiscountedProducts);
        Assert.Empty(home.BestSellingProducts);
        Assert.Empty(home.Brands);
        Assert.Null(home.MaximumDiscountPercent);
    }

    [Fact]
    public async Task Home_HiddenProductsNeverAppearInGroupsPromotionsBrandsOrSales()
    {
        var categoryId = await AddCategoryAsync();
        var hidden = await HomeProductAsync(categoryId, "Hidden", "Hidden Brand", 0, visible: false);
        await HomePurchaseAsync(hidden, OrderStatus.Completed, 1000, 5);
        var visible = await HomeProductAsync(categoryId, "Visible", "Visible Brand");
        var home = await new CatalogService(_db).GetHomeAsync();
        Assert.Equal(visible.Id, Assert.Single(home.NewestProducts).Id);
        Assert.Equal(visible.Id, Assert.Single(Assert.Single(home.Categories).Products).Id);
        Assert.Equal(1, Assert.Single(home.Categories).TotalCount);
        Assert.Empty(home.DiscountedProducts);
        Assert.Empty(home.BestSellingProducts);
        Assert.Equal("Visible Brand", Assert.Single(home.Brands));
        Assert.Null(home.MaximumDiscountPercent);
    }

    [Fact]
    public async Task Home_FeaturedGroupsIncludeOlderProductsOutsideCategoryPreviews()
    {
        var categoryId = await AddCategoryAsync();
        var older = await HomeProductAsync(categoryId, "Older best deal", "Older Brand", 25);
        await _db.Products.Where(p => p.Id == older.Id)
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.CreatedAt, new DateTime(2020, 1, 1)));
        await HomePurchaseAsync(older, OrderStatus.Completed, 10);
        for (var index = 0; index < 13; index++)
            await HomeProductAsync(categoryId, $"New product {index}", "New Brand");

        var home = await new CatalogService(_db).GetHomeAsync();
        var category = Assert.Single(home.Categories);
        Assert.Equal(14, category.TotalCount);
        Assert.Equal(12, category.Products.Count);
        Assert.DoesNotContain(category.Products, p => p.Id == older.Id);
        Assert.DoesNotContain(home.NewestProducts, p => p.Id == older.Id);
        Assert.Equal(older.Id, Assert.Single(home.DiscountedProducts).Id);
        Assert.Equal(older.Id, Assert.Single(home.BestSellingProducts).Id);
        Assert.Equal(75m, home.MaximumDiscountPercent);
        Assert.Contains("Older Brand", home.Brands);
    }

    [Fact]
    public async Task Catalog_FeaturedSortsFilterAndRankAcrossTheDatabase()
    {
        var categoryId = await AddCategoryAsync();
        var largeDiscount = await HomeProductAsync(categoryId, "Bigger discount", salePrice: 20);
        var smallDiscount = await HomeProductAsync(categoryId, "Smaller discount", salePrice: 80);
        var notDiscounted = await HomeProductAsync(categoryId, "Best seller");
        await HomePurchaseAsync(notDiscounted, OrderStatus.Completed, 10);
        await HomePurchaseAsync(smallDiscount, OrderStatus.Completed, 2);
        await HomePurchaseAsync(largeDiscount, OrderStatus.Cancelled, 100);
        var catalog = new CatalogService(_db);
        var discounts = await catalog.SearchAsync(new CatalogQuery { Sort = "discount-desc" });
        Assert.Equal(new[] { largeDiscount.Id, smallDiscount.Id }, discounts.Items.Select(p => p.Id));
        Assert.Equal(2, discounts.TotalCount);
        var sales = await catalog.SearchAsync(new CatalogQuery { Sort = "best-selling" });
        Assert.Equal(new[] { notDiscounted.Id, smallDiscount.Id }, sales.Items.Select(p => p.Id));
        Assert.Equal(2, sales.TotalCount);
    }
}
