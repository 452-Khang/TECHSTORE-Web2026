using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public class AdminReviewQuery
{
    [Range(typeof(long), "1", "9223372036854775807")]
    public long? ProductId { get; set; }
    [MaxLength(120)] public string? Keyword { get; set; }
    [Range(1, 5)] public int? Rating { get; set; }
    public bool? IsVisible { get; set; }
    [Range(1, int.MaxValue)] public int Page { get; set; } = 1;
    [Range(1, 100)] public int PageSize { get; set; } = 10;
}

public class AdminReviewProductQuery
{
    [MaxLength(120)] public string? Keyword { get; set; }
    [Range(1, int.MaxValue)] public int Page { get; set; } = 1;
    [Range(1, 50)] public int PageSize { get; set; } = 20;
}

public sealed record AdminReviewProductDto(long Id, string Name, string Slug, bool IsVisible,
    int ReviewCount, double? AverageRating);
public sealed record AdminReviewProductsDto(IReadOnlyList<AdminReviewProductDto> Items,
    int TotalCount, int Page, int PageSize, int TotalPages);
public sealed record AdminReviewDto(long Id, long ProductId, string ProductName, string ProductSlug,
    long UserId, string UserName, long OrderId, string OrderCode, int Rating, string? Comment,
    bool IsVisible, DateTime CreatedAt, DateTime UpdatedAt);
public sealed record AdminReviewPageDto(IReadOnlyList<AdminReviewDto> Items, int TotalCount,
    int Page, int PageSize, int TotalPages, int VisibleCount, int HiddenCount, double? AverageRating,
    AdminReviewProductDto? SelectedProduct);
public sealed class AdminReviewVisibilityRequest
{
    [Required] public bool? IsVisible { get; set; }
}
