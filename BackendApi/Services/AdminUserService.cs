using BackendApi.Data;
using BackendApi.DTOs;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public class AdminUserService : IAdminUserService
{
    private readonly AppDbContext _context;

    public AdminUserService(AppDbContext context) => _context = context;

    public async Task<AdminUserPageDto> ListAsync(string? keyword, int page, int pageSize)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 20);

        var query = _context.Users.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var term = keyword.Trim().ToLower();
            query = query.Where(u => u.Email.ToLower().Contains(term));
        }

        var total = await query.CountAsync();
        var users = await query
            .OrderByDescending(u => u.CreatedAt).ThenByDescending(u => u.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new AdminUserPageDto
        {
            Items = users.Select(u => new AdminUserDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                Phone = u.Phone,
                Role = u.Role,
                IsLocked = u.Role.Equals("locked", StringComparison.OrdinalIgnoreCase),
                CreatedAt = u.CreatedAt
            }).ToList(),
            TotalCount = total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<AdminUserDto?> SetLockedAsync(int id, bool isLocked)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null) return null;
        if (user.Role.Equals("admin", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Không thể khóa tài khoản quản trị viên.");

        user.Role = isLocked ? "locked" : "customer";
        await _context.SaveChangesAsync();

        return new AdminUserDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Role = user.Role,
            IsLocked = isLocked,
            CreatedAt = user.CreatedAt
        };
    }
}
