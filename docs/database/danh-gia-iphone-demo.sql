-- 8 ĐÁNH GIÁ GIẢ LẬP CHO IPHONE — dùng cho database phát triển/kiểm thử.
-- Mở SSMS, chọn database của dự án và chạy toàn bộ file bằng F5.
-- Mặc định chọn iPhone 16 Pro Max; có thể đổi @ProductId sang ID iPhone khác.
-- Tạo tài khoản demo bị khóa đăng nhập, đơn hoàn thành và chi tiết đơn tương ứng.
-- Các đơn demo sẽ được tính vào thống kê đơn hàng/doanh thu/số lượng đã bán.
-- Không sửa đánh giá, tài khoản, đơn hàng hoặc tồn kho đang có. Chạy lại không nhân đôi.

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @ProductId bigint = NULL; -- Ví dụ: 7 = iPhone 16 Pro Max, 12 = iPhone 15.
DECLARE @Now datetime2(7) = SYSUTCDATETIME();
DECLARE @ProductName nvarchar(255);
DECLARE @Sku nvarchar(50);
DECLARE @OriginalPrice bigint;
DECLARE @UnitPrice bigint;
DECLARE @InsertedReviews int = 0;

IF @ProductId IS NULL
BEGIN
    SELECT TOP (1) @ProductId = id
    FROM dbo.products
    WHERE name LIKE N'iPhone%' AND is_visible = 1 AND is_deleted = 0
    ORDER BY CASE WHEN name LIKE N'iPhone 16 Pro Max%' THEN 0 ELSE 1 END, id;
END;

SELECT @ProductName = name, @Sku = sku,
       @OriginalPrice = price, @UnitPrice = COALESCE(sale_price, price)
FROM dbo.products
WHERE id = @ProductId AND name LIKE N'iPhone%'
  AND is_visible = 1 AND is_deleted = 0;

IF @ProductName IS NULL
    THROW 50001, N'Không tìm thấy iPhone đang hiển thị. Hãy kiểm tra @ProductId hoặc thêm sản phẩm trước.', 1;

DECLARE @Samples TABLE
(
    sample_id tinyint PRIMARY KEY,
    full_name nvarchar(100) NOT NULL,
    email nvarchar(255) NOT NULL,
    rating tinyint NOT NULL,
    comment nvarchar(500) NOT NULL
);

-- Có đủ mức 1–5 sao, nhận xét ngắn và dài để thử bộ lọc, phần xem trước và hộp thoại.
INSERT INTO @Samples (sample_id, full_name, email, rating, comment)
VALUES
    (1, N'Nguyễn Văn An (demo)', N'iphone.review01@example.test', 5,
     N'Máy đẹp, cầm chắc tay và thao tác rất mượt. Shop đóng gói cẩn thận, giao đúng màu mình đặt. Rất hài lòng!'),
    (2, N'Trần Thị Bình (demo)', N'iphone.review02@example.test', 4,
     N'Mình dùng iPhone để chụp ảnh, quay video và xử lý công việc hằng ngày. Sau hơn một tuần trải nghiệm, máy phản hồi nhanh, màn hình dễ nhìn và ảnh chụp ban ngày có màu sắc đẹp. Pin đáp ứng được nhu cầu của mình từ sáng đến tối nếu sử dụng vừa phải. Điểm chưa thích là máy hơi ấm khi quay video lâu và phụ kiện đi kèm khá ít. Nhân viên tư vấn nhiệt tình, giao hàng đúng hẹn. Mình chấm 4 sao vì vẫn muốn thời gian sạc nhanh hơn một chút.'),
    (3, N'Lê Minh Tuấn (demo)', N'iphone.review03@example.test', 5,
     N'Chuyển từ máy cũ sang rất dễ, dữ liệu và hình ảnh đồng bộ thuận tiện. Màn hình rõ, loa nghe tốt. Sẽ giới thiệu shop cho bạn bè.'),
    (4, N'Phạm Ngọc Mai (demo)', N'iphone.review04@example.test', 3,
     N'Máy hoạt động ổn, đúng sản phẩm đã đặt. Tuy nhiên thời gian giao chậm hơn dự kiến và hộp bên ngoài hơi móp. Mong shop đóng gói kỹ hơn.'),
    (5, N'Hoàng Đức Huy (demo)', N'iphone.review05@example.test', 2,
     N'Mình chưa hài lòng vì pin hao nhanh hơn kỳ vọng khi dùng liên tục ngoài trời. Đã liên hệ shop để được hướng dẫn kiểm tra thêm.'),
    (6, N'Võ Thảo Linh (demo)', N'iphone.review06@example.test', 4,
     N'Thiết kế đẹp, chụp ảnh gia đình khá tiện và chất lượng cuộc gọi rõ. Máy hơi nặng khi cầm lâu nhưng nhìn chung vẫn phù hợp với nhu cầu của mình.'),
    (7, N'Đặng Quốc Bảo (demo)', N'iphone.review07@example.test', 1,
     N'Trải nghiệm nhận hàng chưa tốt: giao trễ và phản hồi hỗ trợ chậm. Mình đang chờ shop giải quyết nên tạm đánh giá 1 sao.'),
    (8, N'Bùi Hà Phương (demo)', N'iphone.review08@example.test', 5,
     N'Mình mua máy để phục vụ học tập, làm việc và lưu lại những chuyến đi cùng gia đình. Các ứng dụng sử dụng hằng ngày chạy ổn định, thao tác chuyển qua lại nhanh và màn hình hiển thị dễ chịu. Mình đặc biệt thích việc đồng bộ ảnh và ghi chú giữa các thiết bị. Shop hỗ trợ kiểm tra máy khi nhận hàng, giải thích rõ chính sách bảo hành và gửi hóa đơn đầy đủ. Sau vài ngày sử dụng chưa gặp vấn đề gì, tổng thể rất đáng hài lòng.');

