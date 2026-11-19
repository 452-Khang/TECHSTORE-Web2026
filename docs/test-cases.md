# Bảng test case – TECHSTORE

| ID | Mã chức năng | Bước thực hiện | Dữ liệu | Kết quả mong đợi | Kết quả thực tế |
| --- | --- | --- | --- | --- | --- |
| TC-TM05-01 | TM-05 | Đăng nhập khách hàng → mở chi tiết sản phẩm → bấm "Thêm vào giỏ" | SP Lenovo IdeaPad (tồn 10), SL 1 | Giỏ có 1 dòng, SL 1, tạm tính = 15.990.000 ₫, bản ghi lưu trong cart_items | |
| TC-TM05-02 | TM-05 | Chưa đăng nhập → bấm "Thêm vào giỏ" | SP bất kỳ | Chuyển về trang đăng nhập, giỏ không thay đổi | |
| TC-TM05-03 | TM-05 | Thêm cùng một sản phẩm hai lần | Chuột Logitech MX (tồn 5) | Chỉ 1 dòng, SL = 2 (không tạo dòng thứ hai) | |
| TC-TM05-04 | TM-05 | Sửa số lượng vượt tồn kho | SP tồn 5, nhập SL 6 | Báo lỗi tiếng Việt, SL giữ nguyên | |
| TC-TM05-05 | TM-05 | Sửa SL hợp lệ, rồi xóa dòng | SP giá 15.990.000 ₫, SL 1 → 2 → xóa | Sau khi sửa tổng = 31.980.000 ₫; sau khi xóa dòng biến mất, tổng cập nhật | |

| TC-TM04-01 | TM-04 | POST /api/auth/register với dữ liệu hợp lệ | Họ tên, email mới, mật khẩu 8+ ký tự, xác nhận trùng khớp | 200, tạo tài khoản customer, cột password_hash là chuỗi băm BCrypt | |
| TC-TM04-02 | TM-04 | POST /api/auth/register với email đã tồn tại | Email có sẵn | 400, thông báo "Email này đã được sử dụng...", không tạo user | |
| TC-TM04-03 | TM-04 | POST /api/auth/register với mật khẩu 7 ký tự | "abc1234" | 400, báo mật khẩu tối thiểu 8 ký tự (hiện mã cho phép 6 ký tự, lỗi BUG-TM04-1) | |
| TC-TM04-04 | TM-04 | POST /api/auth/login đúng tài khoản customer | Tài khoản demo khách hàng | 200, có token, redirectUrl là "/" | |
| TC-TM04-05 | TM-04 | POST /api/auth/login sai mật khẩu | Email đúng, mật khẩu sai | 401, thông báo chung, không lộ email có tồn tại hay không | |
| TC-TM04-06 | TM-04 | POST /api/auth/login tài khoản admin | Tài khoản demo admin | 200, redirectUrl là "/admin" | |
| TC-TM04-07 | TM-04 | GET /api/admin/dashboard bằng token khách hàng | Token customer | 403 Forbidden | |

| ID | Mã chức năng | Bước thực hiện | Dữ liệu | Kết quả mong đợi | Kết quả thực tế |
| --- | --- | --- | --- | --- | --- |
| TC-TM14-01 | TM-14 | Admin mở Người dùng, chuyển trang | 11 tài khoản mẫu, 10 dòng/trang | Danh sách đủ thông tin, trang 2 có tài khoản còn lại; không trả password hash | |
| TC-TM14-02 | TM-14 | Tìm theo toàn bộ hoặc một phần email, có chữ hoa/khoảng trắng | ` KHACHHANG01@TECHSTORE.VN ` | Chỉ hiện tài khoản có email phù hợp, không phân biệt hoa/thường | |
| TC-TM14-03 | TM-14 | Tìm email không tồn tại, sau đó tìm với ô trống | `missing-user`, chuỗi rỗng | Hiện trạng thái không có kết quả; ô trống khôi phục toàn bộ danh sách | |
| TC-TM14-04 | TM-14 | Admin khóa khách hàng rồi tải lại trang | Tài khoản customer đang hoạt động | Trạng thái Đã khóa được lưu vào CSDL; vai trò giữ nguyên | |
| TC-TM14-05 | TM-14 | Đăng nhập tài khoản bị khóa bằng mật khẩu đúng | Email/mật khẩu customer đã khóa | 401, thông báo tài khoản bị khóa, không cấp token | |
| TC-TM14-06 | TM-14 | Dùng token được cấp trước khi khóa gọi profile/giỏ hàng | Token customer đã khóa | 401, không được truy cập dữ liệu hoặc thay đổi giỏ hàng | |
| TC-TM14-07 | TM-14 | Admin mở khóa rồi khách hàng đăng nhập lại | Tài khoản đã khóa | Đăng nhập thành công, giữ vai trò và thông tin tài khoản | |
| TC-TM14-08 | TM-14 | Khách hàng/chưa đăng nhập gọi API quản lý người dùng | GET/PATCH `/api/admin/users` | Khách hàng nhận 403; không token nhận 401; dữ liệu không đổi | |
| TC-TM14-09 | TM-14 | Admin tự khóa tài khoản đang đăng nhập | PATCH trạng thái chính mình thành false | 400, tài khoản vẫn hoạt động; nút tự khóa bị vô hiệu hóa trên UI | |
| TC-TM14-10 | TM-14 | Gửi PATCH trạng thái thiếu/null/sai kiểu hoặc ID không tồn tại | `{}`, `{"isActive":null}`, ID không tồn tại | 400 với trạng thái không hợp lệ; 404 với ID không tồn tại | |
