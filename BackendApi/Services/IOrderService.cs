using BackendApi.DTOs;

namespace BackendApi.Services
{
    public interface IOrderService
    {
        Task<OrderResponseDto> PlaceOrderAsync(long userId, PlaceOrderRequestDto request);
    }
}