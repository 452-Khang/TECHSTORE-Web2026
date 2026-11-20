-- TV4 - Ngay 9 / TECHSTORE. CHI CHAY TREN DATABASE KIEM THU (khong chay tren production).
-- Mo SSMS, chon dung database da duoc tao boi EF Core Migrations + DbSeeder.
-- Script them 2 san pham demo (chay lai khong nhan doi), sau do thong ke du lieu.
-- Doi voi don hang mau: DbSeeder da tao 10 don voi pending/confirmed/shipping/completed/cancelled.
-- Khong tao don moi bang SQL de tranh sai ton kho / can thiep luong dat hang cua TV2/TV5.

SET NOCOUNT ON;
DECLARE @LaptopCategoryId bigint =
    (SELECT TOP (1) id FROM dbo.categories WHERE slug = N'laptop');
DECLARE @PhoneCategoryId bigint =
    (SELECT TOP (1) id FROM dbo.categories WHERE slug = N'dien-thoai');

IF @LaptopCategoryId IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM dbo.products WHERE slug = N'demo-ngay9-laptop-het-hang')
BEGIN
    INSERT INTO dbo.products
        (category_id, name, slug, brand, description, specifications,
         price, sale_price, stock_quantity, image_path, is_visible, created_at, updated_at)
    VALUES
        (@LaptopCategoryId, N'[DEMO] Laptop hết hàng', N'demo-ngay9-laptop-het-hang',
         N'ASUS', N'Ví dụ thử hiển thị sản phẩm hết tồn kho.', N'{"ram":"16GB"}',
         15000000.00, NULL, 0, N'/images/products/asus-vivobook-15.jpg', 1, SYSUTCDATETIME(), SYSUTCDATETIME());
END;

IF @PhoneCategoryId IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM dbo.products WHERE slug = N'demo-ngay9-dien-thoai-an')
BEGIN
    INSERT INTO dbo.products
        (category_id, name, slug, brand, description, specifications,
         price, sale_price, stock_quantity, image_path, is_visible, created_at, updated_at)
    VALUES
        (@PhoneCategoryId, N'[DEMO] Điện thoại tạm ẩn', N'demo-ngay9-dien-thoai-an',
         N'Samsung', N'Ví dụ thử quản lý ẩn/hiện và giá khuyến mãi.', N'{"storage":"128GB"}',
         10000000.00, 8500000.00, 3, N'/images/products/galaxy-s24-ultra.jpg', 0, SYSUTCDATETIME(), SYSUTCDATETIME());
END;

-- Kiểm tra nhanh dữ liệu demo và ràng buộc.
SELECT DB_NAME() AS current_database;
SELECT COUNT(*) AS total_categories FROM dbo.categories;
SELECT COUNT(*) AS total_products FROM dbo.products;
SELECT status, COUNT(*) AS total_orders FROM dbo.orders GROUP BY status ORDER BY status;
SELECT id, name, price, sale_price, stock_quantity, is_visible, image_path
FROM dbo.products
WHERE slug LIKE N'demo-ngay9-%';

SELECT COUNT(*) AS invalid_products
FROM dbo.products
WHERE price <= 0 OR stock_quantity < 0 OR stock_quantity > 4294967295
   OR (sale_price IS NOT NULL AND (sale_price < 0 OR sale_price >= price));
