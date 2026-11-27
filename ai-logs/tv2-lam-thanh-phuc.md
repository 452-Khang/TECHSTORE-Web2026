# AI LOG – THÀNH VIÊN 2 (TV2 – BACKEND LEAD)
- **Đề tài:** Website Thương mại điện tử (Bán sách, thanh toán khi nhận hàng)
- **Chức năng phụ trách:** Khung dự án Backend, CSDL, TM-04 (Đăng ký, đăng nhập, phân quyền), TM-06 (Đặt hàng)
- **Công cụ AI sử dụng:** [Điền công cụ bạn dùng, ví dụ: ChatGPT / Gemini / GitHub Copilot]

---

## [AI-01] Tổ chức cấu trúc thư mục 3 lớp cho dự án
- **Ngày thực hiện:** Ngày 1 (Thứ 2, Tuần 1)
- **Nhánh / Commit:** `feature/khung-du-an` — `chore: cau truc thu muc 3 lop`
- **Prompt đã dùng:**
  > "So sánh cách tổ chức thư mục 3 lớp (Controllers - Services - Repositories/Models) cho dự án website bán sách quy mô nhỏ bằng [Tên framework của nhóm]."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Cấu trúc phân tách rõ trách nhiệm giữa `Controllers` (nhận request, validate cơ bản, trả response), `Services` (xử lý nghiệp vụ) và `Repositories/Models` (truy vấn CSDL).
  - **Loại bỏ:** Các mẫu thiết kế phức tạp như CQRS, MediatR hoặc tách quá nhiều tầng DTO trung gian gây rườm rà cho phạm vi đồ án 3 tuần.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Đối chiếu lại với cấu trúc thư mục chuẩn trên tài liệu chính thức của framework.
  - Khởi tạo thư mục thực tế, chạy thử dự án rỗng thành công trên máy của cả 5 thành viên.

---

## [AI-02] Cấu hình biến môi trường và kết nối CSDL an toàn
- **Ngày thực hiện:** Ngày 2 (Thứ 3, Tuần 1)
- **Nhánh / Commit:** `feature/khung-du-an-db` — `chore: cau hinh ket noi csdl`
- **Prompt đã dùng:**
  > "Cách đọc biến môi trường và cấu hình chuỗi kết nối CSDL an toàn trong [Tên framework], tránh lộ mật khẩu khi đẩy code lên GitHub."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Cách tách thông tin nhạy cảm (DB host, user, password, secret key) sang file cấu hình cục bộ (`.env` / `appsettings.Development.json`) và tạo file mẫu `.env.example` không chứa mật khẩu thật.
  - **Loại bỏ:** Đoạn code fallback chuỗi kết nối mặc định có chứa mật khẩu cứng ngay trong mã nguồn.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Kiểm tra kỹ file `.gitignore` đã loại trừ file cấu hình cục bộ trước khi thực hiện `git add`.
  - Viết trang/route kiểm tra kết nối CSDL và xác nhận kết nối thành công.

---

## [AI-03] Cài đặt đăng ký tài khoản và băm mật khẩu (TM-04)
- **Ngày thực hiện:** Ngày 3 (Thứ 4, Tuần 1)
- **Nhánh / Commit:** `feature/TM-04-dang-ky` — `feat (TM-04): dang ky tai khoan bam mat khau`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-03]`
- **Prompt đã dùng:**
  > "Viết hàm AuthService.register() trong [Tên framework]: kiểm tra email trùng, validate dữ liệu đầu vào tiếng Việt và băm mật khẩu an toàn."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Luồng kiểm tra email đã tồn tại trước khi insert và cách gọi thư viện băm mật khẩu chuẩn (`bcrypt` / `PasswordHasher`).
  - **Loại bỏ:** Các ví dụ dùng thuật toán băm cũ (MD5/SHA1) và các câu thông báo lỗi tiếng Anh mặc định.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Viết lại toàn bộ thông báo lỗi kiểm tra dữ liệu phía server bằng tiếng Việt rõ ràng.
  - Đăng ký thử tài khoản mới, mở CSDL kiểm tra cột mật khẩu đã được mã hóa băm kèm salt (không lưu plaintext) và không in mật khẩu ra console/log.

---

## [AI-04] Xây dựng middleware phân quyền Admin và kiểm soát khóa tài khoản (TM-04)
- **Ngày thực hiện:** Ngày 4 & Ngày 5 (Tuần 1)
- **Nhánh / Commit:** `feature/TM-04-dang-nhap` — `feat (TM-04): dang nhap dang xuat phan quyen`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-04]`
- **Prompt đã dùng:**
  > "Viết middleware/filter kiểm tra người dùng đã đăng nhập, chặn tài khoản bị khóa (is_locked = true) và chỉ cho phép vai trò admin truy cập nhóm route /admin."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Cấu trúc middleware kiểm tra session/JWT và điều hướng theo vai trò sau khi đăng nhập (`admin` vào `/admin`, `customer` về trang chủ).
  - **Loại bỏ:** Thông báo lỗi tách biệt "Email không tồn tại" và "Sai mật khẩu" (gộp thành thông báo chung để tránh lỗ hổng dò quét tài khoản).
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Dùng tài khoản vai trò `customer` truy cập trực tiếp đường dẫn `/admin` -> hệ thống chặn thành công (trả về 403 / chuyển hướng).
  - Khóa thử 1 tài khoản trong CSDL (`is_locked = 1`) và kiểm tra tài khoản đó không thể đăng nhập.

