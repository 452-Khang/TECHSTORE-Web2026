using BackendApi.DTOs;

namespace BackendApi.Services;

public interface IMyOrderService
{
    Task<List<OrderResponseDto>> GetMyOrdersAsync(int userId);
    Task<OrderResponseDto?> GetMyOrderAsync(int userId, int orderId);
    Task<OrderResponseDto?> CancelAsync(int userId, int orderId);
}