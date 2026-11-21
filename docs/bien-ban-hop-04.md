# Biên bản họp số 04 – Họp online giữa tuần Sprint S3 và Chốt kịch bản demo Mốc 2

> Đặt tại `docs/meetings/04.md`; dán link vào thẻ `[DOC] Biên bản họp 04` ở cột **Tài liệu & Biên bản** trên Trello.
> Các ô đánh dấu ☐ / `...` là phần điền theo kết quả thực tế cuộc họp.

| Mục          | Nội dung                                                              |
| ------------ | --------------------------------------------------------------------- |
| Nhóm         | 03 – Đề tài: A. Thương mại điện tử (Website bán đồ điện tử, COD)      |
| Thời gian    | Thứ 4, 18/11/2026, 20:00 – 20:30 (Họp online giữa tuần – Sprint S3)   |
| Địa điểm     | Họp trực tuyến qua Discord / Google Meet                              |
| Chủ trì      | TV1 – Lê Đức Tiến (Trưởng nhóm / PM / Scrum Master)                   |
| Thư ký       | Trịnh Văn Vũ Khoa                                                     |
| Giảng viên   | Lữ Cao Tiến                                                           |
| Có mặt       | TV1 ☑ TV2 ☑ TV3 ☑ TV4 ☑ TV5 ☑                                       |
| Vắng (lý do) | Không có                                                              |

---

## 1. Mục tiêu cuộc họp

1. Rà soát tiến độ các chức năng mục tiêu của Ngày 8: `TM-03` (chi tiết sản phẩm), `TM-06` (đặt hàng COD), `TM-07` (đơn hàng của tôi), `TM-08` (hồ sơ + đổi mật khẩu), `TM-12` (quản lý sản phẩm admin).
2. Kiểm tra luồng mua hàng trên `develop`: tìm sản phẩm → chi tiết → giỏ hàng → đặt hàng → đơn hàng của tôi.
3. Chốt **kịch bản demo Mốc 2** (Thứ 6, 20/11/2026): thứ tự trình bày, người thao tác, dữ liệu và tài khoản demo.
4. Rà soát các thẻ Trello có nguy cơ trễ, PR chờ review, AI log và việc chuẩn bị gắn tag `v0.5`.

---

## 2. Báo cáo tiến độ từng thành viên (Tính đến 20:00 ngày 18/11/2026)

| Mã TV | Họ và tên           | Nhiệm vụ trong ngày                                                                                         | Nhánh Git                      | Trạng thái |
| ----- | ------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------- |
| TV1   | Lê Đức Tiến         | `TM-08`: đổi mật khẩu (nhập mật khẩu cũ, mật khẩu mới ≥ 8 ký tự, nhập lại); chủ trì họp, viết biên bản 04   | `feature/TM08-ho-so`           | ☐ Chờ review / ☐ Đang làm |
| TV2   | Lâm Thanh Phúc      | `TM-06`: form đặt hàng (tên, SĐT, địa chỉ nhận, tóm tắt giỏ), gọi `placeOrder()`, trang "Đặt hàng thành công", xóa giỏ                | `feature/TM06-dat-hang`        | ☐ Chờ review / ☐ Đang làm |
| TV3   | Trịnh Văn Vũ Khoa   | `TM-03`: trang chi tiết sản phẩm (ảnh, giá `120.000 ₫`, mô tả, tồn kho, nút thêm vào giỏ); mục "Sản phẩm cùng danh mục" (4 sản phẩm); review PR `TM-12`   | `feature/TM-03-chi-tiet`       | ☐ Chờ review / ☐ Đang làm |
| TV4   | Tạ Nguyễn Đăng Khoa | `TM-12`: trang admin sản phẩm – tìm theo tên, lọc theo danh mục, phân trang server; kiểm tra server giá > 0, tồn kho ≥ 0; hoàn tất review và merge | `feature/TM12-san-pham`        | ☐ Hoàn thành / ☐ Đang làm |
| TV5   | Lê Khang            | `TM-07`: danh sách đơn, chi tiết đơn, hủy khi còn "Chờ xác nhận" (hoàn tồn kho trong transaction); chặn xem đơn người khác (đổi ID trên URL → 403/404); review PR `TM-06` | `feature/TM-07-don-cua-toi`    | ☐ Gần xong / ☐ Đang làm |

**Tỷ lệ hoàn thành Sprint S3 (theo Trello):** ...% (TV1 lọc board theo từng thành viên để ghi nhận).

---

## 3. Kiểm tra luồng và chất lượng trên `develop`

| Hạng mục                                                                             | Kết quả   | Ghi chú |
| ------------------------------------------------------------------------------------ | --------- | ------- |
| Luồng tìm sản phẩm → chi tiết → giỏ → đặt hàng chạy được trên `develop`             | ☐ Đạt ☐ Chưa |         |
| Đặt hàng chạy trong transaction; tồn kho không âm (`TM-NFR1`)                        | ☐ Đạt ☐ Chưa |         |
| Giá trong `order_items` không đổi khi admin sửa giá sau đó (`TM-NFR2`)                | ☐ Đạt ☐ Chưa |         |
| Khách hàng không xem được đơn của người khác (`TM-NFR4`)                             | ☐ Đạt ☐ Chưa |         |
| Mỗi thành viên có ≥ 1 PR trong ngày; PR đã approve thì merge ngay và xóa nhánh      | ☐ Đạt ☐ Chưa |         |
| AI log mỗi người ≥ 4 mục, đúng mẫu, khớp commit/PR                                    | ☐ Đạt ☐ Chưa |         |

