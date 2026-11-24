using System.Security.Claims;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = "admin")]
public class AdminUsersController(AdminUserService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetUsers(
        [FromQuery] AdminUserQueryDto query, CancellationToken cancellationToken) =>
        Ok(await service.GetUsersAsync(query, cancellationToken));

    [HttpPatch("{id:long:min(1)}/status")]
    public async Task<IActionResult> SetStatus(long id, [FromBody] UpdateUserStatusDto request)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentAdminId))
            return Unauthorized(new { message = "Phiên đăng nhập không hợp lệ." });

        var result = await service.SetActiveAsync(id, request.IsActive!.Value, currentAdminId);
        return result.Error switch
        {
            "self_lock" => BadRequest(new { message = "Bạn không thể tự khóa tài khoản đang đăng nhập." }),
            "not_found" => NotFound(new { message = "Không tìm thấy người dùng." }),
            null => Ok(result.Data),
            _ => StatusCode(500, new { message = "Không thể cập nhật trạng thái tài khoản." })
        };
    }
}
