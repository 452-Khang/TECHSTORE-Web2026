using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public sealed class CatalogQuery : IValidatableObject
{
    [StringLength(120)]
    public string? Keyword { get; set; }

    [Range(1, int.MaxValue)]
    public int? CategoryId { get; set; }

    [Range(typeof(decimal), "0", "999999999999")]
    public decimal? MinPrice { get; set; }

    [Range(typeof(decimal), "0", "999999999999")]
    public decimal? MaxPrice { get; set; }

    [Required, RegularExpression("^(newest|price-asc|price-desc|name-asc)$")]
    public string Sort { get; set; } = "newest";

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(12, 12)]
    public int PageSize { get; set; } = 12;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (MinPrice.HasValue && MaxPrice.HasValue && MinPrice > MaxPrice)
            yield return new ValidationResult("Giá thấp nhất không được lớn hơn giá cao nhất.",
                [nameof(MinPrice), nameof(MaxPrice)]);
    }
}

public sealed record CatalogProductDto(
    int Id, string Name, decimal Price, int Stock, string? ImageUrl,
    int CategoryId, string CategorySlug, string CategoryName,
    string Brand, string? Description);

public sealed record CatalogPageDto(
    IReadOnlyList<CatalogProductDto> Items, int TotalCount, int Page, int PageSize);
