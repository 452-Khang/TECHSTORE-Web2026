# TECHSTORE — Frontend TV3: layout, trang chủ, danh sách và giao diện tài khoản

Layout chung responsive kế thừa phần việc ngày 2. Phần TV3 trong tài liệu `Ngay03_Thu4_Tuan1_01_ThuongMaiDienTu.pdf`: dựng trang chủ tĩnh có sản phẩm mới và sản phẩm theo danh mục bằng dữ liệu giả; tạo thẻ sản phẩm dùng lại cho TM-02, TM-03; kiểm tra ở 360 px và 1366 px. Nội dung được chuyển từ ví dụ bán sách trong tài liệu sang đồ điện tử theo đề tài TECHSTORE của nhóm.

React + Tailwind; Vite chạy frontend độc lập. Trang chủ dùng dữ liệu giả; danh sách sản phẩm gọi API tìm kiếm/phân trang; hai trang tài khoản gọi API xác thực. Phạm vi lần cập nhật ngày 7 chỉ gồm hai nhiệm vụ TV3 và các tệp trong `frontend/`.

Ngày 4, công việc **1** của TV3 trong `Ngay04_Thu5_Tuan1_01_ThuongMaiDienTu (1).pdf`: giao diện đăng ký/đăng nhập theo layout chung và hiển thị lỗi kiểm tra dữ liệu từ server. Hai trang dùng lại header, menu và footer hiện có.

Công việc **2** ngày 4: header hiển thị tên người dùng và nút đăng xuất sau khi đăng nhập, dùng chung trạng thái phiên với hai form.

Ngày 5, công việc **2** của TV3 trong `Ngay05_Thu6_Tuan1_01_ThuongMaiDienTu.pdf`: tạo khung trang danh sách TM-02 dùng lại thẻ sản phẩm, trên nhánh `feature/TM-02-danh-sach`.

## Chạy trên máy

Cài Node.js **22.12 trở lên** (Node 24 cũng dùng được). Từ thư mục gốc repository:

```sh
cd frontend
npm ci
npm run dev
```

Mở địa chỉ Local mà Vite in ra, thường là `http://localhost:5173/`. Trang `/` là `HomePage` của TM-01; `/san-pham` là trang tìm kiếm/lọc/phân trang TM-02 (cần API sản phẩm).

Build và xem bản production:

```sh
npm run build
npm run preview
```

Giữ `package-lock.json` để các thành viên cài cùng phiên bản thư viện. Khi phục vụ bản build trên hosting khác, cấu hình fallback các đường dẫn frontend về `index.html` cho `BrowserRouter`.

## Cấu trúc và cách tái sử dụng

```text
src/
  assets/products/           # 5 ảnh SVG minh họa sản phẩm, chạy không cần mạng
  components/
    auth/
      AuthField.jsx         # Label, input, lỗi từng ô, nút hiện/ẩn mật khẩu
    layout/
      StoreLayout.jsx       # Header + menu + vùng nội dung + footer
      Header.jsx            # Logo, tìm kiếm, tài khoản, yêu thích, giỏ hàng
      SearchForm.jsx        # Nhập từ khóa và chuyển tới URL tìm kiếm
      CategoryMenu.jsx      # Menu desktop và menu đóng/mở trên mobile
      Footer.jsx            # Thương hiệu và liên kết hỗ trợ
    ImagePlaceholder.jsx    # Ô ảnh minh họa theo wireframe
    products/
      ProductCard.jsx       # Thẻ ảnh + tên + giá, dùng lại cho TM-01/02/03
      ProductSection.jsx    # Tiêu đề, liên kết xem tất cả và lưới thẻ sản phẩm
  config/storefront.js       # Đường dẫn và danh mục dùng chung
  data/mockProducts.js       # 20 sản phẩm giả thuộc 5 danh mục
  pages/
    HomePage.jsx            # Banner, danh mục, 4 sản phẩm mới và các khối theo danh mục
    ProductListPage.jsx     # TM-02: bộ lọc URL, kết quả API, phân trang server
    AuthPage.jsx            # Form đăng ký hoặc đăng nhập theo route
    IntegrationPreviewPage.jsx # Điểm đến tạm để kiểm tra liên kết layout
  services/
    ProductService.js       # GET products/categories, 12 sản phẩm/trang, hủy request và xử lý lỗi
    catalogQuery.js         # Đọc/ghi bộ lọc URL, kiểm tra khoảng giá
    authApi.js              # Gọi API đăng ký/đăng nhập/đăng xuất, chuẩn hóa lỗi ASP.NET
    authSession.js          # Lưu phiên, thông báo cập nhật và hook dùng chung cho header
  App.jsx                   # Route trang chủ, danh sách, tài khoản và các điểm đến tạm
  styles.css                # Tailwind, màu dùng chung và responsive
```

