using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("product_images")]
public class ProductImage
{
    [Key, Column("id")]
    public long Id { get; set; }

    [Column("product_id")]
    public long ProductId { get; set; }

    public Product Product { get; set; } = null!;

    // Three secondary image paths, stored together as a JSON array.
    [Required, Column("images_url", TypeName = "nvarchar(max)")]
    public string ImagesUrl { get; set; } = "[]";

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
