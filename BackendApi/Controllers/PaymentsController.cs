using System.Security.Claims;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/payments")]
public sealed class PaymentsController(PaymentService service, MomoPaymentService momo, VnpayStatusService vnpayStatus) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("methods")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public IActionResult Methods() => Ok(new
    {
        vnpay = service.IsVnpayAvailable, minimumVnpayAmount = PaymentService.MinimumVnpayAmount,
        momo = momo.IsAvailable, minimumMomoAmount = MomoPaymentService.MinimumAmount,
        maximumMomoAmount = MomoPaymentService.MaximumAmount
    });

    [Authorize(Roles = "customer,Customer")]
    [HttpPost("create-url")]
    public async Task<IActionResult> CreateUrl([FromBody] CreatePaymentRequest request,
        CancellationToken cancellationToken)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            return Unauthorized();
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1";
        var result = await service.CreateVnpayUrlAsync(userId, request.OrderId, ipAddress, cancellationToken);
        return result.Error switch
        {
            null => Ok(result.Data),
            "order_not_found" => NotFound(new { message = "Không tìm thấy đơn hàng của bạn." }),
            "not_payable" => BadRequest(new { message = "Đơn hàng hiện không thể thanh toán qua VNPAY." }),
            "amount_too_small" => BadRequest(new { message = "VNPAY yêu cầu thanh toán tối thiểu 5.000 ₫." }),
            "awaiting_confirmation" => Conflict(new { message = "Đang chờ VNPAY xác nhận giao dịch trước. Vui lòng kiểm tra lại sau." }),
            "unavailable" => StatusCode(503, new { message = "VNPAY hiện chưa khả dụng." }),
            _ => StatusCode(500, new { message = "Không thể tạo liên kết thanh toán." })
        };
    }

    [Authorize(Roles = "customer,Customer")]
    [HttpPost("vnpay/status")]
    public async Task<IActionResult> RefreshVnpayStatus(CreatePaymentRequest request, CancellationToken ct)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)) return Unauthorized();
        var error = await vnpayStatus.RefreshAsync(userId, request.OrderId,
            HttpContext.Connection.LocalIpAddress?.ToString() ?? "127.0.0.1", ct);
        return error switch
        {
            null => Ok(new { refreshed = true }),
            "order_not_found" => NotFound(new { message = "Không tìm thấy đơn hàng của bạn." }),
            "not_payable" => BadRequest(new { message = "Đơn hàng không thanh toán qua VNPAY." }),
            "unavailable" => StatusCode(503, new { message = "VNPAY hiện chưa khả dụng." }),
            "awaiting_confirmation" => Conflict(new { message = "Giao dịch vẫn đang chờ VNPAY xác nhận." }),
            _ => StatusCode(502, new { message = "Chưa thể xác minh giao dịch VNPAY. Vui lòng kiểm tra lại sau." })
        };
    }

    [Authorize(Roles = "customer,Customer")]
    [HttpPost("momo/create-url")]
    public async Task<IActionResult> CreateMomoUrl(CreatePaymentRequest request, CancellationToken ct)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            return Unauthorized();
        var result = await momo.CreateUrlAsync(userId, request.OrderId, ct);
        return result.Error == null ? Ok(result.Data) : MomoError(result.Error);
    }

    [Authorize(Roles = "customer,Customer")]
    [HttpPost("momo/status")]
    public async Task<IActionResult> RefreshMomoStatus(CreatePaymentRequest request, CancellationToken ct)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            return Unauthorized();
        var error = await momo.RefreshStatusAsync(userId, request.OrderId, ct);
        return error == null ? Ok(new { refreshed = true }) : MomoError(error);
    }

    [AllowAnonymous]
    [HttpPost("momo-ipn")]
    public async Task<IActionResult> MomoIpn(MomoNotification notification, CancellationToken ct) =>
        await momo.HandleNotificationAsync(notification, ct) ? NoContent() : BadRequest();

    private IActionResult MomoError(string error) => error switch
    {
        "order_not_found" => NotFound(new { message = "Không tìm thấy đơn hàng của bạn." }),
        "not_payable" => BadRequest(new { message = "Đơn hàng hiện không thể thanh toán qua MoMo." }),
        "invalid_amount" => BadRequest(new { message = "MoMo hỗ trợ đơn từ 1.000 ₫ đến 50.000.000 ₫." }),
        "awaiting_confirmation" => Conflict(new { message = "Đang chờ MoMo xác nhận giao dịch. Vui lòng kiểm tra trạng thái trong chi tiết đơn." }),
        "unavailable" => StatusCode(503, new { message = "MoMo hiện chưa khả dụng." }),
        _ => StatusCode(502, new { message = "Chưa nhận được phản hồi hợp lệ từ MoMo. Vui lòng kiểm tra trạng thái giao dịch hoặc thử lại." })
    };

    [AllowAnonymous]
    [HttpGet("vnpay-return")]
    public async Task<IActionResult> VnpayReturn(CancellationToken cancellationToken)
    {
        var result = await service.HandleVnpayCallbackAsync(Request.Query, false, cancellationToken);
        return Redirect(service.GetStorefrontReturnUrl(result.OrderId));
    }

    [AllowAnonymous]
    [HttpGet("vnpay-ipn")]
    public async Task<IActionResult> VnpayIpn(CancellationToken cancellationToken)
    {
        var result = await service.HandleVnpayCallbackAsync(Request.Query, true, cancellationToken);
        var message = result.Code switch
        {
            "00" => "Confirm Success",
            "01" => "Order not found",
            "02" => "Order already confirmed",
            "04" => "Invalid amount",
            "97" => "Invalid signature",
            _ => "Unknown error"
        };
        return Ok(new Dictionary<string, string> { ["RspCode"] = result.Code, ["Message"] = message });
    }
}