DECLARE @DemoOrders TABLE
(
    sample_id tinyint PRIMARY KEY,
    user_id bigint NOT NULL,
    order_code nvarchar(30) NOT NULL,
    review_date datetime2(7) NOT NULL
);

BEGIN TRY
    BEGIN TRANSACTION;

    INSERT INTO dbo.users
        (full_name, email, password_hash, phone, address, role,
         is_locked, is_deleted, created_at, updated_at)
    SELECT s.full_name, s.email, N'!DEMO-NO-LOGIN!', NULL,
           N'[DEMO] Dữ liệu kiểm thử đánh giá iPhone', N'customer',
           1, 0, DATEADD(DAY, -30, @Now), DATEADD(DAY, -30, @Now)
    FROM @Samples AS s
    WHERE NOT EXISTS
        (SELECT 1 FROM dbo.users AS u WITH (UPDLOCK, HOLDLOCK) WHERE u.email = s.email);

    INSERT INTO @DemoOrders (sample_id, user_id, order_code, review_date)
    SELECT s.sample_id, u.id,
           CONCAT(N'DEMO-IP-', @ProductId, N'-', s.sample_id),
           DATEADD(DAY, -CONVERT(int, s.sample_id), @Now)
    FROM @Samples AS s
    INNER JOIN dbo.users AS u ON u.email = s.email;

    -- Schema hiện tại lưu trạng thái đơn bằng tinyint: 5 = completed (hoàn thành).
    INSERT INTO dbo.orders
        (order_code, user_id, receiver_name, receiver_phone, shipping_address,
         subtotal, discount_amount, shipping_fee, total_amount, coupon_id,
         coupon_code_snapshot, payment_method, payment_status, status,
         created_at, updated_at, completed_at, canceled_at)
    SELECT d.order_code, d.user_id, s.full_name, N'0900000000',
           N'[DEMO] Dữ liệu kiểm thử đánh giá iPhone',
           @UnitPrice, 0, 0, @UnitPrice, NULL, NULL, N'COD', N'paid', 5,
           DATEADD(DAY, -2, d.review_date), DATEADD(DAY, -1, d.review_date),
           DATEADD(DAY, -1, d.review_date), NULL
    FROM @DemoOrders AS d
    INNER JOIN @Samples AS s ON s.sample_id = d.sample_id
    WHERE NOT EXISTS
        (SELECT 1 FROM dbo.orders AS o WITH (UPDLOCK, HOLDLOCK) WHERE o.order_code = d.order_code);

    INSERT INTO dbo.order_items
        (order_id, product_id, product_name, sku_snapshot, quantity,
         original_unit_price, unit_price, line_total, created_at)
    SELECT o.id, @ProductId, @ProductName, @Sku, 1,
           @OriginalPrice, @UnitPrice, @UnitPrice, o.created_at
    FROM @DemoOrders AS d
    INNER JOIN dbo.orders AS o ON o.order_code = d.order_code AND o.user_id = d.user_id
    WHERE NOT EXISTS
        (SELECT 1 FROM dbo.order_items AS oi WITH (UPDLOCK, HOLDLOCK)
         WHERE oi.order_id = o.id AND oi.product_id = @ProductId);

    INSERT INTO dbo.reviews
        (user_id, product_id, order_item_id, rating, comment,
         is_visible, is_deleted, created_at, updated_at)
    SELECT d.user_id, @ProductId, oi.id, s.rating, s.comment,
           1, 0, d.review_date, d.review_date
    FROM @DemoOrders AS d
    INNER JOIN @Samples AS s ON s.sample_id = d.sample_id
    INNER JOIN dbo.orders AS o ON o.order_code = d.order_code
        AND o.user_id = d.user_id AND o.status = 5
    INNER JOIN dbo.order_items AS oi ON oi.order_id = o.id AND oi.product_id = @ProductId
    WHERE NOT EXISTS
        (SELECT 1 FROM dbo.reviews AS r WITH (UPDLOCK, HOLDLOCK)
         WHERE (r.user_id = d.user_id AND r.product_id = @ProductId) OR r.order_item_id = oi.id);

    SET @InsertedReviews = @@ROWCOUNT;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

-- Kết quả: lần chạy đầu thêm 8 đánh giá; các lần sau thêm 0 nếu dữ liệu demo còn nguyên.
SELECT @ProductId AS product_id, @ProductName AS product_name,
       @InsertedReviews AS inserted_reviews;

SELECT r.id, u.full_name, r.rating, r.comment, r.created_at
FROM dbo.reviews AS r
INNER JOIN dbo.users AS u ON u.id = r.user_id
INNER JOIN @Samples AS s ON s.email = u.email
WHERE r.product_id = @ProductId
ORDER BY r.created_at DESC, r.id DESC;
