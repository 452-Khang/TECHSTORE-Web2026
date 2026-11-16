# Biên bản họp số 02 – Kiểm tra tiến độ giữa Sprint S1 và Chốt nội dung Mốc 1

> Đặt tại `docs/meetings/02.md`; dán link vào thẻ `[DOC] Biên bản họp 02` ở cột **Tài liệu & Biên bản** trên Trello.

| Mục          | Nội dung                                                                              |
| ------------ | ------------------------------------------------------------------------------------- |
| Nhóm         | 03 – Đề tài: A. Thương mại điện tử (Website bán đồ điện tử)                           |
| Thời gian    | Thứ 4, 11/11/2026, 20:00 – 20:45 (Họp online giữa tuần – Sprint S1)                   |
| Địa điểm     | Họp trực tuyến qua Discord / Google Meet                                              |
| Chủ trì      | TV1 – Lê Đức Tiến (Trưởng nhóm / PM / Scrum Master)                                   |
| Thư ký       | Trịnh Văn Vũ Khoa                                                                     |
| Giảng viên   | Lữ Cao Tiến                                                                           |
| Có mặt       | TV1 ☑ TV2 ☑ TV3 ☑ TV4 ☑ TV5 ☑                                                      |
| Vắng (lý do) | Không có                                                                              |

---

## 1. Mục tiêu cuộc họp

1. Rà soát tiến độ thực hiện các đầu việc của Sprint S1 trên Trello và GitHub (CSDL, Backend ASP.NET Core Web API, Frontend ReactJS, tài liệu thiết kế)[cite: 33, 50].
2. Kiểm tra việc chạy migration và dữ liệu mẫu SQL Server trên máy của tất cả thành viên[cite: 33, 35, 50].
3. Thống nhất chuẩn giao tiếp RESTful API, Dependency Injection và cơ chế xác thực giữa ASP.NET Core Web API và ReactJS[cite: 50, 53].
4. Phân công cụ thể nội dung trình bày và chuẩn bị minh chứng cho buổi **Mốc 1 (Thứ 6, 13/11/2026)**[cite: 32, 34].

---

## 2. Báo cáo tiến độ từng thành viên (Tính đến 20:00 ngày 11/11/2026)

| Mã TV | Họ và tên           | Việc đã hoàn thành từ sau Buổi 1                                                                                                                      | Nhánh Git / Trạng thái                                      |
| ----- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| TV1   | Lê Đức Tiến         | - Hoàn thiện và merge Biên bản họp 01, Đề cương dự án (`docs/de-cuong.md`).<br>- Vẽ Use case diagram, đặc tả 3 use case chính và Sequence diagram luồng Đặt hàng COD (có transaction)[cite: 32, 34]. | `docs/sequence` – Đang mở PR chờ review      |
| TV2   | Lâm Thanh Phúc      | - Dựng hoàn chỉnh khung dự án **ASP.NET Core Web API** theo kiến trúc 3 lớp (Controllers – Services – Repositories), cấu hình **Dependency Injection** trong `Program.cs` và `appsettings.Development.json` (gitignored)[cite: 37, 50, 53].<br>- Vẽ sơ đồ kiến trúc tổng thể (`docs/architecture.png`)[cite: 34].<br>- Cài đặt chức năng Đăng ký (`TM-04` – `AuthService.Register`): kiểm tra trùng email, băm mật khẩu (BCrypt / ASP.NET Identity), validation lỗi tiếng Việt[cite: 34, 37]. | `feature/TM-04-dang-ky` – Đã push, đang hoàn thiện Đăng nhập[cite: 33, 34] |
| TV3   | Trịnh Văn Vũ Khoa   | - Hoàn thiện 6 wireframe màn hình chính (`docs/wireframes/`)[cite: 32].<br>- Khởi tạo dự án **ReactJS**, cấu hình routing, service gọi API (Axios) và dựng Layout chung responsive trên cả 360 px và 1366 px[cite: 35, 37, 53].<br>- Dựng giao diện Trang chủ (`TM-01`) hiển thị thiết bị điện tử mới & theo danh mục (dữ liệu giả) cùng component dùng chung `ProductCard`[cite: 35, 38]. | `feature/TM-01-trang-chu` – Đã push, chờ review[cite: 33, 35] |
| TV4   | Tạ Nguyễn Đăng Khoa | - Chốt ERD chuẩn hóa 3NF gồm 6 bảng (`users`, `categories`, `products`, `cart_items`, `orders`, `order_items`)[cite: 32, 38, 53].<br>- Viết **Entity Framework Core** Migration (`dotnet ef migrations add`) tạo 6 bảng trên **SQL Server** (kiểu `decimal(18,2)` cho cột tiền tệ, khóa ngoại, index tìm kiếm)[cite: 35, 36, 39, 50, 53].<br>- Viết Seeder dữ liệu mẫu đồ điện tử: 5 danh mục (Điện thoại, Laptop, Tai nghe, Bàn phím, Phụ kiện), 30 sản phẩm, 10 khách hàng, 1 admin, 10 đơn hàng nhiều trạng thái; cập nhật hướng dẫn chạy vào `README.md`[cite: 35]. | `feature/database` – Đã mở PR vào `develop`[cite: 33, 35]   |
| TV5   | Lê Khang            | - Review và merge các PR tài liệu, khung dự án và migration; kiểm tra chạy sạch migration + seed trên SQL Server trống[cite: 34, 36].<br>- Tạo tệp `docs/test-cases.md` và bổ sung test case kiểm thử cho chức năng Đăng ký/Đăng nhập (`TM-04`)[cite: 36].<br>- Rà soát `ai-logs/` của cả 5 thành viên đảm bảo đúng định dạng quy định[cite: 32, 54]. | `docs/test-cases` – Đang thực hiện[cite: 36]               |

