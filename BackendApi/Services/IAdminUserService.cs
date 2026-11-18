using BackendApi.DTOs;

namespace BackendApi.Services;

public interface IAdminUserService
{
    Task<AdminUserPageDto> ListAsync(string? keyword, int page, int pageSize);
    Task<AdminUserDto?> SetLockedAsync(int id, bool isLocked);
}
