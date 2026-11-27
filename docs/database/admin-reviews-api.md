# Quản lý đánh giá cho admin

Trang `/admin/danh-gia` yêu cầu tài khoản `admin`. Chọn sản phẩm ở danh sách bên trái
hoặc mở `/admin/danh-gia?productId=7`. Trang quản lý sản phẩm cũng có liên kết **Đánh giá**
ở mỗi hàng. Bộ lọc và phân trang được giữ trong URL, hỗ trợ tải lại và Back/Forward.

Tất cả API dưới đây yêu cầu JWT có role `admin`; khách chưa đăng nhập nhận 401,
tài khoản thường nhận 403.

| Phương thức | Đường dẫn | Chức năng |
|---|---|---|
| GET | `/api/admin/reviews` | Danh sách, thống kê và phân trang đánh giá |
| GET | `/api/admin/reviews/products` | Tìm sản phẩm và số lượng/điểm đánh giá của từng sản phẩm |
| PATCH | `/api/admin/reviews/{id}/visibility` | Ẩn/hiện, body `{ "isVisible": false }` |
| DELETE | `/api/admin/reviews/{id}` | Gỡ đánh giá, trả 204 |

Danh sách đánh giá nhận `productId`, `keyword` (tên khách hàng, sản phẩm hoặc nội dung,
tối đa 120 ký tự), `rating` (1–5), `isVisible`, `page`, `pageSize` (1–100, mặc định 10).
API sản phẩm nhận `keyword`, `page`, `pageSize` (1–50, mặc định 20).
Trang vượt phạm vi tự chuyển về trang cuối sau khi đếm trên server.

Thống kê `totalCount`, `visibleCount`, `hiddenCount`, `averageRating` áp dụng toàn bộ bộ lọc,
không chỉ các đánh giá của trang hiện tại. Trung bình là NULL khi không có đánh giá.
Danh sách admin bao gồm đánh giá đã ẩn và sản phẩm đã ẩn. Đánh giá đã xóa không xuất hiện.

Ẩn/hiện chỉ đổi `is_visible`. Xóa đặt `is_deleted = 1`, `is_visible = 0`, giữ lịch sử đơn hàng
và nội dung trong database. Không sửa nội dung hay số sao do khách hàng gửi. API công khai
không trả đánh giá đã ẩn hoặc đã xóa.

Không cần migration: sử dụng các cột hiện có của bảng `reviews`.

Kiểm tra: `npm run test:admin-reviews` và các test `AdminReviewServiceTests`.
