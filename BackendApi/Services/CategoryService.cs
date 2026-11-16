using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using BackendApi.Data;
using BackendApi.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

// Khớp Model Category.cs và migration AddErdV2Tables:
// categories(id, name nvarchar(100), slug nvarchar(120)).
public record CategoryRequest(string? Name, string? Slug);
public record CategoryResponse(int Id, string Name, string Slug);

public class CategoryService
{
    private readonly AppDbContext _db;

    public CategoryService(AppDbContext db) => _db = db;

    public Task<List<CategoryResponse>> GetAllAsync() => _db.Categories
        .AsNoTracking()
        .OrderBy(c => c.Id)
        .Select(c => new CategoryResponse(c.Id, c.Name, c.Slug))
        .ToListAsync();

    public Task<CategoryResponse?> GetByIdAsync(int id) => _db.Categories
        .AsNoTracking()
        .Where(c => c.Id == id)
        .Select(c => new CategoryResponse(c.Id, c.Name, c.Slug))
        .FirstOrDefaultAsync();

    public async Task<(CategoryResponse? Data, string? Error)> CreateAsync(CategoryRequest request)
    {
        var name = request.Name?.Trim() ?? string.Empty;
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? GenerateSlug(name) : request.Slug.Trim().ToLowerInvariant();

        if (!IsValid(name, slug)) return (null, "invalid");
        if (await IsDuplicateAsync(name, slug)) return (null, "duplicate");

        var category = new Category { Name = name, Slug = slug };
        _db.Categories.Add(category);

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            return (null, "duplicate");
        }

        return (new CategoryResponse(category.Id, category.Name, category.Slug), null);
    }

    public async Task<(CategoryResponse? Data, string? Error)> UpdateAsync(
        int id, CategoryRequest request)
    {
        var category = await _db.Categories.FindAsync(id);
        if (category is null) return (null, "not_found");

        var name = request.Name?.Trim() ?? string.Empty;
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? GenerateSlug(name) : request.Slug.Trim().ToLowerInvariant();

        if (!IsValid(name, slug)) return (null, "invalid");
        if (await IsDuplicateAsync(name, slug, id)) return (null, "duplicate");

        category.Name = name;
        category.Slug = slug;
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            return (null, "duplicate");
        }

        return (new CategoryResponse(category.Id, category.Name, category.Slug), null);
    }

    public async Task<string?> DeleteAsync(int id)
    {
        var category = await _db.Categories.FindAsync(id);
        if (category is null) return "not_found";

        // Theo TM-11: không xóa danh mục khi còn sản phẩm.
        if (await _db.Products.AnyAsync(p => p.CategoryId == id))
            return "has_products";

        // Model hiện tại không có IsDeleted: xóa thật, FK Restrict bảo vệ dữ liệu.
        _db.Categories.Remove(category);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex))
        {
            return "has_products";
        }
        return null;
    }

    private Task<bool> IsDuplicateAsync(string name, string slug, int? exceptId = null)
    {
        // DB đang có unique index trên Name và Slug; kiểm tra trước để báo lỗi rõ.
        return _db.Categories.AnyAsync(c =>
            (!exceptId.HasValue || c.Id != exceptId.Value) &&
            (c.Name.ToLower() == name.ToLower() || c.Slug == slug));
    }

    private static bool IsValid(string name, string slug) =>
        name.Length is >= 1 and <= 100 &&
        slug.Length is >= 1 and <= 120 &&
        Regex.IsMatch(slug, @"^[a-z0-9]+(?:-[a-z0-9]+)*$");

    private static bool IsUniqueViolation(DbUpdateException ex) =>
        ex.InnerException is SqlException sql &&
        (sql.Number == 2601 || sql.Number == 2627);

    private static bool IsForeignKeyViolation(DbUpdateException ex) =>
        ex.InnerException is SqlException sql && sql.Number == 547;

    private static string GenerateSlug(string name)
    {
        var normalized = name.Replace('đ', 'd').Replace('Đ', 'D')
            .Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder();
        foreach (var character in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
                builder.Append(character);
        }
        return Regex.Replace(builder.ToString().ToLowerInvariant(), @"[^a-z0-9]+", "-")
            .Trim('-');
    }
}
