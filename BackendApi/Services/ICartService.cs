using BackendApi.DTOs;

namespace BackendApi.Services;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(int userId);
    Task<CartResponseDto> AddAsync(int userId, int productId, int quantity);
    Task<CartResponseDto> UpdateQuantityAsync(int userId, int productId, int quantity);
    Task<CartResponseDto> RemoveAsync(int userId, int productId);
}