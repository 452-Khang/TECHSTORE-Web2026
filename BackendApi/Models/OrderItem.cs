using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("order_items")]
public class OrderItem
{
    [Key]
    [Column("id")]
    public long Id { get; set; }

    [Column("order_id")]
    public long OrderId { get; set; }

    [ForeignKey(nameof(OrderId))]
    public Order? Order { get; set; }

    [Column("product_id")]
    public long ProductId { get; set; }

    [ForeignKey(nameof(ProductId))]
    public Product? Product { get; set; }

    [Required, MaxLength(255)]
    [Column("product_name", TypeName = "nvarchar(255)")]
    public string ProductName { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    [Column("sku_snapshot", TypeName = "nvarchar(50)")]
    public string SkuSnapshot { get; set; } = string.Empty;

    [Column("quantity")]
    public int Quantity { get; set; }

    [Column("original_unit_price")]
    public decimal OriginalUnitPrice { get; set; }

    [Column("unit_price")]
    public decimal UnitPrice { get; set; }

    [Column("line_total")]
    public decimal LineTotal { get; set; }

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