---

## [AI-05] Thiết kế Transaction cho luồng đặt hàng (TM-06)
- **Ngày thực hiện:** Ngày 6 (Thứ 2, Tuần 2)
- **Nhánh / Commit:** `feature/TM-06-dat-hang` — `feat (TM-06): khung OrderService`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-05]`
- **Prompt đã dùng:**
  > "Cách sử dụng transaction trong [Tên ORM] để thực hiện trọn vẹn luồng đặt hàng: đọc giỏ hàng, kiểm tra tồn kho, tạo bản ghi orders và order_items, trừ tồn kho sản phẩm và xóa giỏ hàng."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Cú pháp mở transaction (`BeginTransaction`), `Commit` khi hoàn tất và `Rollback` trong khối `try-catch`.
  - **Chỉnh sửa:** Bổ sung bước lưu snapshot giá bán tại thời điểm đặt hàng vào `order_items` và kiểm tra điều kiện `stock >= quantity` ngay trước khi trừ kho.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Đối chiếu cú pháp quản lý transaction với tài liệu chính thức của ORM đang sử dụng.

---

## [AI-06] Kiểm thử Rollback và viết Unit Test cho `placeOrder()` (TM-06)
- **Ngày thực hiện:** Ngày 7 & Ngày 8 (Tuần 2)
- **Nhánh / Commit:** `feature/TM-06-dat-hang` — `feat (TM-06): dat hang trong transaction`, `test (TM-06): unit test dat hang`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-06]`
  - *PR liên quan:* `[Dán link PR TM-06 trên GitHub]`
- **Prompt đã dùng:**
  > "Viết 2 unit test cho hàm OrderService.placeOrder(): (1) đặt hàng thành công khi đủ tồn kho và (2) đặt hàng vượt quá tồn kho thì ném lỗi rõ ràng và rollback toàn bộ dữ liệu."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Khung kịch bản kiểm thử (Arrange – Act – Assert) cho 2 trường hợp đặt thành công và vượt tồn kho.
  - **Chỉnh sửa:** Tự viết thêm kịch bản giả lập lỗi giữa chừng (ném ngoại lệ ngay sau khi tạo bảng `orders` nhưng chưa trừ tồn kho) để kiểm chứng khả năng rollback của transaction.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Chạy toàn bộ unit test đạt kết quả xanh (Pass).
  - Kiểm tra CSDL sau khi chạy test ném lỗi giữa chừng: xác nhận không phát sinh đơn hàng lỗi và số lượng tồn kho trong bảng `products` không bị trừ sai.
  ## [AI-07] Rà soát lỗi phân quyền và chuẩn hóa cách gọi Middleware (TM-04)
