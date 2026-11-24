using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("categories")]
public class Category
{
    [Key]
    [Column("id")]
    public long Id { get; set; }

    [Required, MaxLength(100)]
    [Column("name", TypeName = "nvarchar(100)")]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    [Column("slug", TypeName = "nvarchar(150)")]
    public string Slug { get; set; } = string.Empty;

    [Column("description", TypeName = "nvarchar(max)")]
    public string? Description { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("is_deleted")]
    public bool IsDeleted { get; set; }

    [Column("created_at", TypeName = "datetime2")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at", TypeName = "datetime2")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Product> Products { get; set; } = new List<Product>();
}
