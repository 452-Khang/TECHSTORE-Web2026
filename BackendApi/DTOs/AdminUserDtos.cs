using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public class AdminUserQueryDto
{
    [MaxLength(150)]
    public string? Email { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}

public sealed record AdminUserDto(
    long Id, string FullName, string Email, string? Phone,
    string Role, bool IsActive, DateTime CreatedAt);

public sealed record AdminUserListDto(
    IReadOnlyList<AdminUserDto> Items, int TotalCount, int Page, int PageSize, int TotalPages);

public class UpdateUserStatusDto
{
    [Required(ErrorMessage = "Vui lòng chọn trạng thái tài khoản.")]
    public bool? IsActive { get; set; }
}

public sealed record AdminUserResult(AdminUserDto? Data, string? Error);
