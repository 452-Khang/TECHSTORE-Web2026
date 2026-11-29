# Biên bản họp số 05 – Rà soát báo cáo, video, slide và Chuẩn bị nộp sản phẩm cuối

> Đặt tại `docs/meetings/05.md`; dán link vào thẻ `[DOC] Biên bản họp 05` ở cột **Tài liệu & Biên bản** trên Trello.

| Mục          | Nội dung                                                                              |
| ------------ | ------------------------------------------------------------------------------------- |
| Nhóm         | 01 – Đề tài: A. Thương mại điện tử (Website bán đồ điện tử TECHSTORE)                 |
| Thời gian    | Thứ 4, 25/11/2026, 20:00 – 20:45 (Họp online giữa tuần – Sprint cuối)                 |
| Địa điểm     | Họp trực tuyến qua Discord / Google Meet                                              |
| Chủ trì      | TV1 – Lê Đức Tiến (Trưởng nhóm / PM / Scrum Master)                                   |
| Thư ký       | Trịnh Văn Vũ Khoa                                                                     |
| Giảng viên   | Lữ Cao Tiến                                                                           |
| Có mặt       | TV1 ☑ TV2 ☑ TV3 ☑ TV4 ☑ TV5 ☑                                                      |
| Vắng (lý do) | Không có                                                                              |

---

## 1. Mục tiêu cuộc họp

1. Rà soát tiến độ ghép báo cáo (10 chương), video demo, slide và README trên Trello và GitHub.
2. Đọc chéo báo cáo: kiểm tra mô tả khớp với mã nguồn thực tế (ASP.NET Core Web API, EF Core, SQL Server, ReactJS).
3. Xác nhận 12/12 chức năng Mức B (và các chức năng Mức C đã làm) đã merge vào `develop`, cột **Lỗi** trên Trello = 0, đã đóng băng chức năng từ Thứ 2, 23/11.
4. Chốt danh mục nộp, phân công việc trước hạn nộp **23:59 Thứ 5, 26/11/2026** và kế hoạch tập dượt bảo vệ.

---

## 2. Báo cáo tiến độ từng thành viên (Tính đến 20:00 ngày 25/11/2026)

| Mã TV | Họ và tên           | Việc đã hoàn thành                                                                                                                                   | Nhánh Git / Trạng thái                              |
| ----- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| TV1   | Lê Đức Tiến         | - Ghép báo cáo đủ 10 chương, mục lục, đánh số trang; viết chương 1, 2 (vai trò, sprint, ma trận phân công, retrospective, ảnh Trello) và chương 10.<br>- Tổng hợp chương 9 (phản tư AI) từ phần của 5 thành viên: thống kê AI log theo giai đoạn/người, 2 trường hợp tốt, 2 trường hợp sai, kỹ thuật prompt, quy tắc nhóm.<br>- Làm slide 8–10 trang. | `docs/bao-cao-final` – **[điền: đã merge / đang mở PR]** |
| TV2   | Lâm Thanh Phúc      | - Hoàn tất chương 5 (kiến trúc, luồng request qua Controller – Service – Repository – EF Core – SQL Server) và chương 6 (mẫu thiết kế áp dụng, nghiệp vụ “Đặt hàng trong transaction”: mã giả, độ phức tạp).<br>- Đọc chéo chương 6, 7; nộp phần phản tư AI. | `docs/bao-cao-c5-c6` – **[điền]**                   |
| TV3   | Trịnh Văn Vũ Khoa   | - Quay, dựng video demo 3–5 phút (khách vãng lai tìm sản phẩm → đăng ký → giỏ hàng → đặt hàng → admin xử lý đơn), tải lên Drive/YouTube (không công khai) và dán link vào README.<br>- Hoàn tất chương 5 phần giao diện (ảnh màn hình chính kèm mô tả); nộp phần phản tư AI. | `docs/bao-cao-giao-dien` – **[điền]**               |
| TV4   | Tạ Nguyễn Đăng Khoa | - Chuẩn bị bộ dữ liệu demo: ảnh sản phẩm, đơn hàng đủ 4 trạng thái, seed chạy lại được từ đầu (`dotnet ef database update`).<br>- Hoàn tất chương 3 (công nghệ và lý do chọn) và chương 5 phần CSDL (ERD, mô tả bảng, chuẩn hóa 3NF, chỉ mục); đọc chéo chương 3, 5; nộp phản tư AI. | `chore/du-lieu-demo`, `docs/bao-cao-c3-csdl` – **[điền]** |
| TV5   | Lê Khang            | - Hoàn tất chương 7 (kế hoạch kiểm thử, test case, ≥ 5 unit test Service, kiểm thử chéo) và chương 8 (mô hình nhánh, thống kê `git shortlog -sn`, số PR, số review).<br>- README final (cài đặt, migration + seed, chạy test, tài khoản demo, link video, link Trello); clone vào thư mục sạch và chạy thử theo README; nộp phản tư AI. | `docs/bao-cao-c7-c8`, `docs/readme-final` – **[điền]** |

---

## 3. Nội dung rà soát

