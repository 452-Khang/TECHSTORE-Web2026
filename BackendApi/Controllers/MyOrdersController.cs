using System.Security.Claims;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/my-orders")]
[Authorize]
public class MyOrdersController : ControllerBase
{
    private readonly IMyOrderService _service;

    public MyOrdersController(IMyOrderService service) => _service = service;

    private int? CurrentUserId()
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return int.TryParse(claim, out var id) ? id : null;
    }

    private static object NotFoundBody => new { success = false, message = "Không tìm thấy đơn hàng." };

    [HttpGet]
    public async Task<IActionResult> List()
    {
        if (CurrentUserId() is not int userId) return Unauthorized();
        return Ok(new { success = true, data = await _service.GetMyOrdersAsync(userId) });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Detail(int id)
    {
        if (CurrentUserId() is not int userId) return Unauthorized();
        var order = await _service.GetMyOrderAsync(userId, id);
        return order == null ? NotFound(NotFoundBody) : Ok(new { success = true, data = order });
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        if (CurrentUserId() is not int userId) return Unauthorized();
        try
        {
            var order = await _service.CancelAsync(userId, id);
            return order == null ? NotFound(NotFoundBody) : Ok(new { success = true, data = order });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }
}