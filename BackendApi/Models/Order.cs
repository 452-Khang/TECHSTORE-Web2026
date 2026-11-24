using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("orders")]
public class Order
{
    [Key]
    [Column("id")]
    public long Id { get; set; }

    [Column("user_id")]
    public long UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public User? User { get; set; }

    [Required, MaxLength(100)]
    [Column("receiver_name", TypeName = "nvarchar(100)")]
    public string ReceiverName { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    [Column("receiver_phone", TypeName = "nvarchar(20)")]
    public string ReceiverPhone { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    [Column("shipping_address", TypeName = "nvarchar(500)")]
    public string ShippingAddress { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    [Column("order_code", TypeName = "nvarchar(30)")]
    public string OrderCode { get; set; } = string.Empty;

    [Column("subtotal")]
    public decimal Subtotal { get; set; }

    [Column("discount_amount")]
    public decimal DiscountAmount { get; set; }

    [Column("shipping_fee")]
    public decimal ShippingFee { get; set; }

    [Column("total_amount")]
    public decimal TotalAmount { get; set; }

    [Column("coupon_id")]
    public long? CouponId { get; set; }

    [MaxLength(40)]
    [Column("coupon_code_snapshot", TypeName = "nvarchar(40)")]
    public string? CouponCodeSnapshot { get; set; }

    [Required, MaxLength(10)]
    [Column("payment_status", TypeName = "nvarchar(10)")]
    public string PaymentStatus { get; set; } = "unpaid";

    [Required]
    [Column("status")]
    public string Status { get; set; } = "pending";

    [Required, MaxLength(10)]
    [Column("payment_method", TypeName = "nvarchar(10)")]
    public string PaymentMethod { get; set; } = "COD";

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at", TypeName = "datetime2")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [Column("completed_at", TypeName = "datetime2")]
    public DateTime? CompletedAt { get; set; }

    [Column("canceled_at", TypeName = "datetime2")]
    public DateTime? CanceledAt { get; set; }

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}