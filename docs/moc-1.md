## 1. Thành viên và vai trò

| Mã  | Họ tên             | MSSV       | Vai trò                         |
| --- | ------------------ | ---------- | ------------------------------- |
| TV1 | Lê Đức Tiến        | 0306241496 | Trưởng nhóm, quản lý dự án      |
| TV2 | Lâm Thanh Phúc     | 0306241474 | Backend 1 – xác thực, nghiệp vụ |
| TV3 | Trịnh Văn Vũ Khoa  | 0306241458 | Frontend                        |
| TV4 | Tạ Nguyễn Đăng Khoa| 0306241497 | Backend 2 – cơ sở dữ liệu       |
| TV5 | Lê Khang           | 0306241452 | Git và kiểm thử                 |
## 2. Thông tin chung
| Đề tài | [Thương mại điện tử ] |
| Tên sản phẩm | [Website bán đồ điện tử] |
| Lớp, nhóm | [CĐCNTT24WEBD] – Nhóm [01] |
## 3. Công nghệ
| Thành phần | Lựa chọn | Lý do chọn |
| --- | --- | --- |
| Backend | [ASP.NET Core MVC] | [năng lực nhóm, tài liệu, ...] |
| Frontend | [ReactJS] + [Tailwind] | [...] |
| Cơ sở dữ liệu | [SQL Server] | [...]|
| Kiến trúc | Controller – Service – Repository | Tách nghiệp vụ, dễ viết unit test |
| Công cụ | Git/GitHub, Trello, [VS Code], [AI: ChatGPT/Claude/Gemini] | |
## 4. Kiến trúc

Kiến trúc **phân lớp**, mỗi lớp chỉ gọi lớp ngay dưới nó:

```
Frontend  ->  Controller  ->  Service  ->  Repository  ->  SQL Server (TechStoreDb)
                  ↑
              Middleware (xác thực JWT, check IMemoryCache, phân quyền)
```

| Lớp | Trách nhiệm | Không được làm |
| --- | --- | --- |
| **Middleware** (`Program.cs`) | Cổng bảo vệ đầu tiên: kiểm tra chữ ký JWT (`UseAuthentication`), đối chiếu `IMemoryCache` xem token đã logout chưa và kiểm tra quyền `[Authorize(Roles = "admin")]` (`UseAuthorization`) | Không xử lý logic nghiệp vụ hay truy vấn CSDL |
| **Controller** (`Controllers/` & `DTOs/`) | Nhận request, kiểm tra tính hợp lệ dữ liệu đầu vào qua DTO (`RegisterRequestDto`, `LoginRequestDto`) và trả về mã HTTP (`200`, `400`, `401`, `403`) | Không viết logic nghiệp vụ hay câu lệnh SQL |
| **Service** (`Services/`) | Bộ não xử lý quy tắc nghiệp vụ: chuẩn hóa email, băm/kiểm tra mật khẩu BCrypt, chặn tài khoản `role = 'locked'`, sinh JWT Token và lưu `JTI` vào cache khi đăng xuất | Không đụng tới HTTP Request/Response hay viết trực tiếp truy vấn EF Core |
| **Repository** (`Repositories/`) | Đóng gói các thao tác thêm/sửa/xóa/tìm kiếm dữ liệu (`GetByEmailAsync`, `EmailExistsAsync`) kế thừa từ `BaseRepository` | Không chứa logic nghiệp vụ |
| **Database** (`Data/` & `Models/`) | Ánh xạ Entity `User` qua `AppDbContext` xuống bảng `users` trong SQL Server (`TechStoreDb`) | Không chứa logic xử lý hay kiểm tra quyền |

## 5. ERD:
5.1
| Bảng | Khóa chính | Thuộc tính khác thể hiện trên ERD |
| :--- | :--- | :--- |
| `users` | `id` | `full_name`, `email`, `password_hash`, `phone`, `role`, `created_at` |
| `categories` | `id` | `name`, `slug` |
| `products` | `id` | `category_id (FK)`, `title`, `author`, `description`, `price`, `stock`, `image_url`, `is_active`, `created_at` |
| `cart_items` | `id` | `user_id (FK)`, `product_id (FK)`, `quantity` |
| `orders` | `id` | `user_id (FK)`, `receiver_name`, `receiver_phone`, `shipping_address`, `status`, `payment_method`, `created_at` |
| `order_items` | `id` | `order_id (FK)`, `product_id (FK)`, `quantity`, `unit_price` |
5.2
erDiagram
    categories ||--o{ products : contains}
    users ||--o{ cart_items : owns}
    products ||--o{ cart_items : appears_in}
    users ||--o{ orders : places}
    orders ||--o{ order_items : contains}
    products ||--o{ order_items : referenced_by}

