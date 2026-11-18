using BackendApi.DTOs;

namespace BackendApi.Services;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(int userId);
    Task<CartResponseDto> AddAsync(int userId, long productId, int quantity);
    Task<CartResponseDto> UpdateQuantityAsync(int userId, long productId, int quantity);
    Task<CartResponseDto> RemoveAsync(int userId, long productId);
}
