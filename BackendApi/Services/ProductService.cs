using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

/// <summary>TM-12: Admin quản lý sản phẩm; giữ nguyên Model / Migration của nhóm.</summary>
public class ProductService
{
    private readonly AppDbContext _db;

    public ProductService(AppDbContext db) => _db = db;

    // Loc/sap xep Product truoc khi chieu sang DTO de EF Core dich duoc sang SQL.
    private static IQueryable<AdminProductDto> ProjectProducts(IQueryable<Product> products) => products
        .AsNoTracking()
        .Select(p => new AdminProductDto(
            p.Id, p.Title, p.Author, p.Description, p.CategoryId,
            p.Category == null ? null : p.Category.Name,
            p.Price, p.Stock, p.ImageUrl, p.IsActive, p.CreatedAt));

    public Task<List<AdminProductDto>> GetAllAsync() => ProjectProducts(
            _db.Products.OrderByDescending(p => p.Id))
        .ToListAsync();

    public Task<AdminProductDto?> GetByIdAsync(int id) => ProjectProducts(
            _db.Products.Where(p => p.Id == id))
        .FirstOrDefaultAsync();

    public async Task<ProductOperationResult> CreateAsync(ProductUpsertRequest request)
    {
        var error = await ValidateAsync(request);
        if (error != null) return new(null, error);

        var product = new Product
        {
            Title = request.Title!.Trim(),
            Author = request.Author!.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            CategoryId = request.CategoryId,
            Price = request.Price,
            Stock = request.Stock,
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };
        _db.Products.Add(product);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex))
        {
            _db.Entry(product).State = EntityState.Detached;
            return new(null, "invalid_category");
        }
        return new(await GetByIdAsync(product.Id), null);
    }

    public async Task<ProductOperationResult> UpdateAsync(int id, ProductUpsertRequest request)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return new(null, "not_found");

        var error = await ValidateAsync(request);
        if (error != null) return new(null, error);

        product.Title = request.Title!.Trim();
        product.Author = request.Author!.Trim();
        product.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        product.CategoryId = request.CategoryId;
        product.Price = request.Price;
        product.Stock = request.Stock;
        product.IsActive = request.IsActive;
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex))
        {
            return new(null, "invalid_category");
        }
        return new(await GetByIdAsync(id), null);
    }

    public async Task<ProductOperationResult> SetVisibilityAsync(int id, bool isActive)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return new(null, "not_found");
        product.IsActive = isActive;
        await _db.SaveChangesAsync();
        return new(await GetByIdAsync(id), null);
    }

    public async Task<string?> DeleteAsync(int id)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return "not_found";

        // Đảm bảo lịch sử đơn hàng và giỏ hàng không mất khóa ngoại.
        if (await _db.OrderItems.AnyAsync(x => x.ProductId == id)) return "has_orders";
        if (await _db.CartItems.AnyAsync(x => x.ProductId == id)) return "has_cart";

        _db.Products.Remove(product);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex))
        {
            return "has_references";
        }
        // Không tự xóa file ảnh: tránh gây mất ảnh khi có request đồng thời.
        return null;
    }

    public async Task<ProductOperationResult> SetImageAsync(int id, string imageUrl)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return new(null, "not_found");
        product.ImageUrl = imageUrl;
        await _db.SaveChangesAsync();
        return new(await GetByIdAsync(id), null);
    }

    private async Task<string?> ValidateAsync(ProductUpsertRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title) || request.Title.Trim().Length > 200)
            return "invalid_title";
        if (string.IsNullOrWhiteSpace(request.Author) || request.Author.Trim().Length > 150)
            return "invalid_author";
        if (request.Price <= 0 || request.Price > 999999999999m || request.Price != decimal.Truncate(request.Price))
            return "invalid_price"; // products.price là decimal(12,0)
        if (request.Stock < 0) return "invalid_stock";
        if (request.CategoryId <= 0 || !await _db.Categories.AnyAsync(c => c.Id == request.CategoryId))
            return "invalid_category";
        return null;
    }

    private static bool IsForeignKeyViolation(DbUpdateException exception) =>
        exception.InnerException is SqlException sql && sql.Number == 547;
}
