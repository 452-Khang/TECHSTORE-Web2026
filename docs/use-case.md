# Đặc tả Use Case – Hệ thống TECHSTORE

Tài liệu đặc tả các use case TM-01 đến TM-16 đã được hiện thực trong hệ thống. Trong đó: khách vãng lai chưa đăng nhập, khách hàng có vai trò Customer, quản trị viên có vai trò Admin.

## 1. UC-TM01 – Trang chủ (TM-01)

- **Tác nhân chính:** Khách vãng lai.
- **Tác nhân phụ:** Không có.
- **Mục tiêu:** Giúp người dùng xem nhanh sản phẩm mới và sản phẩm theo từng danh mục.
- **Tiền điều kiện:** Hệ thống đã khởi động và CSDL có dữ liệu danh mục/sản phẩm; sản phẩm hiển thị phải đang ở trạng thái bán và chưa bị xóa.
- **Luồng chính:**
  1. Người dùng truy cập trang chủ.
  2. Hệ thống tải danh mục và danh sách sản phẩm từ API.
  3. Hệ thống hiển thị sản phẩm mới nhất theo thứ tự mới nhất.
  4. Hệ thống hiển thị các nhóm sản phẩm theo từng danh mục hoặc khu vực khuyến nghị.
  5. Người dùng có thể chọn một danh mục để chuyển sang danh sách sản phẩm của danh mục đó.
  6. Người dùng có thể chọn một sản phẩm để mở trang chi tiết.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Không tải được dữ liệu: Hệ thống hiển thị trạng thái lỗi hoặc thông báo thử lại.
  - E2 – Không có sản phẩm: Hệ thống hiển thị thông báo danh sách trống.
  - E3 – Ảnh không tồn tại/lỗi tải: Giao diện hiển thị ảnh thay thế hoặc “Chưa có ảnh”.

## 2. UC-TM02 – Tìm kiếm, lọc, sắp xếp và phân trang (TM-02)

- **Tác nhân chính:** Khách vãng lai, khách hàng.
- **Tiền điều kiện:** Danh mục và sản phẩm đã được quản trị viên tạo trong hệ thống.
- **Luồng chính:**
  1. Người dùng truy cập trang danh sách sản phẩm.
  2. Người dùng nhập từ khóa, chọn danh mục/thương hiệu và khoảng giá hoặc chọn tiêu chí sắp xếp.
  3. Hệ thống gửi điều kiện lọc và số trang đến máy chủ.
  4. Máy chủ tìm kiếm, lọc, sắp xếp và phân trang dữ liệu phía server.
  5. Hệ thống hiển thị kết quả cùng thông tin tổng số trang/số lượng sản phẩm.
  6. Người dùng chuyển trang hoặc thay đổi bộ lọc; hệ thống tải lại kết quả tương ứng.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Không có kết quả: Hiển thị danh sách trống và gợi ý bỏ hoặc thay đổi bộ lọc.
  - E2 – Khoảng giá không hợp lệ: Hệ thống yêu cầu nhập số hợp lệ và không thực hiện truy vấn sai tham số.
  - E3 – Tải lại hoặc Back/Forward: Hệ thống giữ bộ lọc và phân trang trên URL để phục hồi trạng thái.

## 3. UC-TM03 – Xem chi tiết sản phẩm (TM-03)

- **Tác nhân chính:** Khách vãng lai.
- **Tiền điều kiện:** Sản phẩm đang ở trạng thái hiển thị và chưa bị xóa.
- **Luồng chính:**
  1. Người dùng chọn một sản phẩm từ trang chủ hoặc trang tìm kiếm.
  2. Hệ thống truy xuất thông tin sản phẩm.
  3. Hệ thống hiển thị ảnh đại diện, tên, giá, mô tả, danh mục, trạng thái và số lượng tồn kho.
  4. Người dùng xem đánh giá công khai hoặc các sản phẩm cùng danh mục nếu chức năng liên quan có sẵn.
  5. Người dùng có thể nhấn “Thêm vào giỏ”.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Sản phẩm không tồn tại hoặc bị ẩn: Hệ thống trả 404 và thông báo không tìm thấy.
  - E2 – Chưa đăng nhập khi thêm giỏ: Hệ thống chuyển sang trang đăng nhập; giỏ hàng không thay đổi.
  - E3 – Sản phẩm hết tồn kho: Hệ thống vô hiệu hóa thao tác thêm hoặc thông báo hết hàng.

## 4. UC-TM04 – Đăng ký và đăng nhập (TM-04)

