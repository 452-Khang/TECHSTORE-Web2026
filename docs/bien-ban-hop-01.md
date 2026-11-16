# Biên bản họp số 01 – Khởi động dự án và Kế hoạch Sprint S1

> Đặt tại `docs/meetings/01.md`; dán link vào thẻ `[DOC] Biên bản họp 01` ở cột **Tài liệu & Biên bản** trên Trello.

| Mục          | Nội dung                                                                        |
| ------------ | ------------------------------------------------------------------------------- |
| Nhóm         | 03 – Đề tài: A. Thương mại điện tử (Website bán đồ điện tử) |
| Thời gian    | Thứ 2, 09/11/2026, 8:00 – 11:30 (Buổi học 1 – Khởi động dự án)    |
| Địa điểm     | Phòng học F7.2                                                     |
| Chủ trì      | TV1 – Lê Đức Tiến (Trưởng nhóm )          |
| Thư ký       | Trịnh Văn Vũ Khoa                                                       |
| Giảng viên   | Lữ Cao Tiến                                                         |
| Có mặt       | TV1 ☑ TV2 ☑ TV3 ☑ TV4 ☑ TV5 ☑                                       |
| Vắng (lý do) | Không có                                                                        |

---

## 1. Thành lập nhóm và Phân vai

Nhóm thống nhất cơ cấu 5 thành viên và phân công vai trò chuyên môn cùng các chức năng bắt buộc (Mức B) theo đặc tả

| Mã TV | Họ và tên           | Vai trò chính              | Chức năng bắt buộc phụ trách (Mức B)   |
| ----- | ------------------- | -------------------------- | --------------------------------------|
| TV1   | Lê Đức Tiến         | Trưởng nhóm (LD)           | TM-14, TM-08                           |
| TV2   | Lâm Thanh Phúc      | Backend                    | TM-04, TM-06                           |
| TV3   | Trịnh Văn Vũ Khoa   | Frontend                   | TM-01, TM-02, TM-03                    |
| TV4   | Tạ Nguyễn Đăng Khoa | Cơ sở dữ liệu (Database)   | TM-11, TM-12                           |
| TV5   | Lê Khang            | Git & Kiểm thử             | TM-05, TM-07, TM-13                    |

*Ghi chú: Các chức năng cộng điểm (Mức C: TM-09, TM-10, TM-15, TM-16) sẽ do nhóm tự phân bổ sau Mốc 2 (buổi 4) cho các thành viên hoàn thành sớm phần bắt buộc[cite: 2, 3, 12].*

---

## 2. Chốt đề tài, phạm vi và công nghệ

1. **Đề tài:** Website bán đồ điện tử trực tuyến (một cửa hàng duy nhất, sản phẩm không có biến thể cấu hình/màu sắc/dung lượng).
2. **Phạm vi chức năng:**
   - Hoàn thành trọn vẹn **12 chức năng bắt buộc (Mức B)** từ `TM-01` đến `TM-08` và `TM-11` đến `TM-14` trên 3 phân hệ (Khách vãng lai, Khách hàng, Quản trị)[cite: 1, 2].
   - **Ngoài phạm vi (loại trừ để đảm bảo tiến độ 3 tuần):** Nhiều người bán (marketplace), biến thể sản phẩm (RAM, màu sắc, dung lượng), tích hợp đơn vị vận chuyển, hoàn tiền, chat với người bán, gợi ý sản phẩm[cite: 1, 3].
3. **Tổ hợp công nghệ & Kiến trúc:**
   - **Backend:** API (tổ chức theo kiến trúc 3 lớp: Controller – Service – Repository/Model)
   - **Frontend:** ReactJS (giao tiếp với Backend qua RESTful API định dạng ).
   - **Cơ sở dữ liệu:** SQL Server (6 bảng chính: `users`, `categories`, `products`, `cart_items`, `orders`, `order_items` – lưu giá tại thời điểm mua).
   - **Xác thực & Phân quyền:** 
4. **Đề cương dự án:** Đã hoàn thiện bản tóm tắt 1 trang (`docs/de-cuong.md`) và được giảng viên Lữ Cao Tiến thông qua tại tiết 5.

---

## 3. Công cụ quản lý và Quy ước làm việc nhóm

1. **Quản lý tiến độ (Trello):**
   - Đã khởi tạo board Trello gồm 7 cột, thiết lập đầy đủ nhãn (Must/Could, S1/S2/S3, loại thẻ) và mời đủ 5 thành viên cùng giảng viên.
   - Đã tạo Product Backlog với đầy đủ 16 user story (`TM-01` đến `TM-16`) kèm tiêu chí chấp nhận.
