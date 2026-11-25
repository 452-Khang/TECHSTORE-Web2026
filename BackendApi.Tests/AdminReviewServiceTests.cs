using System.ComponentModel.DataAnnotations;
using BackendApi.Controllers;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public sealed class AdminReviewServiceTests : IDisposable
{
    private readonly SqliteConnection connection = new("DataSource=:memory:");
    private readonly TestAppDbContext db;
    private readonly AdminReviewService service;
    public AdminReviewServiceTests()
    {
        connection.Open();
        db = new(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(connection).Options);
        db.Database.EnsureCreated();
        service = new(db);
    }
    private async Task<Product> Product(string name, bool visible = true)
    {
        var product = new Product { Name = name, Slug = Guid.NewGuid().ToString("N"), Price = 1000, IsVisible = visible,
            Category = new() { Name = Guid.NewGuid().ToString("N"), Slug = Guid.NewGuid().ToString("N") } };
        db.Products.Add(product); await db.SaveChangesAsync(); return product;
    }
    private async Task<Review> Review(Product product, byte rating, bool visible = true, bool deleted = false, string? comment = "Good product")
    {
        var user = new User { FullName = "Review buyer", Email = $"{Guid.NewGuid():N}@example.test", PasswordHash = "test" };
        var review = new Review { Product = product, User = user, Rating = rating, Comment = comment, IsVisible = visible, IsDeleted = deleted,
            OrderItem = new() { Product = product, Quantity = 1, UnitPrice = 1000, ProductName = product.Name,
                Order = new() { User = user, ReceiverName = user.FullName, ReceiverPhone = "0900000000", ShippingAddress = "Test",
                    OrderCode = Guid.NewGuid().ToString("N")[..20], Status = "completed" } } };
        db.Reviews.Add(review); await db.SaveChangesAsync(); return review;
    }
    [Fact]
    public async Task AdminListsHiddenReviewsAndHiddenProductsButExcludesDeletedReviews()
    {
        var a = await Product("iPhone"); var b = await Product("Hidden laptop", false);
        await Review(a, 5); await Review(b, 3, false); await Review(a, 1, deleted: true);
        var result = await service.GetReviewsAsync(new());
        Assert.Equal(2, result.TotalCount); Assert.Equal(1, result.VisibleCount); Assert.Equal(1, result.HiddenCount);
        Assert.Equal(4, result.AverageRating); Assert.Contains(result.Items, r => r.ProductName == "Hidden laptop");
        Assert.All(result.Items, r => Assert.Equal(DateTimeKind.Utc, r.CreatedAt.Kind));
    }
    [Fact]
    public async Task ProductRatingVisibilityAndKeywordFiltersCombine()
    {
        var a = await Product("iPhone"); var b = await Product("Laptop");
        var expected = await Review(a, 2, false, comment: "Battery issue");
        await Review(a, 5); await Review(b, 2, false, comment: "Battery issue");
        var result = await service.GetReviewsAsync(new() { ProductId = a.Id, Rating = 2, IsVisible = false, Keyword = "Battery" });
        Assert.Equal(expected.Id, Assert.Single(result.Items).Id); Assert.Equal(a.Id, result.SelectedProduct!.Id);
        Assert.Equal(1, result.HiddenCount); Assert.Equal(2, result.AverageRating);
        Assert.Empty((await service.GetReviewsAsync(new() { Keyword = "no match" })).Items);
    }
    [Fact]
    public async Task ProductBrowserIncludesEmptyAndHiddenProductsAndAccurateCounts()
    {
        var a = await Product("iPhone", false); var b = await Product("Empty phone");
        await Review(a, 5); await Review(a, 3, false); await Review(a, 1, deleted: true);
        var result = await service.GetProductsAsync(new() { Keyword = "iPhone" });
        var item = Assert.Single(result.Items); Assert.Equal(2, item.ReviewCount); Assert.Equal(4, item.AverageRating); Assert.False(item.IsVisible);
        var empty = await service.GetReviewsAsync(new() { ProductId = b.Id });
        Assert.NotNull(empty.SelectedProduct); Assert.Equal(0, empty.TotalCount); Assert.Null(empty.AverageRating);
    }
    [Fact]
    public async Task PaginationIsStableAndClampsOutOfRangePages()
    {
        var product = await Product("Phone");
        await Review(product, 3); await Review(product, 4); await Review(product, 5);
        var first = await service.GetReviewsAsync(new() { PageSize = 1 });
        var last = await service.GetReviewsAsync(new() { PageSize = 1, Page = int.MaxValue });
        Assert.Equal(3, last.Page); Assert.Equal(3, last.TotalPages); Assert.NotEqual(first.Items[0].Id, last.Items[0].Id);
        Assert.Equal(1, (await service.GetProductsAsync(new() { Page = int.MaxValue })).Page);
    }
    [Fact]
    public async Task HidingOnlyChangesVisibilityAndRemovesReviewFromStorefront()
    {
        var product = await Product("Phone"); var review = await Review(product, 5);
        var content = review.Comment; var createdAt = review.CreatedAt;
        Assert.False((await service.SetVisibilityAsync(review.Id, false))!.IsVisible);
        Assert.Equal(content, review.Comment); Assert.Equal(createdAt, review.CreatedAt); Assert.Equal(5, review.Rating);
        Assert.Equal(0, (await new ReviewService(db).GetProductReviewsAsync(product.Id, new()))!.TotalCount);
        Assert.True((await service.SetVisibilityAsync(review.Id, true))!.IsVisible);
        Assert.Equal(1, (await new ReviewService(db).GetProductReviewsAsync(product.Id, new()))!.TotalCount);
    }
    [Fact]
    public async Task DeletePreservesHistoryAndCannotBeShownAgain()
    {
        var product = await Product("Phone"); var review = await Review(product, 4);
        Assert.True(await service.DeleteAsync(review.Id)); Assert.True(review.IsDeleted); Assert.False(review.IsVisible);
        Assert.Equal(1, await db.Reviews.CountAsync()); Assert.False(await service.DeleteAsync(review.Id));
        Assert.Null(await service.SetVisibilityAsync(review.Id, true)); Assert.Empty((await service.GetReviewsAsync(new())).Items);
        Assert.Equal(0, Assert.Single((await service.GetProductsAsync(new())).Items).ReviewCount);
    }
    [Fact]
    public void ControllerRequiresAdminAndQueriesValidateInputs()
    {
        var attribute = Assert.Single(typeof(AdminReviewsController).GetCustomAttributes(typeof(AuthorizeAttribute), true).Cast<AuthorizeAttribute>());
        Assert.Equal("admin", attribute.Roles);
        Assert.DoesNotContain(typeof(AdminReviewsController).GetMethods(), method => method.IsDefined(typeof(AllowAnonymousAttribute), true));
        var query = new AdminReviewQuery { Rating = 6, ProductId = -1, PageSize = 1000 };
        Assert.False(Validator.TryValidateObject(query, new ValidationContext(query), [], true));
        var request = new AdminReviewVisibilityRequest();
        Assert.False(Validator.TryValidateObject(request, new ValidationContext(request), [], true));
    }
    public void Dispose() { db.Dispose(); connection.Dispose(); }
}
