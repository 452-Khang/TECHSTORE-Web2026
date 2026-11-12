using BackendApi.DTOs;
using BackendApi.Models;

namespace BackendApi.Services
{
    public interface IAuthService
    {
        Task<(bool Success, string Message, User? Data)> RegisterAsync(RegisterRequestDto dto);
    }
}