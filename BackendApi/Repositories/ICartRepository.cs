using BackendApi.Models;

namespace BackendApi.Repositories;

public interface ICartRepository
{
    Task<List<CartItem>> GetByUserAsync(int userId);
    Task<CartItem?> GetItemAsync(int userId, long productId);
    Task<Product?> GetProductAsync(long productId);
    Task AddAsync(CartItem item);
    void Remove(CartItem item);
    Task SaveAsync();
}
