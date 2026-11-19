using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Review> Reviews { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Ràng buộc Unique (ký hiệu @ trong ERD)
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<User>().Property(u => u.IsActive).HasDefaultValue(true);

            modelBuilder.Entity<Category>()
                .HasIndex(c => c.Name)
                .IsUnique();

            modelBuilder.Entity<Category>()
                .HasIndex(c => c.Slug)
                .IsUnique();

            modelBuilder.Entity<Product>().HasIndex(p => p.Slug).IsUnique();
            modelBuilder.Entity<Product>().HasIndex(p => p.Name);
            modelBuilder.Entity<Product>().HasIndex(p => p.Brand);
            modelBuilder.Entity<Product>().Property(p => p.IsVisible).HasDefaultValue(true);
            modelBuilder.Entity<Product>().ToTable("products", table =>
            {
                table.HasCheckConstraint("CK_products_id", "[id] > 0");
                table.HasCheckConstraint("CK_products_category_id", "[category_id] > 0");
                table.HasCheckConstraint("CK_products_price", "[price] > 0");
                table.HasCheckConstraint("CK_products_sale_price",
                    "[sale_price] IS NULL OR ([sale_price] >= 0 AND [sale_price] < [price])");
                table.HasCheckConstraint("CK_products_stock_quantity",
                    "[stock_quantity] >= 0 AND [stock_quantity] <= 4294967295");
                table.HasCheckConstraint("CK_products_slug", "[slug] <> ''");
                if (Database.IsSqlServer())
                    table.HasCheckConstraint("CK_products_specifications",
                        "[specifications] IS NULL OR ISJSON([specifications]) = 1");
            });

            modelBuilder.Entity<Category>().ToTable("categories", table =>
                table.HasCheckConstraint("CK_categories_id", "[id] > 0"));

            modelBuilder.Entity<CartItem>()
                .HasIndex(c => new { c.UserId, c.ProductId })
                .IsUnique();

            // Cấu hình quan hệ khóa ngoại (tránh lỗi vòng lặp Cascade trên SQL Server)
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany()
                .HasForeignKey(o => o.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.User)
                .WithMany()
                .HasForeignKey(ci => ci.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Product)
                .WithMany()
                .HasForeignKey(ci => ci.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Review>()
                .HasOne(r => r.OrderItem)
                .WithOne(oi => oi.Review)
                .HasForeignKey<Review>(r => r.OrderItemId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<Review>().HasIndex(r => r.OrderItemId).IsUnique();
            modelBuilder.Entity<Review>().ToTable("reviews", table =>
            {
                table.HasCheckConstraint("CK_reviews_id", "[id] > 0");
                table.HasCheckConstraint("CK_reviews_order_item_id", "[order_item_id] > 0");
                table.HasCheckConstraint("CK_reviews_rating", "[rating] >= 1 AND [rating] <= 5");
            });
        }

        public override int SaveChanges(bool acceptAllChangesOnSuccess)
        {
            UpdateTimestamps();
            return base.SaveChanges(acceptAllChangesOnSuccess);
        }

        public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess,
            CancellationToken cancellationToken = default)
        {
            UpdateTimestamps();
            return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
        }

        private void UpdateTimestamps()
        {
            var now = DateTime.UtcNow;
            foreach (var entry in ChangeTracker.Entries<Product>())
            {
                if (entry.State == EntityState.Added)
                    entry.Entity.CreatedAt = entry.Entity.UpdatedAt = now;
                else if (entry.State == EntityState.Modified)
                {
                    entry.Property(p => p.CreatedAt).IsModified = false;
                    entry.Entity.UpdatedAt = now;
                }
            }
            foreach (var entry in ChangeTracker.Entries<Review>())
            {
                if (entry.State == EntityState.Added)
                    entry.Entity.CreatedAt = entry.Entity.UpdatedAt = now;
                else if (entry.State == EntityState.Modified)
                {
                    entry.Property(r => r.CreatedAt).IsModified = false;
                    entry.Entity.UpdatedAt = now;
                }
            }
        }
    }
}
