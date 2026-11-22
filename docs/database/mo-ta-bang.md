# Mô tả CSDL – TechStore (SQL Server)

Sơ đồ: [erd-v2.png](erd-v2.png)

## users
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | int | PK, identity | |
| full_name | nvarchar(100) | NOT NULL | |
| email | nvarchar(150) | NOT NULL, UNIQUE | đăng nhập bằng email |
| password_hash | nvarchar(255) | NOT NULL | chỉ lưu hash |
| phone | nvarchar(20) | | |
| role | nvarchar(10) | NOT NULL, default 'User' | Admin / User |
| is_active | bit | NOT NULL, default 1 | 1 hoạt động; 0 bị khóa, không được đăng nhập hoặc dùng API có xác thực |
| created_at | datetime2 | NOT NULL | |

## categories
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | bigint | PK, identity, CHECK > 0 | đồng bộ với products.category_id |
| name | nvarchar(100) | NOT NULL, UNIQUE | |
| slug | nvarchar(120) | NOT NULL, UNIQUE | |

## products
| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | bigint | PK, identity, CHECK > 0 | C# long |
| category_id | bigint | FK → categories.id, NOT NULL, CHECK > 0 | ON DELETE RESTRICT |
| name | nvarchar(200) | NOT NULL | tên sản phẩm, có chỉ mục tìm kiếm |
| slug | nvarchar(220) | NOT NULL, UNIQUE, khác rỗng | URL thân thiện |
| brand | nvarchar(100) | NULL | thương hiệu, có chỉ mục |
| description | nvarchar(max) | | |
| specifications | nvarchar(max) | NULL hoặc ISJSON = 1 | API nhận/trả đối tượng JSON |
| price | decimal(12,2) | NOT NULL, CHECK > 0 | giá gốc, tối đa 9.999.999.999,99 |
| sale_price | decimal(12,2) | NULL hoặc 0 <= sale_price < price | NULL khi không giảm giá |
| stock_quantity | bigint | NOT NULL, CHECK 0..4294967295 | đầy đủ miền INT UNSIGNED |
| image_path | nvarchar(500) | NULL | đường dẫn hoặc URL ảnh |
| is_visible | bit | NOT NULL, default 1 | 1 hiển thị; 0 ẩn |
| created_at | datetime2 | NOT NULL | UTC, thời điểm tạo |
| updated_at | datetime2 | NOT NULL | UTC, cập nhật khi sửa hoặc trừ kho |

Đối chiếu ảnh đặc tả gồm đủ 14 cột. Dự án tiếp tục dùng SQL Server: `nvarchar` giữ nguyên tiếng Việt;
`JSON` lưu bằng `nvarchar(max)` kèm `ISJSON`; `BOOLEAN` dùng `bit`; `DATETIME` dùng `datetime2`.
SQL Server không có `UNSIGNED`: ID dùng `bigint` dương trong miền `long` (tối đa 9.223.372.036.854.775.807),
còn tồn kho dùng `bigint` kèm CHECK để chứa đủ miền `INT UNSIGNED` trong ảnh.

Migration `AlignProductsWithSchema` đổi tên các cột cũ, giữ dữ liệu, thêm slug `product-{id}`
cho sản phẩm hiện có và khởi tạo `updated_at = created_at`. Sản phẩm mới tự tạo slug từ tên nếu không truyền.
Chi tiết API và cập nhật CSDL: [products-api.md](products-api.md).

## cart_items
| id, user_id (FK), product_id (FK), quantity (CHECK > 0) | UNIQUE (user_id, product_id) | xóa user thì xóa giỏ (Cascade) |

`product_id` dùng `bigint`, đồng bộ với `products.id`.

## orders
| id, user_id (FK → users, Restrict), receiver_name, receiver_phone, shipping_address, status, payment_method, created_at |
Tổng tiền không lưu, tính bằng SUM(quantity * unit_price) từ order_items.

## order_items
| id, order_id (FK → orders, Cascade), product_id (FK → products, Restrict), quantity (CHECK > 0), unit_price | UNIQUE (order_id, product_id) |

`id` và `product_id` dùng `bigint`; `unit_price` dùng `decimal(12,2)` để lưu đúng giá mua,
lấy `sale_price` khi có khuyến mãi, ngược lại lấy `price`.

## reviews

| Cột | Kiểu SQL Server | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | bigint | PK, identity, CHECK > 0 | định danh đánh giá, C# long |
| order_item_id | bigint | NOT NULL, UNIQUE, FK → order_items.id, CHECK > 0 | ON DELETE RESTRICT |
| rating | tinyint | NOT NULL, CHECK 1..5 | số sao, C# byte |
| comment | nvarchar(max) | NULL | nội dung nhận xét, giữ nguyên tiếng Việt |
| created_at | datetime2 | NOT NULL | UTC, thời điểm gửi |
| updated_at | datetime2 | NOT NULL | UTC, thời điểm chỉnh sửa gần nhất |

Bảng giữ đúng 6 cột trong ảnh đặc tả. SQL Server dùng `bigint` dương trong miền `long`
thay cho `BIGINT UNSIGNED`, `tinyint` có miền 0..255 và được giới hạn còn 1..5 bằng CHECK.
Thông tin người mua và sản phẩm được truy ra qua `order_items → orders/users` và `order_items → products`.
Mỗi chi tiết đơn hàng có tối đa một đánh giá. Người mua chỉ gửi đánh giá khi đơn đã hoàn thành,
và chỉ được sửa/xóa đánh giá của mình. Migration `AddReviews` nâng `order_items.id` từ `int` lên `bigint`
trước khi tạo khóa ngoại. Chi tiết API: [reviews-api.md](reviews-api.md).

## Vì sao order_items lưu unit_price?
(viết bằng lời của bạn – xem mục AI bên dưới)

## Chỉ mục
- products(name), products(brand), products(category_id)
- orders(user_id, status)
- Unique: users(email), categories(name), categories(slug), products(slug), cart_items(user_id, product_id), order_items(order_id, product_id), reviews(order_item_id)

## Vì sao orders lưu lại tên, SĐT, địa chỉ?
(bản chụp tại thời điểm đặt hàng)
