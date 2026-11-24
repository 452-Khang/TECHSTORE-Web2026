using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class ReviewService(AppDbContext db)
{
    private static IQueryable<ReviewDto> Project(IQueryable<Review> reviews) => reviews.AsNoTracking()
        .Select(r => new ReviewDto(r.Id, r.OrderItemId, r.ProductId,
            r.User!.FullName, r.Rating, r.Comment, r.CreatedAt, r.UpdatedAt));

    public async Task<ProductReviewsDto?> GetProductReviewsAsync(long productId, ReviewQuery query,
        CancellationToken cancellationToken = default)
    {
        if (!await db.Products.AnyAsync(p => p.Id == productId && p.IsVisible && !p.IsDeleted, cancellationToken)) return null;
        var reviews = db.Reviews.Where(r => r.ProductId == productId && r.IsVisible && !r.IsDeleted);
        var count = await reviews.CountAsync(cancellationToken);
        var average = await reviews.AverageAsync(r => (double?)r.Rating, cancellationToken);
        var offset = ((long)query.Page - 1) * query.PageSize;
        var items = offset >= count ? [] : await Project(reviews
                .OrderByDescending(r => r.CreatedAt).ThenByDescending(r => r.Id)
                .Skip((int)offset).Take(query.PageSize))
            .ToListAsync(cancellationToken);
        return new(items, count, average.HasValue ? Math.Round(average.Value, 2) : null,
            query.Page, query.PageSize);
    }

    public Task<List<ReviewDto>> GetMineAsync(long userId, CancellationToken cancellationToken = default) =>
        Project(db.Reviews.Where(r => r.UserId == userId && !r.IsDeleted && r.IsVisible)
                .OrderByDescending(r => r.CreatedAt).ThenByDescending(r => r.Id))
            .ToListAsync(cancellationToken);

    public Task<ReviewDto?> GetByIdAsync(long userId, long id, CancellationToken cancellationToken = default) =>
        Project(db.Reviews.Where(r => r.Id == id && r.UserId == userId && !r.IsDeleted))
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<ReviewOperationResult> CreateAsync(long userId, CreateReviewRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.Rating is < 1 or > 5) return new(null, "invalid_rating");
        if (request.OrderItemId <= 0) return new(null, "invalid_order_item");
        var orderItem = await db.OrderItems.AsNoTracking()
            .Where(i => i.Id == request.OrderItemId && i.Order!.UserId == userId)
            .Select(i => new { i.Order!.Status, i.ProductId })
            .SingleOrDefaultAsync(cancellationToken);
        if (orderItem == null) return new(null, "not_found");
        if (OrderStatus.Normalize(orderItem.Status) != OrderStatus.Completed)
            return new(null, "order_not_completed");
        var duplicate = db.Database.IsSqlServer()
            ? await db.Reviews.AnyAsync(r => r.UserId == userId && r.ProductId == orderItem.ProductId, cancellationToken)
            : await db.Reviews.AnyAsync(r => r.OrderItemId == request.OrderItemId, cancellationToken);
        if (duplicate)
            return new(null, "duplicate_review");

        var review = new Review
        {
            OrderItemId = request.OrderItemId,
            UserId = userId,
            ProductId = orderItem.ProductId,
            Rating = (byte)request.Rating,
            Comment = NormalizeComment(request.Comment)
        };
        db.Reviews.Add(review);
        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 or 547 })
        {
            db.Entry(review).State = EntityState.Detached;
            return new(null, ex.InnerException is SqlException { Number: 547 } ? "not_found" : "duplicate_review");
        }
        return new(await GetByIdAsync(userId, review.Id, cancellationToken), null);
    }

    public async Task<ReviewOperationResult> UpdateAsync(long userId, long id, UpdateReviewRequest request,
        CancellationToken cancellationToken = default)
    {
        var review = await OwnedReviews(userId).SingleOrDefaultAsync(r => r.Id == id, cancellationToken);
        if (review == null) return new(null, "not_found");
        if (request.Rating is < 1 or > 5) return new(null, "invalid_rating");
        if (OrderStatus.Normalize(review.OrderItem!.Order!.Status) != OrderStatus.Completed)
            return new(null, "order_not_completed");
        review.Rating = (byte)request.Rating;
        review.Comment = NormalizeComment(request.Comment);
        await db.SaveChangesAsync(cancellationToken);
        return new(await GetByIdAsync(userId, id, cancellationToken), null);
    }

    public async Task<string?> DeleteAsync(long userId, long id, CancellationToken cancellationToken = default)
    {
        var review = await OwnedReviews(userId).SingleOrDefaultAsync(r => r.Id == id, cancellationToken);
        if (review == null) return "not_found";
        db.Reviews.Remove(review);
        await db.SaveChangesAsync(cancellationToken);
        return null;
    }

    private IQueryable<Review> OwnedReviews(long userId) => db.Reviews
        .Include(r => r.OrderItem).ThenInclude(i => i!.Order)
        .Where(r => r.UserId == userId && !r.IsDeleted);

    private static string? NormalizeComment(string? comment) =>
        string.IsNullOrWhiteSpace(comment) ? null : comment.Trim();
}
