using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Authorize(Roles = "admin")]
[Route("api/admin/coupons")]
public sealed class AdminCouponsController(CouponService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        Ok(await service.GetAllAsync(cancellationToken));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCouponRequest request,
        CancellationToken cancellationToken)
    {
        var result = await service.CreateAsync(request, cancellationToken);
        return result.Error == null ? Created($"/api/admin/coupons/{result.Data!.Id}", result.Data)
            : CouponError(result.Error);
    }

    [HttpPut("{id:long:min(1)}")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateCouponRequest request,
        CancellationToken cancellationToken)
    {
        var result = await service.UpdateAsync(id, request, cancellationToken);
        return result.Error == null ? Ok(result.Data) : CouponError(result.Error);
    }

    [HttpDelete("{id:long:min(1)}")]
    public async Task<IActionResult> Delete(long id, CancellationToken cancellationToken)
    {
        var error = await service.DeleteAsync(id, cancellationToken);
        return error == null ? NoContent() : CouponError(error);
    }

    private IActionResult CouponError(string error) => error switch
    {
        "duplicate_code" => Conflict(new { message = "Mã giảm giá đã tồn tại." }),
        "invalid_dates" => BadRequest(new { message = "Thời gian kết thúc phải sau thời gian bắt đầu." }),
        "not_found" => NotFound(new { message = "Không tìm thấy mã giảm giá." }),
        _ => StatusCode(500, new { message = "Không thể xử lý mã giảm giá." })
    };
}
