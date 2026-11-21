1. Đặc tả Use Case: Đăng nhập (TM-04)
 - Tác nhân: Khách vãng lai, Khách hàng, Quản trị viên (Admin).
 - Tiền điều kiện: Người dùng truy cập trang hoặc giao diện Đăng nhập.
 - Luồng chính (Basic Flow):
    1. Người dùng nhập Email và Mật khẩu.   
    2. Người dùng nhấn nút "Đăng nhập".   
    3. Hệ thống kiểm tra dữ liệu đầu vào phía client và server (định dạng email, mật khẩu không được trống).   
    4. Hệ thống truy vấn CSDL tìm tài khoản theo Email.   
    5. Hệ thống xác thực mật khẩu băm bằng Bcrypt/Identity (NFR-01).   
    6. Hệ thống kiểm tra trạng thái hoạt động của tài khoản (is_active == true).   
    7. Hệ thống tạo session/token đăng nhập và điều hướng người dùng dựa theo vai trò (Khách hàng về Trang chủ/trang vừa xem; Admin chuyển đến trang Dashboard quản trị).
 - Luồng phụ / Ngoại lệ (Alternative / Exception Flows):
    1. E1 - Dữ liệu nhập không hợp lệ: Hệ thống hiển thị thông báo lỗi ngay tại trường dữ liệu tương ứng (ví dụ: "Email không đúng định dạng") (NFR-04).   
    2. E2 - Sai Email hoặc Mật khẩu: Hệ thống trả về thông báo lỗi chung "Thông tin đăng nhập không chính xác" để bảo đảm an toàn thông tin (NFR-01).   
    3. E3 - Tài khoản bị khóa: Nếu tài khoản có cờ is_active == false (bị Admin khóa ở TM-14), hệ thống chặn truy cập và báo: "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Quản trị viên".
2. Đặc tả Use Case: Đặt hàng COD (TM-06)
 - Tác nhân: Khách hàng.   
 - Tiền điều kiện: Khách hàng đã đăng nhập và có ít nhất 1 sản phẩm đồ điện tử trong giỏ hàng (cart_items).   
  - Luồng chính (Basic Flow):
    1. Khách hàng nhấn nút "Tiến hành đặt hàng" từ giao diện giỏ hàng.   
    2. Hệ thống hiển thị trang Checkout gồm danh sách thiết bị điện tử, số lượng và tổng tiền tạm tính.
    3. Khách hàng nhập thông tin giao hàng: Họ tên người nhận, Số điện thoại, Địa chỉ nhận hàng, Ghi chú.   
    4. Khách hàng chọn phương thức "Thanh toán khi nhận hàng (COD)" và nhấn "Xác nhận đặt hàng".   
    5. Hệ thống khởi tạo một Database Transaction (TM-NFR1):   
        + Kiểm tra số lượng tồn kho thời gian thực của các thiết bị trong giỏ (stock >= quantity).   
        + Tạo bản ghi mới trong bảng orders với trạng thái "Chờ xác nhận".   
        + Tạo các bản ghi trong order_items, lưu lại giá của thiết bị tại thời điểm mua (TM-NFR2).   
        + Cập nhật trừ số lượng tồn kho của thiết bị (products.stock = stock - quantity).   
        + Xóa các mục tương ứng trong giỏ hàng (cart_items).   Commit Transaction.   
    6. Hệ thống hiển thị thông báo "Đặt hàng thành công" kèm mã đơn hàng và điều hướng sang trang Đơn hàng của tôi.   
 - Luồng phụ / Ngoại lệ (Alternative / Exception Flows):
    1. E1 - Chưa đăng nhập: Hệ thống chuyển hướng sang trang Đăng nhập và tự động quay lại Checkout sau khi xác thực xong.   
    2. E2 - Sản phẩm hết hàng / Tranh mua thời gian thực: Nếu tồn kho thiết bị không đủ tại thời điểm ghi nhận đơn hàng, hệ thống sẽ Rollback Transaction, giữ nguyên giỏ hàng và thông báo: "Sản phẩm [Tên thiết bị] hiện không đủ số lượng tồn kho" (TM-NFR1).   
    3. E3 - SĐT/Địa chỉ bị trống hoặc sai định dạng: Hệ thống báo lỗi cụ thể ngay tại các trường thông tin sai (NFR-04)
3. Đặc tả Use Case: Quản lý sản phẩm (TM-12)
 - Tác nhân: Quản trị viên (Admin).   
 - Tiền điều kiện: Quản trị viên đã đăng nhập và truy cập trang Quản lý sản phẩm.   
 - Luồng chính (Thêm mới sản phẩm):
    1. Quản trị viên nhấn nút "Thêm sản phẩm mới".   
    2. Hệ thống hiển thị Form nhập gồm: Tên thiết bị, Danh mục (Laptop, Điện thoại, Phụ kiện...), Giá bán, Số lượng tồn kho, Thông số kỹ thuật/Mô tả, và Tải ảnh đại diện.   
    3. Quản trị viên điền dữ liệu, chọn tệp ảnh đại diện (.jpg / .png $\le 2\text{ MB}$) và nhấn "Lưu".   
    4. Hệ thống kiểm tra dữ liệu phía Server: Tên không rỗng, Giá $\ge 0$, Tồn kho $\ge 0$, định dạng và dung lượng tệp ảnh hợp lệ.   
    5. Server lưu file ảnh vào hệ thống và chèn bản ghi sản phẩm mới vào CSDL.   
    6. Hệ thống hiển thị thông báo "Thêm sản phẩm thành công" và cập nhật danh sách.   
 - Luồng phụ / Ngoại lệ (Alternative / Exception Flows):
    1. E1 - Tệp ảnh vượt quá dung lượng hoặc sai định dạng: Hệ thống báo lỗi "Ảnh đại diện phải thuộc định dạng JPG/PNG và dung lượng không vượt quá 2MB".   
    2. E2 - Giá bán hoặc Tồn kho âm: Hệ thống chặn lưu và thông báo "Giá bán và số lượng tồn kho phải lớn hơn hoặc bằng 0"..
    [Sơ đồ use case tổng quan (PDF)](TechStore_UseCase_TongQuan_Include_Extend.pdf)
