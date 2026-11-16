<<<<<<< HEAD
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("orders")]
public class Order
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public User? User { get; set; }

    [Required, MaxLength(100)]
    [Column("receiver_name", TypeName = "nvarchar(100)")]
    public string ReceiverName { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    [Column("receiver_phone", TypeName = "nvarchar(20)")]
    public string ReceiverPhone { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    [Column("shipping_address", TypeName = "nvarchar(255)")]
    public string ShippingAddress { get; set; } = string.Empty;

    // pending, confirmed, shipping, completed, cancelled
    [Required, MaxLength(20)]
    [Column("status", TypeName = "nvarchar(20)")]
    public string Status { get; set; } = "pending";

    // COD, BANKING, MOMO, VNPAY (tối đa 10 ký tự theo ERD)
    [Required, MaxLength(10)]
    [Column("payment_method", TypeName = "nvarchar(10)")]
    public string PaymentMethod { get; set; } = "COD";

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
=======
namespace BackendApi.Models;

public class Order
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public string ReceiverName { get; set; } = string.Empty;
    public string ReceiverPhone { get; set; } = string.Empty;
    public string ShippingAddress { get; set; } = string.Empty;
    // ChoXacNhan | DangGiao | HoanThanh | DaHuy
    public string Status { get; set; } = "ChoXacNhan";
    public decimal TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8
