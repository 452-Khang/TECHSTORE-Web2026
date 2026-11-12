using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;

namespace BackendApi.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;

        public AuthService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<(bool Success, string Message, User? Data)> RegisterAsync(RegisterRequestDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();

            // 1. Kiểm tra email trùng
            if (await _userRepository.EmailExistsAsync(normalizedEmail))
            {
                return (false, "Email này đã được sử dụng. Vui lòng chọn email khác.", null);
            }

            // 2. Băm mật khẩu an toàn bằng BCrypt (tuyệt đối không dùng MD5/SHA1)
            string passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            // 3. Khởi tạo entity khớp đúng các cột của bảng users
            var newUser = new User
            {
                FullName = dto.FullName.Trim(),
                Email = normalizedEmail,
                PasswordHash = passwordHash,
                Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim(),
                Role = "Customer",
                CreatedAt = DateTime.UtcNow
            };

            await _userRepository.AddAsync(newUser);
            bool saved = await _userRepository.SaveChangesAsync();

            if (!saved)
            {
                return (false, "Đã xảy ra lỗi khi lưu tài khoản vào cơ sở dữ liệu.", null);
            }

            return (true, "Đăng ký tài khoản thành công!", newUser);
        }
    }
}