- **Tác nhân chính:** Khách vãng lai, khách hàng, quản trị viên.
- **Tiền điều kiện:** Người dùng truy cập trang đăng ký hoặc đăng nhập.
- **Luồng chính – Đăng ký:**
  1. Người dùng nhập họ tên, email, mật khẩu và xác nhận mật khẩu.
  2. Hệ thống chuẩn hóa email sang chữ thường và kiểm tra dữ liệu.
  3. Hệ thống kiểm tra email đã tồn tại hay chưa.
  4. Hệ thống băm mật khẩu, tạo tài khoản vai trò Customer và thông báo đăng ký thành công.
- **Luồng chính – Đăng nhập:**
  1. Người dùng nhập email và mật khẩu.
  2. Hệ thống kiểm tra định dạng dữ liệu và truy vấn tài khoản theo email.
  3. Hệ thống xác thực mật khẩu băm.
  4. Nếu tài khoản đang hoạt động, hệ thống tạo phiên/JWT và điều hướng Customer tới trang người dùng hoặc Admin tới trang quản trị.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Email trùng: Báo “Email này đã được sử dụng”.
  - E2 – Mật khẩu dưới 8 ký tự hoặc xác nhận không khớp: Không tạo tài khoản.
  - E3 – Email/mật khẩu sai: Trả thông báo đăng nhập không chính xác chung.
  - E4 – Tài khoản bị khóa: Chặn đăng nhập và yêu cầu liên hệ quản trị viên.

## 5. UC-TM05 – Quản lý giỏ hàng (TM-05)

- **Tác nhân chính:** Khách hàng.
- **Tiền điều kiện:** Khách hàng đã đăng nhập; giỏ hàng được lưu theo tài khoản trong CSDL.
- **Luồng chính:**
  1. Khách hàng nhấn “Thêm vào giỏ” ở trang sản phẩm hoặc trang danh sách.
  2. Nếu sản phẩm đã có trong giỏ, hệ thống cộng số lượng; nếu chưa có, hệ thống tạo một dòng giỏ mới.
  3. Khi sửa số lượng, hệ thống kiểm tra số lượng không âm và không vượt tồn kho hiện tại.
  4. Khi xóa sản phẩm, hệ thống xóa dòng tương ứng khỏi giỏ.
  5. Hệ thống tính tổng tiền của tất cả dòng giỏ và hiển thị số lượng, đơn giá và thành tiền.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Chưa đăng nhập: Chuyển trang đăng nhập; không thay đổi giỏ.
  - E2 – Số lượng vượt tồn kho: Từ chối cập nhật và hiển thị thông báo rõ ràng.
  - E3 – Sản phẩm hết hàng hoặc bị ngừng bán: Hệ thống cấm hoặc giới hạn thao tác thêm/sửa.

## 6. UC-TM06 – Đặt hàng COD và thanh toán (TM-06)

- **Tác nhân chính:** Khách hàng.
- **Tiền điều kiện:** Đã đăng nhập, giỏ hàng có ít nhất một sản phẩm và khách hàng chọn địa chỉ giao hàng hợp lệ.
- **Luồng chính:**
  1. Khách hàng mở trang giỏ hàng và nhấn tiếp tục đặt hàng.
  2. Hệ thống hiển thị danh sách hàng, tổng tiền và biểu mẫu nhận hàng.
  3. Khách hàng nhập họ tên, số điện thoại, địa chỉ và chọn phương thức thanh toán.
  4. Với COD, khách hàng xác nhận đặt hàng.
  5. Hệ thống mở transaction; kiểm tra tồn kho và giá trị giỏ; tạo đơn với trạng thái “Chờ xác nhận”, tạo chi tiết đơn, trừ tồn kho và xóa giỏ.
  6. Nếu toàn bộ thành công, hệ thống commit transaction và hiển thị trang đặt hàng thành công kèm mã đơn.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Thiếu/sai thông tin giao hàng: Hệ thống báo lỗi tại từng trường.
  - E2 – Giỏ trống: Không cho phép tạo đơn.
  - E3 – Tồn kho không đủ hoặc dữ liệu bị thay đổi đồng thời: Rollback toàn transaction; không tạo đơn, không trừ tồn kho và không xóa giỏ.
  - E4 – Mã giảm giá không còn hợp lệ: Từ chối áp dụng hoặc tính lại giá trị đơn.

## 7. UC-TM07 – Đơn hàng của tôi (TM-07)

