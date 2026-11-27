using BackendApi.DTOs;

namespace BackendApi.Services;

public interface IAdminOrderService
{
    Task<AdminOrderPageDto> GetOrdersAsync(string? status, string? q, int page, int pageSize);
    Task<AdminOrderSummaryDto> GetSummaryAsync();
    Task<AdminOrderDto?> UpdateStatusAsync(long orderId, string newStatus);
    Task<AdminOrderDto?> ConfirmCodPaymentAsync(long orderId);
}
