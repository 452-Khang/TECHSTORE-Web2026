# TM-02 — Tìm kiếm, lọc, sắp xếp và phân trang (TV3, Ngày 7)

## Phạm vi bàn giao

- Trang `/san-pham` tìm theo tên sản phẩm hoặc thương hiệu, kết hợp danh mục và khoảng giá.
- Bộ lọc mới là popover/bottom sheet với thương hiệu và khoảng giá; danh mục/sắp xếp ở thanh công cụ. Xem [ProductFilter](product-filter.md).
- Sắp xếp mới nhất, giá tăng/giảm, tên A–Z; giữ thêm các lựa chọn giảm giá/bán chạy hiện có.
- Server lọc và đếm kết quả trước khi phân trang; mỗi trang 12 sản phẩm, trang cuối có thể ít hơn.
- Chỉ trả sản phẩm đang hiển thị. Sản phẩm hết hàng vẫn có thể xuất hiện trong danh sách.
- Giá lọc và sắp xếp là giá khách trả: `salePrice ?? price`, thống nhất với giá trên thẻ sản phẩm.
- URL là nguồn trạng thái: chuyển trang, tải lại, Back/Forward giữ từ khóa, danh mục, giá và cách sắp xếp.
- Thay bộ lọc, từ khóa hoặc cách sắp xếp đưa kết quả về trang 1.
- Có trạng thái tải, không có kết quả, trang vượt kết quả, lỗi API và thử lại.

Đề tài thực tế là bán đồ điện tử; dùng sản phẩm/thương hiệu theo schema hiện có thay cho sách/tác giả trong PDF mẫu.

## Mã nguồn và điểm phối hợp

| Thành phần | Tệp |
| --- | --- |
| Trang danh sách và bộ lọc | `src/pages/ProductListPage.jsx` |
| Hàm `ProductService.search(keyword, categoryId, minPrice, maxPrice, sort, page)` | `src/services/ProductService.js` |
| Đọc/ghi URL và kiểm tra đầu vào | `src/services/catalogQuery.js` |
| Tìm kiếm trên header | `src/components/layout/SearchForm.jsx` |
| Endpoint công khai | `../BackendApi/Controllers/ProductsController.cs` |
| Truy vấn, đếm và phân trang server | `../BackendApi/Services/CatalogService.cs` |
| Hợp đồng request/response | `../BackendApi/DTOs/CatalogDtos.cs` |

`CatalogService` đã có trong repo, phục vụ API đọc công khai. Dùng service này để giữ tương thích schema sản phẩm của TV4; `BackendApi/Services/ProductService.cs` tiếp tục phục vụ CRUD TM-12. Đợt hoàn thiện này không đổi schema, migration hoặc hợp đồng API.

TV4 cung cấp sản phẩm, danh mục và đường dẫn ảnh đúng; ảnh thiếu/lỗi hiển thị “Chưa có ảnh”. TV5 có thể dùng mã sản phẩm, giá và tồn kho từ cùng API để nối giỏ hàng. TM-06 đặt hàng của TV2 không chặn việc hoàn thiện TM-02.

## API và URL mẫu

```text
GET /api/products?keyword=ASUS&categoryId=1&brands=ASUS&minPrice=0&maxPrice=30000000&sort=price-asc&page=2&pageSize=12

/san-pham?keyword=ASUS&categoryId=1&minPrice=0&maxPrice=30000000&sort=price-asc&page=2
```

`categoryId` lấy từ `GET /api/categories`, không gán ID theo vị trí trong mảng. URL cũ `q`/`danhMuc` được tiếp nhận và đối chiếu slug với API danh mục. Khi đã biết ID, các liên kết phân trang dùng `categoryId`.

Response: `{ items, totalCount, page, pageSize }`. Không tải toàn bộ sản phẩm về frontend để lọc hoặc chia trang.

Giới hạn đầu vào:

