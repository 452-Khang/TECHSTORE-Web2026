namespace BackendApi.DTOs;

public sealed class AdminUserDto
{
    public int Id { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string? Phone { get; init; }
    public string Role { get; init; } = string.Empty;
    public bool IsLocked { get; init; }
    public DateTime CreatedAt { get; init; }
}

public sealed class AdminUserPageDto
{
    public IReadOnlyList<AdminUserDto> Items { get; init; } = [];
    public int TotalCount { get; init; }
    public int Page { get; init; }
    public int PageSize { get; init; }
}
