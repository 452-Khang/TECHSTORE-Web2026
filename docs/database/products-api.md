# API sản phẩm theo bảng products

Backend dùng SQL Server và giữ đủ 14 cột trong đặc tả. Kiểu dữ liệu và cách ánh xạ:
[mo-ta-bang.md](mo-ta-bang.md#products).

## Cập nhật CSDL

Từ thư mục gốc repository, sau khi cấu hình kết nối trong `.env`:

```powershell
dotnet ef database update --project BackendApi/BackendApi.csproj
```

Ứng dụng cũng tự áp dụng migration trong `DbSeeder.SeedAsync` khi khởi động.
Migration mới là `20261118050151_AlignProductsWithSchema`; các migration cũ được giữ nguyên.
Migration đổi `title → name`, `author → brand`, `stock → stock_quantity`,
`image_url → image_path`, `is_active → is_visible`, giữ nguyên dữ liệu và các khóa ngoại.
ID sản phẩm, danh mục và khóa ngoại liên quan chuyển sang `bigint`.
Sản phẩm cũ được cấp slug duy nhất `product-{id}`, `sale_price` và `specifications` là NULL,
`updated_at` lấy bằng `created_at`.

Nếu dữ liệu cũ có thương hiệu quá 100 ký tự, giá không hợp lệ cho `decimal(12,2)` hoặc tồn kho âm,
migration dừng và thông báo để sửa dữ liệu trước khi chuyển đổi.

## API quản trị

Các endpoint `/api/admin/products` cần Bearer token có role `admin`.

| Phương thức | Đường dẫn                             | Chức năng                                                            |
| ----------- | ------------------------------------- | -------------------------------------------------------------------- |
| GET         | `/api/admin/products`                 | Tìm theo tên, lọc danh mục, phân trang server (gồm sản phẩm đang ẩn) |
| GET         | `/api/admin/products/{id}`            | Chi tiết                                                             |
| POST        | `/api/admin/products`                 | Tạo sản phẩm                                                         |
| PUT         | `/api/admin/products/{id}`            | Cập nhật sản phẩm                                                    |
| PATCH       | `/api/admin/products/{id}/visibility` | Ẩn/hiện với body `{"isVisible": false}`                              |
| POST        | `/api/admin/products/{id}/image`      | Upload JPG/PNG, tối đa 2 MiB, multipart field `file`                 |
| DELETE      | `/api/admin/products/{id}`            | Xóa nếu chưa được tham chiếu trong giỏ hàng/đơn hàng                 |

Danh sách Admin nhận `keyword` (tối đa 200 ký tự, tìm trên `name`), `categoryId` (bigint dương, tùy chọn), `page` (mặc định 1) và `pageSize` (1–100, mặc định 10). Ví dụ:

```http
GET /api/admin/products?keyword=Laptop&categoryId=1&page=2&pageSize=10
```

Response là object `{ items, totalCount, page, pageSize, totalPages }` thay vì mảng. Tổng số tính sau lọc; dữ liệu sắp theo ID giảm dần. Trang vượt giới hạn được đưa về trang cuối; khi không có kết quả, `items = []`, `page = totalPages = 1`, `totalCount = 0`. Không tải toàn bảng vào bộ nhớ rồi phân trang. API công khai `/api/products` giữ nguyên.

Body tạo hoặc cập nhật, dùng camelCase:

```json
{
  "categoryId": 1,
  "name": "Laptop ASUS Test",
  "slug": "laptop-asus-test",
  "brand": "ASUS",
  "description": "Mô tả sản phẩm",
  "specifications": {
    "ram": "16GB",
    "storage": "512GB",
    "ports": ["USB-C", "HDMI"]
  },
  "price": 24990000.5,
  "salePrice": 22990000.25,
  "stockQuantity": 12,
  "imagePath": "/images/products/laptop.jpg",
  "isVisible": true
}
```

Tên bắt buộc, tối đa 200 ký tự; thương hiệu tùy chọn, tối đa 100 ký tự.
Slug tối đa 220 ký tự, chuẩn hóa không dấu và không trùng. Khi tạo mà bỏ slug, backend sinh từ tên;
khi sửa mà bỏ slug, backend giữ URL hiện có. Slug trùng trả HTTP 409.
Giá gốc phải lớn hơn 0, tối đa 9.999.999.999,99; giá khuyến mãi là NULL hoặc từ 0 đến dưới giá gốc.
Cả hai giá có tối đa 2 chữ số thập phân. Tồn kho từ 0 đến 4.294.967.295.
Thông số kỹ thuật là đối tượng JSON hoặc NULL, đường dẫn ảnh tối đa 500 ký tự.
Sai dữ liệu trả HTTP 400. `createdAt` và `updatedAt` do backend quản lý theo UTC.

PUT nhận đầy đủ dữ liệu sản phẩm; truyền `salePrice: null` hoặc `specifications: null` để xóa giá trị.
Nếu không truyền `imagePath` hoặc truyền NULL, ảnh hiện có được giữ lại; truyền chuỗi rỗng để xóa đường dẫn ảnh.

Form quản trị tải ảnh cùng lúc với sản phẩm qua `POST /api/admin/products/with-images` hoặc `PUT /api/admin/products/{id}/with-images`.
Các request multipart gửi dữ liệu sản phẩm dạng JSON trong trường `product`, một tệp `thumbnail` tùy chọn và mỗi ảnh phụ mới trong một trường `gallery`.

### Nhập bộ ảnh phụ từ repository

Chạy từ thư mục gốc sau khi đã tạo cơ sở dữ liệu TechStore V2.

```powershell
.\docs\database\import-product-gallery.ps1
```

Script dùng LocalDB mặc định. Truyền `-ServerInstance` và `-Database` nếu dùng instance hoặc tên DB khác với Windows Authentication. Script kiểm tra các tệp ảnh theo SHA-256, thay bộ ảnh phụ của các sản phẩm khớp SKU và tên, rồi in số sản phẩm đã cập nhật hoặc bị bỏ qua. Ảnh đại diện lưu riêng trong `products.thumbnail_url`. [Danh sách ảnh và nguồn](../assets/product-gallery-sources.json)
Khi sửa bộ ảnh, `product.imagesUrl` chứa các ảnh cũ được giữ lại theo thứ tự hiện có. Ảnh mới nối tiếp danh sách này, tối đa 3 ảnh phụ. Mỗi tệp tải lên dùng JPG hoặc PNG, tối đa 2 MB.

Backend vẫn nhận các tên trường từ form quản trị hiện tại: `title → name`, `author → brand`,
`stock → stockQuantity`, `isActive → isVisible`. Response quản trị chứa thêm các tên tương thích
`title`, `author`, `stock`, `imageUrl`, `isActive`. Client mới dùng các tên trong ví dụ trên.

## API công khai và giá bán

`GET /api/products` tiếp tục hỗ trợ tìm theo tên/thương hiệu, lọc danh mục, khoảng giá,
sắp xếp và phân trang 12 sản phẩm/trang. `GET /api/products/{id}` đọc theo ID;
`GET /api/products/slug/{slug}` đọc theo slug. Chỉ trả sản phẩm `isVisible = true`.

Trong response quản trị, `price` là giá gốc. Trong response catalog công khai, `price` là giá khách trả
(`salePrice ?? price` trong CSDL); `originalPrice` là giá gốc khi có giảm giá, ngược lại là NULL.
Response catalog có `salePrice`, `slug`, `specifications`, `stockQuantity`, `imagePath`, các mốc thời gian,
và hai tên tương thích `stock`, `imageUrl` cho giao diện hiện tại. Lọc và sắp xếp theo giá khách trả.

Giỏ hàng và đặt hàng dùng cùng giá bán. Đơn hàng lưu giá mua tại thời điểm đặt trong `order_items.unit_price`.
Trừ tồn kho có điều kiện trong transaction và cập nhật `updated_at`.

Catalog cũng trả `sold` (tổng số lượng trong các đơn `completed`/`Hoàn thành`), `reviewCount` và `rating`
(điểm trung bình từ bảng `reviews`, NULL khi chưa có đánh giá). Sort `discount-desc` chỉ lấy sản phẩm
đang giảm giá, xếp theo phần trăm giảm; sort `best-selling` chỉ lấy sản phẩm đã có đơn hoàn thành,
xếp theo số lượng đã bán. `GET /api/home` trả các nhóm và metadata riêng cho trang chủ;
xem [hợp đồng trang chủ](../../frontend/docs/home-catalog-api.md).

Chức năng `/api/my-orders` đọc tên và ID từ model sản phẩm mới, giữ nguyên giá mua đã lưu trong đơn.
Hủy đơn đang chờ xác nhận hoàn lại `stock_quantity` và cập nhật `updated_at` trong cùng transaction;
một đơn chỉ được hoàn kho một lần. Nếu hoàn kho vượt miền `INT UNSIGNED`, toàn bộ thao tác được rollback.

## Kiểm tra

```powershell
dotnet test BackendApi.Tests/BackendApi.Tests.csproj
dotnet ef migrations has-pending-model-changes --project BackendApi/BackendApi.csproj
```

Test bao phủ dữ liệu mới, giới hạn giá/tồn kho, slug, JSON, ẩn/hiện, timestamp,
tương thích payload cũ, mã sản phẩm vượt `int`, giỏ hàng và giá khuyến mãi khi đặt hàng.
