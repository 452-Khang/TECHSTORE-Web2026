using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("products")]
public class Product
{
    [Key, Column("id")]
    public long Id { get; set; }

    [Column("category_id")]
    public long CategoryId { get; set; }

    [ForeignKey(nameof(CategoryId))]
    public Category? Category { get; set; }

    [Required, MaxLength(200), Column("name", TypeName = "nvarchar(200)")]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(220), Column("slug", TypeName = "nvarchar(220)")]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(100), Column("brand", TypeName = "nvarchar(100)")]
    public string? Brand { get; set; }

    [Column("description", TypeName = "nvarchar(max)")]
    public string? Description { get; set; }

    // SQL Server stores JSON as Unicode text, validated with ISJSON in AppDbContext.
    [Column("specifications", TypeName = "nvarchar(max)")]
    public string? Specifications { get; set; }

    [Column("price", TypeName = "decimal(12,2)")]
    public decimal Price { get; set; }

    [Column("sale_price", TypeName = "decimal(12,2)")]
    public decimal? SalePrice { get; set; }

    // bigint + CHECK represents the full MySQL INT UNSIGNED range on SQL Server.
    [Column("stock_quantity")]
    public long StockQuantity { get; set; }

    [MaxLength(500), Column("image_path", TypeName = "nvarchar(500)")]
    public string? ImagePath { get; set; }

    [Column("is_visible")]
    public bool IsVisible { get; set; } = true;

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at", TypeName = "datetime2")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [NotMapped]
    public decimal EffectivePrice => SalePrice ?? Price;
}