`StoreLayout` nhận `children` hoặc dùng `Outlet` cho các route lồng nhau. Layout cần nằm trong `BrowserRouter` (đã khai báo trong `src/main.jsx`). Khi thêm trang thật, khai báo route trước route `*` trong `App.jsx`:

```jsx
import { Route, Routes } from 'react-router-dom';
import StoreLayout from './components/layout/StoreLayout.jsx';
import MyPage from './pages/MyPage.jsx';

<Routes>
  <Route element={<StoreLayout cartCount={cartCount} />}>
    <Route path="trang-cua-nhom" element={<MyPage />} />
  </Route>
</Routes>
```

Hoặc truyền thẳng nội dung khi không dùng route lồng nhau:

```jsx
<StoreLayout cartCount={0} accountLabel="Tài khoản">
  <div className="store-container">Nội dung trang của bạn</div>
</StoreLayout>
```

Props: `cartCount` mặc định là `0`; `accountLabel` mặc định là `Tài khoản` và thay đổi nhãn cho khách chưa đăng nhập. Đường dẫn tài khoản được cấu hình tại `paths.login`. Khi có phiên đăng nhập, header hiển thị tên và nút đăng xuất thay liên kết tài khoản. Vùng nội dung có `id="noi-dung-chinh"` và liên kết bỏ qua điều hướng cho người dùng bàn phím. `.store-container` giữ cùng chiều rộng và lề với header/footer.

## Thẻ sản phẩm dùng lại

```jsx
import ProductCard from './components/products/ProductCard.jsx';

<ProductCard product={product} />
```

`product` nhận `slug`, `name`, `price` (số VND), `image` (URL ảnh) và `imageAlt` (tùy chọn, mặc định dùng tên sản phẩm). Trong danh sách, dùng `id` làm React key. Thẻ hiển thị giá theo định dạng Việt Nam và liên kết tới `/san-pham/<slug>`; ảnh thiếu hoặc tải lỗi chuyển sang ô ảnh minh họa. Component chỉ hiển thị dữ liệu, không gắn với mảng dữ liệu giả nên các trang khác có thể truyền sản phẩm từ API sau này.

`HomePage` chọn 4 sản phẩm mới theo `createdAt` giảm dần (ngày ISO `YYYY-MM-DD` trong dữ liệu giả), rồi hiển thị từng danh mục theo `categorySlug`, mỗi danh mục 4 sản phẩm. `ProductSection` dùng chung lưới responsive và nhận `id`, `title`, `products`, `viewAllTo`; `id` cần duy nhất trên trang để liên kết với tiêu đề truy cập.

## Điểm nối chức năng