- Từ khóa tối đa 120 ký tự sau khi bỏ khoảng trắng đầu/cuối.
- ID danh mục là số nguyên dương trong giới hạn `long` của backend; giữ dạng chuỗi trong URL.
- Khoảng giá giao diện nhận số nguyên VND từ 0 đến 9.999.999.999; giá thấp nhất không vượt giá cao nhất. API cũng nhận giá thập phân theo DTO hiện có.
- Trang hợp lệ từ 1 đến 2.147.483.647. Giá trị trang sai trong URL dùng trang 1; trang hợp lệ nhưng vượt kết quả hiển thị liên kết về trang đầu.
- Điều kiện sai trong URL hiển thị lỗi và cho xóa/chỉnh bộ lọc, không gọi API sản phẩm với điều kiện đó.

## Cách kiểm tra

Chạy backend theo README gốc, sau đó trong `frontend`:

```sh
npm run dev
```

Mở `/san-pham`. Kiểm tra lần lượt tìm từ khóa, kết hợp danh mục/giá, đổi sắp xếp, chuyển trang, tải lại, Back/Forward và xóa bộ lọc. Đối chiếu các thẻ sản phẩm với response của `/api/products` trong Network.

Kiểm tra tự động từ `frontend`:

```sh
npm test
npm run build
npm run test:catalog
```

Kiểm tra backend từ thư mục gốc:

```sh
dotnet test BackendApi.Tests/BackendApi.Tests.csproj --configuration TM02Check
```

`test:catalog` dùng API giả lập để kiểm tra lỗi mạng, thử lại và dữ liệu 25 sản phẩm qua 3 trang. Đây là kiểm tra trình duyệt, không thay thế việc đối chiếu API/CSDL thật.

## Kết quả kiểm chứng của phiên hoàn thiện

- Frontend sau cập nhật ProductFilter: 40/40 test đạt; build thành công.
- Backend sau khi đồng bộ `origin/develop` tại `dc23c1e`: 89/89 test đạt, gồm tìm kiếm, lọc thương hiệu kết hợp giá/danh mục, giá khuyến mãi, giá 0, sản phẩm ẩn, thứ tự ổn định, phân trang và các chức năng quản trị mới tích hợp.
- Chrome với API giả lập: 14 nhóm kiểm tra TM-02/ProductFilter đạt; URL sai được chặn, thử lại hoạt động, không tràn ngang trên mobile.
- API thật tại cổng 5292: đối chiếu 80 sản phẩm qua toàn bộ các trang, giá tăng/giảm, mới nhất, lọc danh mục/giá và lỗi đầu vào.
- Bản build tại cổng 4173 nối backend thật: thẻ sản phẩm khớp API, đổi bộ lọc/sắp xếp về trang 1, tải lại và Back/Forward giữ điều kiện, không tràn ngang ở 320/360/768/1366 px, không có JavaScript exception.
- Script, kết quả và ảnh kiểm tra thật lưu cục bộ tại `.vite/tm02-check/`, được Git bỏ qua. Kiểm tra thật chỉ đọc API, không tạo/sửa dữ liệu CSDL.
- Bộ `test:browser` toàn website hiện dừng ở kiểm tra `.hero-slide-dot:nth-child(3)` của trang chủ: các nút này đã được bỏ trong thay đổi có sẵn trước phiên. Bộ `test:catalog` chạy riêng để kiểm chứng đầy đủ TM-02.

Mẫu cập nhật Trello để TV3 tự sử dụng:

> TM-02: đã kiểm chứng tìm kiếm/lọc/sắp xếp, phân trang server 12 sản phẩm/trang và giữ tham số URL; bổ sung ProductFilter thương hiệu/giá dạng popover và bottom sheet. 40 test frontend, 89 test backend và kiểm tra Chrome đạt. Đã đối chiếu với API/CSDL thật. Nhánh feature/TM-02-tim-kiem.
