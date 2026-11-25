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

    [Required, MaxLength(255), Column("name", TypeName = "nvarchar(255)")]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(300), Column("slug", TypeName = "nvarchar(300)")]
    public string Slug { get; set; } = string.Empty;

    [Required, MaxLength(50), Column("sku", TypeName = "nvarchar(50)")]
    public string Sku { get; set; } = string.Empty;

    [MaxLength(100), Column("brand", TypeName = "nvarchar(100)")]
    public string? Brand { get; set; }

    [MaxLength(500), Column("short_description", TypeName = "nvarchar(500)")]
    public string? ShortDescription { get; set; }

    [Column("description", TypeName = "nvarchar(max)")]
    public string? Description { get; set; }

    // SQL Server stores JSON as Unicode text, validated with ISJSON in AppDbContext.
    [Column("specifications", TypeName = "nvarchar(max)")]
    public string? Specifications { get; set; }

    [Column("price")]
    public decimal Price { get; set; }

    [Column("sale_price")]
    public decimal? SalePrice { get; set; }

    [Column("stock")]
    public long StockQuantity { get; set; }

    [MaxLength(500), Column("thumbnail_url", TypeName = "nvarchar(500)")]
    public string? ImagePath { get; set; }

    public ICollection<ProductImage> Images { get; set; } = new List<ProductImage>();

    [Column("is_visible")]
    public bool IsVisible { get; set; } = true;

    [Column("is_deleted")]
    public bool IsDeleted { get; set; }

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at", TypeName = "datetime2")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [NotMapped]
    public decimal EffectivePrice => SalePrice ?? Price;
}
