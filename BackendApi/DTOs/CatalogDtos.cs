using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace BackendApi.DTOs;

public sealed class CatalogQuery : IValidatableObject
{
    [StringLength(120)]
    public string? Keyword { get; set; }

    [Range(typeof(long), "1", "9223372036854775807")]
    public long? CategoryId { get; set; }

    public string[] Brands { get; set; } = [];


    [Range(
        typeof(decimal),
        "0",
        "9999999999.99",
        ParseLimitsInInvariantCulture = true,
        ErrorMessage = "Giá tối thiểu phải từ 0 đến 9.999.999.999,99."
    )]
    public decimal? MinPrice { get; set; }

    [Range(
        typeof(decimal),
        "0",
        "9999999999.99",
        ParseLimitsInInvariantCulture = true,
        ErrorMessage = "Giá tối đa phải từ 0 đến 9.999.999.999,99."
    )]
    public decimal? MaxPrice { get; set; }

    [Required, RegularExpression("^(newest|price-asc|price-desc|name-asc|discount-desc|best-selling)$")]
    public string Sort { get; set; } = "newest";

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(12, 12)]
    public int PageSize { get; set; } = 12;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Brands.Length > 50 || Brands.Any(brand => string.IsNullOrWhiteSpace(brand) || brand.Length > 100))
            yield return new ValidationResult("Chọn tối đa 50 thương hiệu, mỗi tên không quá 100 ký tự.", [nameof(Brands)]);
        if (MinPrice.HasValue && MaxPrice.HasValue && MinPrice > MaxPrice)
            yield return new ValidationResult("Giá thấp nhất không được lớn hơn giá cao nhất.",
                [nameof(MinPrice), nameof(MaxPrice)]);
    }
}

public sealed record CatalogProductDto(
    long Id, string Name, string Slug, decimal Price, decimal? OriginalPrice, decimal? SalePrice,
    long StockQuantity, string? ImagePath, long CategoryId, string CategorySlug, string CategoryName,
    string? Brand, string? Description, JsonElement? Specifications, bool IsVisible,
    DateTime CreatedAt, DateTime UpdatedAt, long Sold, int ReviewCount, double? Rating)
{
    public long Stock => StockQuantity;
    public string? ImageUrl => ImagePath;
    public IReadOnlyList<string> ImagesUrl { get; init; } = [];
    public IReadOnlyList<string> Images => ProductImagePaths.Combine(ImagePath, ImagesUrl);
}

public sealed record CatalogPageDto(
    IReadOnlyList<CatalogProductDto> Items, int TotalCount, int Page, int PageSize);

public sealed record HomeCategoryDto(
    long Id, string Name, string Slug, IReadOnlyList<CatalogProductDto> Products, int TotalCount);

public sealed record HomeCatalogDto(
    IReadOnlyList<HomeCategoryDto> Categories, IReadOnlyList<CatalogProductDto> DiscountedProducts,
    IReadOnlyList<CatalogProductDto> BestSellingProducts, IReadOnlyList<CatalogProductDto> NewestProducts,
    IReadOnlyList<string> Brands, decimal? MaximumDiscountPercent);
