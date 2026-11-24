using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.IdentityModel.Tokens;

namespace BackendApi.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly IConfiguration _configuration;
        private readonly IMemoryCache _cache;

        public AuthService(
            IUserRepository userRepository,
            IConfiguration configuration,
            IMemoryCache cache)
        {
            _userRepository = userRepository;
            _configuration = configuration;
            _cache = cache;
        }

        public async Task<(bool Success, string Message, User? Data)> RegisterAsync(RegisterRequestDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLower();
            if (await _userRepository.EmailExistsAsync(normalizedEmail))
            {
                return (false, "Email này đã được sử dụng. Vui lòng chọn email khác.", null);
            }

            var user = new User
            {
                FullName = dto.FullName.Trim(),
                Email = normalizedEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim(),
                Role = "customer",
                CreatedAt = DateTime.UtcNow
            };

            await _userRepository.AddAsync(user);
            await _userRepository.SaveChangesAsync();

            return (true, "Đăng ký tài khoản thành công!", user);
        }

        public async Task<(bool Success, string Message, LoginResponseDto? Data)> LoginAsync(LoginRequestDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLower();
            var user = await _userRepository.GetByEmailAsync(normalizedEmail);

            // Bảo mật TM-04: Gộp chung thông báo lỗi sai email và sai mật khẩu để chống dò tài khoản
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            {
                return (false, "Email hoặc mật khẩu không chính xác.", null);
            }

            if (!user.IsActive || user.Role.Equals("locked", StringComparison.OrdinalIgnoreCase))
            {
                return (false, "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.", null);
            }

            var token = GenerateJwtToken(user);
            var redirectUrl = user.Role.Equals("admin", StringComparison.OrdinalIgnoreCase)
                ? "/admin"
                : "/";

            var responseData = new LoginResponseDto
            {
                Message = "Đăng nhập thành công!",
                Token = token,
                RedirectUrl = redirectUrl,
                User = new UserInfoDto
                {
                    Id = user.Id,
                    FullName = user.FullName,
                    Email = user.Email,
                    Role = user.Role,
                    Phone = user.Phone,
                    Address = user.Address
                }
            };

            return (true, "Đăng nhập thành công!", responseData);
        }

        public void Logout(string jti, DateTime expiresAtUtc)
        {
            if (!string.IsNullOrEmpty(jti) && expiresAtUtc > DateTime.UtcNow)
            {
                _cache.Set($"revoked_token_{jti}", true, expiresAtUtc);
            }
        }

        private string GenerateJwtToken(User user)
        {
            var jwtSection = _configuration.GetSection("JwtSettings");
            var secretKey = jwtSection["SecretKey"]
                ?? "TechStore2026_SuperSecretKey_JwtAuth_Minimum32Chars!";

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var expiryMinutes = int.TryParse(jwtSection["ExpiryMinutes"], out var mins) ? mins : 120;

            var token = new JwtSecurityToken(
                issuer: jwtSection["Issuer"] ?? "TechStoreBackendApi",
                audience: jwtSection["Audience"] ?? "TechStoreFrontend",
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public async Task<(bool Success, string Message, ProfileDto? Data)> GetProfileAsync(long userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
            {
                return (false, "Không tìm thấy tài khoản.", null);
            }

            return (true, "", ToProfileDto(user));
        }

        public async Task<(bool Success, string Message, ProfileDto? Data)> UpdateProfileAsync(long userId, UpdateProfileDto dto)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
            {
                return (false, "Không tìm thấy tài khoản.", null);
            }

            user.FullName = dto.FullName.Trim();
            user.Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim();
            user.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim();
            _userRepository.Update(user);
            await _userRepository.SaveChangesAsync();

            return (true, "Cập nhật hồ sơ thành công!", ToProfileDto(user));
        }

        public async Task<(bool Success, string Message)> ChangePasswordAsync(long userId, ChangePasswordDto dto)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
            {
                return (false, "Không tìm thấy tài khoản.");
            }

            if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
            {
                return (false, "Mật khẩu hiện tại không chính xác.");
            }

            if (dto.NewPassword.Length < 8)
            {
                return (false, "Mật khẩu mới phải có ít nhất 8 ký tự.");
            }

            if (dto.NewPassword != dto.ConfirmPassword)
            {
                return (false, "Mật khẩu nhập lại không khớp.");
            }

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            _userRepository.Update(user);
            await _userRepository.SaveChangesAsync();

            return (true, "Đổi mật khẩu thành công!");
        }

        private static ProfileDto ToProfileDto(User user)
        {
            return new ProfileDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Phone = user.Phone,
                Address = user.Address,
                Role = user.Role
            };
        }
    }
}
