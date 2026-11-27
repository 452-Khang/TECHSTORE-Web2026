using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class AdminReviewService(AppDbContext db)
{
    private static IQueryable<AdminReviewDto> Project(IQueryable<Review> reviews) => reviews.Select(r =>
        new AdminReviewDto(r.Id, r.ProductId, r.Product!.Name, r.Product.Slug,
            r.UserId, r.User!.FullName, r.OrderItem!.OrderId, r.OrderItem.Order!.OrderCode,
            r.Rating, r.Comment, r.IsVisible,
            DateTime.SpecifyKind(r.CreatedAt, DateTimeKind.Utc), DateTime.SpecifyKind(r.UpdatedAt, DateTimeKind.Utc)));

    private IQueryable<Product> Products() => db.Products.AsNoTracking()
        .Where(p => !p.IsDeleted || db.Reviews.Any(r => r.ProductId == p.Id && !r.IsDeleted));

    private IQueryable<AdminReviewProductDto> ProjectProducts(IQueryable<Product> products) => products
        .Select(p => new AdminReviewProductDto(p.Id, p.Name, p.Slug, p.IsVisible && !p.IsDeleted,
            db.Reviews.Count(r => r.ProductId == p.Id && !r.IsDeleted),
            db.Reviews.Where(r => r.ProductId == p.Id && !r.IsDeleted).Average(r => (double?)r.Rating)));

    public async Task<AdminReviewProductsDto> GetProductsAsync(AdminReviewProductQuery query, CancellationToken ct = default)
    {
        var products = Products();
        if (!string.IsNullOrWhiteSpace(query.Keyword))
            products = products.Where(p => p.Name.Contains(query.Keyword.Trim()));
        var count = await products.CountAsync(ct);
        var pages = Math.Max(1, (int)Math.Ceiling(count / (double)query.PageSize));
        var page = Math.Min(query.Page, pages);
        var items = await ProjectProducts(products.OrderBy(p => p.Name).ThenBy(p => p.Id)
            .Skip((page - 1) * query.PageSize).Take(query.PageSize)).ToListAsync(ct);
        return new(items, count, page, query.PageSize, pages);
    }

    public async Task<AdminReviewPageDto> GetReviewsAsync(AdminReviewQuery query, CancellationToken ct = default)
    {
        var reviews = db.Reviews.AsNoTracking().Where(r => !r.IsDeleted);
        if (query.ProductId.HasValue) reviews = reviews.Where(r => r.ProductId == query.ProductId.Value);
        if (query.Rating.HasValue) reviews = reviews.Where(r => r.Rating == query.Rating.Value);
        if (query.IsVisible.HasValue) reviews = reviews.Where(r => r.IsVisible == query.IsVisible.Value);
        if (!string.IsNullOrWhiteSpace(query.Keyword))
        {
            var keyword = query.Keyword.Trim();
            reviews = reviews.Where(r => (r.Comment != null && r.Comment.Contains(keyword))
                || r.User!.FullName.Contains(keyword) || r.Product!.Name.Contains(keyword));
        }
        var count = await reviews.CountAsync(ct);
        var visible = await reviews.CountAsync(r => r.IsVisible, ct);
        var average = await reviews.AverageAsync(r => (double?)r.Rating, ct);
        var pages = Math.Max(1, (int)Math.Ceiling(count / (double)query.PageSize));
        var page = Math.Min(query.Page, pages);
        var items = await Project(reviews.OrderByDescending(r => r.CreatedAt).ThenByDescending(r => r.Id))
            .Skip((page - 1) * query.PageSize).Take(query.PageSize).ToListAsync(ct);
        var product = query.ProductId.HasValue
            ? await ProjectProducts(Products().Where(p => p.Id == query.ProductId.Value)).SingleOrDefaultAsync(ct) : null;
        return new(items, count, page, query.PageSize, pages, visible, count - visible,
            average.HasValue ? Math.Round(average.Value, 2) : null, product);
    }

    public async Task<AdminReviewDto?> SetVisibilityAsync(long id, bool isVisible, CancellationToken ct = default)
    {
        var review = await db.Reviews.SingleOrDefaultAsync(r => r.Id == id && !r.IsDeleted, ct);
        if (review == null) return null;
        review.IsVisible = isVisible;
        await db.SaveChangesAsync(ct);
        return await Project(db.Reviews.AsNoTracking().Where(r => r.Id == id)).SingleAsync(ct);
    }

    public async Task<bool> DeleteAsync(long id, CancellationToken ct = default)
    {
        var review = await db.Reviews.SingleOrDefaultAsync(r => r.Id == id && !r.IsDeleted, ct);
        if (review == null) return false;
        review.IsVisible = false;
        review.IsDeleted = true;
        await db.SaveChangesAsync(ct);
        return true;
    }
}
