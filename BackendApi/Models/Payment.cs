using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("payments")]
public class Payment
{
    [Key, Column("id")]
    public long Id { get; set; }

    [Column("order_id")]
    public long OrderId { get; set; }

    [ForeignKey(nameof(OrderId))]
    public Order? Order { get; set; }

    [Required, MaxLength(10), Column("provider", TypeName = "nvarchar(10)")]
    public string Provider { get; set; } = "VNPAY";

    [Column("amount")]
    public long Amount { get; set; }

    [Required, MaxLength(10), Column("status", TypeName = "nvarchar(10)")]
    public string Status { get; set; } = "pending";

    [MaxLength(100), Column("gateway_request_id", TypeName = "nvarchar(100)")]
    public string? GatewayRequestId { get; set; }

    [MaxLength(100), Column("gateway_transaction_id", TypeName = "nvarchar(100)")]
    public string? GatewayTransactionId { get; set; }

    [Column("paid_at", TypeName = "datetime2")]
    public DateTime? PaidAt { get; set; }

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at", TypeName = "datetime2")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