| Thao tác trên layout | Đường dẫn |
| --- | --- |
| Logo / Trang chủ | `/` |
| Tìm kiếm | `/san-pham?q=<từ khóa đã mã hóa>` |
| Menu / thẻ danh mục | `/san-pham?danhMuc=<slug>` |
| Khám phá sản phẩm / Xem tất cả sản phẩm mới | `/san-pham` |
| Xem tất cả trong từng danh mục | `/san-pham?danhMuc=<slug>` |
| Thẻ sản phẩm | `/san-pham/<slug>` |
| Tài khoản | `/dang-nhap` |
| Đăng ký ngay trên trang đăng nhập | `/dang-ky` |
| Giỏ hàng | `/gio-hang` |
| Yêu thích | `/yeu-thich` |
| Khuyến mãi | `/khuyen-mai` |

Đường dẫn và slug nằm trong `src/config/storefront.js`. `/san-pham` dùng `ProductListPage`; các URL tìm kiếm/danh mục gọi API sản phẩm. Header tìm kiếm giữ bộ lọc đang áp dụng và đưa về trang 1. `IntegrationPreviewPage` tiếp tục làm điểm đến tạm cho chi tiết sản phẩm, giỏ hàng và các liên kết chưa có trang thật.

Tên, giá và ngày tạo trong `mockProducts.js` là dữ liệu giả của TM-01; TM-02 đã chuyển sang API từ ngày 7. Ảnh SVG là hình minh họa theo loại sản phẩm, không phải ảnh của nhà sản xuất; banner giữ ô minh họa theo wireframe. Giỏ hàng mặc định hiển thị `0` và chưa có nghiệp vụ giỏ hàng.

Phần ngày 3 triển khai trang chủ TM-01 và các component sản phẩm. Ngày 4 bổ sung hai trang tài khoản TM-04. Ngày 5 thêm khung TM-02; ngày 7 chuyển TM-02 sang API tìm/lọc/sắp xếp/phân trang. Chi tiết sản phẩm, giỏ hàng và đặt hàng chưa thuộc lần cập nhật này.

## TM-02 — Công việc 1 và 2 TV3, ngày 7

Nguồn yêu cầu: phần **TV3 – Frontend lead**, trang 2–3, `Ngay07_Thu3_Tuan2_01_ThuongMaiDienTu.pdf`. Chuyển “12 sách/trang” sang **12 sản phẩm/trang** theo TECHSTORE. Nhánh: `feature/TM-02-tim-kiem`.

1. `ProductService.search(keyword, categoryId, minPrice, maxPrice, sort, page, { signal }?)` gửi tham số tới server. Frontend hiển thị đúng trang server trả về, không lọc/sắp xếp/cắt trang trên mảng mẫu; tổng kết quả lấy từ `totalCount`.
2. `/san-pham` có form từ khóa, danh mục, giá từ/đến theo VND, sắp xếp và điều hướng trang. URL là nguồn trạng thái; submit bộ lọc về trang 1, chuyển trang giữ tất cả điều kiện. Tải lại và Back/Forward khôi phục các ô và kết quả tương ứng. Header tìm kiếm cũng giữ các điều kiện khi đổi từ khóa.

Giữ layout và thẻ sản phẩm hiện có: 1 cột dưới 640 px, 2 cột từ 640 px, 3 cột từ 1024 px; bộ lọc lên trên kết quả dưới 768 px. Label gắn với từng ô, khoảng giá sai có thông báo và focus ô cần sửa; phân trang dùng liên kết thật, `aria-current` và trạng thái tải có `role="status"`. API lỗi có nút thử lại; request cũ bị hủy khi đổi URL/rời trang, không ghi đè kết quả mới. Timeout 15 giây bao gồm đọc response. Ảnh thiếu/lỗi dùng ô ảnh minh họa hiện có.

Ví dụ URL:

```text
/san-pham
/san-pham?keyword=tai+nghe&categoryId=7&minPrice=0&maxPrice=3000000&sort=price-asc&page=2
/san-pham?q=Sony
/san-pham?danhMuc=laptop
```

