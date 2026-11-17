using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class CatalogService(AppDbContext db)
{
    public Task<List<CategoryDto>> GetCategoriesAsync(CancellationToken cancellationToken = default) => db.Categories
        .AsNoTracking()
        .OrderBy(category => category.Id)
        .Select(category => new CategoryDto(category.Id, category.Name, category.Slug))
        .ToListAsync(cancellationToken);

    public async Task<CatalogPageDto> SearchAsync(CatalogQuery query, CancellationToken cancellationToken = default)
    {
        var products = db.Products.AsNoTracking().Where(product => product.IsActive);
        var keyword = query.Keyword?.Trim();
        if (!string.IsNullOrEmpty(keyword))
            products = products.Where(product => product.Title.Contains(keyword) || product.Author.Contains(keyword));
        if (query.CategoryId.HasValue)
            products = products.Where(product => product.CategoryId == query.CategoryId.Value);
        if (query.MinPrice.HasValue)
            products = products.Where(product => product.Price >= query.MinPrice.Value);
        if (query.MaxPrice.HasValue)
            products = products.Where(product => product.Price <= query.MaxPrice.Value);

        var count = await products.CountAsync(cancellationToken);
        var offset = ((long)query.Page - 1) * query.PageSize;
        // Không chuyển offset lớn sang int trước khi biết trang có dữ liệu.
        if (offset >= count)
            return new CatalogPageDto([], count, query.Page, query.PageSize);

        var ordered = query.Sort switch
        {
            "price-asc" => products.OrderBy(product => product.Price).ThenBy(product => product.Id),
            "price-desc" => products.OrderByDescending(product => product.Price).ThenBy(product => product.Id),
            "name-asc" => products.OrderBy(product => product.Title).ThenBy(product => product.Id),
            _ => products.OrderByDescending(product => product.CreatedAt).ThenByDescending(product => product.Id),
        };
        var items = await Project(ordered.Skip((int)offset).Take(query.PageSize)).ToListAsync(cancellationToken);
        return new CatalogPageDto(items, count, query.Page, query.PageSize);
    }

    public Task<CatalogProductDto?> GetProductAsync(int id, CancellationToken cancellationToken = default) =>
        Project(db.Products.AsNoTracking().Where(product => product.IsActive && product.Id == id))
            .SingleOrDefaultAsync(cancellationToken);

    private static IQueryable<CatalogProductDto> Project(IQueryable<Product> products) => products.Select(product =>
        new CatalogProductDto(product.Id, product.Title, product.Price, product.Stock, product.ImageUrl,
            product.CategoryId, product.Category!.Slug, product.Category.Name, product.Author, product.Description));
}
