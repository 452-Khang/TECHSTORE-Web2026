# API đọc dữ liệu cho trang chủ

Frontend đã chuyển trang chủ và `/?danhMuc=...` sang API. Backend đã bổ sung các endpoint công khai dưới đây để đọc database qua `CatalogService`. Không dùng API quản trị hoặc nhúng token admin vào trang cửa hàng.

## Danh mục

`GET /api/categories`, cho phép khách chưa đăng nhập, trả mảng:

```json
[
  { "id": 1, "name": "Laptop", "slug": "laptop" },
  { "id": 2, "name": "Điện thoại", "slug": "dien-thoai" },
  { "id": 5, "name": "Lưu trữ", "slug": "luu-tru" }
]
```

Các ID là ví dụ; frontend dùng ID server trả về, không gán cứng ID. Các danh mục ngoài `laptop` và `dien-thoai` được gộp thành Sản phẩm khác. Nếu thiếu slug, dùng ID cho liên kết và tên danh mục để xác định nhóm.

## Sản phẩm

`GET /api/products?categoryId=1&sort=newest&page=1&pageSize=12`, cho phép khách chưa đăng nhập:

```json
{
  "items": [
    { "id": 1, "name": "MacBook Air M3 13 inch 256GB", "price": 27990000, "stock": 15, "imageUrl": "/images/products/macbook-air-m3.jpg" }
  ],
  "totalCount": 1,
  "page": 1,
  "pageSize": 12
}
```

- Đọc bảng `products`, chỉ trả sản phẩm `is_active = true`; lọc chính xác `categoryId`.
- Chuyển `Product.Title` thành trường JSON `name`, `Product.ImageUrl` thành `imageUrl`. `id`, `name`, `price` bắt buộc; giá là số, đơn vị đồng. `slug` tùy chọn; thiếu slug thì frontend dùng ID.
- `totalCount` là tổng kết quả **sau lọc, trước phân trang**. Trang đầu trả tối đa 12 bản ghi; đủ 12 nếu còn nhiều hơn 12 kết quả. Danh mục trống trả `items: []`, `totalCount: 0`.
- Hỗ trợ hợp đồng của `/san-pham`: `keyword`, `categoryId`, `minPrice`, `maxPrice`, `sort`, `page`, `pageSize`; `sort` gồm `newest`, `price-asc`, `price-desc`, `name-asc`.
- Có thể bọc response trong `{ "success": true, "data": ... }`.
- `originalPrice` và `sold` tùy chọn, chỉ trả khi có số liệu thật. Frontend ẩn mục giảm giá/bán chạy nếu không có số liệu tương ứng; không tự tạo giá gốc hoặc số lượt bán.
- Lỗi trả HTTP 4xx/5xx. Frontend hiển thị lỗi và nút thử lại, không thay bằng sản phẩm mẫu.

Trang chủ lấy thêm trang đầu không lọc danh mục với `sort=newest` để hiển thị Sản phẩm mới nhất ngay trên Laptop. Thứ tự mới nhất do backend quyết định theo `created_at` giảm dần, rồi `id` giảm dần khi cùng thời điểm. Các nhóm trên trang chủ giới hạn một hàng, riêng Sản phẩm khác tối đa hai hàng. “Xem tất cả” từ mỗi danh mục dẫn tới `/san-pham?categoryId=<ID>` để dùng phân trang đầy đủ. Trang Sản phẩm khác cho xem từng danh mục còn lại với liên kết riêng tới danh sách đầy đủ.

## Ảnh và kết nối

Backend cũng có `GET /api/products/{id}`: trả thông tin sản phẩm đang hiển thị; sản phẩm bị ẩn hoặc không tồn tại trả HTTP 404. Các thao tác ghi vẫn dùng API quản trị có phân quyền.

Vite mặc định proxy `/api`, `/images` và `/uploads` tới `http://localhost:5292`. Đổi bằng `API_PROXY_TARGET` trong `frontend/.env.local` nếu cần, rồi khởi động lại Vite. Backend cần phục vụ file ảnh qua HTTP. Khi gọi backend khác origin bằng `VITE_API_BASE_URL`, dùng URL ảnh tuyệt đối hoặc cấu hình proxy ảnh tới cùng backend.

Khi triển khai production, máy chủ hosting cần chuyển các đường dẫn tương ứng tới backend hoặc API trả URL ảnh tuyệt đối. Ảnh thiếu/lỗi hiển thị “Chưa có ảnh”, không tự thay bằng ảnh của sản phẩm khác.
