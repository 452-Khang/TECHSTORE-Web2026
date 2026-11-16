<<<<<<< HEAD
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models;

[Table("categories")]
public class Category
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required, MaxLength(100)]
    [Column("name", TypeName = "nvarchar(100)")]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(120)]
    [Column("slug", TypeName = "nvarchar(120)")]
    public string Slug { get; set; } = string.Empty;

    public ICollection<Product> Products { get; set; } = new List<Product>();
}
=======
namespace BackendApi.Models;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsDeleted { get; set; } = false;
    public ICollection<Product> Products { get; set; } = new List<Product>();
}
>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8
