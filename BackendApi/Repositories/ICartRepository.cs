using BackendApi.Models;

namespace BackendApi.Repositories;

public interface ICartRepository
{
    Task<List<CartItem>> GetByUserAsync(long userId);
    Task<CartItem?> GetItemAsync(long userId, long productId);
    Task<Product?> GetProductAsync(long productId);
    Task AddAsync(CartItem item);
    void Remove(CartItem item);
    Task SaveAsync();
}
