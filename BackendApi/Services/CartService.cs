using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;

namespace BackendApi.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _repo;

    public CartService(ICartRepository repo) => _repo = repo;

    public async Task<CartResponseDto> GetCartAsync(int userId)
    {
        var items = await _repo.GetByUserAsync(userId);
        return new CartResponseDto
        {
            Items = items.Select(c => new CartItemResponseDto
            {
                ProductId = c.ProductId,
                ProductTitle = c.Product?.Title ?? string.Empty,
                ImageUrl = c.Product?.ImageUrl,
                UnitPrice = c.Product?.Price ?? 0,
                Quantity = c.Quantity,
                Stock = c.Product?.Stock ?? 0
            }).ToList()
        };
    }

    public async Task<CartResponseDto> AddAsync(int userId, int productId, int quantity)
    {
        if (quantity <= 0)
            throw new InvalidOperationException("Số lượng phải lớn hơn 0.");

        var product = await GetSellableProductAsync(productId);
        var item = await _repo.GetItemAsync(userId, productId);
        var newQuantity = (item?.Quantity ?? 0) + quantity;

        if (newQuantity > product.Stock)
            throw new InvalidOperationException(
                $"Sản phẩm '{product.Title}' chỉ còn {product.Stock} trong kho.");

        if (item == null)
            await _repo.AddAsync(new CartItem { UserId = userId, ProductId = productId, Quantity = quantity });
        else
            item.Quantity = newQuantity;

        await _repo.SaveAsync();
        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> UpdateQuantityAsync(int userId, int productId, int quantity)
    {
        if (quantity <= 0)
            throw new InvalidOperationException("Số lượng phải lớn hơn 0.");

        var item = await _repo.GetItemAsync(userId, productId)
            ?? throw new InvalidOperationException("Sản phẩm không có trong giỏ hàng.");
        var product = await GetSellableProductAsync(productId);

        if (quantity > product.Stock)
            throw new InvalidOperationException(
                $"Sản phẩm '{product.Title}' chỉ còn {product.Stock} trong kho.");

        item.Quantity = quantity;
        await _repo.SaveAsync();
        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> RemoveAsync(int userId, int productId)
    {
        var item = await _repo.GetItemAsync(userId, productId)
            ?? throw new InvalidOperationException("Sản phẩm không có trong giỏ hàng.");
        _repo.Remove(item);
        await _repo.SaveAsync();
        return await GetCartAsync(userId);
    }

    private async Task<Product> GetSellableProductAsync(int productId)
    {
        var product = await _repo.GetProductAsync(productId);
        if (product == null || !product.IsActive)
            throw new InvalidOperationException("Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.");
        return product;
    }
}