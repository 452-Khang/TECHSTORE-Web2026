using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/coupons")]
public sealed class CouponsController(CouponService service) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("check")]
    public async Task<IActionResult> Check([FromBody] CheckCouponRequest request,
        CancellationToken cancellationToken)
    {
        var result = await service.CheckAsync(request, cancellationToken);
        return result.Error switch
        {
            null => Ok(result.Data),
            "invalid_coupon" => BadRequest(new { message = "Mã giảm giá không hợp lệ hoặc không còn kích hoạt." }),
            "coupon_expired" => BadRequest(new { message = "Mã giảm giá chưa bắt đầu hoặc đã hết hạn." }),
            "min_order_amount" => BadRequest(new { message = "Giá trị đơn hàng chưa đủ điều kiện của mã." }),
            "usage_limit" => BadRequest(new { message = "Mã giảm giá đã hết lượt sử dụng." }),
            _ => StatusCode(500, new { message = "Không thể kiểm tra mã giảm giá." })
        };
    }
}
