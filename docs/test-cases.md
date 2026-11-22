# Bảng test case – TECHSTORE

| ID | Mã chức năng | Bước thực hiện | Dữ liệu | Kết quả mong đợi | Kết quả thực tế |
| --- | --- | --- | --- | --- | --- |
| TC-TM01-01 | TM-01 | Mở trang chủ | Dữ liệu seed | Hiển thị sản phẩm mới và sản phẩm theo danh mục từ API | |
| TC-TM01-02 | TM-01 | Bấm một danh mục trên menu | Danh mục có sản phẩm | Chuyển sang danh sách đúng danh mục | |
| TC-TM02-01 | TM-02 | Tìm theo tên sản phẩm | Từ khóa "tai nghe" | Chỉ trả sản phẩm có tên khớp; phân trang phía server | |
| TC-TM02-02 | TM-02 | Lọc theo danh mục và khoảng giá, sắp xếp theo giá | Danh mục Laptop, giá 10 đến 20 triệu, giá tăng | Kết quả đúng danh mục và khoảng giá, giá tăng dần | |
| TC-TM03-01 | TM-03 | Mở chi tiết một sản phẩm đang bán | Sản phẩm bất kỳ | Hiển thị ảnh, giá (định dạng 120.000 ₫), mô tả, tồn kho | |
| TC-TM03-02 | TM-03 | Bấm "Thêm vào giỏ" khi chưa đăng nhập | Chưa có phiên | Chuyển sang trang đăng nhập, giỏ không đổi | |
| TC-TM04-01 | TM-04 | Đăng ký bằng email đã có trong hệ thống | Email khachhang01@techstore.vn | Báo "Email này đã được sử dụng. Vui lòng chọn email khác."; không tạo thêm user | |
| TC-TM04-02 | TM-04 | Đăng ký bằng email viết hoa khác chữ thường của email đã có | Email KhachHang01@TechStore.vn | Vẫn báo email đã được sử dụng (email được chuẩn hóa chữ thường), không tạo user | |
| TC-TM05-01 | TM-05 | Chưa đăng nhập → bấm "Thêm vào giỏ" | SP bất kỳ | Chuyển về trang đăng nhập, giỏ không thay đổi | |
| TC-TM05-02 | TM-05 | Thêm cùng một sản phẩm hai lần | Chuột Logitech MX (tồn 5) | Chỉ 1 dòng, SL = 2 (không tạo dòng thứ hai) | |
| TC-TM06-01 | TM-06 | Đặt hàng COD hợp lệ | Giỏ có 2 sản phẩm; tên, SĐT, địa chỉ đầy đủ | Tạo đơn "Chờ xác nhận", trừ tồn kho, xóa giỏ trong một transaction; hiện trang đặt hàng thành công | |
| TC-TM06-02 | TM-06 | Đặt hàng khi một sản phẩm không đủ tồn kho | Tồn kho nhỏ hơn số lượng trong giỏ | Báo lỗi rõ ràng, không tạo đơn, tồn kho giữ nguyên (rollback) | |
| TC-TM07-01 | TM-07 | Xem danh sách và chi tiết đơn của tôi | khachhang01 | Chỉ thấy đơn của mình, đủ sản phẩm và tổng tiền | |
| TC-TM07-02 | TM-07 | Mở chi tiết đơn của người khác bằng cách đổi ID | Đăng nhập khachhang02, ID đơn của khachhang01 | 404, "Không tìm thấy đơn hàng." (TM-NFR4) | |
| TC-TM08-01 | TM-08 | Sửa họ tên, SĐT, địa chỉ | Dữ liệu hợp lệ | Lưu thành công, hiển thị thông tin mới sau khi tải lại | |
| TC-TM08-02 | TM-08 | Đổi mật khẩu với mật khẩu cũ sai | Mật khẩu cũ sai | Báo lỗi, không đổi mật khẩu | |
| TC-TM11-01 | TM-11 | Thêm danh mục trùng tên | Tên đã có | Báo lỗi trùng tên | |
| TC-TM11-02 | TM-11 | Xóa danh mục đang có sản phẩm | Danh mục có sản phẩm | Bị chặn, thông báo rõ ràng | |
| TC-TM12-01 | TM-12 | Thêm sản phẩm kèm ảnh png ≤ 2 MB | Dữ liệu hợp lệ | Lưu thành công, ảnh lưu tên ngẫu nhiên | |
| TC-TM12-02 | TM-12 | Tải tệp không phải ảnh hoặc quá 2 MB | Tệp .exe đổi đuôi .jpg | Bị từ chối (kiểm tra theo nội dung) | |
| TC-TM13-01 | TM-13 | Lọc đơn theo trạng thái | Trạng thái "Chờ xác nhận" | Chỉ hiện đơn chờ xác nhận, phân trang | |
| TC-TM13-02 | TM-13 | Chuyển Chờ xác nhận → Đang giao → Hoàn thành | Đơn pending | Từng bước thành công, thống kê cập nhật | |
| TC-TM14-01 | TM-14 | Admin mở Người dùng, chuyển trang | 11 tài khoản mẫu, 10 dòng/trang | Danh sách đủ thông tin, trang 2 có tài khoản còn lại; không trả password hash | |
| TC-TM14-02 | TM-14 | Tìm theo toàn bộ hoặc một phần email, có chữ hoa/khoảng trắng | ` KHACHHANG01@TECHSTORE.VN ` | Chỉ hiện tài khoản có email phù hợp, không phân biệt hoa/thường | |