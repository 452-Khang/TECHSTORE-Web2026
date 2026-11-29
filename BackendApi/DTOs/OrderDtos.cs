using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs
{
    public class PlaceOrderRequestDto
    {
        [Required(ErrorMessage = "Tên người nhận không được để trống.")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "Tên người nhận phải từ 2 đến 100 ký tự.")]
        public string ReceiverName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Số điện thoại người nhận không được để trống.")]
        [MaxLength(20)]
        [RegularExpression(@"^(0[35789][0-9]{8}|\+84[35789][0-9]{8})$", ErrorMessage = "Số điện thoại di động Việt Nam chưa hợp lệ.")]
        public string ReceiverPhone { get; set; } = string.Empty;

        [Required(ErrorMessage = "Địa chỉ giao hàng không được để trống.")]
        [StringLength(255, MinimumLength = 10, ErrorMessage = "Địa chỉ giao hàng phải từ 10 đến 255 ký tự.")]
        public string ShippingAddress { get; set; } = string.Empty;

        [Required]
        [RegularExpression("^(COD|MOMO|VNPAY)$", ErrorMessage = "Phương thức thanh toán không hợp lệ.")]
        public string PaymentMethod { get; set; } = "COD";

        [MaxLength(40)]
        public string? CouponCode { get; set; }


        [Range(
            typeof(decimal),
            "0",
            "99999999999999.99",
            ParseLimitsInInvariantCulture = true,
            ErrorMessage = "Tổng tiền dự kiến không hợp lệ."
        )]
        public decimal? ExpectedTotal { get; set; }
        public decimal? ExpectedDiscount { get; set; }
    }

    public class OrderResponseDto
    {
        public long Id { get; set; }
        public string ReceiverName { get; set; } = string.Empty;
        public string ReceiverPhone { get; set; } = string.Empty;
        public string ShippingAddress { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
        public string? CouponCode { get; set; }
        public decimal Subtotal { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<OrderItemResponseDto> Items { get; set; } = new();
    }

    public class OrderItemResponseDto
    {
        public long OrderItemId { get; set; }
        public long ProductId { get; set; }
        public string ProductTitle { get; set; } = string.Empty;
        public string? ProductSlug { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal SubTotal => Quantity * UnitPrice;
    }
}
