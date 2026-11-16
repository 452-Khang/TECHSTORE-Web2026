<<<<<<< HEAD
=======

>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // USER: Tương thích Model của TV2 với CSDL thử nghiệm TV4
        modelBuilder.Entity<User>(e =>
        {
<<<<<<< HEAD
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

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
        }
=======
            e.ToTable("users", t =>
                t.HasCheckConstraint("CK_users_Role",
                    "[Role] IN ('customer', 'admin')"));

            e.HasKey(x => x.Id);

            e.Property(x => x.Id)
                .HasColumnName("Id");

            e.Property(x => x.FullName)
                .HasColumnName("FullName")
                .HasMaxLength(150)
                .IsRequired();

            e.Property(x => x.Email)
                .HasColumnName("Email")
                .HasMaxLength(255)
                .IsRequired();

            e.Property(x => x.PasswordHash)
                .HasColumnName("PasswordHash")
                .HasMaxLength(500)
                .IsRequired();

            e.Property(x => x.Phone)
                .HasColumnName("PhoneNumber")
                .HasMaxLength(20);

            e.Property(x => x.Role)
                .HasColumnName("Role")
                .HasMaxLength(20)
                .IsRequired();

            e.Property(x => x.CreatedAt)
                .HasColumnName("CreatedAt")
                .HasColumnType("datetime2")
                .IsRequired();

            // Cột tồn tại trong SQL Server,
            // nhưng không có trong Model User.cs.
            e.Property<bool>("IsActive")
                .HasColumnName("IsActive");

            e.Property<bool>("IsDeleted")
                .HasColumnName("IsDeleted");

            e.HasIndex(x => x.Email).IsUnique();
        });

        // CATEGORIES
        modelBuilder.Entity<Category>(e =>
        {
            e.ToTable("categories");

            e.HasKey(x => x.Id);

            e.Property(x => x.Name)
                .HasMaxLength(150)
                .IsRequired();

            e.Property(x => x.Description)
                .HasMaxLength(1000);

            e.HasIndex(x => x.Name).IsUnique();
        });

        // PRODUCTS
        modelBuilder.Entity<Product>(e =>
        {
            e.ToTable("products", t =>
            {
                t.HasCheckConstraint("CK_products_Price", "[Price] >= 0");
                t.HasCheckConstraint("CK_products_Stock", "[Stock] >= 0");
            });

            e.HasKey(x => x.Id);

            e.Property(x => x.Name)
                .HasMaxLength(200)
                .IsRequired();

            e.Property(x => x.Description)
                .HasMaxLength(4000);

            e.Property(x => x.ImageUrl)
                .HasMaxLength(500);

            e.Property(x => x.Price)
                .HasPrecision(18, 2);

            e.HasIndex(x => x.Name);
            e.HasIndex(x => x.CategoryId);

            e.HasOne(x => x.Category)
                .WithMany(x => x.Products)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // CART ITEMS
        modelBuilder.Entity<CartItem>(e =>
        {
            e.ToTable("cart_items", t =>
                t.HasCheckConstraint("CK_cart_items_Quantity",
                    "[Quantity] > 0"));

            e.HasKey(x => x.Id);

            e.HasIndex(x => new { x.UserId, x.ProductId })
                .IsUnique();

            e.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.Product)
                .WithMany(x => x.CartItems)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ORDERS
        modelBuilder.Entity<Order>(e =>
        {
            e.ToTable("orders", t =>
            {
                t.HasCheckConstraint("CK_orders_TotalAmount",
                    "[TotalAmount] >= 0");

                t.HasCheckConstraint("CK_orders_Status",
                    "[Status] IN ('ChoXacNhan', 'DangGiao', 'HoanThanh', 'DaHuy')");
            });

            e.HasKey(x => x.Id);

            e.Property(x => x.ReceiverName)
                .HasMaxLength(150)
                .IsRequired();

            e.Property(x => x.ReceiverPhone)
                .HasMaxLength(20)
                .IsRequired();

            e.Property(x => x.ShippingAddress)
                .HasMaxLength(500)
                .IsRequired();

            e.Property(x => x.Status)
                .HasMaxLength(30)
                .IsRequired();

            e.Property(x => x.TotalAmount)
                .HasPrecision(18, 2);

            e.HasIndex(x => new { x.UserId, x.Status });

            e.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ORDER ITEMS
        modelBuilder.Entity<OrderItem>(e =>
        {
            e.ToTable("order_items", t =>
            {
                t.HasCheckConstraint("CK_order_items_Quantity",
                    "[Quantity] > 0");

                t.HasCheckConstraint("CK_order_items_UnitPrice",
                    "[UnitPrice] >= 0");
            });

            e.HasKey(x => x.Id);

            e.Property(x => x.ProductName)
                .HasMaxLength(200)
                .IsRequired();

            e.Property(x => x.UnitPrice)
                .HasPrecision(18, 2);

            e.HasOne(x => x.Order)
                .WithMany(x => x.OrderItems)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.Product)
                .WithMany(x => x.OrderItems)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
        });
>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8
    }
}