- **Tác nhân chính:** Khách hàng.
- **Tiền điều kiện:** Khách hàng đã đăng nhập.
- **Luồng chính:**
  1. Khách hàng mở “Đơn hàng của tôi”.
  2. Hệ thống chỉ truy xuất các đơn thuộc tài khoản đang đăng nhập và hiển thị mã đơn, trạng thái, thời gian và tổng tiền.
  3. Khách hàng chọn một đơn để xem chi tiết sản phẩm, số lượng, giá mua và thông tin giao hàng.
  4. Nếu đơn đang ở “Chờ xác nhận”, khách hàng có thể gửi yêu cầu hủy.
  5. Hệ thống xác nhận trạng thái, hủy đơn trong transaction và hoàn lại tồn kho.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Chọn đơn của người khác bằng ID: Hệ thống trả 404/không tìm thấy và không tiết lộ dữ liệu.
  - E2 – Đơn không còn ở “Chờ xác nhận”: Từ chối hủy.
  - E3 – Không có đơn: Hiển thị danh sách trống.

## 8. UC-TM08 – Hồ sơ cá nhân và đổi mật khẩu (TM-08)

- **Tác nhân chính:** Khách hàng.
- **Tiền điều kiện:** Khách hàng đã đăng nhập.
- **Luồng chính – Cập nhật hồ sơ:**
  1. Khách hàng mở trang hồ sơ.
  2. Hệ thống hiển thị họ tên, số điện thoại, địa chỉ và email hiện tại.
  3. Khách hàng sửa thông tin hợp lệ rồi lưu.
  4. Hệ thống cập nhật CSDL và hiển thị dữ liệu mới.
- **Luồng chính – Đổi mật khẩu:**
  1. Khách hàng nhập mật khẩu cũ, mật khẩu mới và xác nhận mật khẩu mới.
  2. Hệ thống xác thực mật khẩu cũ và kiểm tra mật khẩu mới tối thiểu 8 ký tự.
  3. Hệ thống băm và lưu mật khẩu mới.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Mật khẩu cũ sai: Từ chối đổi mật khẩu.
  - E2 – Mật khẩu mới không đủ 8 ký tự hoặc xác nhận không khớp: Hiển thị lỗi.
  - E3 – Số điện thoại/địa chỉ không hợp lệ: Giữ nguyên dữ liệu cũ.

## 9. UC-TM09 – Đánh giá sản phẩm (TM-09)

- **Tác nhân chính:** Khách hàng.
- **Tiền điều kiện:** Khách hàng đã đăng nhập; sản phẩm thuộc một chi tiết đơn hàng đã ở trạng thái “Hoàn thành”.
- **Luồng chính:**
  1. Khách hàng mở sản phẩm hoặc đơn hàng đã hoàn thành.
  2. Hệ thống kiểm tra quyền đánh giá theo tài khoản và đơn hàng.
  3. Khách hàng chọn số sao từ 1 đến 5 và nhập nội dung bình luận.
  4. Hệ thống lưu đánh giá, cập nhật điểm trung bình và danh sách đánh giá công khai.
  5. Khách hàng có thể xem, sửa hoặc xóa đánh giá do mình tạo.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Đơn chưa hoàn thành: Từ chối với thông báo chỉ đánh giá đơn đã hoàn thành.
  - E2 – Sản phẩm đã được đánh giá trong đơn: Không cho đánh giá trùng; cho phép sửa đánh giá hiện có.
  - E3 – Số sao ngoài 1–5 hoặc dữ liệu không hợp lệ: Hệ thống từ chối lưu.

## 10. UC-TM10 – Thanh toán trực tuyến thử nghiệm (TM-10)

- **Tác nhân chính:** Khách hàng.
- **Tác nhân phụ:** Cổng thanh toán VNPAY hoặc MoMo sandbox.
- **Tiền điều kiện:** Đơn thuộc khách hàng, đang chờ thanh toán và phương thức thanh toán online đã được cấu hình.
- **Luồng chính:**
  1. Sau khi tạo đơn bằng VNPAY hoặc MoMo, khách hàng nhấn thanh toán trong trang chi tiết đơn.
  2. Hệ thống kiểm tra trạng thái đơn, số tiền và cấu hình cổng thanh toán.
  3. Hệ thống tạo giao dịch/payment và liên kết thanh toán sandbox.
  4. Khách hàng hoàn tất giao dịch trên cổng thanh toán.
  5. Cổng gửi return/IPN; hệ thống kiểm tra chữ ký, mã giao dịch và số tiền.
  6. Hệ thống cập nhật PaymentStatus và trạng thái thanh toán thành paid hoặc failed.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Cổng chưa cấu hình: Trả lỗi 503 và không tạo giao dịch.
  - E2 – Số tiền không đạt mức VNPAY hoặc nằm ngoài giới hạn MoMo: Từ chối tạo liên kết.
  - E3 – Chữ ký, tham số hoặc số tiền không hợp lệ: Không cập nhật trạng thái thanh toán.
  - E4 – Đang chờ xác nhận giao dịch: Khách hàng có thể kiểm tra/truy vấn trạng thái lại.