- **Ngày thực hiện:** Ngày 5 (Thứ 6, Tuần 1)
- **Nhánh / Commit:** `fix/TM-04-phan-quyen` — `fix (TM-04): hoan thien phan quyen sau moc 1`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-07]`
- **Prompt đã dùng:**
  > "Rà soát các lỗ hổng phân quyền phổ biến (IDOR, leo thang đặc quyền) trong middleware xác thực của [Tên framework] và cách đóng gói helper lấy thông tin user đang đăng nhập cho các controller khác dùng chung."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Cách tạo hàm/extension lấy `CurrentUserId` và `Role` từ token/session thay vì tin tưởng dữ liệu client gửi lên.
  - **Loại bỏ:** Gợi ý lưu toàn bộ thông tin user (kể cả trạng thái khóa) vào cookie không mã hóa.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Cập nhật lại kiểm tra trạng thái `is_locked` trực tiếp từ CSDL/cache khi xác thực để khóa tài khoản có hiệu lực ngay lập tức.
  - Hướng dẫn các thành viên trong nhóm cách gắn middleware/attribute phân quyền vào các route cần bảo vệ.

---

## [AI-08] Xử lý API/Endpoint tiếp nhận Form đặt hàng và dọn giỏ hàng (TM-06)
- **Ngày thực hiện:** Ngày 8 (Thứ 4, Tuần 2)
- **Nhánh / Commit:** `feature/TM-06-dat-hang` — `feat (TM-06): form dat hang`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-08]`
  - *PR liên quan:* `[Dán link PR TM-06 trên GitHub]`
- **Prompt đã dùng:**
  > "Viết controller xử lý submit form đặt hàng (tên người nhận, SĐT, địa chỉ), gọi OrderService.placeOrder(), trả về thông báo lỗi validate tiếng Việt nếu thiếu dữ liệu hoặc chuyển hướng sang trang đặt hàng thành công."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Cấu trúc validate dữ liệu đầu vào phía server (kiểm tra rỗng, định dạng số điện thoại) trước khi gọi xuống tầng Service.
  - **Loại bỏ:** Đoạn code tự động xóa giỏ hàng ở tầng Controller (đã chuyển vào bên trong transaction của `OrderService` để đảm bảo toàn vẹn dữ liệu).
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Chạy thử luồng đặt hàng hoàn chỉnh từ giỏ hàng → nhập thông tin → đặt hàng → kiểm tra bảng `orders`, `order_items` đã tạo bản ghi và `cart_items` của user đã được xóa sạch.

  ---
  ## [AI-09] Xử lý tranh chấp dữ liệu và khóa tồn kho khi đặt hàng đồng thời (TM-06 / TM-NFR1)
- **Ngày thực hiện:** Ngày 9 (Thứ 5, Tuần 2)
- **Nhánh / Commit:** `fix/TM-06-dong-thoi` — `fix (TM-06): chong ban vuot ton kho`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-09]`
- **Prompt đã dùng:**
  > "Giải thích cơ chế khóa trong CSDL (Pessimistic Lock / cập nhật có điều kiện) khi 2 người dùng đặt mua đồng thời cuốn sách chỉ còn tồn kho bằng 1 trong [Tên ORM / CSDL], đảm bảo chỉ 1 đơn thành công và tồn kho không bị âm."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Kỹ thuật cập nhật nguyên tử (atomic update) bằng điều kiện `stock >= quantity` trực tiếp trong câu lệnh cập nhật tồn kho bên trong transaction, kết hợp kiểm tra số dòng bị ảnh hưởng (`rowsAffected == 0` thì ném lỗi hết hàng và rollback).
  - **Loại bỏ:** Gợi ý nâng mức cô lập toàn bộ transaction lên `Serializable` vì dễ gây deadlock khi nhiều người dùng thao tác cùng lúc.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Chạy kiểm thử gửi 2 request đặt hàng đồng thời cho cuốn sách có `stock = 1`: xác nhận chỉ 1 đơn tạo thành công (`stock` giảm về `0`), phiên còn lại nhận thông báo hết hàng và tồn kho không bị âm (`TM-NFR1` đạt).
  - Ghi nhận kết quả kiểm thử vào thẻ Trello `[TM-06]` và hoàn tất review PR `TM-13`.

---

## [AI-10] Sinh khung Unit Test cho `AuthService` và hoàn thiện test `OrderService` (TM-04, TM-06)
- **Ngày thực hiện:** Ngày 10 (Thứ 6, Tuần 2)
- **Nhánh / Commit:** `test/TM-04-TM-06` — `test (TM-04): unit test auth va order service`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-10]`
- **Prompt đã dùng:**
  > "Viết khung unit test bằng [Tên thư viện test, vd: xUnit / PHPUnit / Jest] cho AuthService với 2 trường hợp: đăng ký trùng email bị từ chối và đăng nhập tài khoản bị khóa (is_locked = true) bị từ chối; đồng thời rà soát lại các test case của OrderService."
