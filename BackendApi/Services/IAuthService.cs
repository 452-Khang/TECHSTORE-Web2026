using BackendApi.DTOs;
using BackendApi.Models;

namespace BackendApi.Services
{
    public interface IAuthService
    {
        Task<(bool Success, string Message, User? Data)> RegisterAsync(RegisterRequestDto dto);
        Task<(bool Success, string Message, LoginResponseDto? Data)> LoginAsync(LoginRequestDto dto);
        void Logout(string jti, DateTime expiresAtUtc);
        Task<(bool Success, string Message, ProfileDto? Data)> GetProfileAsync(int userId);
        Task<(bool Success, string Message, ProfileDto? Data)> UpdateProfileAsync(int userId, UpdateProfileDto dto);
        Task<(bool Success, string Message)> ChangePasswordAsync(int userId, ChangePasswordDto dto);
    }
}