## 11. UC-TM11 – Quản lý danh mục (TM-11)

- **Tác nhân chính:** Quản trị viên.
- **Tiền điều kiện:** Quản trị viên đã đăng nhập và có quyền truy cập API quản trị.
- **Luồng chính:**
  1. Quản trị viên mở trang quản lý danh mục.
  2. Hệ thống hiển thị danh sách danh mục.
  3. Quản trị viên có thể thêm danh mục mới hoặc sửa tên/mô tả của danh mục.
  4. Hệ thống kiểm tra dữ liệu bắt buộc và tên danh mục không trùng.
  5. Quản trị viên có thể xóa danh mục không còn sản phẩm.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Tên danh mục trùng: Từ chối thêm/sửa.
  - E2 – Danh mục đang có sản phẩm: Không cho xóa và hiển thị thông báo cần chuyển/xóa sản phẩm trước.
  - E3 – Không tìm thấy danh mục: Trả lỗi 404.

## 12. UC-TM12 – Quản lý sản phẩm (TM-12)

- **Tác nhân chính:** Quản trị viên.
- **Tiền điều kiện:** Quản trị viên đã đăng nhập và truy cập trang quản lý sản phẩm.
- **Luồng chính:**
  1. Quản trị viên tìm kiếm/lọc sản phẩm theo tên hoặc danh mục và chuyển trang.
  2. Khi thêm sản phẩm, quản trị viên nhập tên, danh mục, giá, tồn kho, mô tả và chọn ảnh đại diện.
  3. Hệ thống kiểm tra dữ liệu phía server; tên không rỗng, giá dương, tồn kho không âm, ảnh là JPG/PNG và không vượt 2 MB.
  4. Hệ thống kiểm tra nội dung tệp ảnh, tạo tên ngẫu nhiên và lưu ảnh trên máy chủ.
  5. Hệ thống thêm/cập nhật sản phẩm trong CSDL; quản trị viên có thể bật/tắt hiển thị.
  6. Quản trị viên có thể xóa sản phẩm theo quy tắc nghiệp vụ hiện hành.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Giá/tồn kho không hợp lệ: Chặn lưu.
  - E2 – Tệp không phải JPG/PNG, đổi đuôi hoặc vượt 2 MB: Từ chối.
  - E3 – Không tìm thấy sản phẩm hoặc dữ liệu trùng khóa: Trả thông báo phù hợp.

## 13. UC-TM13 – Quản lý đơn hàng bởi quản trị viên (TM-13)

- **Tác nhân chính:** Quản trị viên.
- **Tiền điều kiện:** Quản trị viên đã đăng nhập và có quyền truy cập trang quản lý đơn hàng.
- **Luồng chính:**
  1. Hệ thống hiển thị danh sách đơn; quản trị viên có thể lọc theo trạng thái và chuyển trang.
  2. Quản trị viên mở chi tiết đơn để xem khách hàng, địa chỉ, sản phẩm và tổng tiền.
  3. Quản trị viên cập nhật trạng thái theo quy tắc một chiều.
  4. Hệ thống áp dụng luồng: Chờ xác nhận → Đang giao → Hoàn thành hoặc Chờ xác nhận/Đang giao → Đã hủy theo luật hệ thống.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Cố chuyển trạng thái ngược: Từ chối, không lưu thay đổi.
  - E2 – Chuyển sang trạng thái không hợp lệ: Hệ thống báo lỗi.
  - E3 – Khi hủy đơn: Hệ thống hoàn lại tồn kho đúng các sản phẩm trong đơn trong transaction.

## 14. UC-TM14 – Quản lý người dùng (TM-14)

