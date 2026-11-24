using BackendApi.DTOs;

namespace BackendApi.Services;

public interface IMyOrderService
{
    Task<List<OrderResponseDto>> GetMyOrdersAsync(long userId);
    Task<OrderResponseDto?> GetMyOrderAsync(long userId, long orderId);
    Task<OrderResponseDto?> CancelAsync(long userId, long orderId);
}