## 6. Danh Sách User Story:
| Mã | Phân hệ | Chức năng | User Story | Tiêu chí chấp nhận (AC) |
| :--- | :--- | :--- | :--- | :--- |
| TM-01 | Khách vãng lai | Trang chủ | Là một khách vãng lai, tôi muốn xem trang chủ hiển thị các sản phẩm mới và sản phẩm theo danh mục để dễ dàng tìm thấy mặt hàng quan tâm. | - Hiển thị sản phẩm mới nhất.<br>- Hiển thị sản phẩm theo từng danh mục. |
| TM-02 | Khách vãng lai | Tìm kiếm, lọc sản phẩm | Là một khách vãng lai, tôi muốn tìm kiếm, lọc và sắp xếp sản phẩm để nhanh chóng tìm được mặt hàng phù hợp. | - Tìm theo tên chính xác/tương đối.<br>- Lọc theo danh mục, khoảng giá.<br>- Sắp xếp theo giá, mới nhất.<br>- Phân trang phía server. |
| TM-03 | Khách vãng lai | Xem chi tiết sản phẩm | Là một khách vãng lai, tôi muốn xem chi tiết sản phẩm để biết các thông tin cụ thể trước khi mua. | - Hiển thị ảnh, giá, mô tả, số lượng tồn.<br>- Nút “Thêm vào giỏ” yêu cầu đăng nhập. |
| TM-04 | Khách vãng lai | Đăng ký, đăng nhập | Là một khách vãng lai, tôi muốn đăng ký/đăng nhập để có thể mua hàng và quản lý đơn. | - Email đăng ký là duy nhất.<br>- Mật khẩu ≥ 8 ký tự.<br>- Điều hướng đúng trang theo vai trò (Khách/Admin) sau đăng nhập. |
| TM-05 | Khách hàng | Giỏ hàng | Là một khách hàng, tôi muốn quản lý giỏ hàng (thêm, sửa, xóa) để kiểm tra lại sản phẩm trước khi thanh toán. | - Thêm, sửa số lượng, xóa sản phẩm.<br>- Không cho phép chọn quá số lượng tồn kho.<br>- Tính tổng tiền.<br>- Lưu dữ liệu trong CSDL. |
| TM-06 | Khách hàng | Đặt hàng (COD) | Là một khách hàng, tôi muốn đặt hàng và thanh toán khi nhận hàng (COD) để hoàn tất việc mua sắm. | - Nhập tên, SĐT, địa chỉ nhận hàng.<br>- Tạo đơn trạng thái “Chờ xác nhận”.<br>- Trừ tồn kho và xóa giỏ hàng trong cùng một transaction. |
| TM-07 | Khách hàng | Đơn hàng của tôi | Là một khách hàng, tôi muốn xem danh sách và chi tiết đơn hàng để theo dõi tình trạng giao nhận. | - Xem danh sách và chi tiết đơn.<br>- Cho phép hủy khi ở trạng thái “Chờ xác nhận”.<br>- Hủy đơn thành công sẽ hoàn lại tồn kho. |
| TM-08 | Khách hàng | Hồ sơ cá nhân | Là một khách hàng, tôi muốn cập nhật thông tin cá nhân và mật khẩu để bảo vệ tài khoản và liên lạc chính xác. | - Sửa họ tên, SĐT, địa chỉ.<br>- Đổi mật khẩu (yêu cầu nhập mật khẩu cũ). |
| TM-09 | Khách hàng | Đánh giá sản phẩm | Là một khách hàng, tôi muốn đánh giá sản phẩm đã mua để chia sẻ trải nghiệm với người khác. | - Đánh giá 1–5 sao và bình luận.<br>- Chỉ áp dụng cho sản phẩm trong đơn hàng “Hoàn thành”. |
| TM-10 | Khách hàng | Thanh toán online thử | Là một khách hàng, tôi muốn thanh toán trực tuyến để không cần dùng tiền mặt khi nhận hàng. | - Tích hợp VNPay/MoMo (sandbox).<br>- Cập nhật đúng trạng thái thanh toán sau giao dịch. |
| TM-11 | Quản trị | Quản lý danh mục | Là một quản trị viên, tôi muốn quản lý các danh mục để tổ chức sản phẩm trên website hợp lý. | - Đầy đủ các chức năng CRUD.<br>- Không cho phép xóa danh mục đang có sản phẩm. |
| TM-12 | Quản trị | Quản lý sản phẩm | Là một quản trị viên, tôi muốn quản lý thông tin sản phẩm để dữ liệu bán hàng luôn chính xác. | - Đầy đủ các chức năng CRUD.<br>- Tải 1 ảnh đại diện (jpg/png, ≤ 2 MB).<br>- Ẩn/hiện sản phẩm.<br>- Tìm kiếm và phân trang. |
| TM-13 | Quản trị | Quản lý đơn hàng | Là một quản trị viên, tôi muốn theo dõi và cập nhật trạng thái đơn hàng để xử lý và giao hàng đúng tiến độ. | - Lọc đơn hàng theo trạng thái.<br>- Chuyển trạng thái: Chờ xác nhận → Đang giao → Hoàn thành, hoặc → Đã hủy.<br>- Không được chuyển ngược trạng thái. |
| TM-14 | Quản trị | Quản lý người dùng | Là một quản trị viên, tôi muốn quản lý danh sách người dùng để kiểm soát quyền truy cập hệ thống. | - Xem danh sách, tìm kiếm theo email.<br>- Khóa/mở khóa tài khoản.<br>- Tài khoản bị khóa không thể đăng nhập. |
| TM-15 | Quản trị | Thống kê | Là một quản trị viên, tôi muốn xem thống kê doanh thu và sản phẩm để nắm bắt tình hình kinh doanh. | - Biểu đồ doanh thu 12 tháng.<br>- Top 5 sản phẩm bán chạy nhất.<br>- Số lượng đơn hàng theo từng trạng thái. |
## 7. Kế Hoạch Sprint S2: