using BackendApi.Models;

namespace BackendApi.Repositories;

public interface ICartRepository
{
    Task<List<CartItem>> GetByUserAsync(int userId);
    Task<CartItem?> GetItemAsync(int userId, int productId);
    Task<Product?> GetProductAsync(int productId);
    Task AddAsync(CartItem item);
    void Remove(CartItem item);
    Task SaveAsync();
}