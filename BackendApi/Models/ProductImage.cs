using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

// TECHSTORE V2 (Excel): one product can have multiple image records.
[Table("product_images")]
public class ProductImage
{
    [Key, Column("id")]
    public long Id { get; set; }

    [Column("product_id")]
    public long ProductId { get; set; }

    public Product Product { get; set; } = null!;

    [Required, MaxLength(500), Column("image_url", TypeName = "nvarchar(500)")]
    public string ImageUrl { get; set; } = string.Empty;

    [Column("sort_order")]
    public int SortOrder { get; set; }

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
