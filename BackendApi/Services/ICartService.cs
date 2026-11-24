using BackendApi.DTOs;

namespace BackendApi.Services;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(long userId);
    Task<CartResponseDto> AddAsync(long userId, long productId, int quantity);
    Task<CartResponseDto> UpdateQuantityAsync(long userId, long productId, int quantity);
    Task<CartResponseDto> RemoveAsync(long userId, long productId);
}
