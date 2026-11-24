using BackendApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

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
        public DbSet<ProductImage> ProductImages { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Review> Reviews { get; set; }
        public DbSet<Coupon> Coupons { get; set; }
        public DbSet<Payment> Payments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Ràng buộc Unique (ký hiệu @ trong ERD)
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Category>()
                .HasIndex(c => c.Name)
                .IsUnique();

            modelBuilder.Entity<Category>()
                .HasIndex(c => c.Slug)
                .IsUnique();

            modelBuilder.Entity<Product>().HasIndex(p => p.Slug).IsUnique();
            modelBuilder.Entity<Product>().HasIndex(p => p.Sku).IsUnique();
            modelBuilder.Entity<Product>().Property(p => p.IsVisible).HasDefaultValue(true);
            modelBuilder.Entity<ProductImage>()
                .HasOne(image => image.Product)
                .WithOne(product => product.ImageGallery)
                .HasForeignKey<ProductImage>(image => image.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<ProductImage>().HasIndex(image => image.ProductId).IsUnique();
            modelBuilder.Entity<ProductImage>().Property(image => image.ImagesUrl).HasDefaultValue("[]");
            modelBuilder.Entity<ProductImage>().ToTable("product_images", table =>
            {
                table.HasTrigger("TR_product_images_validate");
                // SQL Server OUTPUT without INTO cannot target a table with a trigger.
                if (Database.IsSqlServer()) table.UseSqlOutputClause(false);
            });
            modelBuilder.Entity<Product>().ToTable("products", table =>
            {
                if (Database.IsSqlServer())
                    table.HasCheckConstraint("CK_products_specifications",
                        "[specifications] IS NULL OR ISJSON([specifications]) = 1");
            });

            if (Database.IsSqlServer())
            {
                modelBuilder.Entity<Product>().Property(p => p.Price).HasConversion<long>();
                modelBuilder.Entity<Product>().Property(p => p.SalePrice).HasConversion<long?>();
                modelBuilder.Entity<Product>().Property(p => p.StockQuantity).HasConversion<int>();

                var orderStatusConverter = new ValueConverter<string, byte>(
                    status => status == "pending" || status == "Chờ xác nhận" ? (byte)1
                        : status == "confirmed" || status == "Đã xác nhận" ? (byte)2
                        : status == "shipping" || status == "Đang giao" || status == "Đang giao hàng" ? (byte)3
                        : status == "delivered" || status == "Đã giao hàng" ? (byte)4
                        : status == "completed" || status == "Hoàn thành" || status == "Hoàn tất" ? (byte)5
                        : status == "cancelled" || status == "Đã hủy" ? (byte)6
                        : status == "returned" || status == "Trả hàng" ? (byte)7
                        : (byte)0,
                    status => status == 1 ? "pending"
                        : status == 2 ? "confirmed"
                        : status == 3 ? "shipping"
                        : status == 4 ? "delivered"
                        : status == 5 ? "completed"
                        : status == 6 ? "cancelled"
                        : "returned");
                modelBuilder.Entity<Order>().Property(o => o.Status).HasConversion(orderStatusConverter);
                modelBuilder.Entity<Order>().Property(o => o.Subtotal).HasConversion<long>();
                modelBuilder.Entity<Order>().Property(o => o.DiscountAmount).HasConversion<long>();
                modelBuilder.Entity<Order>().Property(o => o.ShippingFee).HasConversion<long>();
                modelBuilder.Entity<Order>().Property(o => o.TotalAmount).HasConversion<long>();
                modelBuilder.Entity<OrderItem>().Property(i => i.OriginalUnitPrice).HasConversion<long>();
                modelBuilder.Entity<OrderItem>().Property(i => i.UnitPrice).HasConversion<long>();
                modelBuilder.Entity<OrderItem>().Property(i => i.LineTotal).HasConversion<long>();
            }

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
                .WithMany()
                .HasForeignKey(r => r.OrderItemId)
                .OnDelete(DeleteBehavior.Restrict);
            if (Database.IsSqlServer())
            {
                modelBuilder.Entity<Review>().HasOne(r => r.User)
                    .WithMany()
                    .HasForeignKey(r => r.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
                modelBuilder.Entity<Review>().HasOne(r => r.Product)
                    .WithMany()
                    .HasForeignKey(r => r.ProductId)
                    .OnDelete(DeleteBehavior.Restrict);
                modelBuilder.Entity<Review>().HasIndex(r => new { r.UserId, r.ProductId }).IsUnique();
            }
            else
            {
                modelBuilder.Entity<Review>().HasIndex(r => r.OrderItemId).IsUnique();
            }
            modelBuilder.Entity<Review>().ToTable("reviews", table =>
            {
                table.HasCheckConstraint("CK_reviews_rating", "[rating] >= 1 AND [rating] <= 5");
            });

            modelBuilder.Entity<Coupon>()
                .HasIndex(c => c.Code)
                .IsUnique();
            if (Database.IsSqlServer())
            {
                modelBuilder.Entity<Coupon>().ToTable("coupons", table =>
                {
                    table.HasCheckConstraint("CK_coupons_type", "[discount_type] IN (N'percent', N'fixed')");
                    table.HasCheckConstraint("CK_coupons_value", "[discount_value] > 0");
                });
            }

            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Order)
                .WithMany()
                .HasForeignKey(p => p.OrderId)
                .OnDelete(DeleteBehavior.Cascade);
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
            foreach (var entry in ChangeTracker.Entries<User>())
                SetTimestamps(entry, now, (user, value) => user.CreatedAt = value,
                    (user, value) => user.UpdatedAt = value);
            foreach (var entry in ChangeTracker.Entries<Category>())
                SetTimestamps(entry, now, (category, value) => category.CreatedAt = value,
                    (category, value) => category.UpdatedAt = value);
            foreach (var entry in ChangeTracker.Entries<CartItem>())
                SetTimestamps(entry, now, (item, value) => item.CreatedAt = value,
                    (item, value) => item.UpdatedAt = value);
            foreach (var entry in ChangeTracker.Entries<Order>())
                SetTimestamps(entry, now, (order, value) => order.CreatedAt = value,
                    (order, value) => order.UpdatedAt = value);
            foreach (var entry in ChangeTracker.Entries<Product>())
            {
                if (entry.State == EntityState.Added)
                {
                    if (string.IsNullOrWhiteSpace(entry.Entity.Sku))
                        entry.Entity.Sku = $"TS-{Guid.NewGuid():N}"[..20];
                    entry.Entity.CreatedAt = entry.Entity.UpdatedAt = now;
                }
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

        private static void SetTimestamps<TEntity>(
            Microsoft.EntityFrameworkCore.ChangeTracking.EntityEntry<TEntity> entry,
            DateTime now,
            Action<TEntity, DateTime> setCreated,
            Action<TEntity, DateTime> setUpdated)
            where TEntity : class
        {
            if (entry.State == EntityState.Added)
            {
                setCreated(entry.Entity, now);
                setUpdated(entry.Entity, now);
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Property("CreatedAt").IsModified = false;
                setUpdated(entry.Entity, now);
            }
        }
    }
}