### 3.1. Báo cáo PDF (đọc chéo)
- Báo cáo ghép đủ 10 chương theo cấu trúc quy định: giới thiệu, tổ chức nhóm, công nghệ, phân tích yêu cầu, thiết kế, cài đặt, kiểm thử, quản lý mã nguồn, phản tư AI, kết luận. Độ dài mục tiêu 15–25 trang.
- Đối chiếu chương 5–7 với mã thật: kiến trúc 3 lớp, Dependency Injection, transaction đặt hàng (`TM-06`), chống bán vượt tồn kho (`TM-NFR1`), giá lưu tại `order_items` (`TM-NFR2`).
- Góp ý đọc chéo cần sửa: **[điền theo thực tế họp]**

### 3.2. Chương 9 – Báo cáo phản tư về AI
- Kiểm tra mỗi thành viên ≥ 6 mục AI log có nội dung thực chất, khớp với commit/PR (trailer `AI-assisted: <công cụ> [AI-xx]`).
- Hai trường hợp AI hiệu quả nhất, hai trường hợp AI sai/gây lỗi (kèm cách phát hiện), so sánh chức năng tự viết và chức năng có AI hỗ trợ.

### 3.3. Video, slide, README
- Video 3–5 phút trình bày đủ luồng khách hàng và quản trị; slide 8–10 trang (đề tài, kiến trúc, ERD, demo, quy trình Trello/Git, AI, kết luận).
- README chạy được trên máy sạch trong ≤ 15 phút; `.env` / `appsettings.Development.json` không có trong repo; `bin/`, `obj/`, `node_modules/` được gitignore.

---

## 4. Vướng mắc và Hướng xử lý

| Vướng mắc / Vấn đề phát sinh                                        | Hướng xử lý đã thống nhất                                                                      | Người phụ trách |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------- |
| Báo cáo ghép có thể lệch số trang / định dạng khi xuất PDF          | TV1 xuất thử PDF sớm và kiểm tra lại mục lục, số trang trước hạn nộp                           | TV1             |
| Slide và video mới ở bản nháp                                       | TV1, TV3 hoàn tất và chốt bản cuối trước 18:00 Thứ 5                                           | TV1, TV3        |
| Gắn tag `v1.0` sát hạn nộp                                          | TV5 merge `develop` → `main` và gắn tag trước 23:00; kiểm tra tag đúng mã, repo sạch           | TV5             |
| Chưa quen vấn đáp không dùng AI                                     | Mỗi người tự tập giải thích phần mình và 2–3 mục AI log bằng lời của mình                      | Cả nhóm         |
| Vấn đề khác: **[điền nếu có]**                                      |                                                                                                |                 |

---

## 5. Kế hoạch đến hạn nộp (Thứ 5, 26/11/2026) và Phân công

| Thành viên           | Nhiệm vụ ưu tiên trước 23:59 Thứ 5                                                                                                   | Thẻ Trello liên quan                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| TV1 (Lê Đức Tiến)    | - Chốt slide; xuất báo cáo PDF; nộp: link repo (tag v1.0), PDF, video, slide, link Trello, ma trận phân công có chữ ký.<br>- Chụp ảnh board cuối cùng; archive thẻ trùng (không xóa); điều phối tập dượt. | `[DOC] Nộp sản phẩm`, `[DOC] Slide`      |
| TV2 (Lâm Thanh Phúc) | - Ôn vấn đáp: luồng 3 lớp, băm mật khẩu, JWT, transaction đặt hàng, chống bán vượt tồn kho.<br>- Tự giải thích lại 2–3 mục AI log.   | —                                        |
| TV3 (Trịnh Văn Vũ Khoa)| - Chốt video; ôn: tìm kiếm + phân trang phía server, giữ tham số trên URL, responsive; tập thao tác demo phần khách hàng.         | `[DOC] Video demo`                       |
| TV4 (Tạ Nguyễn Đăng Khoa)| - Ôn: ERD, 3NF, chỉ mục, lý do lưu giá ở `order_items`, tải ảnh an toàn; tập thao tác demo phần quản trị.                       | `[DB] Dữ liệu demo`                      |
| TV5 (Lê Khang)       | - Merge `develop` → `main`, tạo release/tag **v1.0** trước 23:00; kiểm tra `ai-logs/` đủ 5 tệp ≥ 6 mục; cập nhật `git shortlog -sn` vào chương 8.<br>- Ôn: giỏ hàng, đơn hàng, máy trạng thái đơn, quy trình Git. | `[DOC] Tag v1.0`, `[DOC] README`         |
| Cả nhóm              | - Mỗi người tự nộp phiếu đánh giá chéo lần 2 cho giảng viên trước 23:59 (làm riêng, không trao đổi nội dung).<br>- Chuẩn bị máy dự phòng chạy được demo. | —                                        |

Danh mục nộp cần đủ: repo (tag `v1.0`), báo cáo PDF, video demo, slide, link Trello, ma trận phân công, thư mục `ai-logs/`.

---

## 6. Lịch họp tiếp theo

- **Thời gian:** 20:00 – 21:00, Thứ 5, ngày 26/11/2026 (Họp online, tập dượt bảo vệ).
- **Nội dung:** tập dượt demo 8 phút, mỗi người tự giải thích chức năng của mình 2 phút; kiểm tra danh mục nộp và tag `v1.0` trước 23:00.
- **Bảo vệ chính thức:** Thứ 6, 27/11/2026 (Buổi học 6); nhóm mở sẵn repo, Trello và trang demo, không chỉnh sửa board trong lúc bảo vệ.

**Thư ký:** Trịnh Văn Vũ Khoa  
**Xác nhận của các thành viên:** TV1 ☑ | TV2 ☑ | TV3 ☑ | TV4 ☑ | TV5 ☑