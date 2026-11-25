using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace BackendApi.DTOs;

public sealed record ProductUpsertRequest(
    string? Name,
    string? Brand,
    string? Description,
    long CategoryId,
    decimal Price,
    long StockQuantity,
    bool IsVisible = true,
    string? Slug = null,
    JsonElement? Specifications = null,
    decimal? SalePrice = null,
    string? ImagePath = null,
    IReadOnlyList<string>? ImagesUrl = null)
{
    // Keep the current admin frontend working while it moves to the new field names.
    public string? Title { get => Name; init => Name = value; }
    public string? Author { get => Brand; init => Brand = value; }
    public long Stock { get => StockQuantity; init => StockQuantity = value; }
    public bool IsActive { get => IsVisible; init => IsVisible = value; }
}

public sealed record AdminProductDto(
    long Id, string Name, string Slug, string? Brand, string? Description,
    JsonElement? Specifications, long CategoryId, string? CategoryName,
    decimal Price, decimal? SalePrice, long StockQuantity, string? ImagePath,
    bool IsVisible, DateTime CreatedAt, DateTime UpdatedAt)
{
    public string Title => Name;
    public string? Author => Brand;
    public long Stock => StockQuantity;
    public string? ImageUrl => ImagePath;
    public IReadOnlyList<string> ImagesUrl { get; init; } = [];
    public IReadOnlyList<string> Images => ProductImagePaths.Combine(ImagePath, ImagesUrl);
    public bool IsActive => IsVisible;
}

public sealed record ProductVisibilityRequest(bool IsVisible = true)
{
    public bool IsActive { get => IsVisible; init => IsVisible = value; }
}

public sealed record ProductOperationResult(AdminProductDto? Data, string? Error);

public sealed class ProductImagesForm
{
    [Required]
    public string Product { get; set; } = string.Empty;
    public IFormFile? Thumbnail { get; set; }
    public List<IFormFile> Gallery { get; set; } = [];
}

internal static class ProductJson
{
    public static JsonElement? Parse(string? value) =>
        value is null ? null : JsonSerializer.Deserialize<JsonElement>(value);
}

// TM-12 Ngày 8: bộ lọc và phân trang dành riêng cho Admin.
public sealed class AdminProductQuery
{
    [StringLength(200)]
    public string? Keyword { get; set; }

    [Range(typeof(long), "1", "9223372036854775807")]
    public long? CategoryId { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}

public sealed record AdminProductPageDto(
    IReadOnlyList<AdminProductDto> Items,
    int TotalCount, int Page, int PageSize, int TotalPages);