`q` và `danhMuc` tiếp tục nhận liên kết cũ từ trang chủ/menu. Slug danh mục được đối chiếu với API danh mục để lấy **ID thật**; URL phân trang sau đó dùng `categoryId`. Danh mục không tồn tại báo rõ, không tự chuyển thành tất cả sản phẩm. Trang vượt giới hạn cho liên kết về trang đầu và giữ bộ lọc. Giá trống là không giới hạn, `0` là giá hợp lệ; giá âm, số lẻ hoặc từ lớn hơn đến bị từ chối. Page không hợp lệ trở về 1; sort không hỗ trợ dùng `newest`.

### Hợp đồng API tích hợp đề xuất

**Chưa xác nhận với backend thật.** Theo yêu cầu chỉ truy cập `frontend/`, lần làm này không đọc/sửa backend hoặc CSDL. Người dùng giao chọn phương án API; đây là hợp đồng frontend chọn để TV2/TV4 đối chiếu, không khẳng định backend hiện có các endpoint này. Nếu backend dùng tên khác, điều chỉnh adapter `src/services/ProductService.js` theo hợp đồng thống nhất. Không đưa API giả hoặc fallback dữ liệu mẫu vào trang danh sách.

- `GET /api/products`: `keyword`, `categoryId`, `minPrice`, `maxPrice` chỉ gửi khi có giá trị; luôn gửi `sort`, `page` (bắt đầu từ 1) và `pageSize=12`.
- Sort: `newest`, `price-asc`, `price-desc`, `name-asc`. Server cần thứ tự phụ ổn định (ví dụ ID) để phân trang không bị lặp/bỏ sót khi giá hoặc tên trùng nhau.
- `GET /api/categories`: mảng `{ id, name, slug }`; `id` là số nguyên dương hoặc chuỗi ID, `slug` cần khớp các liên kết menu hiện có như `laptop`, `dien-thoai`, `tai-nghe`, `phu-kien`, `o-cung`.
- Response tìm kiếm có dạng bên dưới. Có thể bọc cả response tìm kiếm hoặc danh mục bằng `{ "success": true, "data": ... }`.

```json
{
  "items": [
    {
      "id": 13,
      "slug": "tai-nghe-sony-wh-ch720n",
      "name": "Tai nghe Sony WH-CH720N",
      "price": 2490000,
      "imageUrl": "/uploads/products/sony.png"
    }
  ],
  "totalCount": 13,
  "page": 2,
  "pageSize": 12
}
```

`price` là số VND; `imageUrl` và `slug` có thể thiếu (ảnh minh họa và ID làm đích liên kết chi tiết). URL ảnh tương đối được tính trên origin frontend; khi server dùng `/uploads/...`, môi trường chạy cần phục vụ/proxy đường dẫn đó hoặc trả URL ảnh đầy đủ. Response phải chứa đúng số phần tử của trang theo `totalCount`; kết quả rỗng hoặc trang vượt giới hạn trả `items: []`, giữ page đã yêu cầu. ID trùng, thiếu trường, giá sai kiểu, mảng chưa phân trang hoặc metadata không khớp được báo lỗi thay vì hiển thị sai số lượng. HTTP 4xx có thể trả `{ "message": "..." }`; 5xx/mất mạng/HTML trả thông báo tiếng Việt dự phòng.

Base URL dùng `VITE_API_BASE_URL` hoặc `/api`, dùng lại Vite proxy hiện có (`API_PROXY_TARGET`). Bộ lọc/tìm kiếm thực tế phụ thuộc API và dữ liệu server của TV2/TV4. Kiểm tra chỉ mục/tham số hóa SQL thuộc backend; frontend chỉ mã hóa query bằng `URLSearchParams`.

### Kiểm tra

```sh
cd frontend
npm test
npm run build
```

`tests/catalog.test.js` kiểm tra tham số request, từ khóa có ký tự đặc biệt, 12 sản phẩm/trang, trang cuối/rỗng/vượt giới hạn, metadata/response sai, lỗi HTTP/mất mạng/timeout, hủy request, ID danh mục và giữ URL khi phân trang. Không cần cài thêm dependency test.

