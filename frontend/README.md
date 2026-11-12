# TECHSTORE — Frontend TV3: layout chung và trang chủ TM-01

Layout chung responsive kế thừa phần việc ngày 2. Phần TV3 trong tài liệu `Ngay03_Thu4_Tuan1_01_ThuongMaiDienTu.pdf`: dựng trang chủ tĩnh có sản phẩm mới và sản phẩm theo danh mục bằng dữ liệu giả; tạo thẻ sản phẩm dùng lại cho TM-02, TM-03; kiểm tra ở 360 px và 1366 px. Nội dung được chuyển từ ví dụ bán sách trong tài liệu sang đồ điện tử theo đề tài TECHSTORE của nhóm.

React + Tailwind theo `docs/de-cuong.md`; Vite chạy frontend độc lập. Giao diện giữ bố cục và màu sắc từ [wireframe của nhóm](../docs/wireframes/trangchu.png). Chưa gọi API hay kết nối CSDL.

## Chạy trên máy

Cài Node.js **22.12 trở lên** (Node 24 cũng dùng được). Từ thư mục gốc repository:

```sh
cd frontend
npm ci
npm run dev
```

Mở địa chỉ Local mà Vite in ra, thường là `http://localhost:5173/`. Trang `/` là `HomePage` của TM-01.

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
    IntegrationPreviewPage.jsx # Điểm đến tạm để kiểm tra liên kết layout
  App.jsx                   # Route trang chủ và các điểm đến tạm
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

Props: `cartCount` mặc định là `0`; `accountLabel` mặc định là `Tài khoản` và chỉ thay đổi nhãn. Đường dẫn tài khoản được cấu hình tại `paths.login`. Vùng nội dung có `id="noi-dung-chinh"` và liên kết bỏ qua điều hướng cho người dùng bàn phím. `.store-container` giữ cùng chiều rộng và lề với header/footer.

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
| Giỏ hàng | `/gio-hang` |
| Yêu thích | `/yeu-thich` |
| Khuyến mãi | `/khuyen-mai` |

Đường dẫn và slug nằm trong `src/config/storefront.js`. `IntegrationPreviewPage` hiển thị đích đến và từ khóa/danh mục để kiểm tra điều hướng. Khi tích hợp, thay các điểm đến này bằng trang thật của người phụ trách. Tìm kiếm hiện chỉ chuyển URL, chưa truy vấn hay lọc dữ liệu sản phẩm.

Tên, giá và ngày tạo trong `mockProducts.js` là dữ liệu giả để dựng TM-01. Ảnh SVG là hình minh họa theo loại sản phẩm, không phải ảnh của nhà sản xuất; banner giữ ô minh họa theo wireframe. Giỏ hàng mặc định hiển thị `0` và chưa có nghiệp vụ giỏ hàng.

Phần ngày 3 chỉ triển khai trang chủ TM-01 và các component sản phẩm. TM-02 và TM-03 vẫn là điểm đến tạm; đăng nhập, giỏ hàng, đặt hàng, quản trị và API/CSDL chờ tích hợp từ các nhánh chức năng.

## Responsive và kiểm tra

- Desktop: menu ngang, banner hai cột, năm danh mục, lưới bốn thẻ mỗi hàng.
- Dưới 1024 px: thao tác tài khoản/giỏ hàng chuyển sang biểu tượng có tên truy cập.
- Dưới 768 px: tìm kiếm xuống hàng, menu danh mục đóng/mở bằng nút có `aria-expanded`, banner xếp dọc.
- Dưới 640 px: sản phẩm hiển thị một cột.

Khi thay đổi, chạy `npm run build` và kiểm tra bản preview ở **360 px** và **1366 px** theo PDF ngày 3: không tràn ngang; sản phẩm mới đúng thứ tự; đúng sản phẩm ở từng danh mục; ảnh/tên/giá đầy đủ; liên kết thẻ và “Xem tất cả” đúng đích; menu mobile và thao tác bàn phím hoạt động. Việc kiểm tra trang chủ không xác nhận nghiệp vụ của các trang đích tạm.

Lần kiểm tra TM-01 ngày 12/11/2026: build production thành công; Chrome headless ở 360 px và 1366 px không tràn ngang, lần lượt 1 và 4 cột sản phẩm. Đã kiểm tra 4 sản phẩm mới, 5 khối danh mục (mỗi khối 4 sản phẩm), ảnh và giá VND, liên kết danh mục/thẻ sản phẩm, tải lại URL, menu mobile, điều hướng bằng bàn phím, truyền từ khóa tìm kiếm qua URL và ảnh thay thế khi tải lỗi. Không có lỗi console/tài nguyên trong lượt kiểm tra. Ảnh chụp và script kiểm tra được lưu tạm ngoài repository.

Tham khảo cấu hình: [Vite](https://vite.dev/guide/), [Tailwind với Vite](https://tailwindcss.com/docs/installation/using-vite), [React Router](https://reactrouter.com/start/declarative/routing).