- **Gợi ý từ AI (Giữ lại & Loại bỏ):**
  - **Giữ lại:** Cấu trúc tách biệt từng kịch bản kiểm thử (Arrange – Act – Assert) và cách kiểm tra ngoại lệ/thông báo lỗi trả về khi vi phạm điều kiện.
  - **Loại bỏ:** Các đoạn code mock sai tên phương thức thực tế của `AuthService` trong dự án và dữ liệu giả bỏ qua bước kiểm tra mật khẩu đã băm.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Chỉnh sửa lại phần khởi tạo mock cho khớp với signature của `AuthService` và `OrderService` hiện tại.
  - Chạy lệnh test thực tế trên máy: tất cả unit test (≥ 2 test) đều chạy xanh (Pass), sau đó cập nhật checklist trên thẻ Trello `[TEST] Unit test`.
----
## [AI-09] Kiểm thử tranh chấp tồn kho và rà soát tính tiền giảm giá ([TM-06] / TM-NFR1)
- **Nhánh / Commit:** `fix/TM-06-dong-thoi` — `fix (TM-06): chong ban vuot ton kho`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-09]`
- **Nội dung yêu cầu AI (Prompt):**
  > Phân tích kịch bản tranh chấp tồn kho khi nhiều khách đặt hàng cùng lúc và rà soát logic tính tiền giảm giá sản phẩm.
- **Gợi ý từ AI:**
  - Đề xuất kịch bản test 2 luồng mua đồng thời sản phẩm có `StockQuantity = 1`.
  - Phân tích cơ chế cập nhật có điều kiện (`StockQuantity >= Quantity`) và đối chiếu `ExpectedTotal` với `EffectivePrice` (`SalePrice`).
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Tự chạy kịch bản đồng thời thực tế, xác nhận chỉ 1 đơn thành công và không âm kho.
  - Rà soát code `OrderService.cs` và cập nhật bằng chứng lên thẻ Trello `[TM-06]`.

---

## [AI-10] Rà soát mã nguồn và tiêu chuẩn API trước khi duyệt PR (TM-13)
- **Thẻ / PR liên quan:** Pull Request `TM-13` (Quản lý đơn hàng Admin)
- **Nội dung yêu cầu AI (Prompt):**
  > Đối chiếu tiêu chuẩn API, phân quyền và xử lý ngoại lệ trước khi duyệt Pull Request của thành viên.
- **Gợi ý từ AI:**
  - Cung cấp checklist rà soát lỗi logic, lỗ hổng phân quyền và tính toàn vẹn dữ liệu trên các endpoint liên quan.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Tự đọc chi tiết mã nguồn trên GitHub PR `TM-13`, xác nhận đạt yêu cầu và tiến hành duyệt (Approve) gộp nhánh.

---

## [AI-11] Viết Unit Test Backend bằng xUnit cho `AuthService` và `OrderService` ([TEST] Unit test – TM-04, TM-06)
- **Nhánh / Commit:** `test/TM-04-TM-06` — `test (TM-04): unit test auth va order service`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-11]`
- **Nội dung yêu cầu AI (Prompt):**
  > Sinh mã nguồn kiểm thử đơn vị bằng xUnit cho `AuthService` (đăng ký trùng email, đăng nhập tài khoản bị khóa) và bổ sung test case giỏ hàng rỗng cho `OrderService`.
- **Gợi ý từ AI:**
  - Sinh khung 2 file `AuthServiceTests.cs` và test case `PlaceOrderAsync_EmptyCart_ThrowsInvalidOperationException` trong `OrderServiceTests.cs`.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Chuyển đổi môi trường test sang `TestAppDbContext` (SQLite In-Memory); chỉnh sửa constructor `AuthService`, khớp DTO (`RegisterRequestDto`, `LoginRequestDto`) và kiểu trả về tuple.
  - Chạy `dotnet test BackendApi.Tests` đạt **123/123 test xanh (0 failed)**.

