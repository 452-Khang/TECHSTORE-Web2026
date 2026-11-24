# Dữ liệu CSDL cho trang chủ

Trang chủ đọc qua API công khai của `CatalogService`. Không cần token quản trị.
Các truy vấn dùng `products`, `categories`, `orders`, `order_items` và `reviews`.

## API trang chủ

`GET /api/home` trả:

```json
{
  "categories": [
    {
      "id": 1,
      "name": "Laptop",
      "slug": "laptop",
      "totalCount": 1,
      "products": [
        {
          "id": 10,
          "name": "Laptop trong CSDL",
          "slug": "laptop-trong-csdl",
          "price": 15000000,
          "originalPrice": 20000000,
          "stockQuantity": 8,
          "imagePath": "/uploads/products/laptop.jpg",
          "brand": "ASUS",
          "sold": 5,
          "reviewCount": 2,
          "rating": 4
        }
      ]
    }
  ],
  "discountedProducts": [],
  "bestSellingProducts": [],
  "newestProducts": [],
  "brands": ["ASUS"],
  "maximumDiscountPercent": 25
}
```

Ví dụ trên rút gọn trường sản phẩm và lược bớt ba mảng sản phẩm nổi bật; các mảng này dùng cùng cấu trúc catalog.
Backend trả các mảng tương ứng theo dữ liệu thực tế.

- Chỉ lấy sản phẩm `is_visible = true`.
- Mỗi danh mục có `totalCount` của toàn bộ sản phẩm đang hiển thị và tối đa 12 sản phẩm mới nhất để xem trước.
- `discountedProducts`: tối đa 12 sản phẩm có `sale_price < price`, xếp phần trăm giảm cao nhất trước.
- `bestSellingProducts`: tối đa 12 sản phẩm đã bán trong đơn hoàn thành, xếp lượng bán cao nhất trước.
- `newestProducts`: tối đa 12 sản phẩm mới nhất toàn cửa hàng, xếp `created_at` rồi `id` giảm dần.
- Các nhóm nổi bật truy vấn toàn bộ CSDL, kể cả sản phẩm cũ nằm ngoài danh sách xem trước của từng danh mục.
- `brands`: các thương hiệu có trong toàn bộ sản phẩm đang hiển thị, loại trùng và bỏ giá trị rỗng.
- `maximumDiscountPercent`: mức giảm cao nhất hiện có; NULL khi không có khuyến mãi.

## Giá, lượt bán và đánh giá

Giá trên catalog là `sale_price ?? price`. `originalPrice` chỉ có khi đang giảm giá.
Frontend dùng `imagePath` và `stockQuantity`, đồng thời tương thích `imageUrl` và `stock` từ API cũ.
Giá có thể hiển thị tới 2 chữ số thập phân theo `decimal(12,2)`.

`sold` cộng số lượng trong `order_items` của đơn `completed` hoặc trạng thái cũ `Hoàn thành`.
Các đơn chờ xác nhận, đã xác nhận, đang giao và đã hủy không được tính là đã bán.

`reviewCount` đếm các đánh giá liên kết tới sản phẩm qua `reviews.order_item_id`.
`rating` là trung bình số sao, NULL khi chưa có đánh giá.

Thẻ sản phẩm hiển thị các số liệu server trả về. Khi chưa có đánh giá, hiển thị “Chưa có đánh giá”;
không gán số sao, lượt nhận xét hay lượt bán mẫu. Chỉ hiển thị giá gạch và phần trăm giảm khi có giảm giá thật.
Phần trăm được hiển thị làm tròn xuống, mức giảm nhỏ hơn 1% ghi “<1%”.

## Banner và thương hiệu

Hero dùng ba ảnh minh họa điện thoại, laptop và tai nghe trong `src/assets/category/`, khai báo tại `HomeHero.jsx`.
Mức giảm trên banner và quảng cáo lấy từ `maximumDiscountPercent`; nếu không có giảm giá thì dùng lời giới thiệu chung.

Danh sách thương hiệu xuất phát từ CSDL. Logo tương ứng có thể dùng asset trình bày đã có;
thương hiệu chưa có logo hiển thị tên thật. Hình minh họa danh mục và nội dung cam kết cửa hàng là nội dung trình bày.

## Danh mục và xem tất cả

Menu “Danh mục” trước các liên kết điều hướng lấy cột trái từ `GET /api/categories`.
Khi rê chuột, chọn hoặc dùng bàn phím chuyển danh mục, cột phải hiển thị các thương hiệu
trong sản phẩm của danh mục đó. Vì `/api/products/brands` trả thương hiệu toàn cửa hàng,
frontend đọc đủ các trang `/api/products?categoryId=<ID>&sort=newest&page=...&pageSize=12`,
loại tên rỗng/trùng và lưu kết quả trong thời gian header đang được sử dụng.
Chuyển danh mục hoặc đóng menu sẽ hủy yêu cầu đang chạy. Lỗi có nút thử lại, không dùng thương hiệu mẫu.

Liên kết thương hiệu dùng `/san-pham?categoryId=<ID>&brands=<tên thương hiệu>`;
“Xem tất cả” chỉ giữ `categoryId`. Menu không phụ thuộc danh sách slug hoặc ID viết sẵn.

Trang `/?danhMuc=...` tiếp tục dùng `GET /api/categories` và
`GET /api/products?categoryId=<ID>&sort=newest&page=1&pageSize=12`.

Các liên kết “Xem tất cả” dùng:

- Mới nhất: `/san-pham?sort=newest`.
- Giảm giá: `/san-pham?sort=discount-desc`.
- Bán chạy: `/san-pham?sort=best-selling`.
- Danh mục: `/san-pham?categoryId=<ID>`.

API tìm kiếm hỗ trợ `keyword`, `categoryId`, `minPrice`, `maxPrice`, `page`, `pageSize=12`;
sort gồm `newest`, `price-asc`, `price-desc`, `name-asc`, `discount-desc`, `best-selling`.

## Lỗi, CSDL trống và ảnh

Các request đọc dữ liệu dùng `cache: no-store`. Nếu API lỗi, trang hiện thông báo và nút thử lại,
không thay bằng dữ liệu sản phẩm mẫu.
CSDL trống trả danh sách rỗng; các mục giảm giá, bán chạy và thương hiệu tự ẩn khi không có dữ liệu.

Ảnh thiếu hoặc lỗi hiển thị “Chưa có ảnh”, không thay bằng ảnh sản phẩm khác.
Vite proxy `/api`, `/images` và `/uploads` tới `http://localhost:5292`.
Đổi bằng `API_PROXY_TARGET` trong `frontend/.env.local` nếu cần rồi khởi động lại Vite.
Khi dùng `VITE_API_BASE_URL` tuyệt đối, đường dẫn ảnh từ CSDL được giải theo origin của backend.
Hosting production cần proxy API/ảnh tương ứng hoặc API trả URL ảnh tuyệt đối.

## Kiểm tra

```powershell
dotnet test BackendApi.Tests/BackendApi.Tests.csproj
cd frontend
npm test
npm run build
npm run test:browser
```

Trên Windows, đặt `CHROME_BIN` tới Chrome trước khi chạy browser test nếu cần.