Sau khi build, chạy `npm run test:browser` để kiểm tra trên Chrome headless với API giả lập ở localhost. Mặc định dùng Chrome tại `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`; máy khác đặt `CHROME_BIN` tới executable Chrome/Chromium. Script chỉ phục vụ bản `frontend/dist`, dữ liệu kiểm thử nằm trong script, profile tạm nằm trong `frontend/node_modules/.cache` và được dọn khi xong; không cần backend hay tài khoản thật.

Kiểm chứng ngày **16/11/2026**: `npm run build` đạt; **15/15** bài `npm test` đạt; Chrome kiểm tra 1366×900 và 360×800 đạt. Các luồng được kiểm tra: trang 2 đủ 12 thẻ, trang cuối, ảnh lỗi, giữ bộ lọc khi chuyển trang/reload/Back/Forward, giá sai và focus, sắp xếp/về trang 1, tìm kiếm từ header, không kết quả, slug danh mục → ID thật, danh mục sai, trang vượt giới hạn, lỗi API sản phẩm/danh mục và thử lại. Không có tràn ngang hoặc exception JavaScript. **Đây là kiểm thử với API giả lập theo hợp đồng trên; chưa kiểm chứng backend/CSDL thật.**

Ghi nhận hỗ trợ AI trong phạm vi TV3: phân tích hai nhiệm vụ trong PDF, xây dựng adapter API và bộ lọc URL, thêm kiểm thử và chạy xác minh. Các thay đổi mã nguồn/tài liệu/kiểm thử chỉ nằm trong `frontend/`.

Kiểm tra tích hợp khi API sẵn sàng: mở URL có đủ bộ lọc → trang 2 → reload → Back/Forward → đổi giá/danh mục/từ khóa (về trang 1); thử không có kết quả, trang vượt giới hạn, giá từ lớn hơn đến, mất kết nối và thử lại. Đối chiếu Network chỉ gửi `pageSize=12`, danh mục gửi ID thật và response chỉ chứa trang cần xem. Kiểm tra 360 px/1366 px, bàn phím và ảnh lỗi.

## Giao diện đăng ký, đăng nhập — TM-04, công việc 1 ngày 4

- `/dang-ky`: họ tên, email, số điện thoại tùy chọn, mật khẩu và xác nhận mật khẩu. Kiểm tra dữ liệu cơ bản theo `RegisterRequestDto`: tên 2–100 ký tự, email tối đa 150 ký tự, mật khẩu 6–100 ký tự, xác nhận khớp, điện thoại Việt Nam 10 chữ số khi được nhập. Bỏ khoảng trắng đầu/cuối của tên, email và điện thoại; giữ nguyên mật khẩu. Điện thoại trống gửi `null`.
- `/dang-nhap`: email và mật khẩu. Dùng `autocomplete="username"`, `current-password` hoặc `new-password` phù hợp. Mỗi ô có label; lỗi gắn với ô bằng `aria-invalid` và `aria-describedby`; tóm tắt lỗi nhận focus và có liên kết tới ô cần sửa. Có nút hiện/ẩn mật khẩu và hỗ trợ bàn phím.
- Trong lúc gửi, khóa form và đổi nhãn nút để tránh gửi trùng. Đổi trang sẽ hủy request; kết nối quá 15 giây báo lỗi để thử lại. Lỗi vẫn giữ dữ liệu đang nhập.
- Server quyết định kết quả cuối cùng. Hiển thị `errors` theo từng ô từ cả `ValidationProblemDetails` của `[ApiController]` và `{ success, message, errors }`. Nhận tên trường PascalCase/camelCase và tiền tố như `$.Email`; các lỗi không gắn với ô cụ thể nằm trong thông báo chung. Các phản hồi chỉ có `message` (email trùng, sai mật khẩu, tài khoản khóa) hiển thị nguyên thông báo. Mất mạng, lỗi 500 hoặc phản hồi không phải JSON có thông báo dự phòng tiếng Việt.
- Đăng ký thành công chuyển đến đăng nhập, báo thành công và điền sẵn email. Đăng ký không tự đăng nhập. Đăng nhập thành công lưu `{ token, user }` vào `sessionStorage` với khóa `techstore.auth` và cập nhật header ngay; không lưu mật khẩu. Theo `redirectUrl` của TV2, chuyển tới `/admin` hoặc `/`; bỏ qua đích khác.

