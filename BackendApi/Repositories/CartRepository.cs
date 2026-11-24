using BackendApi.Data;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Repositories;

public class CartRepository : ICartRepository
{
    private readonly AppDbContext _db;

    public CartRepository(AppDbContext db) => _db = db;

    public Task<List<CartItem>> GetByUserAsync(long userId) =>
        _db.CartItems.Include(c => c.Product)
            .Where(c => c.UserId == userId)
            .OrderBy(c => c.Id)
            .ToListAsync();

    public Task<CartItem?> GetItemAsync(long userId, long productId) =>
        _db.CartItems.FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == productId);

    public Task<Product?> GetProductAsync(long productId) =>
        _db.Products.FirstOrDefaultAsync(p => p.Id == productId);

    public async Task AddAsync(CartItem item) => await _db.CartItems.AddAsync(item);

    public void Remove(CartItem item) => _db.CartItems.Remove(item);

    public Task SaveAsync() => _db.SaveChangesAsync();
}
