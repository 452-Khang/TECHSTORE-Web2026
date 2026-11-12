# TECHSTORE — Layout dùng chung (TV3)

Phần việc số 2 và 3 của TV3 trong tài liệu ngày 2: layout chung responsive và một trang mẫu để cả nhóm tái sử dụng. Giao diện dựa trên trang **Trang chủ** trong bản xuất `TechStore — Wireframe.pdf` do TV3 cung cấp từ [Figma](https://www.figma.com/design/lh8r41nY9CvxhOnWlENJXQ/TechStore-Wireframe?node-id=0-1).

React + Tailwind theo `docs/de-cuong.md`; Vite chạy frontend độc lập vì `develop` hiện chưa có mã ứng dụng. Thư mục `frontend/` có thể tích hợp cùng nhánh backend sau này mà không cần thay đổi phần backend để xem layout.

## Chạy trên máy

Cài Node.js **22.12 trở lên** (Node 24 cũng dùng được). Từ thư mục gốc repository:

```sh
cd frontend
npm ci
npm run dev
```

Mở địa chỉ Local mà Vite in ra, thường là `http://localhost:5173/`. Trang `/` là trang mẫu `LayoutSamplePage`.

Build và xem bản production:

```sh
npm run build
npm run preview
```

Giữ `package-lock.json` để các thành viên cài cùng phiên bản thư viện. Khi phục vụ bản build trên hosting khác, cấu hình fallback các đường dẫn frontend về `index.html` cho `BrowserRouter`.

## Cấu trúc và cách tái sử dụng

```text
src/
  components/
    layout/
      StoreLayout.jsx       # Header + menu + vùng nội dung + footer
      Header.jsx            # Logo, tìm kiếm, tài khoản, yêu thích, giỏ hàng
      SearchForm.jsx        # Nhập từ khóa và chuyển tới URL tìm kiếm
      CategoryMenu.jsx      # Menu desktop và menu đóng/mở trên mobile
      Footer.jsx            # Thương hiệu và liên kết hỗ trợ
    ImagePlaceholder.jsx    # Ô ảnh minh họa theo wireframe
  config/storefront.js       # Đường dẫn và danh mục dùng chung
  pages/
    LayoutSamplePage.jsx    # Trang chủ mẫu: banner, danh mục, sản phẩm minh họa
    IntegrationPreviewPage.jsx # Điểm đến tạm để kiểm tra liên kết layout
  App.jsx                   # Khai báo các Route của bản mẫu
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

## Điểm nối chức năng

| Thao tác trên layout | Đường dẫn |
| --- | --- |
| Logo / Trang chủ | `/` |
| Tìm kiếm | `/san-pham?q=<từ khóa đã mã hóa>` |
| Menu / thẻ danh mục | `/san-pham?danhMuc=<slug>` |
| Khám phá sản phẩm / Xem tất cả | `/san-pham` |
| Thẻ sản phẩm mẫu | `/san-pham/<slug>` |
| Tài khoản | `/dang-nhap` |
| Giỏ hàng | `/gio-hang` |
| Yêu thích | `/yeu-thich` |
| Khuyến mãi | `/khuyen-mai` |

Đường dẫn và slug nằm trong `src/config/storefront.js`. `IntegrationPreviewPage` hiển thị đích đến và từ khóa/danh mục để kiểm tra điều hướng. Khi tích hợp, thay các điểm đến này bằng trang thật của người phụ trách. Tìm kiếm hiện chỉ chuyển URL, chưa truy vấn hay lọc dữ liệu sản phẩm.

Số giỏ hàng `2`, bốn sản phẩm, giá và đánh giá trên trang mẫu là dữ liệu minh họa theo PDF. Ảnh sản phẩm và banner giữ dạng ô minh họa trong wireframe. Các chú thích dưới mỗi màn hình trong PDF được dùng làm tài liệu thiết kế, không đưa vào giao diện cửa hàng.

Trong phạm vi bàn giao này chỉ có layout và trang mẫu; nghiệp vụ đăng nhập, giỏ hàng, đặt hàng, yêu thích, quản trị và API/CSDL sẽ do các nhánh chức năng tích hợp.

## Responsive và kiểm tra

- Desktop: menu ngang, banner hai cột, năm danh mục, bốn thẻ sản phẩm.
- Dưới 1024 px: thao tác tài khoản/giỏ hàng chuyển sang biểu tượng có tên truy cập.
- Dưới 768 px: tìm kiếm xuống hàng, menu danh mục đóng/mở bằng nút có `aria-expanded`, banner xếp dọc.
- Dưới 640 px: sản phẩm mẫu hiển thị một cột.

Đã kiểm tra bản build production bằng Chrome headless ở 320, 360, 390, 640, 768, 1024, 1240 và 1440 px, không tràn ngang; kiểm tra điều hướng, tìm kiếm tiếng Việt/ký tự đặc biệt, tìm kiếm trống, tải lại URL, menu mobile và liên kết bỏ qua điều hướng bằng bàn phím. Không có lỗi console hoặc tài nguyên bị thiếu. Ảnh chụp desktop 1240 px và mobile 360 px đã được dùng để đối chiếu với PDF trong lần kiểm tra; các tệp ảnh chụp hiện chưa kèm trong repository.

Chạy thử bằng trình duyệt để kiểm tra lại sau khi thay đổi layout. Kiểm tra hiện tại chỉ xác nhận hành vi giao diện; các trang chức năng thật chưa được tích hợp.

Tham khảo cấu hình: [Vite](https://vite.dev/guide/), [Tailwind với Vite](https://tailwindcss.com/docs/installation/using-vite), [React Router](https://reactrouter.com/start/declarative/routing).
