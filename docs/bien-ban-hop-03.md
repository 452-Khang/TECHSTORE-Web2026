# Biên bản họp số 03 – Mốc 1 (Bảo vệ thiết kế) và Kế hoạch Sprint S2

> Đặt tại `docs/meetings/03.md`; dán link vào thẻ `[DOC] Biên bản họp 03` ở cột **Tài liệu & Biên bản** trên Trello.

| Mục          | Nội dung                                                                              |
| ------------ | ------------------------------------------------------------------------------------- |
| Nhóm         | 03 – Đề tài: A. Thương mại điện tử (Website bán đồ điện tử TECHSTORE)                 |
| Thời gian    | Thứ 6, 13/11/2026, 8:00 – 11:30 (Buổi học 2 – Mốc 1)                                  |
| Địa điểm     | Phòng học F7.2                                                                        |
| Chủ trì      | TV1 – Lê Đức Tiến (Trưởng nhóm / PM / Scrum Master)                                   |
| Thư ký       | Trịnh Văn Vũ Khoa                                                                     |
| Giảng viên   | Lữ Cao Tiến                                                                           |
| Có mặt       | TV1 ☑ TV2 ☑ TV3 ☑ TV4 ☑ TV5 ☑                                                      |
| Vắng (lý do) | Không có                                                                              |

---

## 1. Mục tiêu cuộc họp

1. Trình bày Mốc 1 (khoảng 10 phút) trước giảng viên: backlog, ERD, kiến trúc, cấu trúc thư mục, AI log.
2. Ghi nhận toàn bộ góp ý của giảng viên; mỗi góp ý tạo thành 1 thẻ Trello có người phụ trách, nhãn S2.
3. Chỉnh thiết kế (ERD, kiến trúc, phân quyền) theo góp ý và tiếp tục code các chức năng nền.
4. Sprint review Sprint S1, gắn tag `v0.1` trên `main` và lập kế hoạch Sprint S2 (đến Thứ 2, 16/11/2026).

---

## 2. Kết quả Sprint S1 – Báo cáo từng thành viên (Tính đến 8:00 ngày 13/11/2026)

| Mã TV | Họ và tên           | Việc đã hoàn thành trong Sprint S1                                                                                                                     | Nhánh Git / Trạng thái                          |
| ----- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| TV1   | Lê Đức Tiến         | - Merge Đề cương (`docs/de-cuong.md`), Biên bản họp 01 và 02.<br>- Hoàn thiện Use case diagram, đặc tả 3 use case chính và Sequence diagram luồng Đặt hàng COD (có transaction).<br>- Tổng hợp tài liệu Mốc 1 (`docs/moc-1.md`), cập nhật board Trello đúng trạng thái thực tế. | `docs/use-case`, `docs/sequence`, `docs/moc-1` – Đã merge |
| TV2   | Lâm Thanh Phúc      | - Khung dự án **ASP.NET Core Web API** 3 lớp (Controllers – Services – Repositories), Dependency Injection trong `Program.cs`, `appsettings.Example.json` (không commit mật khẩu).<br>- Hoàn thành `TM-04`: Đăng ký (băm mật khẩu, kiểm tra trùng email), Đăng nhập (JWT Bearer), Đăng xuất, phân quyền `Customer` / `Admin` bằng `[Authorize(Roles = "Admin")]`, chặn tài khoản bị khóa.<br>- Hoàn thiện `docs/architecture.png`; cấu hình `AddCors` cho ReactJS. | `feature/TM-04-dang-ky`, `feature/TM-04-dang-nhap` – Đã merge (còn chỉnh phân quyền theo góp ý) |
| TV3   | Trịnh Văn Vũ Khoa   | - 6 wireframe hoàn chỉnh (`docs/wireframes/`).<br>- Dự án **ReactJS**: routing, service gọi API (Axios), Layout chung responsive 360 px / 1366 px.<br>- Giao diện Đăng ký / Đăng nhập hiển thị lỗi validation từ server; Trang chủ `TM-01` với `ProductCard` dùng chung (dữ liệu giả). | `feature/layout`, `feature/TM-01-trang-chu`, `feature/TM-04-giao-dien` – Đã merge |
| TV4   | Tạ Nguyễn Đăng Khoa | - Chốt ERD 3NF 6 bảng (`users`, `categories`, `products`, `cart_items`, `orders`, `order_items`), xuất `docs/database/erd-final.png` và `mo-ta-bang.md`.<br>- **EF Core** Migration trên **SQL Server** (`decimal(18,2)` cho tiền, khóa ngoại, index tìm kiếm) và Seeder đồ điện tử (5 danh mục, 30 sản phẩm, 10 khách hàng, 1 admin, 10 đơn hàng nhiều trạng thái). | `feature/database`, `docs/erd` – Đã merge |
| TV5   | Lê Khang            | - Review và merge các PR S1; kiểm tra migration + seed chạy sạch trên SQL Server trống.<br>- Hoàn thiện `docs/git-rules.md`, `docs/cau-truc-thu-muc.md`, `docs/test-cases.md` (test case `TM-04`), rà README và `ai-logs/` (mỗi người ≥ 2 mục). | `docs/git-rules`, `docs/test-cases`, `docs/cau-truc-thu-muc` – Đã merge |

