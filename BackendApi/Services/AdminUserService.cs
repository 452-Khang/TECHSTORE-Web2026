using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;

namespace BackendApi.Services;

public class AdminUserService(IUserRepository userRepository)
{
    public async Task<AdminUserListDto> GetUsersAsync(
        AdminUserQueryDto query, CancellationToken cancellationToken = default)
    {
        var (items, totalCount) = await userRepository.SearchAsync(
            query.Email, query.Page, query.PageSize, cancellationToken);
        return new(items.Select(ToDto).ToList(), totalCount, query.Page, query.PageSize,
            Math.Max(1, (int)Math.Ceiling(totalCount / (double)query.PageSize)));
    }

    public async Task<AdminUserResult> SetActiveAsync(long id, bool isActive, long currentAdminId)
    {
        if (id == currentAdminId && !isActive) return new(null, "self_lock");

        var user = await userRepository.GetByIdAsync(id);
        if (user == null) return new(null, "not_found");

        user.IsActive = isActive;
        await userRepository.SaveChangesAsync();
        return new(ToDto(user), null);
    }

    private static AdminUserDto ToDto(User user) => new(
        user.Id, user.FullName, user.Email, user.Phone, user.Role, user.IsActive,
        DateTime.SpecifyKind(user.CreatedAt, DateTimeKind.Utc));
}
