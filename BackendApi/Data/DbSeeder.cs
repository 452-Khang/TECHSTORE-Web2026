using BackendApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Data;

public static class DbSeeder
{
    // CHỈ dùng khi phát triển, không gọi trên môi trường Production.
    // Đọc mật khẩu demo từ .env (không commit .env), không in ra console/log.
    public static async Task SeedAsync(AppDbContext db, string demoPassword)
    {
        if (string.IsNullOrWhiteSpace(demoPassword) || demoPassword.Length < 8)
            throw new ArgumentException("DEMO_SEED_PASSWORD phải có ít nhất 8 ký tự.");

        if (!await db.Categories.AnyAsync())
        {
            db.Categories.AddRange(new[]
            {
                new Category { Name = "Laptop", Description = "Máy tính xách tay" },
                new Category { Name = "Điện thoại", Description = "Điện thoại thông minh" },
                new Category { Name = "Tai nghe", Description = "Tai nghe và âm thanh" },
                new Category { Name = "Bàn phím", Description = "Bàn phím máy tính" },
                new Category { Name = "Phụ kiện", Description = "Phụ kiện công nghệ" }
            });
            await db.SaveChangesAsync();
        }

        if (!await db.Users.AnyAsync())
        {
            var users = new List<User>
            {
                new User { FullName = "Quản trị TECHSTORE", Email = "admin@techstore.local", Role = "admin", PhoneNumber = "0900000000" }
            };
            for (int i = 1; i <= 10; i++)
                users.Add(new User
                {
                    FullName = $"Khách hàng mẫu {i:00}",
                    Email = $"khach{i:00}@techstore.local",
                    Role = "customer",
                    PhoneNumber = $"090000{i:0000}",
                    Address = $"Địa chỉ mẫu số {i}, TP.HCM"
                });
            var hasher = new PasswordHasher<User>();
            foreach (var user in users)
                user.PasswordHash = hasher.HashPassword(user, demoPassword);
            db.Users.AddRange(users);
            await db.SaveChangesAsync();
        }

        if (!await db.Products.AnyAsync())
        {
            var categories = await db.Categories.OrderBy(c => c.Id).ToListAsync();
            if (categories.Count < 5)
                throw new InvalidOperationException("Cần 5 danh mục mẫu trước khi tạo sản phẩm.");
            var products = new List<Product>();
            for (int i = 1; i <= 30; i++)
            {
                int categoryIndex = (i - 1) % 5;
                var basePrice = new decimal[] { 12000000m, 5000000m, 500000m, 800000m, 150000m };
                products.Add(new Product
                {
                    CategoryId = categories[categoryIndex].Id,
                    Name = $"{categories[categoryIndex].Name} TechStore {i:00}",
                    Description = $"Mô tả sản phẩm mẫu số {i:00}",
                    Price = basePrice[categoryIndex] + i * 10000m,
                    Stock = 30 + i,
                    IsVisible = true
                });
            }
            db.Products.AddRange(products);
            await db.SaveChangesAsync();
        }

        var customers = await db.Users.Where(u => u.Role == "customer")
            .OrderBy(u => u.Id).ToListAsync();
        var allProducts = await db.Products.OrderBy(p => p.Id).ToListAsync();

        if (!await db.Orders.AnyAsync())
        {
            if (customers.Count < 10 || allProducts.Count < 30)
                throw new InvalidOperationException("Cần 10 khách hàng và 30 sản phẩm để seed đơn hàng.");

            string[] statuses = { "ChoXacNhan", "DangGiao", "HoanThanh", "DaHuy" };
            for (int i = 0; i < 10; i++)
            {
                var user = customers[i];
                var product = allProducts[i];
                const int quantity = 2;
                var order = new Order
                {
                    UserId = user.Id,
                    ReceiverName = user.FullName,
                    ReceiverPhone = user.PhoneNumber ?? "0900000000",
                    ShippingAddress = user.Address ?? "TP.HCM",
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
                if (order.Status != "DaHuy") product.Stock -= quantity;
            }
            await db.SaveChangesAsync();
        }

        if (!await db.CartItems.AnyAsync() && customers.Count >= 10 && allProducts.Count >= 20)
        {
            for (int i = 0; i < 10; i++)
                db.CartItems.Add(new CartItem
                {
                    UserId = customers[i].Id,
                    ProductId = allProducts[10 + i].Id,
                    Quantity = 1
                });
            await db.SaveChangesAsync();
        }
    }
}