> Thẻ S1 chưa xong (nếu có): chuyển nhãn sang S2, ghi lý do trễ trên thẻ → **[điền: tên thẻ – lý do]** / Không có.

---

## 3. Nội dung trình bày Mốc 1 (tiết 1–2)

| Phần trình bày                                                                  | Thời lượng | Người trình bày          | Minh chứng trên Repo                                   |
| ------------------------------------------------------------------------------- | ---------- | ------------------------ | ------------------------------------------------------ |
| 1. Tổng quan đề tài, phạm vi 12 chức năng Mức B, Product Backlog 16 user story  | 2 phút     | TV1 (Lê Đức Tiến)        | `docs/de-cuong.md`, Board Trello                       |
| 2. Kiến trúc 3 lớp ASP.NET Core Web API + ReactJS, Dependency Injection, Auth   | 2.5 phút   | TV2 (Lâm Thanh Phúc)     | `docs/architecture.png`, Swagger UI, code `TM-04`      |
| 3. Wireframe 6 màn hình, Layout responsive, giao diện `TM-01`                    | 2 phút     | TV3 (Trịnh Văn Vũ Khoa)  | `docs/wireframes/`, giao diện ReactJS                  |
| 4. ERD 3NF, EF Core Migration, dữ liệu mẫu SQL Server                            | 2 phút     | TV4 (Tạ Nguyễn Đăng Khoa)| `docs/database/erd-final.png`, Seeder                  |
| 5. Quy trình Git (nhánh, PR, review), test case, AI log                          | 1.5 phút   | TV5 (Lê Khang)           | Lịch sử PR GitHub, `docs/test-cases.md`, `ai-logs/`    |

---

## 4. Góp ý của giảng viên Lữ Cao Tiến và hướng xử lý

Mỗi góp ý được tạo thành 1 thẻ Trello (nhãn S2, có người phụ trách).

| STT | Nội dung góp ý                                              | Hướng xử lý                         | Người phụ trách | Hạn          |
| --- | ----------------------------------------------------------- | ----------------------------------- | --------------- | ------------ |
| 1   | **[điền – góp ý về kiến trúc / phân quyền]**                | **[điền]**                          | TV2             | Thứ 2, 16/11 |
| 2   | **[điền – góp ý về ERD / migration]**                       | **[điền]**                          | TV4             | Thứ 2, 16/11 |
| 3   | **[điền – góp ý về wireframe / giao diện]**                 | **[điền]**                          | TV3             | Thứ 2, 16/11 |
| 4   | **[điền – góp ý về Git / AI log / quản lý dự án]**          | **[điền]**                          | TV5, TV1        | Thứ 2, 16/11 |

---

## 5. Công việc triển khai trong buổi (tiết 3–4) và Sprint review (tiết 5)

| Thành viên | Công việc thực hiện                                                                                             | Nhánh Git                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| TV1        | Ghi góp ý thành thẻ Trello; soạn biên bản 03 và kế hoạch S2                                                     | `docs/gop-y-moc-1`                         |
| TV2        | Hoàn thiện phân quyền; kiểm tra tài khoản bị khóa không đăng nhập được; hướng dẫn nhóm dùng `[Authorize]`        | `fix/TM-04-phan-quyen`                     |
| TV3        | Dựng khung trang danh sách sản phẩm (`TM-02`) dùng `ProductCard`                                                | `feature/TM-02-danh-sach`                  |
| TV4        | Sửa migration/seed và ERD final theo góp ý; bắt đầu `TM-11` Quản lý danh mục                                    | `fix/db-gop-y`, `feature/TM-11-danh-muc`   |
| TV5        | Bắt đầu `TM-05` Giỏ hàng (model, repository); PR `develop` → `main` và gắn tag **v0.1**                          | `feature/TM-05-gio-hang`                   |