---

## 3. Thống nhất kỹ thuật giữa Backend (ASP.NET Core Web API) và Frontend (ReactJS)

1. **Chuẩn hóa phản hồi API & Tài liệu Swagger:**
   - Kích hoạt **Swagger / OpenAPI** trên ASP.NET Core Web API để Frontend (TV3) và các thành viên khác tra cứu endpoint, request/response DTO trực tiếp
   - Thống nhất định dạng JSON trả về đồng nhất (`{ success, message, data, errors }`) và thông báo lỗi validation bằng tiếng Việt rõ từng trường nhập liệu
2. **Xác thực & Phân quyền (Authentication & Authorization):**
   - Sử dụng **JWT Bearer Token** (hoặc Cookie Auth) cấu hình qua middleware của ASP.NET Core; phân quyền rõ 2 vai trò `Customer` và `Admin` bằng `[Authorize(Roles = "Admin")]` ở phía server
3. **Đồng bộ CSDL SQL Server:**
   - Sau khi PR `feature/database` được TV5 merge vào `develop`, tất cả thành viên thực hiện `git pull origin develop` và chạy lệnh `dotnet ef database update` để đồng bộ schema và dữ liệu mẫu đồ điện tử trên máy cá nhân

---

## 4. Vướng mắc và Hướng xử lý

| Vướng mắc / Vấn đề phát sinh                                              | Hướng xử lý đã thống nhất                                                                                  | Người phụ trách |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------- |
| Lỗi CORS khi ReactJS (cổng 5173/3000) gọi sang ASP.NET Core Web API       | TV2 cấu hình `AddCors` trong `Program.cs` cho phép origin của ReactJS ở môi trường Development             | TV2              |
| Cấu hình chuỗi kết nối SQL Server khác nhau giữa máy các thành viên       | Không commit `appsettings.Development.json`; tạo mẫu `appsettings.Example.json` và hướng dẫn trong `README.md` | TV2, TV4        |
| Một số thẻ Trello chưa được cập nhật comment tiến độ cuối ngày            | Nhắc nhở toàn nhóm cập nhật 1 dòng tiến độ trước 21:30 mỗi ngày và kéo thẻ đúng cột trạng thái     | TV1                      |

---

## 5. Kế hoạch công việc đến Mốc 1 (Thứ 6, 13/11/2026) và Phân công trình bày

### 5.1. Công việc cần hoàn tất trước 22:00 Thứ 5 (12/11/2026)