API và payload đối chiếu với `BackendApi/Controllers/AuthController.cs` và các DTO hiện có:

| Trang | Request | Payload |
| --- | --- | --- |
| Đăng ký | `POST /api/auth/register` | `{ fullName, email, phone, password, confirmPassword }` |
| Đăng nhập | `POST /api/auth/login` | `{ email, password }` |

### Chạy cùng backend

Chạy BackendApi theo cấu hình của TV2/TV4, rồi chạy `npm run dev` trong `frontend/`. Mặc định, Vite chuyển tiếp `/api` tới `http://localhost:5292`, đúng cổng profile `http` trong `BackendApi/Properties/launchSettings.json`. Cấu hình này áp dụng cả `npm run preview`, tránh cần sửa CORS ở backend để chạy trên máy.

Nếu backend dùng địa chỉ khác, đặt trong `frontend/.env.local` (không commit):

```dotenv
API_PROXY_TARGET=http://localhost:5292
```

`VITE_API_BASE_URL` là tùy chọn để đổi API base URL khi build, mặc định `/api`. Nếu gọi khác origin trực tiếp, backend cần cấu hình CORS phù hợp. Khi triển khai bản `dist/`, máy chủ cần chuyển tiếp `/api` tới BackendApi và fallback route frontend về `index.html`; proxy của Vite chỉ phục vụ lúc dev/preview.

Trang `/admin` có layout quản trị riêng và gọi `GET /api/admin/dashboard` để server xác nhận quyền trước khi hiển thị nội dung. Xem phần trang quản trị bên dưới.

## Trang quản trị — TM-04 và khung giao diện TM-13

Giao diện theo [wireframe quản trị trong repo](../docs/wireframes/quantri.png), được người dùng xác nhận làm nguồn thay thế ngày 15/11/2026 khi Figma MCP báo hết hạn mức Starter. Có header TECHSTORE / ADMIN, menu trái, bốn ô tổng quan và bảng đơn hàng. Menu thu gọn ở mobile; bảng cuộn ngang trong vùng riêng để giữ thông tin các cột.

- Đăng nhập bằng form `/dang-nhap` và tài khoản có vai trò `admin`: API trả `redirectUrl: "/admin"`, frontend chuyển đến trang quản trị. Tài khoản customer tiếp tục về trang chủ. Header cửa hàng có liên kết **Quản trị** cho admin.
- `AdminAccess` gửi Bearer token tới endpoint đã có, được bảo vệ bằng `[Authorize(Roles = "admin")]`. Chỉ sau response thành công đúng hợp đồng `{ message, adminName }` mới hiển thị layout/nội dung quản trị. Vai trò trong sessionStorage chỉ quyết định hiển thị liên kết; không cấp quyền API.
- Chưa đăng nhập: chuyển đến form đăng nhập. API trả 401: xóa phiên và yêu cầu đăng nhập lại. API trả 403: thông báo không có quyền. Mất mạng, timeout, lỗi server hoặc response sai cấu trúc: chặn nội dung, báo lỗi và có nút thử lại. Tải lại `/admin` kiểm tra quyền lại.
- Bấm tên quản trị viên để mở menu đăng xuất. Gửi API đăng xuất hiện có; thành công/401 thì xóa phiên, về đăng nhập. Lỗi kết nối/server giữ phiên và cho thử lại.
- **Bảng đơn hàng và các ô tổng quan dùng bốn bản ghi minh họa trong `src/data/adminPreviewOrders.js`, không phải dữ liệu CSDL.** Giao diện ghi rõ dữ liệu mẫu. Tìm theo mã, lọc trạng thái, xóa lọc, xem chi tiết và phân trang hoạt động trên tập mẫu; bộ lọc lưu trong URL. Các tổng số tính từ bốn dòng mẫu, không dùng tổng 128 đơn/doanh thu 186 triệu cố định trong ảnh. Không có thao tác lưu hoặc đổi trạng thái đơn thật.
- Các mục Sản phẩm, Khách hàng, Danh mục, Cài đặt chưa khả dụng; nút được vô hiệu hóa. Chưa triển khai CRUD TM-11..14 hoặc thống kê TM-15. Backend hiện chỉ có API xác nhận quyền quản trị, chưa có API danh sách/cập nhật đơn hàng.

