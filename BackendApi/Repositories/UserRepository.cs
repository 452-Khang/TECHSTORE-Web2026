using BackendApi.Data;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Repositories
{
    public class UserRepository : BaseRepository<User>, IUserRepository
    {
        public UserRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            var normalizedEmail = email.Trim().ToLower();
            return await _dbSet.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail);
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            var normalizedEmail = email.Trim().ToLower();
            return await _dbSet.AnyAsync(u => u.Email.ToLower() == normalizedEmail);
        }

        public async Task<(List<User> Items, int TotalCount)> SearchAsync(
            string? email, int page, int pageSize, CancellationToken cancellationToken = default)
        {
            var query = _dbSet.AsNoTracking();
            if (!string.IsNullOrWhiteSpace(email))
            {
                var normalizedEmail = email.Trim().ToLowerInvariant();
                query = query.Where(u => u.Email.ToLower().Contains(normalizedEmail));
            }

            var totalCount = await query.CountAsync(cancellationToken);
            // Clamp before calculating the offset to avoid overflow for an out-of-range page.
            var lastPage = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
            var skip = page > lastPage ? totalCount : (page - 1) * pageSize;
            var items = await query.OrderByDescending(u => u.CreatedAt).ThenByDescending(u => u.Id)
                .Skip(skip).Take(pageSize).ToListAsync(cancellationToken);
            return (items, totalCount);
        }
    }
}
