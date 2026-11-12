# Bảng test case – TECHSTORE

| ID | Mã chức năng | Bước thực hiện | Dữ liệu | Kết quả mong đợi | Kết quả thực tế |
| --- | --- | --- | --- | --- | --- |
| TC-TM05-01 | TM-05 | Đăng nhập khách hàng → mở chi tiết sản phẩm → bấm "Thêm vào giỏ" | SP Lenovo IdeaPad (tồn 10), SL 1 | Giỏ có 1 dòng, SL 1, tạm tính = 15.990.000 ₫, bản ghi lưu trong cart_items | |
| TC-TM05-02 | TM-05 | Chưa đăng nhập → bấm "Thêm vào giỏ" | SP bất kỳ | Chuyển về trang đăng nhập, giỏ không thay đổi | |
| TC-TM05-03 | TM-05 | Thêm cùng một sản phẩm hai lần | Chuột Logitech MX (tồn 5) | Chỉ 1 dòng, SL = 2 (không tạo dòng thứ hai) | |
| TC-TM05-04 | TM-05 | Sửa số lượng vượt tồn kho | SP tồn 5, nhập SL 6 | Báo lỗi tiếng Việt, SL giữ nguyên | |
| TC-TM05-05 | TM-05 | Sửa SL hợp lệ, rồi xóa dòng | SP giá 15.990.000 ₫, SL 1 → 2 → xóa | Sau khi sửa tổng = 31.980.000 ₫; sau khi xóa dòng biến mất, tổng cập nhật | |