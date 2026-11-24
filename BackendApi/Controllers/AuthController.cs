using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        // 0. CẤP CSRF TOKEN CHO FORM (Đăng nhập / Đặt hàng)
        [HttpGet("csrf-token")]
        public IActionResult GetCsrfToken([FromServices] IAntiforgery antiforgery)
        {
            var tokens = antiforgery.GetAndStoreTokens(HttpContext);
            return Ok(new { csrfToken = tokens.RequestToken });
        }

        // 1. ĐĂNG KÝ
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Where(x => x.Value?.Errors.Count > 0)
                    .ToDictionary(
                        kvp => kvp.Key,
                        kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
                    );

                return BadRequest(new
                {
                    success = false,
                    message = "Dữ liệu đăng ký không hợp lệ.",
                    errors
                });
            }

            var result = await _authService.RegisterAsync(dto);
            if (!result.Success)
            {
                return BadRequest(new
                {
                    success = false,
                    message = result.Message
                });
            }

            return Ok(new
            {
                success = true,
                message = result.Message,
                user = new
                {
                    result.Data!.Id,
                    result.Data.FullName,
                    result.Data.Email,
                    result.Data.Phone,
                    result.Data.Address,
                    result.Data.Role,
                    result.Data.CreatedAt
                }
            });
        }

        // 2. ĐĂNG NHẬP
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
        {
            var result = await _authService.LoginAsync(dto);
            if (!result.Success)
            {
                return Unauthorized(new { message = result.Message });
            }

            return Ok(result.Data);
        }

        // 3. ĐĂNG XUẤT
        [Authorize]
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            var jti = User.FindFirst(JwtRegisteredClaimNames.Jti)?.Value;
            var expValue = User.FindFirst(JwtRegisteredClaimNames.Exp)?.Value;

            if (!string.IsNullOrEmpty(jti) && long.TryParse(expValue, out var expUnix))
            {
                var expiresAtUtc = DateTimeOffset.FromUnixTimeSeconds(expUnix).UtcDateTime;
                _authService.Logout(jti, expiresAtUtc);
            }

            return Ok(new { message = "Đăng xuất thành công!" });
        }

        // 4. PHÂN QUYỀN TRANG QUẢN TRỊ /admin
        [Authorize(Roles = "admin")]
        [HttpGet("/api/admin/dashboard")]
        public IActionResult GetAdminDashboard()
        {
            return Ok(new
            {
                message = "Chào mừng Admin đến với trang quản trị /admin!",
                adminName = User.Identity?.Name
            });
        }

        // 5. LẤY THÔNG TIN TÀI KHOẢN ĐÃ ĐĂNG NHẬP
        [Authorize]
        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            if (!TryGetUserId(out var userId)) return Unauthorized(new { message = "Phiên đăng nhập không hợp lệ." });
            var result = await _authService.GetProfileAsync(userId);
            if (!result.Success) return NotFound(new { success = false, message = result.Message });
            return Ok(new { success = true, user = result.Data });
        }

        // 6. CẬP NHẬT THÔNG TIN TÀI KHOẢN
        [Authorize]
        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Where(x => x.Value?.Errors.Count > 0)
                    .ToDictionary(
                        kvp => kvp.Key,
                        kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
                    );

                return BadRequest(new
                {
                    success = false,
                    message = "Thông tin hồ sơ chưa hợp lệ.",
                    errors
                });
            }

            if (!TryGetUserId(out var userId)) return Unauthorized(new { message = "Phiên đăng nhập không hợp lệ." });
            var result = await _authService.UpdateProfileAsync(userId, dto);
            if (!result.Success) return NotFound(new { success = false, message = result.Message });
            return Ok(new { success = true, message = result.Message, user = result.Data });
        }

        // 7. ĐỔI MẬT KHẨU
        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState
                    .Where(x => x.Value?.Errors.Count > 0)
                    .ToDictionary(
                        kvp => kvp.Key,
                        kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
                    );

                return BadRequest(new
                {
                    success = false,
                    message = "Thông tin mật khẩu chưa hợp lệ.",
                    errors
                });
            }

            if (!TryGetUserId(out var userId)) return Unauthorized(new { message = "Phiên đăng nhập không hợp lệ." });
            var result = await _authService.ChangePasswordAsync(userId, dto);
            if (!result.Success) return BadRequest(new { success = false, message = result.Message });
            return Ok(new { success = true, message = result.Message });
        }

        private bool TryGetUserId(out long userId)
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);
            return long.TryParse(value, out userId);
        }
    }
}