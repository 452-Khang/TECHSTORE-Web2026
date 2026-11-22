# Mốc 2 – Báo cáo tiến độ Sprint S3 – Website bán đồ điện tử (Thương mại điện tử)

| Mục                | Nội dung                                                                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| Nhóm / Đề tài      | Nhóm 01 – A. Thương mại điện tử (bán đồ điện tử, thanh toán COD)                                      |
| Giảng viên         | Lữ Cao Tiến                                                                                          |
| Người lập          | TV1 – Lê Đức Tiến (Trưởng nhóm / PM / Scrum Master)                                                  |
| Ngày lập           | Thứ 5, 19/11/2026 (Ngày 9, tuần 2)                                                                   |
| Ngày trình bày     | Thứ 6, 20/11/2026 (Buổi 4 – Mốc 2)                                                                   |
| Nhánh tích hợp     | `develop` (không commit trực tiếp vào `main`)                                                        |
| Mốc giờ chuẩn bị   | 21:00 hạn merge Mốc 2 · 21:00–21:30 demo thử nội bộ · 22:00 TV1 kiểm tra cuối ngày                   |
| Tag                | `v0.5` gắn **sau** khi Mốc 2 được duyệt (thứ 6), không gắn trước                                     |

---

## 1. Mục tiêu Mốc 2

- Demo khoảng **70% chức năng bắt buộc** (xác thực, CRUD, tìm kiếm) chạy trên `develop`.
- Giảng viên kiểm tra commit từng thành viên, PR/review và AI log.
- Mục tiêu nhóm: **≥ 9/12 chức năng bắt buộc đã merge (75%)** trước 21:00 ngày 19/11.

---

## 2. Tiến độ 12 chức năng bắt buộc

| Mã    | Chức năng                          | Phụ trách | Trạng thái    | Trên Trello                         | Việc còn lại                                                                 |
| ----- | ---------------------------------- | --------- | ------------- | ----------------------------------- | ---------------------------------------------------------------------------- |
| TM-01 | Trang chủ                          | TV3       | Đang làm      | Doing, checklist 4/10               | Hoàn tất 6 mục còn lại, mở PR                                                |
| TM-02 | Tìm kiếm, lọc, sắp xếp, phân trang | TV3       | Chưa làm      | Sprint to do, 0/4                   | Bản tối thiểu: từ khóa + danh mục + phân trang 12 sản phẩm/trang, mở PR      |
| TM-03 | Chi tiết sản phẩm                  | TV3       | Chưa làm      | Product Backlog, 0/4, quá hạn 13/11 | Ảnh, giá `120.000 ₫`, mô tả, tồn kho, nút thêm giỏ                           |
| TM-04 | Đăng ký, đăng nhập                 | TV2       | Đã merge      | Code/Doc Review, 5/5                | Kéo thẻ sang Done                                                            |
| TM-05 | Giỏ hàng                           | TV5       | Đã merge      | Code/Doc Review, 0/1                | Tick checklist, kéo sang Done                                                |
| TM-06 | Đặt hàng (COD)                     | TV2       | Đang làm      | Doing, 0/1, quá hạn 20/11           | Form đặt hàng, trang "Đặt hàng thành công", test đồng thời                   |
| TM-07 | Đơn hàng của tôi                   | TV5       | Chưa làm      | Sprint to do, 0/1, quá hạn 20/11    | Danh sách, chi tiết, hủy đơn, chặn xem đơn người khác                        |
| TM-08 | Hồ sơ cá nhân + đổi mật khẩu       | TV1       | Đã merge      | Code/Doc Review, 1/1                | Kéo thẻ sang Done, dán link PR #18                                           |
| TM-11 | Quản lý danh mục                   | TV4       | Đã merge      | Code/Doc Review, 1/1                | Kéo thẻ sang Done                                                            |
| TM-12 | Quản lý sản phẩm                   | TV4       | Đang làm      | Doing, 0/1, quá hạn 20/11           | Tìm kiếm + phân trang admin, validate giá > 0 và tồn kho ≥ 0, merge         |
| TM-13 | Quản lý đơn hàng (admin)           | TV5       | Chưa làm      | Product Backlog, 0/1                | Lọc theo trạng thái, chuyển trạng thái một chiều                             |
| TM-14 | Quản lý người dùng (khóa/mở khóa)  | TV1       | Đã merge      | Code/Doc Review, 5/5                | Kéo thẻ sang Done                                                            |

### Tổng hợp

| Trạng thái             | Số chức năng | Mã                                |
| ---------------------- | ------------ | --------------------------------- |
| Đã merge               | 5            | TM-04, TM-05, TM-08, TM-11, TM-14 |
| Đang làm / đang review | 3            | TM-01, TM-06, TM-12               |
| Chưa làm               | 4            | TM-02, TM-03, TM-07, TM-13        |
| **Tổng**               | **12**       |                                   |

