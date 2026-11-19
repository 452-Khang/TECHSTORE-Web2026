# TM-14 — Quản lý người dùng

Đăng nhập bằng tài khoản admin, chọn **Người dùng** trong menu quản trị hoặc mở `/admin/nguoi-dung`.
Danh sách hiển thị họ tên, email, điện thoại, vai trò, ngày tạo và trạng thái tài khoản; mỗi trang có 10 người dùng.
Nhập toàn bộ hoặc một phần email rồi nhấn **Tìm kiếm**. Để trống ô tìm kiếm và tìm lại để xem toàn bộ danh sách.
Tìm kiếm không phân biệt chữ hoa/thường và bỏ khoảng trắng ở hai đầu.

**Khóa** đặt `users.is_active = 0`; **Mở khóa** đặt lại thành `1`. Thao tác giữ nguyên vai trò,
thông tin tài khoản, giỏ hàng và đơn hàng. Quản trị viên không thể tự khóa tài khoản đang đăng nhập.
Tài khoản bị khóa không được cấp JWT khi đăng nhập; JWT đã cấp trước đó cũng bị từ chối khi gọi API có xác thực.
Sau khi mở khóa, tài khoản đăng nhập lại bình thường.

## Cập nhật CSDL và chạy

Migration `AddUserAccountStatus` bổ sung cột `is_active` kiểu `bit NOT NULL DEFAULT 1`.
Các tài khoản hiện có mặc định vẫn hoạt động. Với dữ liệu cũ dùng `role = locked`, migration chuyển thành
`role = customer, is_active = 0` để tiếp tục chặn đăng nhập. Vai trò gốc của dữ liệu cũ này không được lưu trong schema trước đó.

Khởi động lại Backend sau khi cập nhật mã nguồn; luồng khởi động hiện có tự chạy migration. Có thể chạy riêng từ thư mục gốc:

```powershell
dotnet ef database update --project BackendApi
```

## API

Các endpoint dưới đây yêu cầu `Authorization: Bearer <token>` với vai trò `admin`.
Chưa đăng nhập hoặc tài khoản đã khóa nhận HTTP 401; tài khoản khách hàng đang hoạt động nhận HTTP 403.
API không trả mật khẩu hoặc password hash.

| Phương thức | Đường dẫn | Nội dung |
| --- | --- | --- |
| GET | `/api/admin/users?email=khachhang&page=1&pageSize=10` | Danh sách, tìm theo email và phân trang |
| PATCH | `/api/admin/users/{id}/status` | Khóa/mở khóa với body `{ "isActive": false }` hoặc `{ "isActive": true }` |

GET trả `{ items, totalCount, page, pageSize, totalPages }`. Mỗi phần tử có
`id, fullName, email, phone, role, isActive, createdAt` (`createdAt` là UTC).
Tham số `email` không bắt buộc, tối đa 150 ký tự; `page >= 1`, `pageSize` từ 1 đến 100.
Kết quả sắp theo ngày tạo giảm dần, sau đó ID giảm dần. Trang vượt tổng số trang trả danh sách rỗng.

PATCH trả thông tin người dùng sau cập nhật. Thiếu/null/sai kiểu `isActive` hoặc tự khóa tài khoản trả HTTP 400;
ID không tồn tại trả HTTP 404. Gửi lại cùng trạng thái vẫn thành công.

## Kiểm thử chấp nhận

1. Đăng nhập admin, mở **Người dùng**: danh sách tải từ CSDL, chuyển được trang.
2. Tìm email đầy đủ, một phần email, email có chữ hoa hoặc khoảng trắng: chỉ hiện các tài khoản có email phù hợp.
3. Tìm email không tồn tại: hiện thông báo không có kết quả; tìm với ô trống để xem lại toàn bộ.
4. Khóa một khách hàng: trạng thái đổi sang **Đã khóa** và được giữ sau khi tải lại.
5. Đăng nhập khách hàng bị khóa bằng mật khẩu đúng: nhận thông báo bị khóa và không có JWT.
6. Dùng token được cấp trước khi khóa gọi `/api/auth/profile` hoặc `/api/cart`: nhận HTTP 401.
7. Mở khóa, đăng nhập lại: thành công, vai trò và thông tin tài khoản giữ nguyên.
8. Dùng token khách hàng gọi API quản lý người dùng: nhận HTTP 403, không đổi dữ liệu.
9. Thử tự khóa admin qua API: nhận HTTP 400; trên giao diện nút bị vô hiệu hóa.
10. Ngắt kết nối Backend rồi tải lại danh sách: có thông báo lỗi và nút thử lại.

Kiểm thử tự động các nghiệp vụ tìm kiếm/khóa/mở khóa/đăng nhập nằm trong `BackendApi.Tests/AdminUserServiceTests.cs`:

```powershell
dotnet test BackendApi.Tests
```
