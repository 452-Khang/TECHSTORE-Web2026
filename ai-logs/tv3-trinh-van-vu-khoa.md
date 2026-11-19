# Nhật ký AI — Trịnh Văn Vũ Khoa (TV3)

### [AI-17] Cập nhật ảnh giao diện thay wireframe cũ

- Ngày / Người dùng: 2026-11-19 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI).
- Yêu cầu: Chụp giao diện hiện tại và thay các wireframe cũ; chỉ chụp những trang đã có, sau đó commit và push lên nhánh `docs/wireframe`.
- Thực hiện: Thay đúng sáu ảnh PNG trong `docs/wireframes`, giữ nguyên tên file: trang chủ, danh sách/tìm kiếm, chi tiết sản phẩm, giỏ hàng, đặt hàng và quản trị đơn hàng. Chụp toàn trang trên Chrome headless với chiều rộng 1440 px từ ứng dụng hiện tại và API/CSDL thật; dùng tài khoản demo cho các trang cần đăng nhập.
- Kiểm chứng: Đã xem đủ sáu ảnh; ảnh tải đầy đủ, không tràn ngang, không có thông báo lỗi hoặc JavaScript exception. Đã kiểm tra kích thước PNG và SHA-256 sau khi sao chép. Giỏ hàng demo được khôi phục sau khi chụp; không tạo đơn hàng.
- Git: Commit tiếp nối lịch sử nhánh `origin/docs/wireframe`, chỉ gồm sáu ảnh và nhật ký này; thông điệp `docs(wireframe): cap nhat anh chup giao dien hien tai`, trailer `AI-assisted: Codex (OpenAI) [AI-17]`.
