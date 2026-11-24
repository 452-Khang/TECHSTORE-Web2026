using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendApi.Models
{
    [Table("users")]
    public class User
    {
        [Key]
        [Column("id")]
        public long Id { get; set; }

        [Required]
        [MaxLength(100)]
        [Column("full_name")]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        [Column("email")]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        [Column("password_hash")]
        public string PasswordHash { get; set; } = string.Empty;

        [MaxLength(20)]
        [Column("phone")]
        public string? Phone { get; set; }

        [MaxLength(500)]
        [Column("address")]
        public string? Address { get; set; }

        [Required]
        [MaxLength(10)]
        [Column("role")]
        public string Role { get; set; } = "Customer"; // "Customer" (8 ký tự) hoặc "Admin" (5 ký tự)

        [Column("is_locked")]
        public bool IsLocked { get; set; }

        [Column("is_deleted")]
        public bool IsDeleted { get; set; }

        [NotMapped]
        public bool IsActive
        {
            get => !IsLocked && !IsDeleted;
            set => IsLocked = !value;
        }

        [Required]
        [Column("created_at", TypeName = "datetime2")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [Required]
        [Column("updated_at", TypeName = "datetime2")]
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
