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