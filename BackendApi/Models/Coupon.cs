using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("coupons")]
public class Coupon
{
    [Key, Column("id")]
    public long Id { get; set; }

    [Required, MaxLength(40), Column("code", TypeName = "nvarchar(40)")]
    public string Code { get; set; } = string.Empty;

    [MaxLength(255), Column("description", TypeName = "nvarchar(255)")]
    public string? Description { get; set; }

    [Required, MaxLength(10), Column("discount_type", TypeName = "nvarchar(10)")]
    public string DiscountType { get; set; } = "fixed";

    [Column("discount_value")]
    public int DiscountValue { get; set; }

    [Column("min_order_amount")]
    public long MinOrderAmount { get; set; }

    [Column("max_discount_amount")]
    public long? MaxDiscountAmount { get; set; }

    [Column("starts_at", TypeName = "datetime2")]
    public DateTime StartsAt { get; set; } = DateTime.UtcNow;

    [Column("expires_at", TypeName = "datetime2")]
    public DateTime ExpiresAt { get; set; } = DateTime.UtcNow.AddDays(30);

    [Column("usage_limit")]
    public int? UsageLimit { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("is_deleted")]
    public bool IsDeleted { get; set; }

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at", TypeName = "datetime2")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
