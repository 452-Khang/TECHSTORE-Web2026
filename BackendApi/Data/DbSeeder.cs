using BackendApi.Models;
using BackendApi.Services;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        await context.Database.MigrateAsync();

        // 1. Seed 5 danh mục đồ điện tử (name + slug)
        if (!await context.Categories.AnyAsync())
        {
            var categories = new List<Category>
            {
                new() { Name = "Laptop", Slug = "laptop" },
                new() { Name = "Điện thoại", Slug = "dien-thoai" },
                new() { Name = "Tai nghe", Slug = "tai-nghe" },
                new() { Name = "Phụ kiện", Slug = "phu-kien" },
                new() { Name = "Lưu trữ", Slug = "luu-tru" }
            };
            await context.Categories.AddRangeAsync(categories);
            await context.SaveChangesAsync();
        }

        // 2. Seed 30 sản phẩm công nghệ vào bảng products (6 sản phẩm / danh mục)
        if (!await context.Products.AnyAsync())
        {
            var catIds = await context.Categories.OrderBy(c => c.Id).Select(c => c.Id).ToListAsync();
            var products = new List<Product>
            {
                // Danh mục 1: Laptop
                new() { CategoryId = catIds[0], Name = "MacBook Air M3 13 inch 256GB", Brand = "Apple", Description = "Laptop mỏng nhẹ chip Apple M3, RAM 8GB, SSD 256GB, màn hình Liquid Retina 13.6 inch.", Price = 27990000, StockQuantity = 15, ImagePath = "/images/products/macbook-air-m3.jpg", IsVisible = true },
                new() { CategoryId = catIds[0], Name = "Dell XPS 13 9340 Core Ultra 7", Brand = "Dell", Description = "Laptop doanh nhân siêu mỏng nhẹ, RAM 16GB, SSD 512GB, màn hình FHD+.", Price = 32990000, StockQuantity = 15, ImagePath = "/images/products/dell-xps-13.jpg", IsVisible = true },
                new() { CategoryId = catIds[0], Name = "ASUS ROG Zephyrus G14 OLED", Brand = "ASUS", Description = "Laptop gaming màn hình OLED 120Hz, chip Ryzen 9, card RTX 4060.", Price = 41990000, StockQuantity = 10, ImagePath = "/images/products/asus-rog-g14.jpg", IsVisible = true },
                new() { CategoryId = catIds[0], Name = "Lenovo ThinkPad X1 Carbon Gen 12", Brand = "Lenovo", Description = "Laptop doanh nhân siêu bền chuẩn quân đội, chip Intel Core Ultra 7, RAM 16GB, SSD 512GB.", Price = 38990000, StockQuantity = 12, ImagePath = "/images/products/thinkpad-x1-carbon.jpg", IsVisible = true },
                new() { CategoryId = catIds[0], Name = "HP Spectre x360 14 OLED", Brand = "HP", Description = "Laptop xoay gập 360 độ màn hình cảm ứng OLED 2.8K, kèm bút cảm ứng HP Tilt Pen.", Price = 35490000, StockQuantity = 14, ImagePath = "/images/products/hp-spectre-x360.jpg", IsVisible = true },
                new() { CategoryId = catIds[0], Name = "Acer Predator Helios Neo 16", Brand = "Acer", Description = "Laptop gaming hiệu năng cao Intel Core i7-14700HX, RTX 4060, màn hình 165Hz.", Price = 31990000, StockQuantity = 18, ImagePath = "/images/products/acer-predator-16.jpg", IsVisible = true },

                // Danh mục 2: Điện thoại
                new() { CategoryId = catIds[1], Name = "iPhone 16 Pro Max 256GB", Brand = "Apple", Description = "Điện thoại màn hình Super Retina XDR 6.9 inch, chip A18 Pro, camera 48MP.", Price = 34990000, StockQuantity = 25, ImagePath = "/images/products/iphone-16-pro-max.jpg", IsVisible = true },
                new() { CategoryId = catIds[1], Name = "Samsung Galaxy S24 Ultra 256GB", Brand = "Samsung", Description = "Điện thoại khung Titan tích hợp bút S-Pen, camera 200MP zoom quang 5x.", Price = 29990000, StockQuantity = 20, ImagePath = "/images/products/galaxy-s24-ultra.jpg", IsVisible = true },
                new() { CategoryId = catIds[1], Name = "Xiaomi 14 Ultra 512GB", Brand = "Xiaomi", Description = "Điện thoại flagship ống kính Leica Summilux, sạc nhanh 90W.", Price = 24990000, StockQuantity = 18, ImagePath = "/images/products/xiaomi-14-ultra.jpg", IsVisible = true },
                new() { CategoryId = catIds[1], Name = "OPPO Find X7 Ultra 256GB", Brand = "OPPO", Description = "Điện thoại flagship hệ thống 4 camera Hasselblad, sạc siêu nhanh SuperVOOC 100W.", Price = 21990000, StockQuantity = 22, ImagePath = "/images/products/oppo-find-x7.jpg", IsVisible = true },
                new() { CategoryId = catIds[1], Name = "Google Pixel 9 Pro XL 256GB", Brand = "Google", Description = "Điện thoại thuần Android chip Google Tensor G4, tích hợp sâu AI và camera chụp đêm.", Price = 26990000, StockQuantity = 16, ImagePath = "/images/products/pixel-9-pro-xl.jpg", IsVisible = true },
                new() { CategoryId = catIds[1], Name = "iPhone 15 128GB Chính Hãng", Brand = "Apple", Description = "Điện thoại màn hình Dynamic Island, camera chính 48MP, cổng sạc USB-C tiện lợi.", Price = 19490000, StockQuantity = 30, ImagePath = "/images/products/iphone-15.jpg", IsVisible = true },

                // Danh mục 3: Tai nghe
                new() { CategoryId = catIds[2], Name = "Tai nghe Sony WH-1000XM5", Brand = "Sony", Description = "Tai nghe chụp tai chống ồn chủ động hàng đầu, pin 30 giờ, hỗ trợ Hi-Res Audio.", Price = 7990000, StockQuantity = 40, ImagePath = "/images/products/sony-wh1000xm5.jpg", IsVisible = true },
                new() { CategoryId = catIds[2], Name = "Apple AirPods Pro 2 USB-C", Brand = "Apple", Description = "Tai nghe chống ồn chủ động chip H2, âm thanh thích ứng, kháng bụi nước IP54.", Price = 5790000, StockQuantity = 45, ImagePath = "/images/products/airpods-pro-2.jpg", IsVisible = true },
                new() { CategoryId = catIds[2], Name = "Tai nghe JBL Tune 770NC", Brand = "JBL", Description = "Tai nghe không dây chụp tai chống ồn chủ động, pin lên đến 70 giờ.", Price = 2190000, StockQuantity = 30, ImagePath = "/images/products/jbl-tune-770nc.jpg", IsVisible = true },
                new() { CategoryId = catIds[2], Name = "Bose QuietComfort Ultra Headphones", Brand = "Bose", Description = "Tai nghe chụp tai chống ồn chủ động cao cấp, âm thanh không gian Immersive Audio.", Price = 8490000, StockQuantity = 20, ImagePath = "/images/products/bose-qc-ultra.jpg", IsVisible = true },
                new() { CategoryId = catIds[2], Name = "Samsung Galaxy Buds3 Pro", Brand = "Samsung", Description = "Tai nghe không dây chống ồn thích ứng, thiết kế Blade Lights, hỗ trợ âm thanh Hi-Fi 24-bit.", Price = 4490000, StockQuantity = 35, ImagePath = "/images/products/galaxy-buds3-pro.jpg", IsVisible = true },
                new() { CategoryId = catIds[2], Name = "Marshall Major IV Bluetooth", Brand = "Marshall", Description = "Tai nghe on-ear phong cách cổ điển, thời lượng pin lên đến 80 giờ, hỗ trợ sạc không dây.", Price = 3290000, StockQuantity = 40, ImagePath = "/images/products/marshall-major-4.jpg", IsVisible = true },

                // Danh mục 4: Phụ kiện
                new() { CategoryId = catIds[3], Name = "Chuột không dây Logitech MX Master 3S", Brand = "Logitech", Description = "Chuột công thái học cảm biến 8000 DPI, cuộn siêu tốc MagSpeed, sạc USB-C.", Price = 2490000, StockQuantity = 60, ImagePath = "/images/products/logitech-mx-master-3s.jpg", IsVisible = true },
                new() { CategoryId = catIds[3], Name = "Bàn phím cơ Keychron K2 Pro", Brand = "Keychron", Description = "Bàn phím cơ không dây 75% hỗ trợ QMK/VIA, hotswap, tương thích Mac/Windows.", Price = 2290000, StockQuantity = 25, ImagePath = "/images/products/keychron-k2-pro.jpg", IsVisible = true },
                new() { CategoryId = catIds[3], Name = "Sạc nhanh Anker Prime 100W GaN", Brand = "Anker", Description = "Củ sạc nhanh 3 cổng USB-C/USB-A công nghệ GaN nhỏ gọn cho laptop và điện thoại.", Price = 1590000, StockQuantity = 50, ImagePath = "/images/products/anker-prime-100w.jpg", IsVisible = true },
                new() { CategoryId = catIds[3], Name = "Bàn phím cơ Logitech G Pro X TKL", Brand = "Logitech", Description = "Bàn phím cơ gaming không dây Lightspeed, switch GX Brown, đèn LED RGB Lightsync.", Price = 3690000, StockQuantity = 25, ImagePath = "/images/products/logitech-g-pro-x.jpg", IsVisible = true },
                new() { CategoryId = catIds[3], Name = "Chuột Gaming Razer DeathAdder V3 Pro", Brand = "Razer", Description = "Chuột không dây siêu nhẹ 63g, cảm biến quang học Focus Pro 30K DPI.", Price = 3190000, StockQuantity = 30, ImagePath = "/images/products/razer-deathadder-v3.jpg", IsVisible = true },
                new() { CategoryId = catIds[3], Name = "Hub chuyển đổi Ugreen Revodok 7-in-1", Brand = "Ugreen", Description = "Bộ chia cổng USB-C xuất hình HDMI 4K 60Hz, sạc nhanh PD 100W, đầu đọc thẻ SD/TF.", Price = 890000, StockQuantity = 55, ImagePath = "/images/products/ugreen-hub-7in1.jpg", IsVisible = true },

                // Danh mục 5: Lưu trữ
                new() { CategoryId = catIds[4], Name = "Ổ cứng SSD di động Samsung T7 Shield 1TB", Brand = "Samsung", Description = "Ổ cứng SSD gắn ngoài chuẩn USB 3.2 Gen 2 tốc độ 1050MB/s, chống sốc IP65.", Price = 2890000, StockQuantity = 35, ImagePath = "/images/products/samsung-t7-shield.jpg", IsVisible = true },
                new() { CategoryId = catIds[4], Name = "Thẻ nhớ SanDisk Extreme Pro 256GB", Brand = "SanDisk", Description = "Thẻ nhớ microSDXC tốc độ đọc 200MB/s chuẩn U3 V30 quay video 4K.", Price = 750000, StockQuantity = 80, ImagePath = "/images/products/sandisk-256gb.jpg", IsVisible = true },
                new() { CategoryId = catIds[4], Name = "Ổ cứng SSD WD Black SN850X 1TB NVMe", Brand = "Western Digital", Description = "Ổ cứng SSD gắn trong chuẩn PCIe Gen4 x4 tốc độ đọc 7300MB/s cho PC và PS5.", Price = 2490000, StockQuantity = 45, ImagePath = "/images/products/wd-black-sn850x.jpg", IsVisible = true },
                new() { CategoryId = catIds[4], Name = "Ổ cứng di động Seagate One Touch 2TB", Brand = "Seagate", Description = "Ổ cứng gắn ngoài vỏ kim loại phay xước, hỗ trợ sao lưu tự động và bảo mật mật khẩu.", Price = 1990000, StockQuantity = 50, ImagePath = "/images/products/seagate-one-touch-2tb.jpg", IsVisible = true },
                new() { CategoryId = catIds[4], Name = "USB Kingston DataTraveler Max 256GB", Brand = "Kingston", Description = "USB Type-C chuẩn USB 3.2 Gen 2 tốc độ đọc lên tới 1000MB/s, thiết kế nắp trượt.", Price = 690000, StockQuantity = 70, ImagePath = "/images/products/kingston-dt-max.jpg", IsVisible = true },
                new() { CategoryId = catIds[4], Name = "Ổ cứng SSD di động Crucial X9 Pro 1TB", Brand = "Crucial", Description = "Ổ cứng SSD gắn ngoài siêu nhỏ gọn vỏ nhôm nguyên khối, tốc độ đọc 1050MB/s.", Price = 2390000, StockQuantity = 40, ImagePath = "/images/products/crucial-x9-pro.jpg", IsVisible = true }
            };
            foreach (var product in products)
                product.Slug = ProductSlug.Create(product.Name);
            await context.Products.AddRangeAsync(products);
            await context.SaveChangesAsync();
        }

        // 3. Seed 1 Admin + 10 Khách hàng
        if (!await context.Users.AnyAsync(u => u.Email == "admin.seed@techstore.vn"))
        {
            var passwordHash = BCrypt.Net.BCrypt.HashPassword("Password123@");
            var seedUsers = new List<User>
            {
                new()
                {
                    FullName = "Quản Trị Hệ Thống",
                    Email = "admin.seed@techstore.vn",
                    PasswordHash = passwordHash,
                    Phone = "0909000001",
                    Role = "admin"
                }
            };

            for (int i = 1; i <= 10; i++)
            {
                seedUsers.Add(new User
                {
                    FullName = $"Khách Hàng Mẫu {i:D2}",
                    Email = $"khachhang{i:D2}@techstore.vn",
                    PasswordHash = passwordHash,
                    Phone = $"09091000{i:D2}",
                    Role = "customer"
                });
            }

            await context.Users.AddRangeAsync(seedUsers);
            await context.SaveChangesAsync();
        }

        // 4. Seed 10 đơn hàng mẫu nhiều trạng thái (đúng cột receiver_name, receiver_phone, payment_method)
        if (!await context.Orders.AnyAsync())
        {
            var customers = await context.Users
                .Where(u => u.Role == "customer")
                .OrderBy(u => u.Id)
                .Take(10)
                .ToListAsync();

            var products = await context.Products.OrderBy(p => p.Id).ToListAsync();
            var statuses = new[]
            {
                "pending", "pending",
                "confirmed", "confirmed",
                "shipping", "shipping",
                "completed", "completed", "completed",
                "cancelled"
            };
            var paymentMethods = new[] { "COD", "BANKING", "MOMO", "VNPAY" };

            var orders = new List<Order>();
            var orderItems = new List<OrderItem>();
            for (int i = 0; i < 10; i++)
            {
                var customer = customers[i % customers.Count];
                var prod1 = products[(i * 2) % products.Count];
                var prod2 = products[(i * 2 + 1) % products.Count];

                var order = new Order
                {
                    UserId = customer.Id,
                    ReceiverName = customer.FullName,
                    ReceiverPhone = customer.Phone ?? $"09091000{i + 1:D2}",
                    ShippingAddress = $"{10 + i} Đường Nguyễn Văn Cừ, Quận 5, TP.HCM",
                    Status = statuses[i],
                    PaymentMethod = paymentMethods[i % paymentMethods.Length],
                    CreatedAt = DateTime.UtcNow.AddDays(-(10 - i))
                };
                orders.Add(order);
                orderItems.Add(CreateOrderItem(order, prod1, 1));
                orderItems.Add(CreateOrderItem(order, prod2, 2));
            }

            await context.Orders.AddRangeAsync(orders);
            await context.OrderItems.AddRangeAsync(orderItems);
            await context.SaveChangesAsync();
        }
    }

    private static OrderItem CreateOrderItem(Order order, Product product, int quantity) => new()
    {
        Order = order,
        ProductId = product.Id,
        ProductName = product.Name,
        SkuSnapshot = product.Sku,
        Quantity = quantity,
        OriginalUnitPrice = product.Price,
        UnitPrice = product.EffectivePrice,
        LineTotal = product.EffectivePrice * quantity
    };
}