Các file chính: `components/auth/AdminAccess.jsx`, `components/layout/AdminLayout.jsx`, `pages/AdminOrdersPage.jsx`, `pages/admin.css`, `services/adminApi.js`. Backend, CSDL, dependency và hợp đồng API giữ nguyên.

Để kiểm tra toàn hệ thống, chạy BackendApi và SQL Server với cấu hình của nhóm; source backend hiện target **.NET 10** theo `BackendApi.csproj`. Cần tài khoản admin thử nghiệm có sẵn trong CSDL; không có tài khoản/mật khẩu admin mặc định trong source. Đăng ký qua form chỉ tạo customer. Không sửa vai trò trong sessionStorage để thay cho tài khoản admin thật.

Sau khi chạy frontend, kiểm tra: đăng nhập admin → bảng quản trị; tải lại vẫn vào được; tên tài khoản → đăng xuất; mở trực tiếp `/admin` khi chưa đăng nhập → form; customer hoặc token hết hạn bị chặn. Kiểm tra màn hình 360 px/1366 px, mở/đóng menu mobile, tìm/lọc không có kết quả và mở/đóng chi tiết bằng bàn phím.

Kiểm chứng ngày 15/11/2026 dùng Chrome headless với phản hồi API giả lập theo controller hiện có; chưa kiểm chứng đăng nhập với BackendApi/SQL Server thật vì môi trường này thiếu .NET SDK và backend chưa chạy. Chi tiết được ghi tại `ai-logs/tv3-trinh-van-vu-khoa.md`, mục AI-07.

## Tên người dùng và đăng xuất — TM-04, công việc 2 ngày 4

- Khách chưa đăng nhập thấy liên kết `Tài khoản`. Sau đăng nhập, header hiển thị `Xin chào, <họ tên>` và nút `Đăng xuất` trên cả desktop lẫn mobile. Tên dài được rút gọn bằng dấu ba chấm; thuộc tính `title` giữ đầy đủ họ tên.
- `authSession.js` dùng `useSyncExternalStore` để cập nhật các component ngay khi đăng nhập/đăng xuất. Tải lại trang khôi phục token và thông tin người dùng từ `sessionStorage`; dữ liệu JSON lỗi hoặc thiếu token/họ tên được coi là chưa có phiên. Dữ liệu này phục vụ hiển thị; server vẫn quyết định quyền truy cập API.
- Bấm `Đăng xuất` gửi `POST /api/auth/logout` với header `Authorization: Bearer <token>`, không gửi lại mật khẩu. Trong lúc chờ, nút đổi thành `Đang đăng xuất…` và khóa để tránh gửi trùng.
- API thành công: xóa phiên, đưa header về trạng thái khách và chuyển về `/`. API trả `401` do token hết hạn/đã bị thu hồi: cũng xóa phiên và về trang chủ. Một response đăng xuất cũ không xóa phiên đăng nhập mới hơn.
- Mất mạng, timeout hoặc server lỗi: giữ phiên, hiển thị thông báo lỗi có `role="alert"` và nhận focus để dùng bàn phím, mở lại nút cho phép thử đăng xuất lần nữa. Không báo đăng xuất thành công khi request thất bại.

