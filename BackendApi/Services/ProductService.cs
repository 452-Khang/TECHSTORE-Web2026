using System.Text.Json;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public class ProductService(AppDbContext db)
{
    private static IQueryable<AdminProductDto> ProjectProducts(IQueryable<Product> products) => products
        .AsNoTracking()
        .Select(p => new AdminProductDto(
            p.Id, p.Name, p.Slug, p.Brand, p.Description, ProductJson.Parse(p.Specifications),
            p.CategoryId, p.Category == null ? null : p.Category.Name,
            p.Price, p.SalePrice, p.StockQuantity, p.ImagePath, p.IsVisible, p.CreatedAt, p.UpdatedAt)
        {
            ImagesUrl = p.Images.OrderBy(image => image.SortOrder)
                .ThenBy(image => image.Id).Select(image => image.ImageUrl).ToList()
        });

    public async Task<AdminProductPageDto> GetPageAsync(AdminProductQuery query,
        CancellationToken cancellationToken = default)
    {
        // Lọc, sắp xếp và phân trang trên entity trước khi chiếu DTO.
        // Admin xem cả sản phẩm đang hiển thị và đã ẩn.
        var products = db.Products.AsNoTracking().Where(p => !p.IsDeleted);
        var keyword = query.Keyword?.Trim();
        if (!string.IsNullOrEmpty(keyword))
            products = products.Where(p => p.Name.Contains(keyword));
        if (query.CategoryId.HasValue)
            products = products.Where(p => p.CategoryId == query.CategoryId.Value);

        var totalCount = await products.CountAsync(cancellationToken);
        var pageSize = Math.Clamp(query.PageSize, 1, 100);
        var totalPages = (int)Math.Max(1L, ((long)totalCount + pageSize - 1) / pageSize);
        var page = Math.Clamp(query.Page, 1, totalPages);
        var items = await ProjectProducts(products.OrderByDescending(p => p.Id)
                .Skip((page - 1) * pageSize).Take(pageSize))
            .ToListAsync(cancellationToken);
        return new(items, totalCount, page, pageSize, totalPages);
    }

    public Task<AdminProductDto?> GetByIdAsync(long id) =>
        ProjectProducts(db.Products.Where(p => p.Id == id && !p.IsDeleted)).FirstOrDefaultAsync();

    public async Task<ProductOperationResult> CreateAsync(ProductUpsertRequest request)
    {
        var (slug, error) = await ValidateAsync(request);
        if (error != null) return new(null, error);

        var product = new Product();
        Apply(product, request, slug);
        product.Sku = $"TS-{request.CategoryId}-{Guid.NewGuid():N}"[..30];
        db.Products.Add(product);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex) || IsUniqueViolation(ex))
        {
            db.Entry(product).State = EntityState.Detached;
            return new(null, IsUniqueViolation(ex) ? "duplicate_slug" : "invalid_category");
        }
        return new(await GetByIdAsync(product.Id), null);
    }

    public async Task<ProductOperationResult> UpdateAsync(long id, ProductUpsertRequest request)
    {
        var product = await db.Products.Include(p => p.Images).SingleOrDefaultAsync(p => p.Id == id);
        if (product == null || product.IsDeleted) return new(null, "not_found");

        // Existing URLs remain stable when the admin only changes the product name.
        var (slug, error) = await ValidateAsync(request, id, product.Slug);
        if (error != null) return new(null, error);

        Apply(product, request, slug);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex) || IsUniqueViolation(ex))
        {
            db.Entry(product).State = EntityState.Detached;
            return new(null, IsUniqueViolation(ex) ? "duplicate_slug" : "invalid_category");
        }
        return new(await GetByIdAsync(id), null);
    }

    public async Task<ProductOperationResult> SetVisibilityAsync(long id, bool isVisible)
    {
        var product = await db.Products.FindAsync(id);
        if (product == null) return new(null, "not_found");
        product.IsVisible = isVisible;
        await db.SaveChangesAsync();
        return new(await GetByIdAsync(id), null);
    }

    public async Task<string?> DeleteAsync(long id)
    {
        var product = await db.Products.Include(p => p.Images).SingleOrDefaultAsync(p => p.Id == id);
        if (product == null || product.IsDeleted) return "not_found";
        if (await db.OrderItems.AnyAsync(x => x.ProductId == id)) return "has_orders";
        if (await db.CartItems.AnyAsync(x => x.ProductId == id)) return "has_cart";

        db.ProductImages.RemoveRange(product.Images);
        db.Products.Remove(product);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex))
        {
            db.Entry(product).State = EntityState.Unchanged;
            foreach (var image in product.Images) db.Entry(image).State = EntityState.Unchanged;
            return "has_references";
        }
        return null;
    }

    public async Task<ProductOperationResult> SetImageAsync(long id, string imagePath)
    {
        if (!ValidImagePath(imagePath)) return new(null, "invalid_image_path");
        var product = await db.Products.FindAsync(id);
        if (product == null || product.IsDeleted) return new(null, "not_found");
        product.ImagePath = TrimOrNull(imagePath);
        await db.SaveChangesAsync();
        return new(await GetByIdAsync(id), null);
    }

    private void Apply(Product product, ProductUpsertRequest request, string slug)
    {
        product.Name = request.Name!.Trim();
        product.Slug = slug;
        product.Brand = TrimOrNull(request.Brand);
        product.Description = TrimOrNull(request.Description);
        product.Specifications = request.Specifications is { ValueKind: not JsonValueKind.Null } specs
            ? specs.GetRawText() : null;
        product.CategoryId = request.CategoryId;
        product.Price = request.Price;
        product.SalePrice = request.SalePrice;
        product.StockQuantity = request.StockQuantity;
        product.IsVisible = request.IsVisible;
        // Images uploaded separately must survive edits from the existing admin form.
        if (request.ImagePath != null) product.ImagePath = TrimOrNull(request.ImagePath);
        // Null means "leave secondary images unchanged"; [] means "remove all".
        if (request.ImagesUrl != null)
            SetGallery(product, request.ImagesUrl);
    }

    private void SetGallery(Product product, IReadOnlyList<string> paths)
    {
        foreach (var image in product.Images.ToList())
            db.ProductImages.Remove(image);

        for (var index = 0; index < paths.Count; index++)
            product.Images.Add(new ProductImage
            {
                ImageUrl = paths[index].Trim(),
                SortOrder = index + 1
            });
    }

    private async Task<(string Slug, string? Error)> ValidateAsync(
        ProductUpsertRequest request, long? excludeId = null, string? currentSlug = null)
    {
        if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length > 200)
            return ("", "invalid_name");
        if (request.Brand?.Trim().Length > 100) return ("", "invalid_brand");
        if (!ValidPrice(request.Price) || request.Price <= 0) return ("", "invalid_price");
        if (request.SalePrice is decimal sale && (!ValidPrice(sale) || sale < 0 || sale >= request.Price))
            return ("", "invalid_sale_price");
        var maximumStock = db.Database.IsSqlServer() ? int.MaxValue : uint.MaxValue;
        if (request.StockQuantity < 0 || request.StockQuantity > maximumStock) return ("", "invalid_stock_quantity");
        if (request.Specifications is { ValueKind: not (JsonValueKind.Object or JsonValueKind.Null) })
            return ("", "invalid_specifications");
        if (request.ImagePath != null && !ValidImagePath(request.ImagePath)) return ("", "invalid_image_path");
        if (request.ImagesUrl != null && (request.ImagesUrl.Count > ProductImagePaths.MaximumSecondaryImages
            || request.ImagesUrl.Any(path => string.IsNullOrWhiteSpace(path) || !ValidImagePath(path))
            || request.ImagesUrl.Select(path => path.Trim()).Distinct(StringComparer.Ordinal).Count() != request.ImagesUrl.Count))
            return ("", "invalid_images");
        if (request.CategoryId <= 0 || !await db.Categories.AnyAsync(c => c.Id == request.CategoryId))
            return ("", "invalid_category");

        var slug = request.Slug is null && currentSlug != null
            ? currentSlug : ProductSlug.Create(string.IsNullOrWhiteSpace(request.Slug) ? request.Name : request.Slug);
        if (slug.Length is < 1 or > 220) return ("", "invalid_slug");
        if (await db.Products.AnyAsync(p => (!excludeId.HasValue || p.Id != excludeId.Value) && p.Slug == slug))
            return ("", "duplicate_slug");
        return (slug, null);
    }

    private static string? TrimOrNull(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    private bool ValidPrice(decimal value) => db.Database.IsSqlServer()
        ? value <= long.MaxValue && decimal.Truncate(value) == value
        : value <= 9999999999.99m && decimal.Round(value, 2) == value;
    private static bool ValidImagePath(string value) => value.Trim().Length <= 500;
    private static bool IsUniqueViolation(DbUpdateException exception) =>
        exception.InnerException is SqlException sql && sql.Number is 2601 or 2627;
    private static bool IsForeignKeyViolation(DbUpdateException exception) =>
        exception.InnerException is SqlException sql && sql.Number == 547;
}