- Tỷ lệ đã merge: **5/12 ≈ 42%** (công thức: `đã merge / 12`).
- Mục tiêu: **≥ 9/12 = 75%**, cần thêm tối thiểu **4** chức năng merge.
- Chức năng chưa merge thì không tính vào tỷ lệ và bỏ qua bước demo tương ứng.

### Đường găng để đạt 9/12 (ưu tiên merge theo thứ tự)

1. **TM-06** Đặt hàng – cốt lõi của luồng mua.
2. **TM-03** Chi tiết sản phẩm – luồng *tìm → chi tiết → giỏ → đặt hàng* cần có.
3. **TM-02** Tìm kiếm, lọc, phân trang.
4. **TM-12** Quản lý sản phẩm (đã có CRUD, còn tìm kiếm + phân trang admin).

Nếu còn thời gian: TM-01, TM-07, TM-13.

---

## 3. Thẻ có nguy cơ trễ (nhãn đỏ trên Trello) và phương án

| Thẻ   | Rủi ro                                    | Phương án                                                                                                                  |
| ----- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| TM-03 | Quá hạn từ 13/11, chưa làm mục nào        | TV3 làm trước tiên, bản tối thiểu; bỏ mục "Sản phẩm cùng danh mục" nếu thiếu giờ, làm sau Mốc 2                            |
| TM-02 | 0/4, TV3 đang gánh TM-01, 02, 03          | Phạm vi tối thiểu: từ khóa + lọc danh mục + phân trang phía server; khoảng giá và sắp xếp làm sau                           |
| TM-07 | 0/1, TV5 đang gánh TM-05, 07, 13          | TV1 (đã xong TM-08) hỗ trợ cặp đôi phần giao diện danh sách đơn nếu TV5 cần                                                |
| TM-13 | Chưa bắt đầu, phụ thuộc TM-06 và TM-07    | Bản tối thiểu: danh sách đơn + lọc trạng thái + chuyển trạng thái một chiều; nếu không kịp, ghi lý do vào thẻ, demo phần có sẵn |
| TM-06 | Quá hạn 20/11                             | TV2 ưu tiên số 1; test đồng thời bằng 2 phiên, sửa bằng điều kiện `stock >= qty` (TM-NFR1)                                  |
| TM-12 | Quá hạn 20/11                             | TV4 làm tìm kiếm + phân trang admin trước, rà validate toàn bộ form admin sau                                              |

---

## 4. Kịch bản demo Mốc 2 (khoảng 10 phút)

Thứ tự phải giữ đúng vì bước sau dùng dữ liệu bước trước (đơn tạo ở bước 4 phục vụ bước 5 và 8). Chức năng chưa merge thì bỏ qua và ghi "chưa có".

| #  | Nội dung demo                                                                                         | Người thao tác            | Mã TM        | Thời lượng |
| -- | ----------------------------------------------------------------------------------------------------- | ------------------------- | ------------ | ---------- |
| 1  | Mở đầu: phạm vi, bảng tiến độ, board Trello                                                           | TV1                       | –            | 1'         |
| 2  | Đăng ký, đăng nhập, điều hướng theo vai trò; thử sai mật khẩu                                         | TV2                       | TM-04        | 1'         |
| 3  | Trang chủ → tìm kiếm, lọc danh mục, phân trang → chi tiết sản phẩm                                    | TV3                       | TM-01/02/03  | 1.5'       |
| 4  | Giỏ hàng (sửa số lượng không vượt tồn, xóa, tổng tiền) → đặt hàng COD → trang thành công; thử vượt tồn | TV5 (giỏ), TV2 (đặt hàng) | TM-05/06     | 2'         |
| 5  | Đơn hàng của tôi: danh sách, chi tiết, hủy khi "Chờ xác nhận"; đổi ID trên URL phải báo 403/404        | TV5                       | TM-07        | 1'         |
| 6  | Hồ sơ cá nhân và đổi mật khẩu (sai mật khẩu cũ rồi đúng; đăng nhập lại)                                | TV1                       | TM-08        | 0.5'       |
| 7  | Admin: CRUD danh mục, CRUD sản phẩm (ảnh JPG/PNG ≤ 2 MB, ẩn/hiện, tìm kiếm + phân trang, dữ liệu sai) | TV4                       | TM-11/12     | 1.5'       |
| 8  | Admin: quản lý đơn (chuyển trạng thái, thử đi ngược); khóa/mở khóa tài khoản                          | TV5 (đơn), TV1 (người dùng) | TM-13/14   | 1'         |
| 9  | Git (nhánh, PR, review), AI log, test case                                                            | TV5                       | –            | 0.5'       |

