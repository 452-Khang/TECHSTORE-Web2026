# Đề cương đồ án – Nhóm [01 TECHSTORE]

> Mẫu đề cương 1 trang, nộp ở tiết 5 buổi 1 để giảng viên duyệt. Thay mọi chỗ trong `[...]`, xóa các dòng ghi chú bắt đầu bằng `>` trước khi commit.

## 1. Thông tin chung

| Mục | Nội dung |
| --- | --- |
| Đề tài | [Thương mại điện tử ] |
| Tên sản phẩm | [Website bán đồ điện tử] |
| Lớp, nhóm | [CĐCNTT24WEBD] – Nhóm [01] |
| Repository | [https://github.com/452-Khang/TECHSTORE-Thuong-mai-dien-tu-Web2026.git]  |
| Board Trello | [https://trello.com/invite/b/6af11bb89b8712d5068f45b1/ATTI1c212b1745ba2c137c752505ee93de23BF862098/techstore-thuong-mai-dien-tu-web-2026]  |
| Ngày lập | [09/11/2026] |

## 2. Thành viên và vai trò

| Mã | Họ tên | MSSV | Vai trò | Email | Phụ trách chính |
| --- | --- | --- | --- | --- | --- |
| TV1-LD | [Lê Đức Tiến ] | [0306241496] | LE – Leader (trưởng nhóm) | [0306241496@caothang.edu.vn] | Quản lý dự án, Trello, [TM-14 - TM-08] |
| TV2-BE | [Lâm Thanh Phúc] | [03062414743] | BE 1 – Backend 1 | [0306241474@caothang.edu.vn] | Xác thực, nghiệp vụ chính, [TM-04 - TM-06 - TM-09 - TM-10] |
| TV3-FE | [Trịnh Văn Vũ Khoa] | [0306241458] | FE – Frontend | [0306241458@caothang.edu.vn] | ERD, migration, quản trị, [TM-01 - TM-02 - TM-03] |
| TV4-CSDL | [Tạ Nguyễn Đăng Khoa] | [0306241457] | BE 2 – Backend 2 (CSDL) | [0306241457@caothang.edu.vn] | Giao diện người dùng, [TM-11 - TM-12 - TM-15 - TM-16] |
| TV5-TT | [Lê Khang] | [0306241452] | GT – Git & Tester | [0306241452@caothang.edu.vn] | Quy tắc Git, review PR, kiểm thử, [TM-05 - TM-07 - TM-13] |

## 3. Công nghệ

| Thành phần | Lựa chọn | Lý do chọn |
| --- | --- | --- |
| Backend | [ASP.NET Core MVC] | [năng lực nhóm, tài liệu, ...] |
| Frontend | [ReactJS] + [Tailwind] | [...] |
| Cơ sở dữ liệu | [SQL Server] | [...]|
| Kiến trúc | Controller – Service – Repository | Tách nghiệp vụ, dễ viết unit test |
| Công cụ | Git/GitHub, Trello, [VS Code], [AI: ChatGPT/Claude/Gemini] | |

## 4. Phạm vi chức năng

Bắt buộc (Must) – mã theo đặc tả đề tài:

| Mã | Chức năng | Người phụ trách |
| --- | --- | --- |
| [TM-08 - TM-14] | [Sửa họ tên, SĐT, địa chỉ; đổi mật khẩu (nhập mật khẩu cũ)] - [Danh sách, tìm theo email; khóa/mở khóa (tài khoản khóa không đăng nhập được)] | [TV1-LD] |
| [TM-04 - TM-06] | [Email duy nhất, mật khẩu ≥ 8 ký tự; điều hướng theo vai trò sau đăng nhập] - [Nhập tên, SĐT, địa chỉ nhận; tạo đơn trạng thái “Chờ xác nhận”, trừ tồn kho và xóa giỏ trong một transaction] | [TV2-BE] |
| [TM-01 - TM-02 - TM-03] | [Hiển thị sản phẩm mới và sản phẩm theo danh mục] - [Tìm theo tên; lọc theo danh mục, khoảng giá; sắp xếp theo giá/mới nhất; phân trang phía server] - [Ảnh, giá, mô tả, số lượng tồn; nút “Thêm vào giỏ” yêu cầu đăng nhập]| [TV3-FE] |
| [TM-11 - TM-12] | [CRUD; không xóa danh mục đang có sản phẩm] - [CRUD, tải 1 ảnh đại diện (jpg/png ≤ 2 MB), ẩn/hiện sản phẩm, tìm kiếm + phân trang] | [TV4-CSDL] |
| [TM-05 - TM-07 - TM-13] |[Thêm, sửa số lượng, xóa; không cho vượt tồn kho; tính tổng tiền; lưu trong CSDL] - [Danh sách, chi tiết đơn; hủy được khi còn “Chờ xác nhận” (hoàn tồn kho)] - [Lọc theo trạng thái; chuyển Chờ xác nhận → Đang giao → Hoàn thành, hoặc → Đã hủy; không đi ngược]| [TV5-TT] |

Cộng điểm (Could), làm khi còn thời gian: [XX-.., XX-..]

Ngoài phạm vi (không làm): [thanh toán thật, ứng dụng di động, ...]

## 5. Rủi ro và cách xử lý

| Rủi ro | Mức độ | Cách phòng tránh / xử lý |
| --- | --- | --- |
| [Thành viên chưa quen công nghệ đã chọn] | [Cao] | [Pair-programming tuần 1, dùng mẫu khung dự án chung] |
| [Xung đột Git khi nhiều người sửa cùng tệp] | [Trung bình] | [Nhánh nhỏ theo chức năng, pull `develop` mỗi ngày] |
| [Trễ tiến độ chức năng nghiệp vụ chính] | [Cao] | [Ưu tiên làm sớm ở sprint S2, có người dự phòng] |

## 6. Kế hoạch sprint

| Sprint | Thời gian | Mục tiêu |
| --- | --- | --- |
| S1 | Buổi 1 → Buổi 2 | Thiết kế (ERD, use case, wireframe), khung dự án, đăng ký/đăng nhập; tag `v0.1` |
| S2 – S3 | Buổi 2 → Buổi 4 | CRUD, tìm kiếm, nghiệp vụ chính; demo 70%; tag `v0.5` |
| S4 – S5 | Buổi 4 → Buổi 6 | Hoàn thiện, unit test, kiểm thử chéo, báo cáo; tag `v1.0` |

## 7. Duyệt đề cương

- Ý kiến giảng viên: [...]
- Kết quả: ☐ Duyệt  ☐ Duyệt có chỉnh sửa  ☐ Làm lại
