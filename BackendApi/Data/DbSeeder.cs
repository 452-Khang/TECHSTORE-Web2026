<<<<<<< HEAD
=======

>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Data;

public static class DbSeeder
{
<<<<<<< HEAD
    public static async Task SeedAsync(AppDbContext context)
    {
        await context.Database.MigrateAsync();

        // 1. Seed 5 danh mục (name + slug)
        if (!await context.Categories.AnyAsync())
        {
            var categories = new List<Category>
            {
                new() { Name = "Văn học Việt Nam", Slug = "van-hoc-viet-nam" },
                new() { Name = "Kỹ năng sống", Slug = "ky-nang-song" },
                new() { Name = "Kinh tế & Khởi nghiệp", Slug = "kinh-te-khoi-nghiep" },
                new() { Name = "Công nghệ thông tin", Slug = "cong-nghe-thong-tin" },
                new() { Name = "Thiếu nhi", Slug = "thieu-nhi" }
            };
            await context.Categories.AddRangeAsync(categories);
            await context.SaveChangesAsync();
        }

        // 2. Seed 30 sách tiếng Việt vào bảng products (6 cuốn / danh mục)
        if (!await context.Products.AnyAsync())
        {
            var catIds = await context.Categories.OrderBy(c => c.Id).Select(c => c.Id).ToListAsync();
            var products = new List<Product>
            {
                // Danh mục 1: Văn học Việt Nam
                new() { CategoryId = catIds[0], Title = "Dế Mèn Phiêu Lưu Ký", Author = "Tô Hoài", Description = "Tác phẩm văn học thiếu nhi kinh điển của nhà văn Tô Hoài.", Price = 65000, Stock = 50, ImageUrl = "/images/products/de-men.jpg", IsActive = true },
                new() { CategoryId = catIds[0], Title = "Số Đỏ", Author = "Vũ Trọng Phụng", Description = "Tiểu thuyết trào phúng nổi tiếng của văn học hiện thực phê phán.", Price = 78000, Stock = 35, ImageUrl = "/images/products/so-do.jpg", IsActive = true },
                new() { CategoryId = catIds[0], Title = "Tắt Đèn", Author = "Ngô Tất Tố", Description = "Bức tranh chân thực về đời sống nông thôn Việt Nam trước 1945.", Price = 62000, Stock = 40, ImageUrl = "/images/products/tat-den.jpg", IsActive = true },
                new() { CategoryId = catIds[0], Title = "Mắt Biếc", Author = "Nguyễn Nhật Ánh", Description = "Câu chuyện tình tuổi học trò trong trẻo và day dứt.", Price = 110000, Stock = 80, ImageUrl = "/images/products/mat-biec.jpg", IsActive = true },
                new() { CategoryId = catIds[0], Title = "Tôi Thấy Hoa Vàng Trên Cỏ Xanh", Author = "Nguyễn Nhật Ánh", Description = "Ký ức tuổi thơ êm đềm ở một làng quê nghèo.", Price = 125000, Stock = 65, ImageUrl = "/images/products/hoa-vang.jpg", IsActive = true },
                new() { CategoryId = catIds[0], Title = "Cánh Đồng Bất Tận", Author = "Nguyễn Ngọc Tư", Description = "Tập truyện ngắn đặc sắc mang đậm hơi thở miền Tây Nam Bộ.", Price = 85000, Stock = 45, ImageUrl = "/images/products/canh-dong.jpg", IsActive = true },

                // Danh mục 2: Kỹ năng sống
                new() { CategoryId = catIds[1], Title = "Đắc Nhân Tâm", Author = "Dale Carnegie", Description = "Nghệ thuật thu phục lòng người và giao tiếp hiệu quả.", Price = 86000, Stock = 100, ImageUrl = "/images/products/dac-nhan-tam.jpg", IsActive = true },
                new() { CategoryId = catIds[1], Title = "Thay Đổi Tí Hon Hiệu Quả Bất Ngờ", Author = "James Clear", Description = "Phương pháp xây dựng thói quen tốt và loại bỏ thói quen xấu.", Price = 149000, Stock = 70, ImageUrl = "/images/products/atomic-habits.jpg", IsActive = true },
                new() { CategoryId = catIds[1], Title = "Tuổi Trẻ Đáng Giá Bao Nhiêu", Author = "Rosie Nguyễn", Description = "Cẩm nang học tập, trải nghiệm và khám phá bản thân cho người trẻ.", Price = 90000, Stock = 60, ImageUrl = "/images/products/tuoi-tre.jpg", IsActive = true },
                new() { CategoryId = catIds[1], Title = "Cà Phê Cùng Tony", Author = "Tony Buổi Sáng", Description = "Những câu chuyện truyền cảm hứng về thái độ sống và làm việc.", Price = 95000, Stock = 55, ImageUrl = "/images/products/ca-phe-tony.jpg", IsActive = true },
                new() { CategoryId = catIds[1], Title = "Nhà Giả Kim", Author = "Paulo Coelho", Description = "Hành trình theo đuổi vận mệnh và lắng nghe tiếng gọi trái tim.", Price = 79000, Stock = 90, ImageUrl = "/images/products/nha-gia-kim.jpg", IsActive = true },
                new() { CategoryId = catIds[1], Title = "Tư Duy Nhanh Và Chậm", Author = "Daniel Kahneman", Description = "Khám phá hai hệ thống tư duy chi phối quyết định của con người.", Price = 219000, Stock = 30, ImageUrl = "/images/products/tu-duy-nhanh-cham.jpg", IsActive = true },

                // Danh mục 3: Kinh tế & Khởi nghiệp
                new() { CategoryId = catIds[2], Title = "Cha Giàu Cha Nghèo", Author = "Robert Kiyosaki", Description = "Tư duy tài chính cá nhân và đầu tư bền vững.", Price = 115000, Stock = 75, ImageUrl = "/images/products/cha-giau.jpg", IsActive = true },
                new() { CategoryId = catIds[2], Title = "Khởi Nghiệp Tinh Gọn", Author = "Eric Ries", Description = "Mô hình xây dựng startup thích ứng nhanh và tối ưu nguồn lực.", Price = 135000, Stock = 40, ImageUrl = "/images/products/lean-startup.jpg", IsActive = true },
                new() { CategoryId = catIds[2], Title = "Từ Tốt Đến Vĩ Đại", Author = "Jim Collins", Description = "Nghiên cứu các yếu tố giúp doanh nghiệp bứt phá bền vững.", Price = 165000, Stock = 35, ImageUrl = "/images/products/good-to-great.jpg", IsActive = true },
                new() { CategoryId = catIds[2], Title = "Không Đến Một", Author = "Peter Thiel", Description = "Bài học về đổi mới sáng tạo và xây dựng doanh nghiệp độc quyền.", Price = 120000, Stock = 45, ImageUrl = "/images/products/zero-to-one.jpg", IsActive = true },
                new() { CategoryId = catIds[2], Title = "Tâm Lý Học Về Tiền", Author = "Morgan Housel", Description = "Những bài học vượt thời gian về hành vi tài chính.", Price = 138000, Stock = 65, ImageUrl = "/images/products/tam-ly-tien.jpg", IsActive = true },
                new() { CategoryId = catIds[2], Title = "Quốc Gia Khởi Nghiệp", Author = "Dan Senor & Saul Singer", Description = "Câu chuyện phát triển thần kỳ của nền kinh tế đổi mới Israel.", Price = 155000, Stock = 50, ImageUrl = "/images/products/quoc-gia-kn.jpg", IsActive = true },

                // Danh mục 4: Công nghệ thông tin
                new() { CategoryId = catIds[3], Title = "Code Dạo Ký Sự", Author = "Phạm Huy Hoàng", Description = "Chia sẻ thực tế về nghề lập trình và phát triển sự nghiệp IT.", Price = 129000, Stock = 60, ImageUrl = "/images/products/code-dao.jpg", IsActive = true },
                new() { CategoryId = catIds[3], Title = "Clean Code - Mã Sạch", Author = "Robert C. Martin", Description = "Nguyên tắc viết mã nguồn dễ đọc, dễ bảo trì cho lập trình viên.", Price = 260000, Stock = 25, ImageUrl = "/images/products/clean-code.jpg", IsActive = true },
                new() { CategoryId = catIds[3], Title = "Thiết Kế Hệ Thống Dữ Liệu Lớn", Author = "Martin Kleppmann", Description = "Kiến trúc hệ thống phân tán, cơ sở dữ liệu và xử lý dữ liệu quy mô lớn.", Price = 320000, Stock = 20, ImageUrl = "/images/products/ddia.jpg", IsActive = true },
                new() { CategoryId = catIds[3], Title = "Lập Trình C# Và .NET Hiện Đại", Author = "Nguyễn Văn An", Description = "Hướng dẫn xây dựng Web API và ứng dụng doanh nghiệp với .NET.", Price = 185000, Stock = 40, ImageUrl = "/images/products/csharp-dotnet.jpg", IsActive = true },
                new() { CategoryId = catIds[3], Title = "Cấu Trúc Dữ Liệu Và Giải Thuật", Author = "Lê Minh Hoàng", Description = "Nền tảng thuật toán thiết yếu cho kỹ sư phần mềm.", Price = 140000, Stock = 50, ImageUrl = "/images/products/ctdl-gt.jpg", IsActive = true },
                new() { CategoryId = catIds[3], Title = "Trí Tuệ Nhân Tạo Cho Người Mới", Author = "Trần Quốc Bảo", Description = "Tổng quan về Machine Learning, Deep Learning và ứng dụng thực tiễn.", Price = 175000, Stock = 35, ImageUrl = "/images/products/ai-beginner.jpg", IsActive = true },

                // Danh mục 5: Thiếu nhi
                new() { CategoryId = catIds[4], Title = "Kính Vạn Hoa - Tập 1", Author = "Nguyễn Nhật Ánh", Description = "Những câu chuyện học trò hài hước và giàu tính nhân văn.", Price = 98000, Stock = 55, ImageUrl = "/images/products/kinh-van-hoa.jpg", IsActive = true },
                new() { CategoryId = catIds[4], Title = "Hoàng Tử Bé", Author = "Antoine de Saint-Exupéry", Description = "Câu chuyện triết lý sâu sắc dành cho cả trẻ em và người lớn.", Price = 68000, Stock = 85, ImageUrl = "/images/products/hoang-tu-be.jpg", IsActive = true },
                new() { CategoryId = catIds[4], Title = "Chuyện Con Mèo Dạy Hải Âu Bay", Author = "Luis Sepúlveda", Description = "Bài học về tình yêu thương, trách nhiệm và giữ lời hứa.", Price = 59000, Stock = 70, ImageUrl = "/images/products/meo-hai-au.jpg", IsActive = true },
                new() { CategoryId = catIds[4], Title = "Đất Rừng Phương Nam", Author = "Đoàn Giỏi", Description = "Hành trình phiêu lưu kỳ thú qua vùng sông nước Nam Bộ.", Price = 88000, Stock = 45, ImageUrl = "/images/products/dat-rung.jpg", IsActive = true },
                new() { CategoryId = catIds[4], Title = "Kho Tàng Truyện Cổ Tích Việt Nam", Author = "Nguyễn Đổng Chi", Description = "Tuyển tập truyện cổ tích dân gian đặc sắc của Việt Nam.", Price = 145000, Stock = 40, ImageUrl = "/images/products/co-tich-vn.jpg", IsActive = true },
                new() { CategoryId = catIds[4], Title = "Pippi Tất Dài", Author = "Astrid Lindgren", Description = "Những cuộc phiêu lưu vui nhộn của cô bé mạnh mẽ và giàu trí tưởng tượng.", Price = 74000, Stock = 50, ImageUrl = "/images/products/pippi.jpg", IsActive = true }
            };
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
=======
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
>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8
                }
            };

            for (int i = 1; i <= 10; i++)
            {
<<<<<<< HEAD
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
            for (int i = 0; i < 10; i++)
            {
                var customer = customers[i % customers.Count];
                var prod1 = products[(i * 2) % products.Count];
                var prod2 = products[(i * 2 + 1) % products.Count];

                orders.Add(new Order
                {
                    UserId = customer.Id,
                    ReceiverName = customer.FullName,
                    ReceiverPhone = customer.Phone ?? $"09091000{i + 1:D2}",
                    ShippingAddress = $"{10 + i} Đường Nguyễn Văn Cừ, Quận 5, TP.HCM",
                    Status = statuses[i],
                    PaymentMethod = paymentMethods[i % paymentMethods.Length],
                    CreatedAt = DateTime.UtcNow.AddDays(-(10 - i)),
                    OrderItems = new List<OrderItem>
                    {
                        new() { ProductId = prod1.Id, Quantity = 1, UnitPrice = prod1.Price },
                        new() { ProductId = prod2.Id, Quantity = 2, UnitPrice = prod2.Price }
                    }
                });
            }

            await context.Orders.AddRangeAsync(orders);
            await context.SaveChangesAsync();
        }
    }
}
=======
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
>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8
