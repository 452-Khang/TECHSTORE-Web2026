New-Item -ItemType Directory -Force -Path "ai-logs"
@'
# Nhật ký sử dụng AI – Lâm Thành Phúc (TV2 - Backend Lead)

### [AI-01] Tổ chức kiến trúc thư mục 3 lớp & Khởi tạo khung dự án ASP.NET Core
- **Ngày / Người dùng:** 2026-11-12 / Lâm Thành Phúc (TV2)
- **Công cụ:** Gemini
- **Giai đoạn:** Thiết kế kiến trúc | Khởi tạo dự án
- **Task / Commit / PR:** Thẻ `[DB] Khung dự án` / Branch `feature/khung-du-an` / Commit `chore: cau truc thu muc 3 lop`
- **Mục đích:** Lựa chọn mô hình tổ chức thư mục 3 lớp cho dự án ASP.NET Core quy mô nhóm 5 người, tạo `.env.example` và chuẩn hóa User Story trên Trello.
- **Prompt chính:** *"So sánh cách tổ chức thư mục 3 lớp cho dự án ASP.NET Core quy mô nhỏ."*
- **Kết quả AI trả về:** Bảng so sánh giữa mô hình 3 lớp trong 1 project (`Controllers` – `Services` – `Repositories/Models`) với Clean Architecture đa project, kèm mẫu cấu hình `.env.example` và User Story cho TM-04, TM-06.
- **Đánh giá:** Chính xác và thực tế. Mô hình 3 lớp đơn project giúp tách biệt rõ luồng xử lý nghiệp vụ và truy vấn CSDL mà không gây cồng kềnh như tách nhiều tầng project.
- **Đã chỉnh sửa gì:** Bổ sung thêm 2 thư mục `DTOs` và `Data` cho phù hợp với đặc thù ASP.NET Core; chỉnh lại chuỗi kết nối SQL Server Express trong `.env.example`.
- **Cách kiểm chứng:** Đối chiếu trực tiếp với tài liệu chính thức của Microsoft (*Common web application architectures - ASP.NET Core*) và chạy thử `dotnet run` trên máy các thành viên.
- **Tỷ lệ mã AI còn giữ lại:** 90%
- **Điều học được:** Cách phân tách trách nhiệm giữa `Controller` (nhận request), `Service` (xử lý logic) và `Repository` (truy vấn DB), cùng nguyên tắc bảo mật chuỗi kết nối bằng `.env.example` + `.gitignore`.
'@ | Out-File -FilePath "ai-logs/tv2-lam-thanh-phuc.md" -Encoding utf8


hi Nhật ký AI (`[AI-02]`)

Mở file **`ai-logs/tv2-lam-thanh-phuc`** ở thư mục gốc và nối tiếp mục `[AI-02]` vào cuối file:

