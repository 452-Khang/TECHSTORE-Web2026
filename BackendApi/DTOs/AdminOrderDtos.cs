using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public class AdminOrderDto
{
    public long Id { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string ReceiverName { get; set; } = string.Empty;
    public string ReceiverPhone { get; set; } = string.Empty;
    public string ShippingAddress { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<OrderItemResponseDto> Items { get; set; } = new();
}

public class AdminOrderPageDto
{
    public List<AdminOrderDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}

public class AdminOrderSummaryDto
{
    public int TotalOrders { get; set; }
    public int Pending { get; set; }
    public int Shipping { get; set; }
    public decimal Revenue { get; set; }
}

public class UpdateOrderStatusRequestDto
{
    [Required(ErrorMessage = "Trạng thái không được để trống.")]
    [RegularExpression("^(confirmed|shipping|completed|cancelled)$", ErrorMessage = "Trạng thái mới không hợp lệ.")]
    public string Status { get; set; } = string.Empty;
}
