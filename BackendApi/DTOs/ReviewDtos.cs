using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public sealed record CreateReviewRequest(
    [Range(typeof(long), "1", "9223372036854775807", ErrorMessage = "Chi tiết đơn hàng không hợp lệ.")] long OrderItemId,
    [Range(1, 5, ErrorMessage = "Số sao đánh giá phải từ 1 đến 5.")] int Rating,
    string? Comment = null);

public sealed record UpdateReviewRequest(
    [Range(1, 5, ErrorMessage = "Số sao đánh giá phải từ 1 đến 5.")] int Rating,
    string? Comment = null);

public sealed record ReviewDto(
    long Id, long OrderItemId, long ProductId, string UserName, int Rating,
    string? Comment, DateTime CreatedAt, DateTime UpdatedAt);

public sealed class ReviewQuery
{
    [Range(1, int.MaxValue, ErrorMessage = "Số trang phải lớn hơn 0.")]
    public int Page { get; set; } = 1;

    [Range(1, 50, ErrorMessage = "Mỗi trang có từ 1 đến 50 đánh giá.")]
    public int PageSize { get; set; } = 10;
}

public sealed record ProductReviewsDto(
    IReadOnlyList<ReviewDto> Items, int TotalCount, double? AverageRating, int Page, int PageSize);

public sealed record ReviewOperationResult(ReviewDto? Data, string? Error);
