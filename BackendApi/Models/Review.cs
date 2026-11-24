using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("reviews")]
public class Review
{
    [Key, Column("id")]
    public long Id { get; set; }

    [Column("user_id")]
    public long UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public User? User { get; set; }

    [Column("product_id")]
    public long ProductId { get; set; }

    [ForeignKey(nameof(ProductId))]
    public Product? Product { get; set; }

    [Column("order_item_id")]
    public long OrderItemId { get; set; }

    [ForeignKey(nameof(OrderItemId))]
    public OrderItem? OrderItem { get; set; }

    [Range(1, 5), Column("rating")]
    public byte Rating { get; set; }

    [Column("comment", TypeName = "nvarchar(max)")]
    public string? Comment { get; set; }

    [Column("is_visible")]
    public bool IsVisible { get; set; } = true;

    [Column("is_deleted")]
    public bool IsDeleted { get; set; }

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at", TypeName = "datetime2")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
