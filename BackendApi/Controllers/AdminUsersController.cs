using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = "admin")]
public class AdminUsersController : ControllerBase
{
    private readonly IAdminUserService _service;

    public AdminUsersController(IAdminUserService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? keyword,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        => Ok(new { success = true, data = await _service.ListAsync(keyword, page, pageSize) });

    [HttpPatch("{id:int}/lock")]
    public async Task<IActionResult> SetLock(int id, [FromBody] LockUserRequestDto request)
    {
        try
        {
            var user = await _service.SetLockedAsync(id, request.IsLocked);
            return user == null
                ? NotFound(new { success = false, message = "Không tìm thấy người dùng." })
                : Ok(new { success = true, data = user });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }
}

public sealed class LockUserRequestDto
{
    public bool IsLocked { get; init; }
}
