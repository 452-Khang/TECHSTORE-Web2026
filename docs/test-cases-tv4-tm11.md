# TV4 – Ngày 10 (TM-11): Bảng test case CategoryService

Nguồn: PDF Ngày 10 – Thứ 6, tuần 2; yêu cầu chính là không cho xóa danh mục có sản phẩm. Bảng này dùng để TV5 tổng hợp test case Mốc 2.

| Mã | Điều kiện ban đầu | Thao tác | Kết quả mong đợi | Unit test |
|---|---|---|---|---|
| TM11-D10-01 | Danh mục Laptop có sản phẩm hiển thị | Xóa danh mục | Trả `has_products`; giữ nguyên danh mục và sản phẩm | `Delete_CategoryWithProduct_IsRejected_AndDataIsPreserved(true)` |
| TM11-D10-02 | Danh mục Laptop có sản phẩm đã ẩn | Xóa danh mục | Trả `has_products`; giữ nguyên danh mục và sản phẩm | `Delete_CategoryWithProduct_IsRejected_AndDataIsPreserved(false)` |
| TM11-D10-03 | Có hai danh mục, một danh mục trống | Xóa danh mục trống | Trả `null` (thành công); chỉ xóa danh mục được chọn | `Delete_EmptyCategory_RemovesOnlyThatCategory` |
| TM11-D10-04 | Không có danh mục ID 999999 | Xóa ID không tồn tại | Trả `not_found`; không thay đổi dữ liệu | `Delete_NonexistentCategory_ReturnsNotFound` |

## Kiểm chứng bằng API (sau khi test service đạt)

- `DELETE /api/admin/categories/{id}` khi danh mục có sản phẩm: HTTP 409 với thông báo tiếng Việt `Không thể xóa danh mục đang có sản phẩm.`
- Danh mục trống: HTTP 204.
- Danh mục không tồn tại: HTTP 404.
- Chỉ tài khoản Admin được phép xóa; chưa đăng nhập: HTTP 401; đăng nhập không có quyền: HTTP 403.

**Lưu ý:** Các mã HTTP là hành vi dự kiến từ `AdminCategoriesController`; chưa kiểm tra trực tiếp với SQL Server trong gói này. Không chạy thao tác xóa trên database dữ liệu thật của nhóm.
