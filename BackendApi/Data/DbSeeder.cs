
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Data;

public static class DbSeeder
{
    // Chỉ sử dụng trong môi trường Development.
    // Mật khẩu demo được lấy từ biến môi trường DEMO_SEED_PASSWORD.
    public static async Task SeedAsync(AppDbContext db, string demoPassword)
    {
        if (string.IsNullOrWhiteSpace(demoPassword) || demoPassword.Length < 8)
        {
            throw new ArgumentException(
                "DEMO_SEED_PASSWORD phải có ít nhất 8 ký tự.");
        }

        // ==========================================
        // 1. SEED 5 DANH MỤC
        // ==========================================
        if (!await db.Categories.AnyAsync())
        {
            db.Categories.AddRange(new[]
            {
                new Category
                {
                    Name = "Laptop",
                    Description = "Máy tính xách tay"
                },
                new Category
                {
                    Name = "Điện thoại",
                    Description = "Điện thoại thông minh"
                },
                new Category
                {
                    Name = "Tai nghe",
                    Description = "Tai nghe và âm thanh"
                },
                new Category
                {
                    Name = "Bàn phím",
                    Description = "Bàn phím máy tính"
                },
                new Category
                {
                    Name = "Phụ kiện",
                    Description = "Phụ kiện công nghệ"
                }
            });

            await db.SaveChangesAsync();
        }

        // ==========================================
        // 2. SEED 1 ADMIN + 10 KHÁCH HÀNG
        // ==========================================
        if (!await db.Users.AnyAsync())
        {
            var users = new List<User>
            {
                new User
                {
                    FullName = "Quản trị TECHSTORE",
                    Email = "admin@techstore.local",
                    Role = "admin",
                    Phone = "0900000000",
                    CreatedAt = DateTime.UtcNow
                }
            };

            for (int i = 1; i <= 10; i++)
            {
                users.Add(new User
                {
                    FullName = $"Khách hàng mẫu {i:00}",
                    Email = $"khach{i:00}@techstore.local",
                    Role = "customer",
                    Phone = $"090000{i:0000}",
                    CreatedAt = DateTime.UtcNow
                });
            }

            foreach (var user in users)
            {
                // Mã hóa mật khẩu bằng BCrypt
                // để tương thích với AuthService của TV2.
                user.PasswordHash =
                    BCrypt.Net.BCrypt.HashPassword(demoPassword);

                // Phải Add trước khi gán shadow properties.
                db.Users.Add(user);

                // Các cột của bảng users trong CSDL TV4.
                db.Entry(user)
                    .Property("IsActive").CurrentValue = true;

                db.Entry(user)
                    .Property("IsDeleted").CurrentValue = false;
            }

            await db.SaveChangesAsync();
        }

        // ==========================================
        // 3. SEED 30 SẢN PHẨM
        // ==========================================
        if (!await db.Products.AnyAsync())
        {
            var categories = await db.Categories
                .OrderBy(c => c.Id)
                .ToListAsync();

            if (categories.Count < 5)
            {
                throw new InvalidOperationException(
                    "Cần 5 danh mục mẫu trước khi tạo sản phẩm.");
            }

            var products = new List<Product>();

            decimal[] basePrices =
            {
                12000000m,
                5000000m,
                500000m,
                800000m,
                150000m
            };

            for (int i = 1; i <= 30; i++)
            {
                int categoryIndex = (i - 1) % 5;

                products.Add(new Product
                {
                    CategoryId = categories[categoryIndex].Id,
                    Name = $"{categories[categoryIndex].Name} TechStore {i:00}",
                    Description = $"Mô tả sản phẩm mẫu số {i:00}",
                    Price = basePrices[categoryIndex] + i * 10000m,
                    Stock = 30 + i,
                    IsVisible = true
                });
            }

            db.Products.AddRange(products);
            await db.SaveChangesAsync();
        }

        // ==========================================
        // 4. LẤY DỮ LIỆU ĐỂ TẠO ĐƠN HÀNG
        // ==========================================
        var customers = await db.Users
            .Where(u => u.Role == "customer")
            .OrderBy(u => u.Id)
            .ToListAsync();

        var allProducts = await db.Products
            .OrderBy(p => p.Id)
            .ToListAsync();

        // ==========================================
        // 5. SEED 10 ĐƠN HÀNG
        // ==========================================
        if (!await db.Orders.AnyAsync())
        {
            if (customers.Count < 10 || allProducts.Count < 30)
            {
                throw new InvalidOperationException(
                    "Cần 10 khách hàng và 30 sản phẩm để seed đơn hàng.");
            }

            string[] statuses =
            {
                "ChoXacNhan",
                "DangGiao",
                "HoanThanh",
                "DaHuy"
            };

            for (int i = 0; i < 10; i++)
            {
                var user = customers[i];
                var product = allProducts[i];

                const int quantity = 2;

                var order = new Order
                {
                    UserId = user.Id,
                    ReceiverName = user.FullName,
                    ReceiverPhone = user.Phone ?? "0900000000",
                    ShippingAddress = $"Địa chỉ mẫu số {i + 1}, TP.HCM",
                    Status = statuses[i % statuses.Length],
                    TotalAmount = product.Price * quantity,
                    CreatedAt = DateTime.UtcNow.AddDays(-i),

                    OrderItems = new List<OrderItem>
                    {
                        new OrderItem
                        {
                            ProductId = product.Id,
                            ProductName = product.Name,
                            Quantity = quantity,
                            UnitPrice = product.Price
                        }
                    }
                };

                db.Orders.Add(order);

                // Đơn bị hủy không trừ tồn kho.
                if (order.Status != "DaHuy")
                {
                    if (product.Stock < quantity)
                    {
                        throw new InvalidOperationException(
                            $"Sản phẩm {product.Name} không đủ tồn kho.");
                    }

                    product.Stock -= quantity;
                }
            }

            await db.SaveChangesAsync();
        }

        // ==========================================
        // 6. SEED 10 GIỎ HÀNG
        // ==========================================
        if (!await db.CartItems.AnyAsync()
            && customers.Count >= 10
            && allProducts.Count >= 20)
        {
            for (int i = 0; i < 10; i++)
            {
                db.CartItems.Add(new CartItem
                {
                    UserId = customers[i].Id,
                    ProductId = allProducts[10 + i].Id,
                    Quantity = 1
                });
            }

            await db.SaveChangesAsync();
        }
    }
}
