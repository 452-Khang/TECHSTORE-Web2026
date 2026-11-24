using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public sealed class ReviewServiceTests : IDisposable
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private readonly TestAppDbContext _db;
    private readonly ReviewService _service;

    public ReviewServiceTests()
    {
        _connection.Open();
        _db = new TestAppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);
        _db.Database.EnsureCreated();
        _service = new ReviewService(_db);
    }

    private async Task<(User User, Product Product, OrderItem Item)> PurchaseAsync(
        string status = OrderStatus.Completed, User? user = null, Product? product = null, long orderItemId = 0)
    {
        user ??= new User { FullName = "Review customer", Email = $"{Guid.NewGuid():N}@example.local", PasswordHash = "hashed" };
        product ??= new Product
        {
            Name = "Review laptop", Slug = Guid.NewGuid().ToString("N"), Price = 1000,
            StockQuantity = 5, Category = new Category { Name = Guid.NewGuid().ToString("N"), Slug = Guid.NewGuid().ToString("N") }
        };
        var item = new OrderItem
        {
            Id = orderItemId, Product = product, Quantity = 1, UnitPrice = 1000,
            Order = new Order
            {
                User = user, ReceiverName = user.FullName, ReceiverPhone = "0901234567",
                ShippingAddress = "Test", Status = status
            }
        };
        _db.OrderItems.Add(item);
        await _db.SaveChangesAsync();
        return (user, product, item);
    }

    [Theory]
    [InlineData(OrderStatus.Completed)]
    [InlineData("Hoàn thành")]
    public async Task Create_CompletedPurchase_StoresRatingCommentAndTimestamps(string status)
    {
        var (user, product, item) = await PurchaseAsync(status);
        var before = DateTime.UtcNow;
        var result = await _service.CreateAsync(user.Id, new(item.Id, 5, "  Máy chạy tốt, đúng mô tả.  "));
        Assert.Null(result.Error);
        var review = Assert.IsType<ReviewDto>(result.Data);
        Assert.Equal(item.Id, review.OrderItemId);
        Assert.Equal(product.Id, review.ProductId);
        Assert.Equal(5, review.Rating);
        Assert.Equal("Máy chạy tốt, đúng mô tả.", review.Comment);
        Assert.Equal(review.CreatedAt, review.UpdatedAt);
        Assert.InRange(review.CreatedAt, before, DateTime.UtcNow);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    [InlineData(6)]
    [InlineData(256)]
    public async Task Create_InvalidStars_IsRejected(int rating)
    {
        var (user, _, item) = await PurchaseAsync();
        Assert.Equal("invalid_rating", (await _service.CreateAsync(user.Id, new(item.Id, rating))).Error);
        Assert.Empty(await _db.Reviews.ToListAsync());
    }

    [Theory]
    [InlineData(OrderStatus.Pending)]
    [InlineData(OrderStatus.LegacyPending)]
    [InlineData(OrderStatus.Confirmed)]
    [InlineData(OrderStatus.Shipping)]
    [InlineData(OrderStatus.Cancelled)]
    public async Task Create_UncompletedPurchase_IsRejected(string status)
    {
        var (user, _, item) = await PurchaseAsync(status);
        Assert.Equal("order_not_completed", (await _service.CreateAsync(user.Id, new(item.Id, 5))).Error);
        Assert.Empty(await _db.Reviews.ToListAsync());
    }

    [Fact]
    public async Task Create_AnotherBuyersItemAndMissingItem_ReturnNotFound()
    {
        var (_, _, first) = await PurchaseAsync();
        var (stranger, _, _) = await PurchaseAsync();
        Assert.Equal("not_found", (await _service.CreateAsync(stranger.Id, new(first.Id, 5))).Error);
        Assert.Equal("not_found", (await _service.CreateAsync(stranger.Id, new(long.MaxValue, 5))).Error);
        Assert.Equal("invalid_order_item", (await _service.CreateAsync(stranger.Id, new(0, 5))).Error);
    }

    [Fact]
    public async Task Create_SecondReviewOfSamePurchase_IsRejected()
    {
        var (user, _, item) = await PurchaseAsync();
        var created = await _service.CreateAsync(user.Id, new(item.Id, 5));
        Assert.Null(created.Error);
        Assert.Equal("duplicate_review", (await _service.CreateAsync(user.Id, new(item.Id, 1))).Error);
        Assert.Equal(5, (await _db.Reviews.SingleAsync()).Rating);
    }

    [Fact]
    public async Task Create_LongOrderItemId_RoundTripsInOrderAndReviewApis()
    {
        var (user, _, item) = await PurchaseAsync(orderItemId: (long)int.MaxValue + 100);
        var created = await _service.CreateAsync(user.Id, new(item.Id, 4));
        Assert.Null(created.Error);
        Assert.Equal(item.Id, created.Data!.OrderItemId);
        var order = await new MyOrderService(_db).GetMyOrderAsync(user.Id, item.OrderId);
        Assert.Equal(item.Id, Assert.Single(order!.Items).OrderItemId);
    }

    [Fact]
    public async Task Update_OnlyAuthorCanChangeReview_AndCreatedAtStaysTheSame()
    {
        var (user, _, item) = await PurchaseAsync();
        var created = (await _service.CreateAsync(user.Id, new(item.Id, 5, "First"))).Data!;
        var updated = await _service.UpdateAsync(user.Id, created.Id, new(3, " Updated "));
        Assert.Null(updated.Error);
        Assert.Equal(3, updated.Data!.Rating);
        Assert.Equal("Updated", updated.Data.Comment);
        Assert.Equal(created.CreatedAt, updated.Data.CreatedAt);
        Assert.True(updated.Data.UpdatedAt > created.UpdatedAt);
        Assert.Equal("invalid_rating", (await _service.UpdateAsync(user.Id, created.Id, new(6))).Error);
        var (stranger, _, _) = await PurchaseAsync();
        Assert.Null(await _service.GetByIdAsync(stranger.Id, created.Id));
        Assert.Equal("not_found", (await _service.UpdateAsync(stranger.Id, created.Id, new(1))).Error);
        Assert.Equal("not_found", await _service.DeleteAsync(stranger.Id, created.Id));
        Assert.Empty(await _service.GetMineAsync(stranger.Id));
    }

    [Fact]
    public async Task Update_IfOrderIsNoLongerCompleted_IsRejectedButOwnerCanDelete()
    {
        var (user, _, item) = await PurchaseAsync();
        var created = (await _service.CreateAsync(user.Id, new(item.Id, 5))).Data!;
        item.Order!.Status = OrderStatus.Cancelled;
        await _db.SaveChangesAsync();
        Assert.Equal("order_not_completed", (await _service.UpdateAsync(user.Id, created.Id, new(1))).Error);
        Assert.Null(await _service.DeleteAsync(user.Id, created.Id));
    }

    [Fact]
    public async Task Delete_ByOwner_RemovesReviewAndAllowsNewSubmission()
    {
        var (user, _, item) = await PurchaseAsync();
        var created = (await _service.CreateAsync(user.Id, new(item.Id, 5))).Data!;
        Assert.Null(await _service.DeleteAsync(user.Id, created.Id));
        Assert.Null(await _service.GetByIdAsync(user.Id, created.Id));
        Assert.Equal("not_found", await _service.DeleteAsync(user.Id, created.Id));
        Assert.Equal("not_found", (await _service.UpdateAsync(user.Id, created.Id, new(1))).Error);
        Assert.Null((await _service.CreateAsync(user.Id, new(item.Id, 4))).Error);
    }

    [Fact]
    public async Task Comments_CanBeOmittedOrCleared()
    {
        var (user, _, item) = await PurchaseAsync();
        var created = (await _service.CreateAsync(user.Id, new(item.Id, 5))).Data!;
        Assert.Null(created.Comment);
        var updated = await _service.UpdateAsync(user.Id, created.Id, new(4, " \t "));
        Assert.Null(updated.Data!.Comment);
    }

    [Fact]
    public async Task ProductReviews_PaginatesButCalculatesAverageAcrossAllReviews()
    {
        var (user, product, first) = await PurchaseAsync();
        var (_, _, second) = await PurchaseAsync(user: user, product: product);
        await _service.CreateAsync(user.Id, new(first.Id, 1));
        var latest = (await _service.CreateAsync(user.Id, new(second.Id, 5))).Data!;
        var page = (await _service.GetProductReviewsAsync(product.Id, new() { PageSize = 1 }))!;
        Assert.Equal(2, page.TotalCount);
        Assert.Equal(3d, page.AverageRating);
        Assert.Equal(latest.Id, Assert.Single(page.Items).Id);
        var outside = (await _service.GetProductReviewsAsync(product.Id,
            new() { Page = int.MaxValue, PageSize = 50 }))!;
        Assert.Empty(outside.Items);
        Assert.Equal(2, outside.TotalCount);
        Assert.Equal(2, (await _service.GetMineAsync(user.Id)).Count);
    }

    [Fact]
    public void SqlServer_ReviewNavigationUsesExistingForeignKeyColumns()
    {
        var options = new DbContextOptionsBuilder<BackendApi.Data.AppDbContext>()
            .UseSqlServer("Server=localhost;Database=ModelOnly;Integrated Security=True;TrustServerCertificate=True")
            .Options;
        using var db = new BackendApi.Data.AppDbContext(options);
        // Generate SQL without a connection: prevent shadow FKs that break the real V2 database.
        var sql = db.Reviews.Select(r => new { r.User!.FullName, r.Product!.Name }).ToQueryString();
        Assert.Contains("[user_id]", sql);
        Assert.Contains("[product_id]", sql);
        Assert.DoesNotContain("UserId1", sql);
        Assert.DoesNotContain("ProductId1", sql);
    }

    [Fact]
    public async Task ProductReviews_ExcludesHiddenAndDeletedRowsFromListCountAndAverage()
    {
        var (user, product, first) = await PurchaseAsync();
        var (_, _, second) = await PurchaseAsync(user: user, product: product);
        var (_, _, third) = await PurchaseAsync(user: user, product: product);
        var visible = (await _service.CreateAsync(user.Id, new(first.Id, 4))).Data!;
        var hidden = (await _service.CreateAsync(user.Id, new(second.Id, 1))).Data!;
        var deleted = (await _service.CreateAsync(user.Id, new(third.Id, 5))).Data!;
        (await _db.Reviews.FindAsync(hidden.Id))!.IsVisible = false;
        (await _db.Reviews.FindAsync(deleted.Id))!.IsDeleted = true;
        await _db.SaveChangesAsync();
        var page = (await _service.GetProductReviewsAsync(product.Id, new()))!;
        Assert.Equal(1, page.TotalCount);
        Assert.Equal(4d, page.AverageRating);
        Assert.Equal(visible.Id, Assert.Single(page.Items).Id);
        product.IsDeleted = true;
        await _db.SaveChangesAsync();
        Assert.Null(await _service.GetProductReviewsAsync(product.Id, new()));
    }

    [Fact]
    public async Task ProductReviews_EmptyProductHasNoAverage_AndHiddenOrMissingProductReturnsNull()
    {
        var (user, product, item) = await PurchaseAsync();
        var page = (await _service.GetProductReviewsAsync(product.Id, new()))!;
        Assert.Empty(page.Items);
        Assert.Equal(0, page.TotalCount);
        Assert.Null(page.AverageRating);
        await _service.CreateAsync(user.Id, new(item.Id, 5));
        product.IsVisible = false;
        await _db.SaveChangesAsync();
        Assert.Null(await _service.GetProductReviewsAsync(product.Id, new()));
        Assert.Null(await _service.GetProductReviewsAsync(long.MaxValue, new()));
        Assert.Single(await _service.GetMineAsync(user.Id));
    }

    [Theory]
    [InlineData((byte)0)]
    [InlineData((byte)6)]
    public async Task Database_RatingConstraintRejectsInvalidStars(byte rating)
    {
        var (_, _, item) = await PurchaseAsync();
        _db.Reviews.Add(new Review { OrderItemId = item.Id, Rating = rating });
        await Assert.ThrowsAsync<DbUpdateException>(() => _db.SaveChangesAsync());
    }

    [Fact]
    public async Task Database_UniqueConstraintRejectsDuplicatePurchaseReviews()
    {
        var (user, _, item) = await PurchaseAsync();
        await _service.CreateAsync(user.Id, new(item.Id, 5));
        // Use only the FK here so relationship fixup cannot replace the existing dependent.
        _db.ChangeTracker.Clear();
        _db.Reviews.Add(new Review { OrderItemId = item.Id, Rating = 3 });
        await Assert.ThrowsAsync<DbUpdateException>(() => _db.SaveChangesAsync());
    }

    [Fact]
    public async Task Database_RestrictsDeletingAnOrderItemThatHasAReview()
    {
        var (user, _, item) = await PurchaseAsync();
        await _service.CreateAsync(user.Id, new(item.Id, 5));
        await Assert.ThrowsAsync<SqliteException>(() =>
            _db.OrderItems.Where(i => i.Id == item.Id).ExecuteDeleteAsync());
        Assert.Equal(item.Id, (await _db.Reviews.SingleAsync()).OrderItemId);
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }
}