- **Tác nhân chính:** Quản trị viên.
- **Tiền điều kiện:** Quản trị viên đã đăng nhập.
- **Luồng chính:**
  1. Quản trị viên mở trang quản lý người dùng.
  2. Hệ thống hiển thị danh sách tài khoản có phân trang; thông tin mật khẩu không được trả ra.
  3. Quản trị viên tìm theo toàn bộ hoặc một phần email; tìm kiếm không phân biệt chữ hoa/thường và loại bỏ khoảng trắng đầu/cuối.
  4. Quản trị viên chọn khóa hoặc mở khóa một tài khoản.
  5. Hệ thống cập nhật cờ trạng thái tài khoản và thông báo kết quả.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Không tìm thấy email: Hiển thị danh sách trống.
  - E2 – Tài khoản bị khóa: Không cho đăng nhập, lưu lý do ở thông báo đăng nhập phù hợp.
  - E3 – Quản trị viên cố tác động tài khoản không hợp lệ: Từ chối hoặc trả lỗi không tìm thấy.

## 15. UC-TM15 – Thống kê quản trị (TM-15)

- **Tác nhân chính:** Quản trị viên.
- **Tiền điều kiện:** Quản trị viên đã đăng nhập.
- **Luồng chính:**
  1. Quản trị viên mở trang thống kê/dashboard.
  2. Hệ thống tính doanh thu 12 tháng gần nhất từ các đơn hoàn thành.
  3. Hệ thống tổng hợp top 5 sản phẩm bán chạy theo số lượng trong đơn hoàn thành.
  4. Hệ thống thống kê số đơn theo từng trạng thái.
  5. Giao diện hiển thị các chỉ số dưới dạng thẻ, bảng và/hoặc biểu đồ.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Không có dữ liệu: Hiển thị doanh thu bằng 0, danh sách top rỗng hoặc không có đơn.
  - E2 – Không có quyền Admin: Hệ thống chặn truy cập API và giao diện.
  - E3 – Dữ liệu thay đổi trong quá trình truy vấn: Sử dụng dữ liệu tổng hợp mới nhất sau truy vấn.

## 16. UC-TM16 – Quản lý và sử dụng mã giảm giá (TM-16)

- **Tác nhân chính:** Quản trị viên, khách hàng.
- **Tiền điều kiện:** Mã giảm giá đã được tạo hoặc khách hàng có giỏ hàng khi kiểm tra mã.
- **Luồng chính – Quản trị:**
  1. Quản trị viên mở trang quản lý mã giảm giá.
  2. Quản trị viên tạo/sửa mã gồm loại giảm theo phần trăm hoặc số tiền cố định, giá trị, đơn tối thiểu, mức giảm tối đa, thời gian hiệu lực, giới hạn lượt dùng và trạng thái.
  3. Hệ thống chuẩn hóa mã chữ hoa, kiểm tra trùng mã và khoảng thời gian hợp lệ.
  4. Quản trị viên có thể xóa mềm mã hoặc ngừng kích hoạt.
- **Luồng chính – Khách hàng:**
  1. Khách hàng nhập mã giảm giá trong giỏ hàng hoặc trang thanh toán.
  2. Hệ thống kiểm tra mã tồn tại, đang kích hoạt, trong thời gian hiệu lực, đạt đơn tối thiểu và chưa hết lượt sử dụng.
  3. Hệ thống tính số tiền giảm và tổng thanh toán; khách hàng có thể xác nhận mã.
  4. Khi đặt hàng, hệ thống áp dụng lại mã và lưu mã giảm giá/giá trị giảm trên đơn.
- **Luồng thay thế / ngoại lệ:**
  - E1 – Mã trùng hoặc thời gian kết thúc không sau thời gian bắt đầu: Từ chối lưu.
  - E2 – Mã không tồn tại, hết hạn, chưa kích hoạt hoặc hết lượt: Thông báo tương ứng.
  - E3 – Giá trị đơn chưa đạt mức tối thiểu: Không áp dụng mã.

## Ghi chú quan hệ use case

- **Include:** Đăng nhập → kiểm tra trạng thái tài khoản; Đặt hàng → kiểm tra tồn kho/giỏ hàng; Thanh toán online → cập nhật giao dịch.
- **Extend:** Từ chi tiết sản phẩm có thể chuyển sang thêm giỏ; từ giỏ hàng có thể áp dụng mã giảm giá; từ đơn hàng có thể xem chi tiết, hủy hoặc đánh giá sau khi hoàn thành.
- **Ràng buộc chung:** Thao tác tạo/hủy đơn, trừ/hoàn tồn kho và thay đổi giỏ phải được thực hiện nhất quán trong transaction; dữ liệu đầu vào và quyền truy cập đều kiểm tra ở phía server.

[Sơ đồ use case tổng quan](TechStore_UseCase_TongQuan_Include_Extend.pdf)