Kiểm tra cùng backend thật: đăng nhập → kiểm tra tên trên header → tải lại trang → chuyển trang → bấm đăng xuất → kiểm tra request chứa Bearer token, header trở về `Tài khoản`, khóa `techstore.auth` bị xóa và tải lại vẫn ở trạng thái khách. Thử thêm token hết hạn, mất mạng và lỗi server để đối chiếu cách xử lý. Kiểm tra ở 360 px và 1366 px, bao gồm họ tên dài và thao tác bằng Tab/Enter.

### Kiểm tra TM-04

Chạy `npm run build`. Mở trực tiếp và tải lại cả `/dang-ky` và `/dang-nhap`; kiểm tra trên 360 px và 1366 px. Thử gửi trống, email sai định dạng, mật khẩu ngắn/xác nhận sai, điện thoại trống/sai; kiểm tra nút hiện/ẩn và điều hướng bằng Tab. Với backend đang chạy, kiểm tra lỗi validation trả về ở từng ô, email trùng, sai mật khẩu/tài khoản khóa; đăng ký thành công quay về đăng nhập; đăng nhập thành công nhận token và chuyển đúng URL. Kiểm tra thêm lúc chờ gửi, mất kết nối và lỗi server.

Kết quả kiểm tra trong phiên ngày 12/11/2026 được ghi tại `ai-logs/tv3-trinh-van-vu-khoa.md`. Kiểm tra trình duyệt dùng phản hồi API giả lập theo hợp đồng hiện có; cần chạy lại với BackendApi/CSDL thật trước khi xác nhận luồng xác thực toàn hệ thống.

## Responsive và kiểm tra

- Desktop: menu ngang, banner hai cột, năm danh mục, lưới bốn thẻ mỗi hàng.
- Dưới 1024 px: thao tác tài khoản/giỏ hàng chuyển sang biểu tượng có tên truy cập.
- Dưới 768 px: tìm kiếm xuống hàng, menu danh mục đóng/mở bằng nút có `aria-expanded`, banner xếp dọc.
- Dưới 640 px: sản phẩm hiển thị một cột.

Khi thay đổi, chạy `npm run build` và kiểm tra bản preview ở **360 px** và **1366 px** theo PDF ngày 3: không tràn ngang; sản phẩm mới đúng thứ tự; đúng sản phẩm ở từng danh mục; ảnh/tên/giá đầy đủ; liên kết thẻ và “Xem tất cả” đúng đích; menu mobile và thao tác bàn phím hoạt động. Việc kiểm tra trang chủ không xác nhận nghiệp vụ của các trang đích tạm.

Lần kiểm tra TM-01 ngày 12/11/2026: build production thành công; Chrome headless ở 360 px và 1366 px không tràn ngang, lần lượt 1 và 4 cột sản phẩm. Đã kiểm tra 4 sản phẩm mới, 5 khối danh mục (mỗi khối 4 sản phẩm), ảnh và giá VND, liên kết danh mục/thẻ sản phẩm, tải lại URL, menu mobile, điều hướng bằng bàn phím, truyền từ khóa tìm kiếm qua URL và ảnh thay thế khi tải lỗi. Không có lỗi console/tài nguyên trong lượt kiểm tra. Ảnh chụp và script kiểm tra được lưu tạm ngoài repository.

Tham khảo cấu hình: [Vite](https://vite.dev/guide/), [Tailwind với Vite](https://tailwindcss.com/docs/installation/using-vite), [React Router](https://reactrouter.com/start/declarative/routing).
