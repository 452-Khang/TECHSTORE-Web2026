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