**Kết luận Sprint review S1:** đã xong toàn bộ tài liệu thiết kế, CSDL (migration + seed), khung dự án và `TM-04`; chưa làm các chức năng nghiệp vụ (danh mục, sản phẩm, giỏ hàng, đặt hàng) – chuyển sang S2/S3. Tag `v0.1` đã gắn trên `main`.

---

## 6. Thống nhất kỹ thuật

1. **Swagger / OpenAPI** là tài liệu API chính; mọi endpoint mới phải có DTO request/response rõ ràng; JSON trả về thống nhất `{ success, message, data, errors }`, lỗi validation bằng tiếng Việt theo từng trường.
2. **Quy trình đồng bộ:** sau mỗi lần merge, mọi thành viên `git pull origin develop` và chạy `dotnet ef database update` để cập nhật schema và dữ liệu mẫu.
3. **Quy ước nhánh:** mỗi chức năng 1 nhánh `feature/TM-xx-...`, PR nhỏ, ít nhất 1 người khác review; commit theo Conventional Commits, có trailer `AI-assisted: <công cụ> [AI-xx]` khi dùng AI.

---

## 7. Vướng mắc và Hướng xử lý

| Vướng mắc / Vấn đề phát sinh                                        | Hướng xử lý đã thống nhất                                                                      | Người phụ trách |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------- |
| Phân quyền cần chỉnh theo góp ý, ảnh hưởng các chức năng admin      | TV2 hoàn thiện sớm và hướng dẫn cả nhóm gọi `AuthService` / `[Authorize]`                      | TV2             |
| Nhiều PR cùng lúc dễ xung đột                                       | `git pull origin develop` trước khi tạo nhánh; PR nhỏ, review trong ngày                       | TV5             |
| Thẻ S1 trễ                                                          | Dùng cuối tuần (Thứ 7, Chủ nhật) để bù, ghi bình luận lên thẻ                                  | TV1             |

---

## 8. Kế hoạch Sprint S2 (đến Thứ 2, 16/11/2026)

**Mục tiêu S2:** xử lý hết góp ý Mốc 1 và khởi động các chức năng nền: danh mục, người dùng, trang chủ dữ liệu thật, giỏ hàng.

| Thẻ Trello                  | Người phụ trách | Công việc chi tiết                                                    | Hạn          |
| --------------------------- | --------------- | --------------------------------------------------------------------- | ------------ |
| `[TM-11]` Quản lý danh mục  | TV4             | CRUD danh mục; không xóa danh mục đang có sản phẩm                    | Thứ 2, 16/11 |
| `[TM-14]` Quản lý người dùng| TV1             | Danh sách phân trang server, tìm theo email                           | Thứ 2, 16/11 |
| `[TM-01]` Trang chủ         | TV3             | Thay dữ liệu giả bằng API thật (sản phẩm mới, theo danh mục)          | Thứ 2, 16/11 |
| `[TM-02]` Tìm kiếm, lọc     | TV3             | Khung trang danh sách                                                 | Thứ 2, 16/11 |
| `[TM-05]` Giỏ hàng          | TV5             | `CartService.Add`, không vượt tồn kho                                 | Thứ 2, 16/11 |
| Thẻ góp ý Mốc 1             | Theo mục 4      | Xử lý toàn bộ góp ý                                                   | Thứ 2, 16/11 |

---

## 9. Lịch họp tiếp theo

- **Thời gian:** 8:00, Thứ 2, ngày 16/11/2026 (Stand-up đầu buổi học 3 trên lớp, mỗi người 2 phút).
- **Nội dung:** báo cáo kết quả S2, lập Sprint S3 (đến Thứ 6, 20/11/2026), rà soát bảo mật sau chuyên đề của giảng viên.

**Thư ký:** Trịnh Văn Vũ Khoa  
**Xác nhận của các thành viên:** TV1 ☑ | TV2 ☑ | TV3 ☑ | TV4 ☑ | TV5 ☑