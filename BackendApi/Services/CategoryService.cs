using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using BackendApi.Data;
using BackendApi.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

// TM-11: Giữ nguyên cấu trúc bảng categories (id, name, slug) của nhóm.
public sealed record CategoryRequest(string? Name, string? Slug);
public sealed record CategoryDto(long Id, string Name, string Slug);
public sealed record CategoryResult(CategoryDto? Data, string? Error);

public class CategoryService
{
    private readonly AppDbContext _db;

    public CategoryService(AppDbContext db) => _db = db;

    public Task<List<CategoryDto>> GetAllAsync() => _db.Categories
        .AsNoTracking().Where(c => c.IsActive && !c.IsDeleted)
        .OrderBy(c => c.Id)
        .Select(c => new CategoryDto(c.Id, c.Name, c.Slug))
        .ToListAsync();

    public Task<CategoryDto?> GetByIdAsync(long id) => _db.Categories
        .AsNoTracking()
        .Where(c => c.Id == id && !c.IsDeleted)
        .Select(c => new CategoryDto(c.Id, c.Name, c.Slug))
        .FirstOrDefaultAsync();

    public async Task<CategoryResult> CreateAsync(CategoryRequest request)
    {
        var validation = Validate(request);
        if (validation.Error != null) return new(null, validation.Error);

        var (name, slug) = (validation.Name, validation.Slug);
        if (await NameExistsAsync(name)) return new(null, "duplicate_name");
        if (await SlugExistsAsync(slug)) return new(null, "duplicate_slug");

        var category = new Category { Name = name, Slug = slug };
        _db.Categories.Add(category);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            return new(null, "duplicate");
        }
        return new(new(category.Id, category.Name, category.Slug), null);
    }

    public async Task<CategoryResult> UpdateAsync(long id, CategoryRequest request)
    {
        var category = await _db.Categories.FirstOrDefaultAsync(c => c.Id == id);
        if (category == null) return new(null, "not_found");

        var validation = Validate(request);
        if (validation.Error != null) return new(null, validation.Error);

        var (name, slug) = (validation.Name, validation.Slug);
        if (await NameExistsAsync(name, id)) return new(null, "duplicate_name");
        if (await SlugExistsAsync(slug, id)) return new(null, "duplicate_slug");

        category.Name = name;
        category.Slug = slug;
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            return new(null, "duplicate");
        }
        return new(new(category.Id, category.Name, category.Slug), null);
    }

    public async Task<string?> DeleteAsync(long id)
    {
        var category = await _db.Categories.FirstOrDefaultAsync(c => c.Id == id);
        if (category == null) return "not_found";

        // Không được xóa danh mục có sản phẩm, kể cả sản phẩm đang ẩn.
        if (await _db.Products.AnyAsync(p => p.CategoryId == id))
            return "has_products";

        // Model này không có IsDeleted; xóa vật lý danh mục trống.
        _db.Categories.Remove(category);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (IsForeignKeyViolation(ex))
        {
            // Bảo vệ khi sản phẩm được thêm đồng thời giữa bước kiểm tra và xóa.
            return "has_products";
        }
        return null;
    }

    private Task<bool> NameExistsAsync(string name, long? excludeId = null) =>
        _db.Categories.AnyAsync(c => (!excludeId.HasValue || c.Id != excludeId.Value)
            && c.Name.ToLower() == name.ToLower());

    private Task<bool> SlugExistsAsync(string slug, long? excludeId = null) =>
        _db.Categories.AnyAsync(c => (!excludeId.HasValue || c.Id != excludeId.Value)
            && c.Slug == slug);

    private static (string Name, string Slug, string? Error) Validate(CategoryRequest request)
    {
        var name = Regex.Replace(request.Name?.Trim() ?? "", @"\s+", " ");
        if (name.Length is < 1 or > 100)
            return ("", "", "invalid_name");

        var slug = MakeSlug(string.IsNullOrWhiteSpace(request.Slug) ? name : request.Slug!);
        if (slug.Length is < 1 or > 120)
            return ("", "", "invalid_slug");
        return (name, slug, null);
    }

    private static string MakeSlug(string source)
    {
        // Loại dấu tiếng Việt, đưa về chữ thường a-z, chữ số và dấu '-'.
        var input = source.Replace('đ', 'd').Replace('Đ', 'D')
            .Normalize(NormalizationForm.FormD);
        var buffer = new StringBuilder();
        foreach (var ch in input)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) != UnicodeCategory.NonSpacingMark)
                buffer.Append(ch);
        }
        var ascii = buffer.ToString().Normalize(NormalizationForm.FormC).ToLowerInvariant();
        return Regex.Replace(ascii, @"[^a-z0-9]+", "-").Trim('-');
    }

    private static bool IsUniqueViolation(DbUpdateException ex) =>
        ex.InnerException is SqlException sql && sql.Number is 2601 or 2627;

    private static bool IsForeignKeyViolation(DbUpdateException ex) =>
        ex.InnerException is SqlException sql && sql.Number == 547;
}
