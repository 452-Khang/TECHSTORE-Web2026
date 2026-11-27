using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Authorize(Roles = "admin")]
[Route("api/admin/reviews")]
public sealed class AdminReviewsController(AdminReviewService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetReviews([FromQuery] AdminReviewQuery query, CancellationToken ct) =>
        Ok(await service.GetReviewsAsync(query, ct));

    [HttpGet("products")]
    public async Task<IActionResult> GetProducts([FromQuery] AdminReviewProductQuery query, CancellationToken ct) =>
        Ok(await service.GetProductsAsync(query, ct));

    [HttpPatch("{id:long:min(1)}/visibility")]
    public async Task<IActionResult> SetVisibility(long id, AdminReviewVisibilityRequest request, CancellationToken ct)
    {
        var review = await service.SetVisibilityAsync(id, request.IsVisible!.Value, ct);
        return review == null ? NotFound(new { message = "Không tìm thấy đánh giá." }) : Ok(review);
    }

    [HttpDelete("{id:long:min(1)}")]
    public async Task<IActionResult> Delete(long id, CancellationToken ct) =>
        await service.DeleteAsync(id, ct) ? NoContent() : NotFound(new { message = "Không tìm thấy đánh giá." });
}