| Thành viên          | Nhiệm vụ ưu tiên trước Mốc 1                                                                                     | Thẻ Trello liên quan                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| TV1 (Lê Đức Tiến)   | - Merge PR Sequence diagram & Biên bản họp 02.<br>- Tổng hợp slide/tài liệu báo cáo Mốc 1 (`docs/moc-1.md`), kiểm tra board Trello đủ nhãn & checklist. | `[DOC] Sequence`, `[DOC] Biên bản họp 02` |
| TV2 (Lâm Thanh Phúc)| - Hoàn tất API Đăng nhập (`TM-04`), trả về JWT Token và thông tin role.<br>- Hoàn thiện `docs/architecture.png` thể hiện rõ luồng Request qua Controller – Service – Repository – EF Core – SQL Server. | `[TM-04] Đăng ký, đăng nhập`     |
| TV3 (Trịnh Văn Vũ Khoa)| - Kết nối giao diện Đăng ký/Đăng nhập ReactJS với API của TV2.<br>- Hoàn thiện Trang chủ (`TM-01`) hiển thị danh sách sản phẩm điện tử từ API thật (hoặc mock chuẩn DTO)[cite: 35]. | `[TM-01] Trang chủ`, `[FE] Layout` |
| TV4 (Tạ Nguyễn Đăng Khoa)| - Merge PR Migration & Seeder SQL Server; kiểm tra lại toàn bộ ràng buộc khóa ngoại, kiểu dữ liệu `decimal` cho giá bán thiết bị điện tử. | `[DB] Migration & seed`            |
| TV5 (Lê Khang)      | - Review toàn bộ PR của `TM-04`, `TM-01`, `docs/sequence`.<br>- Kiểm tra repo sạch (không dính `bin/`, `obj/`, `node_modules/`), sẵn sàng gắn tag `v0.1` sau khi duyệt Mốc 1 | `[TEST] Kiểm tra môi trường`     |

### 5.2. Phân công trình bày bảo vệ Mốc 1 (10 phút tại lớp – Thứ 6, 13/11/2026)[cite: 56]

| Phần trình bày                                                                 | Thời lượng | Người trình bày     | Tài liệu / Minh chứng trên Repo                     |
| ------------------------------------------------------------------------------ | ---------- | ------------------- | --------------------------------------------------- |
| 1. Tổng quan đề tài Website đồ điện tử, phạm vi 12 chức năng & Board Trello    | 2 phút     | TV1 (Lê Đức Tiến)   | `docs/de-cuong.md`, Board Trello   |
| 2. Kiến trúc 3 lớp ASP.NET Core Web API + ReactJS, Dependency Injection & Auth | 2.5 phút   | TV2 (Lâm Thanh Phúc)| `docs/architecture.png`, Swagger UI, code `TM-04` |
| 3. Wireframe 6 màn hình, Layout responsive & giao diện Trang chủ (`TM-01`)     | 2 phút     | TV3 (Trịnh Văn Vũ Khoa)| `docs/wireframes/`, giao diện ReactJS `TM-01` |
| 4. Thiết kế ERD 3NF, EF Core Migration & dữ liệu mẫu SQL Server                | 2 phút     | TV4 (Tạ Nguyễn Đăng Khoa)| `docs/database/erd.png`, SQL Server & Seeder |
| 5. Quy trình quản lý Git (nhánh, PR, review), Test case & Nhật ký AI (`ai-logs/`)| 1.5 phút   | TV5 (Lê Khang)      | Lịch sử GitHub PR, `docs/test-cases.md`, `ai-logs/` |

---

## 6. Lịch họp tiếp theo

- **Thời gian:** 8:00, Thứ 6, ngày 13/11/2026 (Stand-up đầu buổi học 2 trên lớp trước khi trình bày Mốc 1).
- **Nội dung:** Chạy thử toàn bộ luồng demo Mốc 1, kiểm tra lần cuối repo GitHub và chuẩn bị lập kế hoạch Sprint S2.

**Thư ký:** Trịnh Văn Vũ Khoa  
**Xác nhận của các thành viên:** TV1 ☑ | TV2 ☑ | TV3 ☑ | TV4 ☑ | TV5 ☑