---

## 4. Vướng mắc và Hướng xử lý

| Vướng mắc / Vấn đề phát sinh | Hướng xử lý đã thống nhất                                                  | Người phụ trách |
| ---------------------------- | -------------------------------------------------------------------------- | --------------- |
| ...                          | ...                                                                        | ...             |
| Thẻ có nguy cơ trễ           | Gắn **nhãn đỏ** trên Trello và ghi phương án xử lý vào thẻ                 | Người giữ thẻ, TV1 |

---

## 5. Kịch bản demo Mốc 2 (Thứ 6, 20/11/2026)

**Yêu cầu của Mốc 2:** demo khoảng 70% chức năng (xác thực, CRUD, tìm kiếm); giảng viên kiểm tra commit từng thành viên và AI log; sau khi duyệt gắn tag `v0.5`.

**Chuẩn bị chung:** chạy sạch migration + seed trên SQL Server; hai tài khoản demo (`Customer`, `Admin`) ghi trong `README.md`; mở sẵn Swagger UI, Trello board, lịch sử PR trên GitHub.

| STT | Nội dung demo                                                                                    | Người thao tác | Thời lượng | Mã chức năng |
| --- | ------------------------------------------------------------------------------------------------ | -------------- | ---------- | ------------ |
| 1   | Mở đầu: phạm vi, tiến độ chức năng bắt buộc, board Trello                                         | TV1            | 1 phút     | –            |
| 2   | Đăng ký, đăng nhập, điều hướng theo vai trò `Customer` / `Admin`                                  | TV2            | 1 phút     | `TM-04`      |
| 3   | Trang chủ → tìm kiếm, lọc (danh mục, khoảng giá), sắp xếp, phân trang → chi tiết sản phẩm        | TV3            | 1.5 phút   | `TM-01/02/03`|
| 4   | Thêm vào giỏ, sửa số lượng (không vượt tồn kho) → đặt hàng COD → trang "Đặt hàng thành công"     | TV5 (giỏ), TV2 (đặt hàng) | 2 phút | `TM-05/06` |
| 5   | Đơn hàng của tôi: danh sách, chi tiết, hủy khi "Chờ xác nhận" (hoàn tồn kho); đổi ID trên URL bị chặn | TV5       | 1 phút     | `TM-07`      |
| 6   | Hồ sơ cá nhân và đổi mật khẩu                                                                     | TV1            | 0.5 phút   | `TM-08`      |
| 7   | Admin: CRUD danh mục (không xóa danh mục đang có sản phẩm); CRUD sản phẩm, tìm kiếm + phân trang, tải ảnh | TV4     | 1.5 phút   | `TM-11/12`   |
| 8   | Admin: quản lý đơn hàng (chuyển trạng thái, không đi ngược) và quản lý người dùng (khóa/mở khóa) | TV5 (đơn), TV1 (người dùng) | 1 phút | `TM-13/14` |
| 9   | Git (nhánh, PR, review), AI log, test case                                                        | TV5            | 0.5 phút   | –            |

> Tổng thời lượng khoảng 10 phút. Nếu giảng viên giới hạn thời gian khác, ưu tiên các bước 2–5 và 7.

**Phương án dự phòng:** có sẵn dữ liệu mẫu để tái tạo nhanh; nếu một chức năng lỗi khi demo, người phụ trách chuyển sang minh họa bằng Swagger UI và nói rõ nguyên nhân.

---

## 6. Kế hoạch công việc đến Mốc 2

| Thành viên | Việc cần hoàn tất trước Mốc 2                                                                                  | Thẻ Trello liên quan                |
| ---------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| TV1        | Mở PR `TM-08`; hoàn thiện biên bản 04; soạn `docs/moc-2.md`; kiểm tra board đủ nhãn/checklist                   | `[TM-08] Hồ sơ`, `[DOC] Biên bản họp 04` |
| TV2        | Mở PR `TM-06` (reviewer TV5); kiểm tra đặt hàng end-to-end                                                      | `[TM-06] Đặt hàng`                  |
| TV3        | Mở PR `TM-03`; review PR `TM-12`; chuyển `TM-02` sang Hoàn thành nếu đã merge                                   | `[TM-03] Chi tiết`, `[TM-02]`       |
| TV4        | Hoàn tất review, merge `TM-12`; kiểm tra dữ liệu server (giá > 0, tồn kho ≥ 0)                                  | `[TM-12] Sản phẩm`                  |
| TV5        | Hoàn tất `TM-07`; review PR `TM-06`; viết test truy cập đơn người khác; cập nhật `develop`; chuẩn bị tag `v0.5` | `[TM-07] Đơn của tôi`               |

**Kiểm tra cuối ngày:** TV1 rà soát trước **22:00**; mục nào chưa xong phải ghi lý do vào thẻ Trello tương ứng. Mỗi người cập nhật 1 dòng tiến độ trước 21:30.

---

## 7. Lịch họp tiếp theo

- **Thời gian:** 8:00, Thứ 6, ngày 20/11/2026 (Stand-up đầu buổi học trước khi trình bày Mốc 2).
- **Nội dung:** chạy thử toàn bộ kịch bản demo, kiểm tra lần cuối repo GitHub (không dính `bin/`, `obj/`, `node_modules/`), cập nhật `develop`.

**Thư ký:** Trịnh Văn Vũ Khoa  
**Xác nhận của các thành viên:** TV1 ☑ | TV2 ☑ | TV3 ☑ | TV4 ☑ | TV5 ☑