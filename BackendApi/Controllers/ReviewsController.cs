using System.Security.Claims;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Authorize]
[Route("api/reviews")]
public sealed class ReviewsController(ReviewService service) : ControllerBase
{
    private long? CurrentUserId() => long.TryParse(
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub"), out var id) ? id : null;

    [AllowAnonymous]
    [HttpGet("/api/products/{productId:long:min(1)}/reviews")]
    public async Task<IActionResult> GetForProduct(long productId, [FromQuery] ReviewQuery query,
        CancellationToken cancellationToken)
    {
        var reviews = await service.GetProductReviewsAsync(productId, query, cancellationToken);
        return reviews == null ? NotFound(new { message = "Không tìm thấy sản phẩm." }) : Ok(reviews);
    }

    [HttpGet("mine")]
    public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
    {
        if (CurrentUserId() is not long userId) return Unauthorized();
        return Ok(await service.GetMineAsync(userId, cancellationToken));
    }

    [HttpGet("{id:long:min(1)}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        if (CurrentUserId() is not long userId) return Unauthorized();
        var review = await service.GetByIdAsync(userId, id, cancellationToken);
        return review == null ? ReviewError("not_found") : Ok(review);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReviewRequest request, CancellationToken cancellationToken)
    {
        if (CurrentUserId() is not long userId) return Unauthorized();
        var result = await service.CreateAsync(userId, request, cancellationToken);
        return result.Error == null
            ? CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data)
            : ReviewError(result.Error);
    }

    [HttpPut("{id:long:min(1)}")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateReviewRequest request,
        CancellationToken cancellationToken)
    {
        if (CurrentUserId() is not long userId) return Unauthorized();
        var result = await service.UpdateAsync(userId, id, request, cancellationToken);
        return result.Error == null ? Ok(result.Data) : ReviewError(result.Error);
    }

    [HttpDelete("{id:long:min(1)}")]
    public async Task<IActionResult> Delete(long id, CancellationToken cancellationToken)
    {
        if (CurrentUserId() is not long userId) return Unauthorized();
        var error = await service.DeleteAsync(userId, id, cancellationToken);
        return error == null ? NoContent() : ReviewError(error);
    }

    private IActionResult ReviewError(string error) => error switch
    {
        "not_found" => NotFound(new { message = "Không tìm thấy đánh giá hoặc chi tiết đơn hàng của bạn." }),
        "invalid_order_item" => BadRequest(new { message = "Chi tiết đơn hàng không hợp lệ." }),
        "invalid_rating" => BadRequest(new { message = "Số sao đánh giá phải từ 1 đến 5." }),
        "order_not_completed" => Conflict(new { message = "Chỉ được đánh giá sản phẩm trong đơn hàng đã hoàn thành." }),
        "duplicate_review" => Conflict(new { message = "Sản phẩm trong đơn hàng này đã được đánh giá. Bạn có thể sửa đánh giá hiện có." }),
        _ => StatusCode(500, new { message = "Không thể xử lý đánh giá." })
    };
}