Demo thử nội bộ: 21:00–21:30 ngày 19/11, TV1 bấm giờ, mọi lỗi ghi vào thẻ Trello tương ứng.

---

## 5. Minh chứng quản lý

| Hạng mục        | Yêu cầu                                                                                                   | Trạng thái |
| --------------- | --------------------------------------------------------------------------------------------------------- | ---------- |
| Trello          | Mỗi chức năng có thẻ, checklist, người phụ trách, nhãn S3; thẻ nguy cơ trễ gắn nhãn đỏ kèm phương án       | ☐          |
| Git             | Mỗi chức năng 1 nhánh `feature/TM-xx-...`; commit theo Conventional Commits có mã task; không commit vào `main` | ☐    |
| PR / review     | Mọi PR vào `develop` có ≥ 1 người khác review, mô tả theo mẫu 5 mục; không có PR treo quá 24 giờ         | ☐          |
| AI log          | `ai-logs/<họ-tên>.md` mỗi người ≥ 4 mục đúng mẫu, khớp commit/PR; commit có mã AI có dòng `AI-assisted`    | ☐          |
| Biên bản họp    | `docs/meetings/01.md` … `04.md`; biên bản 04 có kịch bản demo                                             | ☐          |
| Repo sạch       | Không dính `bin/`, `obj/`, `node_modules/`, mật khẩu, chuỗi kết nối                                       | ☐          |

---

## 6. Chuẩn bị môi trường và dữ liệu demo (hoàn tất trước 20:45)

- [ ] Mọi người `git pull origin develop`, cài lại gói phụ thuộc (`npm install` cho ReactJS, restore cho ASP.NET Core).
- [ ] Chạy `dotnet ef database update` để đồng bộ schema và dữ liệu mẫu. Mọi thay đổi cột phải có migration tương ứng, không sửa CSDL bằng tay, nếu không máy khác sẽ lỗi.
- [ ] Kiểm tra thư mục lưu ảnh sản phẩm.
- [ ] Có tối thiểu 3 tài khoản: 1 admin, 1 khách hàng thường, 1 khách hàng để thử khóa/mở khóa (ghi trong `README.md`).
- [ ] Dữ liệu mẫu: sản phẩm có ảnh đẹp, nhiều danh mục, 1 sản phẩm tồn kho 1 (thử chống bán vượt), đơn ở nhiều trạng thái (TV4 chuẩn bị).
- [ ] Mở giao diện ở 360 px (DevTools) để chắc chắn ổn trên điện thoại.
- [ ] Không merge thêm sau 21:00, trừ sửa lỗi demo.

---

## 7. Backlog Sprint S4 (thẻ có sẵn trong cột Product Backlog)

| Thẻ                     | Nội dung                                                                           | Nhãn         |
| ----------------------- | ---------------------------------------------------------------------------------- | ------------ |
| [TEST] Unit test        | Unit test cho service quan trọng (đặt hàng, hủy đơn, đổi mật khẩu, khóa tài khoản) | S4, Test     |
| [TEST] Test case S4     | Bổ sung test case theo chức năng đã làm ở S3, ghi kết quả chạy                     | S4, Test     |
| TM-15 Thống kê          | Thống kê cho admin (doanh thu, số đơn theo trạng thái)                             | S4           |
| TM-09 Đánh giá sản phẩm | Thẻ có sẵn, gắn nhãn S4                                                            | S4, Database |

TM-16 (mã giảm giá) giữ ở Backlog, chỉ làm nếu dư thời gian. Chức năng mức C chỉ làm sau khi xong phần bắt buộc.

---

## 8. Kiểm tra cuối ngày (TV1, trước 22:00)

- [ ] ≥ 9/12 chức năng bắt buộc đã merge (số liệu chốt ở mục 2)
- [ ] Demo thử chạy hết kịch bản không lỗi (nếu lỗi: ghi vào thẻ tương ứng, giao người sửa)
- [ ] AI log mỗi người ≥ 4 mục
- [ ] Không có PR treo quá 24 giờ
- [ ] Mọi thẻ S3 đúng cột Trello trước 21:00 (TM-03 và TM-13 mang nhãn S3 nhưng đang ở Product Backlog, cần kéo sang Sprint to do)
- [ ] Mục nào chưa xong: ghi lý do vào thẻ Trello tương ứng
- [ ] Tag `v0.5` gắn sau Mốc 2 (thứ 6), không gắn hôm nay

---

**Người lập:** TV1 – Lê Đức Tiến  
**Xác nhận của các thành viên:** TV1 ☐ | TV2 ☐ | TV3 ☐ | TV4 ☐ | TV5 ☐