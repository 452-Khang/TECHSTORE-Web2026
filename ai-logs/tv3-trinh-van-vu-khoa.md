# Nhật ký AI — TV3 Trịnh Văn Vũ Khoa

### [AI-01] Thiết kế wireframe TECHSTORE trên Figma

- Ngày / Người dùng: Chưa cung cấp ngày sử dụng / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), cùng công cụ/model đang dùng ở lần [AI-02], theo xác nhận của người dùng; chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Thiết kế.
- Task / Commit / PR: Thẻ `[DOC] Wireframe` / Chưa xác nhận commit tương ứng với lần dùng AI này / Chưa cung cấp PR tương ứng.
- Mục đích: Dùng AI hỗ trợ vẽ giao diện Figma cho TECHSTORE, thống nhất bố cục các màn hình và các thành phần chung trước khi lập trình frontend.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): Chưa cung cấp prompt gốc hoặc link chia sẻ hội thoại của lần đầu. Nội dung được người dùng xác nhận là dùng AI của OpenAI để vẽ giao diện Figma TECHSTORE.
- Kết quả AI trả về (tóm tắt): Bản thiết kế [TechStore — Wireframe trên Figma](https://www.figma.com/design/lh8r41nY9CvxhOnWlENJXQ/TechStore-Wireframe?node-id=0-1), được người dùng cung cấp thêm qua bản xuất `TechStore — Wireframe.pdf`. PDF có 6 màn hình: Trang chủ, Danh sách / tìm kiếm, Chi tiết sản phẩm, Giỏ hàng, Đặt hàng và Quản trị đơn hàng; có chú thích thành phần và hành vi giao diện.
- Đánh giá: Đúng về phạm vi bản thiết kế được cung cấp: đủ 6 màn hình, các trang cửa hàng có header, menu danh mục và footer nhất quán. Ảnh, giá, đánh giá và số lượng bán là dữ liệu minh họa; bản wireframe chưa chứng minh chức năng nghiệp vụ chạy được.
- Đã chỉnh sửa gì: Chưa có thông tin về các chỉnh sửa thủ công của người dùng sau lần AI vẽ Figma; cần bổ sung khi có lịch sử hoặc xác nhận cụ thể.
- Cách kiểm chứng: Đối chiếu 6 trang trong bản PDF người dùng cung cấp với phần phân công TV3 trong `Ngay02_Thu3_Tuan1_01_ThuongMaiDienTu.pdf`; kiểm tra bố cục, thành phần chung và chú thích của từng màn hình. Việc đối chiếu được thực hiện khi tiếp nhận bản PDF ở lần [AI-02].
- Tỷ lệ mã AI còn giữ lại (ước lượng): Không áp dụng cho mã ứng dụng vì đầu ra được ghi nhận ở lần này là thiết kế wireframe. Chưa có số liệu để ước lượng tỷ lệ phần thiết kế AI được giữ lại.
- Điều học được: Cách mô tả yêu cầu giao diện cho AI; phân chia màn hình và thành phần dùng chung; dùng wireframe có chú thích để trao đổi bố cục và làm căn cứ khi lập trình.

### [AI-02] Dựng layout chung responsive và trang mẫu TECHSTORE

- Ngày / Người dùng: 2026-11-12 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI); chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Lập trình | Kiểm thử | Tài liệu.
- Task / Commit / PR: Thẻ `[FE] Layout chung`, nhiệm vụ 2 và 3 của TV3, nhánh `feature/layout` tạo từ `origin/develop` tại `61b5b18` / Commit `feat: layout chung header footer` (chứa mục nhật ký này) / Chưa mở PR.
- Mục đích: Dựng layout chung gồm header (logo, tìm kiếm, tài khoản, giỏ hàng), menu danh mục và footer; responsive cơ bản; tạo trang mẫu để nhóm tái sử dụng, bám theo bản PDF xuất từ Figma.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại):

  > tôi làm TV3 lập trình front end m hãy giúp t thực hiện công việc số 2 và 3 lưu ý dự án có nhiều nhánh khác nhau và không làm ngoài yêu cầu của tv3

  Người dùng bổ sung liên kết Figma ở [AI-01] và tệp `TechStore — Wireframe.pdf` làm mẫu giao diện.

- Kết quả AI trả về (tóm tắt): Tạo frontend React + Tailwind chạy độc lập bằng Vite trong `frontend/`; tách `StoreLayout`, `Header`, `SearchForm`, `CategoryMenu`, `Footer`; tạo `LayoutSamplePage` theo Trang chủ trong PDF và `IntegrationPreviewPage` để kiểm tra điểm đến của các liên kết. Có cấu hình đường dẫn/danh mục dùng chung và hướng dẫn chạy, tái sử dụng tại `frontend/README.md`.
- Đánh giá: Đúng yêu cầu của nhiệm vụ 2 và 3: layout dùng lại được, có trang mẫu, build thành công và hiển thị được ở 360 px. Các liên kết tìm kiếm, danh mục, tài khoản, giỏ hàng và footer điều hướng được. Dữ liệu là minh họa; tìm kiếm mới chuyển từ khóa qua URL, các trang chức năng thật và API/CSDL chưa được tích hợp theo phạm vi công việc.
- Đã chỉnh sửa gì: Trong quá trình rà soát đầu ra AI, đã căn lại khoảng cách banner, danh mục, sản phẩm và footer theo PDF; điều chỉnh menu đóng/mở, vị trí ô tìm kiếm và vùng bấm trên mobile; bổ sung favicon để sửa lỗi tài nguyên 404. Tách nội dung trang khỏi layout và gom đường dẫn/danh mục vào cấu hình dùng chung.
- Cách kiểm chứng: Chạy `npm run build` thành công; bản preview trả HTTP 200. Dùng Chrome headless kiểm tra ở 320, 360, 390, 640, 768, 1024, 1240 và 1440 px, không tràn ngang. Kiểm tra tìm kiếm tiếng Việt/ký tự đặc biệt, tìm kiếm trống, menu danh mục và trạng thái đang chọn, tải lại URL, liên kết tài khoản/giỏ hàng/yêu thích, banner/thẻ sản phẩm/footer, trang không tồn tại, menu mobile và liên kết bỏ qua điều hướng bằng bàn phím. Không có lỗi console/tài nguyên. Đã đối chiếu ảnh chụp desktop/mobile với Trang chủ trong PDF trong lần kiểm tra; các tệp ảnh chụp này hiện không có trong working tree.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Khoảng 100% phần mã mới của layout và trang mẫu trong `frontend/` do AI tạo và chỉnh sửa trong phiên làm việc này.
- Điều học được: Cách tách component layout để dùng qua `children` hoặc `Outlet`; tổ chức đường dẫn chung; giữ trạng thái tìm kiếm/danh mục trên URL; xử lý responsive và kiểm tra giao diện ở 360 px; làm việc trên nhánh riêng để thuận tiện tích hợp với các thành viên.
