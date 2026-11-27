# TechStore Frontend

React 19, React Router, Tailwind CSS 4 và Vite.

## Chạy dự án

Dùng Node.js 22.12 trở lên. Chạy trong thư mục `frontend`:

```sh
npm ci
npm run dev
```

Vite mặc định mở tại `http://localhost:5173`. Các request `/api` được chuyển tới `http://localhost:5292`. Có thể đặt `API_PROXY_TARGET` trong `.env.local` để đổi địa chỉ backend, hoặc `VITE_API_BASE_URL` để gọi API trực tiếp.

## Các trang

| Đường dẫn | Nội dung |
| --- | --- |
| `/` | Trang chủ |
| `/?danhMuc=laptop` | Nhóm laptop từ API |
| `/?danhMuc=tat-ca` | Các danh mục và sản phẩm từ API |
| `/?danhMuc=san-pham-khac` | Các danh mục ngoài Laptop và Điện thoại |
| `/san-pham` | Tìm kiếm, lọc và phân trang sản phẩm |
| `/gio-hang` | Giỏ hàng theo tài khoản: cập nhật số lượng, xóa và tổng tiền từ server |
| `/dat-hang` | Nhập thông tin giao hàng, áp mã giảm giá và chọn COD, VNPAY hoặc MoMo |
| `/dang-nhap` | Đăng nhập |
| `/dang-ky` | Đăng ký |
| `/admin` | Xem và tìm đơn hàng; cần quyền quản trị |
| `/admin/nguoi-dung` | Danh sách người dùng, tìm theo email, khóa/mở tài khoản; cần quyền quản trị |
| `/admin/phieu-giam-gia` | Tìm kiếm, lọc, phân trang, tạo/sửa, bật/tắt và xóa phiếu giảm giá; cần quyền quản trị |
| `/admin/thong-ke` | TM-15: doanh thu 12 tháng, top 5 sản phẩm bán chạy và số đơn theo trạng thái; cần quyền quản trị |

Các đường dẫn chưa được triển khai hiện thông báo chưa có nội dung. Khi triển khai lên hosting, cấu hình fallback về `index.html` để các đường dẫn React Router hoạt động.

Chi tiết API và kiểm thử chức năng TM-14: [Quản lý người dùng](docs/admin-users.md).

## Cấu trúc

```text
src/
  components/
    layout/       # Header, footer, menu danh mục và layout quản trị
    products/     # Thẻ sản phẩm và nhóm sản phẩm
    auth/         # Trường nhập liệu và kiểm tra quyền quản trị
    StoreIcon.jsx
  config/
    storefront.js          # Đường dẫn và danh mục
  data/           # Cấu hình banner và cách trình bày danh mục
  pages/
  services/       # Gọi API, xử lý phiên và bộ lọc URL
  styles.css
```

`StoreLayout` dùng `Outlet` cho các trang cửa hàng. `AdminLayout` dùng riêng cho quản trị. Khi thêm trang, đặt route bên trong StoreLayout để dùng chung header/menu/footer:

```jsx
<Route element={<StoreLayout />}>
  <Route path="trang-moi" element={<MyPage />} />
</Route>
```

Trang chủ `/` gọi `GET /api/home` để lấy danh mục, các nhóm sản phẩm, giá, ảnh, thương hiệu, sao đánh giá và lượng bán từ CSDL. Hero dùng ảnh minh họa và mức giảm giá tối đa từ API. `HomeCategoryView` gọi API danh mục/sản phẩm để xem theo nhóm. Khi API lỗi, giao diện hiển thị lỗi và nút thử lại. Các nhóm trên trang chủ hiển thị tối đa một hàng, riêng Sản phẩm khác tối đa hai hàng, tự điều chỉnh theo kích thước màn hình. Xem [hợp đồng API trang chủ](docs/home-catalog-api.md). Dropdown trên thanh điều hướng tiếp tục dẫn tới danh sách dùng API.

Menu danh mục mở bằng rê chuột trên desktop, chạm trên mobile. Hỗ trợ Tab, phím mũi tên và Escape. Danh mục và thương hiệu lấy từ API qua `categoryNavigationApi.js`; liên kết thương hiệu dùng đúng `categoryId` và `brands`.

Khung quảng cáo dưới danh mục Điện thoại dùng `AdvertisementBanners`: hai carousel độc lập với sáu ảnh `src/assets/abs/`, tự chuyển 4/5 giây, fade, điều hướng trước/sau và tạm dừng. Tablet/mobile dưới 1024 px xếp một cột. Cấu hình ảnh và liên kết tại `src/data/advertisementSlides.js`.

Giỏ hàng, mã giảm giá và đặt hàng dùng dữ liệu từ API. Nút Mua ngay đưa sản phẩm vào giỏ rồi mở `/dat-hang`. [Luồng giỏ hàng và đặt hàng](docs/cart-checkout.md)