2. **Quản lý mã nguồn (Git / GitHub):**
   - Khởi tạo repository ở chế độ Private, mời giảng viên quyền Read/Reporter.
   - Cấu trúc nhánh: `main` (phát hành), `develop` (tích hợp), nhánh công việc `feature/<mã-task>-<mô-tả>` hoặc `docs/<tên>`. Cấm commit trực tiếp lên `main` và `develop`.
   - Quy tắc commit theo chuẩn Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`) . Mọi Pull Request vào `develop` phải có ít nhất 1 thành viên khác review (do TV5 điều phối).
3. **Quy tắc sử dụng AI:**
   - Mọi thành viên tạo tệp nhật ký riêng trong thư mục `ai-logs/<ho-ten>.md` và ghi nhận ngay từ lần sử dụng AI đầu tiên trong buổi 1.
   - Commit có sử dụng mã do AI hỗ trợ phải gắn trailer `AI-assisted: <công cụ> [AI-xx]` và được kiểm chứng trước khi merge.

---

## 4. Kết quả thực hiện ngay trong Buổi 1

| Hạng mục / Công việc                                | Người thực hiện | Nhánh Git              | Trạng thái        |
| --------------------------------------------------- | --------------- | ---------------------- | ----------------- |
| Tạo board Trello, viết đề cương 1 trang             | TV1             | `docs/de-cuong`        | Đã xong & mở PR      |
| Khởi tạo khung dự án API 3 lớp, `.env.example`  | TV2             | `feature/khung-du-an`  | Đã xong & mở PR      |
| Phác thảo wireframe 6 màn hình chính (website điện tử) | TV3          | `docs/wireframe`       | Đã xong & mở PR      |
| Phác thảo ERD 6 bảng dữ liệu                        | TV4             | `docs/erd`             | Đã xong & mở PR      |
| Tạo repo GitHub, cấu trúc thư mục, quy tắc Git      | TV5             | `docs/git-rules`       | Đã xong & mở PR      |
| Tạo thẻ User Story & mục AI Log đầu tiên            | Cả nhóm (5 TV)  | Trên Trello & `ai-logs/`| Đã hoàn thành        |

---

## 5. Kế hoạch Sprint S1 (Từ 09/11 đến Thứ 6, 13/11/2026 – Mốc 1)

**Mục tiêu Sprint S1:** Hoàn thiện toàn bộ tài liệu thiết kế (Use case, ERD chuẩn hóa, Wireframe, Sơ đồ kiến trúc), dựng xong CSDL (migration + dữ liệu mẫu đồ điện tử tối thiểu 10 bản ghi/bảng), hoàn thành khung dự án và các chức năng nền tảng (`TM-04`, `TM-01`) để bảo vệ Mốc 1[cite: 1, 17, 20, 29].

| Thẻ Trello                                    | Người phụ trách | Công việc chi tiết cần hoàn thành                                                                 | Hạn hoàn thành |
| --------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------- | -------------- |
| `[DOC] Biên bản họp 01`                       | TV1             | Hoàn thiện và merge biên bản họp 01 lên `develop`[cite: 25]                                      | 22:00, 09/11 |
| `[DOC] Use case`                              | TV1             | Vẽ Use case diagram & đặc tả 3 use case chính (Đăng nhập, Quản lý sản phẩm) | Thứ 5, 12/11   |
| `[DB] Khung dự án` & `[TM-04]`                | TV2             | Chạy thông dự án 3 lớp; làm Đăng ký, đăng nhập, phân quyền; vẽ Sequence diagram Đặt hàng | Thứ 5, 12/11   |
| `[DOC] Wireframe` & `[FE] Layout` & `[TM-01]` | TV3             | Hoàn thiện 6 wireframe, dựng Layout chung (responsive) và làm Trang chủ hiển thị thiết bị điện tử (`TM-01`) | Thứ 5, 12/11   |
| `[DB] ERD` & `[DB] Migration & seed`          | TV4             | Chốt ERD 3NF, viết script migration và seeder dữ liệu mẫu đồ điện tử (≥ 10 bản ghi/bảng) | Thứ 5, 12/11   |
| `[DOC] Quy tắc Git` & `[TEST]`                | TV5             | Review 4 PR đầu ngày; tạo bảng test case cơ bản, kiểm tra môi trường cả nhóm       | Thứ 5, 12/11   |

---

## 6. Vướng mắc và Hướng xử lý

| Vướng mắc / Rủi ro dự kiến                                      | Hướng xử lý                                                                      | Người theo dõi |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------- |
| Một số thành viên chưa quen quy trình tạo nhánh và PR Git       | TV5 hướng dẫn trực tiếp trong tiết 4 và kiểm tra cấu hình máy từng người | TV5            |
| Cần thống nhất chuẩn giao tiếp API giữa Backend và Frontend     | TV2 và TV3 chốt cấu trúc JSON response và cơ chế xác thực Sanctum trong S1 | TV2, TV3       |
| Tránh sa đà vào tính năng phức tạp đặc thù của đồ điện tử (biến thể RAM/màu) | Tuân thủ đúng đặc tả A3: mỗi sản phẩm điện tử là 1 mặt hàng độc lập, không chia biến thể | TV1, TV4       |

---

## 7. Lịch họp tiếp theo

- **Thời gian:** 20:30, Thứ 4, ngày 11/11/2026 (Họp online qua Discord/Zalo).
- **Nội dung:** Rà soát tiến độ thiết kế ERD, Use case, Wireframe, kiểm tra tiến độ code `TM-01`, `TM-04` và chuẩn bị tài liệu trình bày cho Mốc 1 (Thứ 6, 13/11/2026).

**Thư ký:** Trịnh Văn Vũ Khoa  
**Xác nhận của các thành viên:** TV1 ☑ | TV2 ☑ | TV3 ☑ | TV4 ☑ | TV5 ☑