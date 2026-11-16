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
| created_at | datetime2 | NOT NULL | |

## categories
| id | int | PK | |
| name | nvarchar(100) | NOT NULL, UNIQUE | |
| slug | nvarchar(120) | NOT NULL, UNIQUE | |

## products
| id | int | PK | |
| category_id | int | FK → categories.id, NOT NULL | ON DELETE RESTRICT |
| title | nvarchar(200) | NOT NULL | có chỉ mục (tìm kiếm) |
| author | nvarchar(150) | NOT NULL | có chỉ mục |
| description | nvarchar(max) | | |
| price | decimal(12,0) | NOT NULL, CHECK > 0 | VND |
| stock | int | NOT NULL, CHECK >= 0 | tồn kho |
| image_url | nvarchar(255) | | chỉ lưu đường dẫn |
| is_active | bit | NOT NULL, default 1 | ẩn/hiện |
| created_at | datetime2 | NOT NULL | |

## cart_items
| id, user_id (FK), product_id (FK), quantity (CHECK > 0) | UNIQUE (user_id, product_id) | xóa user thì xóa giỏ (Cascade) |

## orders
| id, user_id (FK → users, Restrict), receiver_name, receiver_phone, shipping_address, status, payment_method, created_at |
Tổng tiền không lưu, tính bằng SUM(quantity * unit_price) từ order_items.

## order_items
| id, order_id (FK → orders, Cascade), product_id (FK → products, Restrict), quantity (CHECK > 0), unit_price | UNIQUE (order_id, product_id) |

## Vì sao order_items lưu unit_price?
(viết bằng lời của bạn – xem mục AI bên dưới)

## Chỉ mục
- products(title), products(author), products(category_id)
- orders(user_id, status)
- Unique: users(email), categories(name), categories(slug), cart_items(user_id, product_id), order_items(order_id, product_id)

## Vì sao orders lưu lại tên, SĐT, địa chỉ?
(bản chụp tại thời điểm đặt hàng)