```markdown
---

### [AI-02] Cấu hình kết nối CSDL qua biến môi trường (.env) & Lớp cơ sở BaseRepository
- **Ngày / Người dùng:** thứ 3  / Lâm Thành Phúc (TV2)
- **Công cụ:** Gemini
- **Giai đoạn:** Cấu hình hạ tầng | Lập trình nền tảng
- **Task / Commit / PR:** Thẻ `[DB] Khung dự án` / Branch `feature/khung-du-an-db` / Commit `chore: cau hinh ket noi csdl`
- **Mục đích:** Đọc biến môi trường an toàn từ file `.env` trong ASP.NET Core, thiết lập `AppDbContext`, `BaseRepository<T>` và endpoint kiểm tra kết nối SQL Server.
- **Prompt chính:** *"Cách đọc biến môi trường từ file .env an toàn trong ASP.NET Core và kiểm chứng file .env đã bị chặn trong .gitignore."*
- **Kết quả AI trả về:** Hướng dẫn tích hợp thư viện `DotNetEnv` (`Env.TraversePath().Load()`), kết hợp cơ chế fallback với `appsettings.Development.json`, tạo Generic `BaseRepository<T>` và `HealthController` dùng `CanConnectAsync()`.
- **Đánh giá:** Chính xác, giải quyết triệt để vấn đề khác biệt đường dẫn thư mục khi chạy `dotnet run` từ thư mục con `BackendApi` trong khi `.env` nằm ở thư mục gốc.
- **Đã chỉnh sửa gì:** Bổ sung thêm `appsettings.Development.json` vào `.gitignore` và viết hướng dẫn chi tiết mục "Cài đặt" trong `README.md`.
- **Cách kiểm chứng:** Chạy `git status` xác nhận file `.env` không bị tracked; gọi API `GET /api/health/db` nhận phản hồi HTTP 200 `"Connected"`.
- **Tỷ lệ mã AI còn giữ lại:** 95%
- **Điều học được:** Cách quản lý chuỗi kết nối bảo mật tách biệt khỏi mã nguồn và thiết kế Generic Repository tái sử dụng cho nhiều thực thể.

---

## [AI-03] Xây dựng chức năng Đăng ký tài khoản & Sơ đồ kiến trúc (`[TM-04]`)
- **Ngày thực hiện:** 12/11/2026
- **Công cụ AI sử dụng:** Gemini
- **Nhánh Git / Thẻ Trello:** `feature/TM-04-dang-ky` | Thẻ `[TM-04] Đăng ký, đăng nhập`

### 1. Mục đích sử dụng AI
- Thiết kế sơ đồ kiến trúc tổng thể 4 tầng (Trình duyệt – Web Server – Các lớp xử lý – CSDL) lưu tại `docs/architecture.png`.
- Xây dựng Model `User` ánh xạ chuẩn 7 cột của bảng `users` (`id`, `full_name`, `email`, `password_hash`, `phone`, `role`, `created_at`), `UserRepository`, `AuthService.RegisterAsync()` (kiểm tra trùng email, băm mật khẩu) và kiểm tra dữ liệu phía server kèm thông báo lỗi tiếng Việt.

### 2. Các tệp được AI hỗ trợ tạo / chỉnh sửa
- `docs/architecture.png`: Sơ đồ kiến trúc tổng thể hệ thống.
- `BackendApi/Models/User.cs` & `BackendApi/Data/AppDbContext.cs`: Ánh xạ entity `User` và ràng buộc Unique cho cột `email`.
- `BackendApi/Repositories/IUserRepository.cs` & `UserRepository.cs`: Truy vấn kiểm tra tồn tại email (`EmailExistsAsync`).
- `BackendApi/Services/IAuthService.cs` & `AuthService.cs`: Xử lý nghiệp vụ đăng ký và băm mật khẩu.
- `BackendApi/DTOs/RegisterRequestDto.cs` & `BackendApi/Controllers/AuthController.cs`: Validation dữ liệu đầu vào và trả về thông báo tiếng Việt.
- `BackendApi/Program.cs`: Đăng ký Dependency Injection cho `IUserRepository` và `IAuthService`.

### 3. Kiểm chứng & Rà soát bảo mật
- **Kiểm tra thuật toán băm mật khẩu:** Đã rà soát toàn bộ mã nguồn xác nhận sử dụng thư viện **`BCrypt.Net-Next`** (`BCrypt.Net.BCrypt.HashPassword`) có cơ chế sinh salt ngẫu nhiên tự động; **tuyệt đối không sử dụng MD5 hay SHA1**.
- **Chỉnh sửa thủ công:** Điều chỉnh lại tên cột sang `snake_case` (`[Table("users")]`, `[Column("...")]`) và giới hạn độ dài `role` (`nvarchar(10)`) để khớp 100% với thiết kế ERD của nhóm; sửa vị trí gọi `builder.Services.AddScoped(...)` lên trước `builder.Build()` trong `Program.cs`.
- **Kiểm thử thực tế:** Chạy thử `POST /api/auth/register` trên Swagger và kiểm tra trực tiếp bảng `users` trong SQL Server:
  - Dữ liệu sai định dạng / mật khẩu yếu / email trùng $\rightarrow$ Trả về HTTP 400 kèm thông báo lỗi tiếng Việt rõ ràng.
  - Dữ liệu hợp lệ $\rightarrow$ Trả về HTTP 200, lưu thành công vào SQL Server với `password_hash` dạng chuỗi băm BCrypt (`$2a$11$...`).


# Tuần 2

Ngày 6 – Thứ 2, Tuần 2: Rà soát bảo mật TM-04 & Thiết kế Transaction đặt hàng TM-06

- **Người thực hiện:** Lâm Thành Phúc (TV2 – Backend Lead)
- **Nhiệm vụ:**
  1. Rà soát bảo mật `[TM-04]` (gộp thông báo lỗi đăng nhập, bổ sung CSRF Token).
  2. Thiết kế `OrderService.PlaceOrderAsync()` xử lý đặt hàng trong 1 Transaction (`[TM-06]`).
  3. Viết mã giả và chia checklist cho thẻ Trello `[TM-06]`.

### 1. Câu hỏi (Prompt) đã dùng với AI
- *"Cách sử dụng Transaction trong Entity Framework Core (.NET 10) khi thực hiện nhiều bước ghi dữ liệu liên tiếp (tạo đơn hàng, tạo chi tiết đơn hàng, trừ tồn kho và xóa giỏ hàng) để đảm bảo tính nguyên tử (Atomicity)."*
- *"Viết mã giả (Pseudocode) cho luồng `placeOrder(userId, orderInput)` có kiểm tra tồn kho và rollback khi gặp lỗi."*

### 2. Mã giả thiết kế (`placeOrder`)
```text
FUNCTION placeOrder(userId, orderInput):
    VALIDATE receiverName, receiverPhone, shippingAddress, paymentMethod
    BEGIN TRANSACTION
    TRY:
        cartItems <- SELECT cart_items JOIN products WHERE user_id = userId
        IF cartItems IS EMPTY -> THROW "Giỏ hàng trống"
        FOR EACH item IN cartItems:
            IF item.product.is_active == FALSE OR item.product.stock < item.quantity -> THROW "Không đủ tồn kho"
        newOrder <- INSERT INTO orders (user_id, receiver_name, receiver_phone, shipping_address, status="pending", payment_method)
        SAVE_CHANGES()
        FOR EACH item IN cartItems:
            INSERT INTO order_items (order_id=newOrder.id, product_id, quantity, unit_price=item.product.price)
            UPDATE products SET stock = stock - item.quantity WHERE id = item.product_id
        DELETE FROM cart_items WHERE user_id = userId
        SAVE_CHANGES()
        COMMIT TRANSACTION
    CATCH error:
        ROLLBACK TRANSACTION
        RETHROW error
END FUNCTION

Ngày 7 – Thứ 3, Tuần 2

### Kiểm chứng Transaction Rollback bằng Unit Test (`TM-06`)
- Khởi tạo project `BackendApi.Tests` sử dụng `SqliteConnection("DataSource=:memory:")` kết hợp `TestAppDbContext` để kiểm thử giao dịch ACID thực tế của `OrderService.PlaceOrderAsync()`.
- Đã tự kiểm chứng 3 kịch bản: đặt hàng thành công (trạng thái `"Chờ xác nhận"`, trừ tồn kho, xóa giỏ hàng), đặt vượt tồn kho bị từ chối rõ ràng, và ném lỗi SQL giữa chừng ngay sau khi tạo `Orders` (xác nhận `await transaction.RollbackAsync()` hoàn tác toàn bộ dữ liệu).
- Kết quả chạy `dotnet test BackendApi.Tests`: `total: 3, failed: 0, succeeded: 3`.