---

## [AI-12] Thiết kế chức năng Đánh giá sản phẩm ([TM-09])
- **Nhánh / Commit:** `feat/TM-09-danh-gia` — `feat (TM-09): danh gia san pham`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-12]`
- **Nội dung yêu cầu AI (Prompt):**
  > Thiết kế bảng dữ liệu đánh giá, điều kiện chỉ cho phép đánh giá sản phẩm trong đơn đã "Hoàn thành" và API tính điểm sao trung bình.
- **Gợi ý từ AI:**
  - Gợi ý model `Review` (`reviews`), luồng kiểm tra đơn "Hoàn thành" kết hợp chặn đánh giá trùng trong `POST /api/products/{productId}/reviews` và truy vấn `GET` danh sách bình luận.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Tự tạo migration cập nhật CSDL, đối chiếu xác thực JWT, chạy `dotnet test` xanh.
  - Kiểm thử thực tế trên Swagger/Postman các trường hợp chưa mua hàng, đơn chưa hoàn thành và đánh giá trùng.

---

## [AI-13] Tích hợp cổng Thanh toán online Sandbox ([TM-10])
- **Nhánh / Commit:** `feat/TM-10-thanh-toan-online` — `feat (TM-10): thanh toan online sandbox`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-13]`
- **Nội dung yêu cầu AI (Prompt):**
  > Thiết kế luồng tích hợp cổng thanh toán Sandbox (VNPay/MoMo), tạo chữ ký bảo mật và xử lý callback cập nhật trạng thái đơn.
- **Gợi ý từ AI:**
  - Đề xuất bổ sung `PaymentStatus`, `TransactionNo` vào `Order`; viết `PaymentService` tạo URL ký `HMAC-SHA512` (`POST /api/payments/create-url`) và xác thực `vnp_SecureHash` tại endpoint callback.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Tự cấu hình tham số Sandbox vào `appsettings.json`, chạy migration CSDL.
  - Thực hiện giao dịch thử và kiểm chứng việc cập nhật `PaymentStatus` cũng như chặn callback sai chữ ký.

---

## [AI-14] Thống kê quản trị & Xử lý xung đột Git ([TM-15])
- **Nhánh / Commit:** `feat/TM-15-thong-ke` — `feat (TM-15): thong ke quan tri`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-14]`
- **Nội dung yêu cầu AI (Prompt):**
  > Viết truy vấn tổng hợp doanh thu 12 tháng, top 5 sản phẩm bán chạy, số đơn theo trạng thái và xử lý xung đột khi gộp `develop`.
- **Gợi ý từ AI:**
  - Viết truy vấn LINQ trong `StatisticService` (đảm bảo đủ 12 mốc tháng cho biểu đồ), gắn `[Authorize(Roles = "Admin")]` và hướng dẫn gộp file `Program.cs`.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Tự giải quyết merge conflict trong `Program.cs` (giữ đủ `CouponService`, `PaymentService`, `StatisticsService`).
  - Kiểm tra phân quyền Admin và đối chiếu số liệu JSON trả về khớp với CSDL.

---

## [AI-15] Quản lý Mã giảm giá và khấu trừ khi đặt hàng ([TM-16])
- **Nhánh / Commit:** `feat/TM-16-ma-giam-gia` — `feat (TM-16): ma giam gia`
  - *Trailer commit:* `AI-assisted: [Tên công cụ AI] [AI-15]`
- **Nội dung yêu cầu AI (Prompt):**
  > Thiết kế chức năng quản lý voucher (giảm % hoặc tiền mặt, hạn dùng) và tích hợp khấu trừ tiền khi đặt hàng.
- **Gợi ý từ AI:**
  - Gợi ý entity `Coupon`, bộ API CRUD `/api/admin/coupons`, API kiểm tra mã và cập nhật `OrderService.PlaceOrderAsync` tăng `UsedCount` có điều kiện (`UsedCount < UsageLimit`) trong Transaction.
- **Kiểm chứng & Chỉnh sửa của sinh viên:**
  - Tự chạy migration CSDL, kiểm thử CRUD mã giảm giá bằng quyền Admin.
  - Xác nhận trừ đúng tiền vào `TotalAmount` và chặn các trường hợp mã hết hạn hoặc hết lượt dùng.
  
