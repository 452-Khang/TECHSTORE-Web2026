using BackendApi.Models;

namespace BackendApi.Repositories
{
    public interface IUserRepository : IBaseRepository<User>
    {
        Task<User?> GetByEmailAsync(string email);
        Task<bool> EmailExistsAsync(string email);
        Task<(List<User> Items, int TotalCount)> SearchAsync(
            string? email, int page, int pageSize, CancellationToken cancellationToken = default);
    }
}
