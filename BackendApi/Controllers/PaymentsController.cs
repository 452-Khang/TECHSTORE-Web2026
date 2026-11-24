using System.Security.Claims;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/payments")]
public sealed class PaymentsController(PaymentService service) : ControllerBase
{
    [Authorize]
    [HttpPost("create-url")]
    public async Task<IActionResult> CreateUrl([FromBody] CreatePaymentRequest request,
        CancellationToken cancellationToken)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            return Unauthorized();
        var result = await service.CreateVnpayUrlAsync(userId, request.OrderId, Request, cancellationToken);
        return result.Error switch
        {
            null => Ok(result.Data),
            "order_not_found" => NotFound(new { message = "Không tìm thấy đơn hàng của bạn." }),
            "already_paid" => BadRequest(new { message = "Đơn hàng đã thanh toán hoặc không thể thanh toán." }),
            _ => StatusCode(500, new { message = "Không thể tạo liên kết thanh toán." })
        };
    }

    [AllowAnonymous]
    [HttpGet("vnpay-return")]
    public async Task<IActionResult> VnpayReturn(CancellationToken cancellationToken)
    {
        var result = await service.HandleVnpayReturnAsync(Request.Query, cancellationToken);
        return result.Error == null
            ? Ok(result.Data)
            : BadRequest(result.Data);
    }
}