## Giao diện Tailwind CSS

Các component của cửa hàng và quản trị dùng utility Tailwind v4 trực tiếp trong
`className` của JSX. `src/styles.css` chứa theme, style nền và animation; giao diện phiếu giảm giá có style riêng trong `src/styles/cart-coupon.css` và `src/styles/admin-coupons.css`.
Xem [cấu trúc style và kiểm tra giao diện trước/sau](docs/tailwind-migration.md).

## Dữ liệu và API

Trang chủ, các nhóm danh mục, danh sách/chi tiết sản phẩm, giỏ hàng, đặt hàng và quản trị gọi API. Các trang mẫu cùng dữ liệu sản phẩm/đơn hàng giả cũ đã được loại bỏ. Dữ liệu giả lập và ảnh minh họa chỉ phục vụ kiểm tra tự động được đặt trong `tests/`.

Danh sách sản phẩm dùng:

- `GET /api/categories`: mảng `{ id, name, slug }`.
- `GET /api/products/brands`: các thương hiệu của sản phẩm đang hiển thị.
- `GET /api/products`: nhận `keyword`, `categoryId`, `brands` (có thể lặp nhiều lần), `minPrice`, `maxPrice`, `sort`, `page`, `pageSize`.

`ProductFilter` thay cột lọc cũ bằng nút Bộ lọc. Desktop mở popover, mobile mở bottom sheet. Panel chỉ có thương hiệu và khoảng giá; danh mục/sắp xếp nằm trên thanh công cụ. Chọn nhiều thương hiệu theo điều kiện OR, kết hợp giá theo AND; chỉ áp dụng khi bấm “Xem kết quả”. Xem [API component và cách tái sử dụng](docs/product-filter.md).

`pageSize` luôn là `12`. Response sản phẩm:

```json
{
  "items": [{ "id": 1, "name": "Laptop", "price": 15990000, "slug": "laptop", "imageUrl": "/images/laptop.jpg" }],
  "totalCount": 1,
  "page": 1,
  "pageSize": 12
}
```

Có thể bọc response trong `{ "data": ... }`. `sort` nhận `newest`, `price-asc`, `price-desc`, `name-asc`, `discount-desc`, `best-selling`. Hai lựa chọn cuối chỉ lấy sản phẩm đang giảm giá hoặc đã bán trong đơn hoàn thành. URL cũ dùng `q` và `danhMuc` vẫn hoạt động; danh mục được đối chiếu với API để lấy `categoryId`. Khoảng giá nhập trên giao diện là số nguyên tính bằng đồng, từ `0` đến `9.999.999.999`, để trống là không giới hạn. Bộ lọc được giữ khi chuyển trang, tải lại hoặc quay lại bằng Back/Forward. Xem [phạm vi và checklist TM-02 của TV3](docs/tm02-search.md).

Xác thực dùng `POST /api/auth/register`, `/api/auth/login`, `/api/auth/logout`. Đăng ký gửi `fullName`, `email`, `phone`, `password`, `confirmPassword`; số điện thoại có thể bỏ trống. Mật khẩu từ 6 đến 100 ký tự. Đăng nhập cần response `{ token, user, redirectUrl }`, trong đó `user` có `fullName`, `email`, `role`. Phiên lưu trong `sessionStorage`, không lưu mật khẩu.

Trang quản trị kiểm tra quyền bằng `GET /api/admin/dashboard` với Bearer token. Endpoint cần trả `{ message, adminName }`. Lỗi 401 xóa phiên, lỗi 403 từ chối truy cập.

Quản lý phiếu giảm giá dùng `GET/POST /api/admin/coupons` và `PUT/DELETE /api/admin/coupons/{id}` với Bearer token. Biểu mẫu hỗ trợ mã, mô tả, loại giảm, mức giảm, đơn tối thiểu, mức giảm tối đa, thời hạn, giới hạn lượt dùng và bật/tắt. Phiếu giảm tiền cố định nhận số nguyên từ 1 đến 2.147.483.647đ; giảm phần trăm từ 1 đến 100%. Ngày giờ nhập theo múi giờ trình duyệt và gửi UTC; xóa phiếu là xóa mềm, giữ dữ liệu đơn hàng cũ. API hiện trả toàn bộ danh sách nên tìm kiếm, lọc và phân trang 10 phiếu/trang được thực hiện trên danh sách đã tải.

