using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class CatalogService(AppDbContext db)
{
    public Task<List<string>> GetBrandsAsync(CancellationToken cancellationToken = default) => db.Products
        .AsNoTracking().Where(product => product.IsVisible && !product.IsDeleted && product.Brand != null && product.Brand.Trim() != "")
        .Select(product => product.Brand!.Trim()).Distinct().OrderBy(brand => brand).ToListAsync(cancellationToken);

    public Task<List<CategoryDto>> GetCategoriesAsync(CancellationToken cancellationToken = default) => db.Categories
        .AsNoTracking()
        .Where(category => category.IsActive && !category.IsDeleted)
        .OrderBy(category => category.Id)
        .Select(category => new CategoryDto(category.Id, category.Name, category.Slug))
        .ToListAsync(cancellationToken);

    public async Task<CatalogPageDto> SearchAsync(CatalogQuery query, CancellationToken cancellationToken = default)
    {
        var products = db.Products.AsNoTracking().Where(product => product.IsVisible && !product.IsDeleted);
        var keyword = query.Keyword?.Trim();
        if (!string.IsNullOrEmpty(keyword))
            products = products.Where(product => product.Name.Contains(keyword)
                || (product.Brand != null && product.Brand.Contains(keyword)));
        if (query.CategoryId.HasValue)
            products = products.Where(product => product.CategoryId == query.CategoryId.Value);
        if (query.Brands.Length > 0)
        {
            var brands = query.Brands.Select(brand => brand.Trim()).Distinct().ToArray();
            products = products.Where(product => product.Brand != null && brands.Contains(product.Brand.Trim()));
        }
        if (query.MinPrice.HasValue)
            products = products.Where(product => (product.SalePrice ?? product.Price) >= query.MinPrice.Value);
        if (query.MaxPrice.HasValue)
            products = products.Where(product => (product.SalePrice ?? product.Price) <= query.MaxPrice.Value);
        var completedItems = CompletedOrderItems();
        if (query.Sort == "discount-desc")
            products = products.Where(p => p.SalePrice != null && p.SalePrice < p.Price);
        if (query.Sort == "best-selling")
            products = products.Where(p => completedItems.Any(i => i.ProductId == p.Id));

        var count = await products.CountAsync(cancellationToken);
        var offset = ((long)query.Page - 1) * query.PageSize;
        // Không chuyển offset lớn sang int trước khi biết trang có dữ liệu.
        if (offset >= count)
            return new CatalogPageDto([], count, query.Page, query.PageSize);

        var ordered = query.Sort switch
        {
            "price-asc" => products.OrderBy(product => product.SalePrice ?? product.Price).ThenBy(product => product.Id),
            "price-desc" => products.OrderByDescending(product => product.SalePrice ?? product.Price).ThenBy(product => product.Id),
            "name-asc" => products.OrderBy(product => product.Name).ThenBy(product => product.Id),
            "discount-desc" => OrderByDiscount(products),
            "best-selling" => OrderBySales(products),
            _ => products.OrderByDescending(product => product.CreatedAt).ThenByDescending(product => product.Id),
        };
        var items = await Project(ordered.Skip((int)offset).Take(query.PageSize)).ToListAsync(cancellationToken);
        return new CatalogPageDto(items, count, query.Page, query.PageSize);
    }

    public Task<CatalogProductDto?> GetProductAsync(long id, CancellationToken cancellationToken = default) =>
        Project(db.Products.AsNoTracking().Where(product => product.IsVisible && !product.IsDeleted && product.Id == id))
            .SingleOrDefaultAsync(cancellationToken);

    public Task<CatalogProductDto?> GetProductBySlugAsync(string slug, CancellationToken cancellationToken = default) =>
        Project(db.Products.AsNoTracking().Where(product => product.IsVisible && !product.IsDeleted && product.Slug == slug))
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<HomeCatalogDto> GetHomeAsync(CancellationToken cancellationToken = default)
    {
        var visible = db.Products.AsNoTracking().Where(p => p.IsVisible && !p.IsDeleted);
        var categoryCounts = await visible.GroupBy(p => p.CategoryId)
            .Select(group => new { Id = group.Key, Count = group.Count() })
            .ToDictionaryAsync(group => group.Id, group => group.Count, cancellationToken);
        var categories = new List<HomeCategoryDto>();
        foreach (var category in await GetCategoriesAsync(cancellationToken))
        {
            var count = categoryCounts.GetValueOrDefault(category.Id);
            var products = count == 0 ? [] : await Project(visible.Where(p => p.CategoryId == category.Id)
                    .OrderByDescending(p => p.CreatedAt).ThenByDescending(p => p.Id).Take(12))
                .ToListAsync(cancellationToken);
            categories.Add(new(category.Id, category.Name, category.Slug, products, count));
        }

        // Featured groups query all visible products, including older products outside category previews.
        var discounts = await Project(OrderByDiscount(visible.Where(p => p.SalePrice != null && p.SalePrice < p.Price))
            .Take(12)).ToListAsync(cancellationToken);
        var completedItems = CompletedOrderItems();
        var bestSellers = await Project(OrderBySales(visible.Where(p => completedItems.Any(i => i.ProductId == p.Id)))
            .Take(12)).ToListAsync(cancellationToken);
        var newest = await Project(visible.OrderByDescending(p => p.CreatedAt).ThenByDescending(p => p.Id)
            .Take(12)).ToListAsync(cancellationToken);
        var brands = await visible.Where(p => p.Brand != null && p.Brand.Trim() != "")
            .Select(p => p.Brand!.Trim()).Distinct().OrderBy(brand => brand).ToListAsync(cancellationToken);
        decimal? maximumDiscount = discounts.Count == 0 ? null
            : (discounts[0].OriginalPrice!.Value - discounts[0].Price) / discounts[0].OriginalPrice!.Value * 100;
        return new(categories, discounts, bestSellers, newest, brands, maximumDiscount);
    }

    private IQueryable<OrderItem> CompletedOrderItems() => db.OrderItems.Where(item =>
        item.Order!.Status == OrderStatus.Completed || item.Order.Status == "Hoàn thành"
            || item.Order.Status == "Hoàn tất");

    private IOrderedQueryable<Product> OrderByDiscount(IQueryable<Product> products) => products
        .OrderByDescending(p => ((double)p.Price - (double)p.SalePrice!.Value) / (double)p.Price)
        .ThenByDescending(p => p.Id);

    private IOrderedQueryable<Product> OrderBySales(IQueryable<Product> products)
    {
        var completedItems = CompletedOrderItems();
        return products.OrderByDescending(p => completedItems.Where(i => i.ProductId == p.Id)
                .Sum(i => (long?)i.Quantity) ?? 0)
            .ThenByDescending(p => p.Id);
    }

    private IQueryable<CatalogProductDto> Project(IQueryable<Product> products)
    {
        var completedItems = CompletedOrderItems();
        return products.Select(product =>
        new CatalogProductDto(product.Id, product.Name, product.Slug, product.SalePrice ?? product.Price,
            product.SalePrice == null ? null : product.Price, product.SalePrice,
            product.StockQuantity, product.ImagePath, product.CategoryId,
            product.Category!.Slug, product.Category.Name, product.Brand, product.Description,
            ProductJson.Parse(product.Specifications), product.IsVisible, product.CreatedAt, product.UpdatedAt,
            completedItems.Where(i => i.ProductId == product.Id).Sum(i => (long?)i.Quantity) ?? 0,
            db.Reviews.Count(r => r.ProductId == product.Id && r.IsVisible && !r.IsDeleted),
            db.Reviews.Where(r => r.ProductId == product.Id && r.IsVisible && !r.IsDeleted)
                .Average(r => (double?)r.Rating))
        {
            ImagesUrl = product.Images.OrderBy(image => image.SortOrder)
                .ThenBy(image => image.Id).Select(image => image.ImageUrl).ToList()
        });
    }
}
