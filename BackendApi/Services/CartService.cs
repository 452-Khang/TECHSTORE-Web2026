using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;

namespace BackendApi.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _repo;

    public CartService(ICartRepository repo) => _repo = repo;

    public async Task<CartResponseDto> GetCartAsync(long userId)
    {
        var items = await _repo.GetByUserAsync(userId);
        return new CartResponseDto
        {
            Items = items.Select(c => new CartItemResponseDto
            {
                ProductId = c.ProductId,
                ProductTitle = c.Product?.Name ?? string.Empty,
                ImageUrl = c.Product?.ImagePath,
                ProductSlug = c.Product?.Slug,
                IsAvailable = c.Product?.IsVisible == true && c.Product.StockQuantity > 0,
                UnitPrice = c.Product?.EffectivePrice ?? 0,
                Quantity = c.Quantity,
                Stock = c.Product?.StockQuantity ?? 0
            }).ToList()
        };
    }

    public async Task<CartResponseDto> AddAsync(long userId, long productId, int quantity)
    {
        if (quantity <= 0)
            throw new InvalidOperationException("Số lượng phải lớn hơn 0.");

        var product = await GetSellableProductAsync(productId);
        var item = await _repo.GetItemAsync(userId, productId);
        var newQuantity = (long)(item?.Quantity ?? 0) + quantity;

        if (newQuantity > 99)
            throw new InvalidOperationException("Mỗi sản phẩm được mua tối đa 99 đơn vị.");

        if (newQuantity > product.StockQuantity || newQuantity > int.MaxValue)
            throw new InvalidOperationException(
                $"Sản phẩm '{product.Name}' chỉ còn {product.StockQuantity} trong kho.");

        if (item == null)
            await _repo.AddAsync(new CartItem { UserId = userId, ProductId = productId, Quantity = quantity });
        else
            item.Quantity = (int)newQuantity;

        await _repo.SaveAsync();
        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> UpdateQuantityAsync(long userId, long productId, int quantity)
    {
        if (quantity > 99)
            throw new InvalidOperationException("Mỗi sản phẩm được mua tối đa 99 đơn vị.");
        if (quantity <= 0)
            throw new InvalidOperationException("Số lượng phải lớn hơn 0.");

        var item = await _repo.GetItemAsync(userId, productId)
            ?? throw new InvalidOperationException("Sản phẩm không có trong giỏ hàng.");
        var product = await GetSellableProductAsync(productId);

        if (quantity > product.StockQuantity)
            throw new InvalidOperationException(
                $"Sản phẩm '{product.Name}' chỉ còn {product.StockQuantity} trong kho.");

        item.Quantity = quantity;
        await _repo.SaveAsync();
        return await GetCartAsync(userId);
    }

    public async Task<CartResponseDto> RemoveAsync(long userId, long productId)
    {
        var item = await _repo.GetItemAsync(userId, productId)
            ?? throw new InvalidOperationException("Sản phẩm không có trong giỏ hàng.");
        _repo.Remove(item);
        await _repo.SaveAsync();
        return await GetCartAsync(userId);
    }

    private async Task<Product> GetSellableProductAsync(long productId)
    {
        var product = await _repo.GetProductAsync(productId);
        if (product == null || !product.IsVisible || product.IsDeleted)
            throw new InvalidOperationException("Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.");
        return product;
    }
}
