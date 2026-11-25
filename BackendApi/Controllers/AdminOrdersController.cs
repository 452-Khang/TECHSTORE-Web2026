using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/admin/orders")]
[Authorize(Roles = "admin")]
public class AdminOrdersController : ControllerBase
{
    private readonly IAdminOrderService _service;

    public AdminOrdersController(IAdminOrderService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? status, [FromQuery] string? q,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        => Ok(new { success = true, data = await _service.GetOrdersAsync(status, q, page, pageSize) });

    [HttpGet("summary")]
    public async Task<IActionResult> Summary()
        => Ok(new { success = true, data = await _service.GetSummaryAsync() });

    [HttpPut("{id:long}/status")]
    public async Task<IActionResult> UpdateStatus(long id, [FromBody] UpdateOrderStatusRequestDto request)
    {
        try
        {
            var order = await _service.UpdateStatusAsync(id, request.Status);
            return order == null
                ? NotFound(new { success = false, message = "Không tìm thấy đơn hàng." })
                : Ok(new { success = true, data = order });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpPut("{id:long}/cod-payment")]
    public async Task<IActionResult> ConfirmCodPayment(long id)
    {
        try
        {
            var order = await _service.ConfirmCodPaymentAsync(id);
            return order == null
                ? NotFound(new { success = false, message = "Không tìm thấy đơn hàng." })
                : Ok(new { success = true, data = order });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }
}