Chạy `npm run test:admin-coupons` sau khi build để kiểm tra quản lý phiếu trên Chrome với API giả lập, gồm quyền truy cập, CRUD, lỗi/thử lại, liên hệ với API kiểm tra mã của khách hàng và màn hình 320/390/768/1024/1366 px. Đặt `SCREENSHOT_DIR=.vite/admin-coupons-check` để lưu ảnh. Kiểm thử backend `AdminCouponServiceTests` dùng SQLite riêng, kiểm tra điều kiện mức giảm và việc bật/tắt/xóa phiếu tác động đến khả năng áp mã.

Các request có thời gian chờ 15 giây và được hủy khi rời trang hoặc thay bộ lọc. Lỗi từng trường từ server được đưa về ô nhập tương ứng.

### TM-15: Thống kê kinh doanh

Mở **Thống kê** trong menu admin. Trang gọi `GET /api/admin/statistics/overview` với Bearer token, không lưu cache báo cáo. Nút **Tải lại dữ liệu** lấy báo cáo mới; lỗi mạng/server và dữ liệu không hợp lệ có thông báo thử lại. Phiên hết hạn được xóa và chuyển về đăng nhập.

- `monthlyRevenue`: đủ 12 tháng liên tiếp từ tháng đầu kỳ đến tháng hiện tại, kể cả tháng có doanh thu 0. Chỉ cộng `TotalAmount` của đơn hoàn thành, theo `CompletedAt` trong UTC, sau giảm giá. Không tự suy ra ngày hoàn thành cho đơn thiếu `CompletedAt`. Biểu đồ hỗ trợ chọn tháng bằng chuột, chạm, phím mũi tên và xem bảng số liệu.
- `topProducts`: tối đa 5 sản phẩm có số lượng bán cao nhất trong đơn hoàn thành trên toàn bộ lịch sử; số lượng bằng nhau sắp theo mã sản phẩm. Lịch sử bán của sản phẩm ẩn/xóa mềm vẫn được tính.
- `ordersByStatus`: toàn bộ đơn hàng, gộp trạng thái cũ và mới, đủ 7 trạng thái chuẩn kể cả số lượng 0. Mỗi dòng có `code`, `status` (nhãn) và `count`; bấm trạng thái để mở danh sách đơn đã lọc.
- `periodStart`, `periodEnd`: thời điểm đầu kỳ doanh thu và thời điểm lấy báo cáo trong UTC. Giao diện ghi rõ phạm vi 12 tháng và phạm vi toàn bộ lịch sử.

`StatisticsServiceTests` kiểm tra dữ liệu trống, ranh giới kỳ báo cáo, tổng sau giảm, trạng thái cũ, top 5 và lịch sử sản phẩm. Chạy `npm run test:statistics` sau `npm run build` để kiểm tra Chrome với API giả lập; đặt `SCREENSHOT_DIR=.vite/statistics-check` để lưu ảnh. Style của báo cáo nằm tại `src/styles/admin-statistics.css`.

Trang chi tiết sản phẩm lấy dữ liệu từ `GET /api/products/slug/{slug}`; chỉ hiển thị một ảnh, giá/tồn kho, mô tả và thông số kỹ thuật có trong response. Mô tả HTML được làm sạch trước khi hiển thị. Frontend dùng JavaScript (`.js`) cho logic và JSX (`.jsx`) cho component React; dữ liệu sản phẩm và đánh giá được kiểm tra khi xử lý.

### TM-10: Thanh toán online thử

VNPay và MoMo dùng môi trường sandbox. Chi tiết đơn hiển thị kết quả, tự theo dõi trạng thái chờ xác nhận và cho kiểm tra lại qua backend. Giao dịch thất bại có thể thanh toán lại trên cùng đơn. Khi thiếu khóa merchant, hai phương thức online bị vô hiệu hóa và COD vẫn khả dụng.

Sau `npm run build`, chạy `npm run test:payments` để kiểm tra luồng cả hai cổng với API và trang thanh toán giả lập; không cần khóa merchant. Xem [cấu hình, API và kiểm thử TM-10](docs/cart-checkout.md#tm-10-thanh-toán-online-thử).

## Kiểm tra và build

```sh
npm test
npm run build
npm run test:catalog
npm run test:browser
npm run preview
```

Kiểm tra trình duyệt dùng Chrome headless và API giả lập, không ghi dữ liệu backend. Tự tìm Chrome tại các vị trí thông dụng trên Windows/macOS/Linux; đặt `CHROME_BIN` nếu Chrome nằm ở vị trí khác. `test:catalog` chỉ kiểm tra TM-02; `test:browser` kiểm tra thêm trang chủ, menu chuột/chạm/bàn phím, tài khoản, quyền quản trị và responsive. Cần build trước khi chạy kiểm tra trình duyệt.

Để chụp ảnh trong frontend:

```sh
SCREENSHOT_DIR=.vite/screenshots npm run test:browser
```

Cần chạy với backend và cơ sở dữ liệu thật để kiểm tra tích hợp trước khi triển khai.
