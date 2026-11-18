# ProductFilter — React + Tailwind CSS

Đã tích hợp tại `/san-pham`. Trang `/mau-bo-loc` dùng cùng component và 12 sản phẩm minh họa, không cần backend.

Thiết kế tham khảo cách chọn tiêu chí và hành động xem kết quả của [CellphoneS](https://cellphones.com.vn/mobile.html), giới hạn panel đúng hai phần theo yêu cầu: thương hiệu và khoảng giá.

## Tệp chính

- `src/components/products/ProductFilter.jsx`: trigger, panel, `FilterChip`, `BrandFilter`, `PriceFilter`.
- `src/components/products/product-filter.css`: vị trí popover/bottom sheet và animation.
- `src/components/products/productFilterModel.js`: giá trị rỗng, mức giá nhanh, chuẩn hóa và hàm lọc demo.
- `src/data/filterDemoProducts.js`: 12 sản phẩm giả và 8 thương hiệu để thử.
- `src/pages/ProductFilterDemoPage.jsx`: trang demo tương tác.
- `src/pages/ProductListPage.jsx`: tích hợp API thật, URL, danh mục và phân trang server.

## Tái sử dụng

```jsx
import { useState } from 'react';
import ProductFilter from './components/products/ProductFilter.jsx';

export default function Example() {
  const [filters, setFilters] = useState({
    brands: [], minPrice: '', maxPrice: '',
  });

  return (
    <ProductFilter
      brands={['Apple', 'Samsung', 'Xiaomi', 'OPPO']}
      value={filters}
      onApply={setFilters}
    />
  );
}
```

| Prop | Ý nghĩa |
| --- | --- |
| `brands: string[]` | Các thương hiệu được phép chọn |
| `value: { brands, minPrice, maxPrice }` | Bộ lọc đang áp dụng; giá là chuỗi, để trống nếu không giới hạn |
| `onApply(filters)` | Nhận bộ lọc khi người dùng bấm Xem kết quả |
| `brandsLoading` | Hiển thị trạng thái tải thương hiệu |
| `brandsError`, `onRetryBrands` | Thông báo lỗi tải và hành động thử lại |

Để thử kết quả ngay trên mảng sản phẩm, dùng `products.filter(product => matchesProductFilter(product, filters))` từ `productFilterModel.js`. Trang thật luôn gửi điều kiện tới server trước khi phân trang.

## Hành vi

- Ban đầu panel đóng; nút Bộ lọc hiển thị badge số điều kiện đã áp dụng nếu có.
- Chip thương hiệu chọn nhiều; viền/chữ đỏ, nền đỏ nhạt và dấu check. Danh sách dài cuộn độc lập để dễ tìm phần giá.
- Giá nhanh: dưới 5 triệu, 5–10 triệu, 10–20 triệu, trên 20 triệu. Hai ô nhập chấp nhận số nguyên VND; có thể dán số có dấu phân cách như `1.500.000`.
- Giá âm, giá không hợp lệ hoặc min lớn hơn max được báo lỗi, focus về ô Từ.
- Bỏ chọn chỉ xóa bản nháp trong panel. Xem kết quả mới áp dụng và đưa danh sách về trang 1.
- Nút X, Escape và click bên ngoài hủy thay đổi chưa áp dụng. Mở lại lấy đúng bộ lọc hiện tại.
- Dialog có tên truy cập được, giữ focus khi Tab/Shift+Tab, khóa cuộn nền và trả focus về trigger khi đóng. Có hỗ trợ reduced motion và safe area trên mobile.
- Desktop từ 768 px: popover căn theo trigger, tự giới hạn theo viewport. Mobile: bottom sheet; nội dung cuộn, footer luôn nhìn thấy.

## API thật

```text
GET /api/products/brands
GET /api/products?brands=Apple&brands=Samsung&maxPrice=20000000&page=2&pageSize=12
```

Thương hiệu khớp chính xác theo cột `brand`; chọn nhiều là OR. Các điều kiện từ khóa, danh mục, giá kết hợp theo AND. Backend lọc và đếm trước Skip/Take, tiếp tục dùng giá khách trả `salePrice ?? price` và loại sản phẩm bị ẩn. Không thay schema hoặc migration.

URL frontend dùng cùng tham số `brands` lặp lại. Khi chuyển trang, reload, Back/Forward hoặc tìm kiếm trên header, thương hiệu và khoảng giá được giữ.

## Kiểm chứng

- `npm test`: 40 test đạt.
- `npm run build`: thành công; còn cảnh báo bundle lớn có sẵn.
- `npm run test:catalog`: 14 nhóm Chrome đạt, gồm popover/bottom sheet, chọn nhiều hãng, khoảng giá, bản nháp, áp dụng/xóa, keyboard/focus, lỗi/thử lại, URL, phân trang và demo.
- Sau khi đồng bộ `origin/develop` tại `dc23c1e`, `dotnet test BackendApi.Tests/BackendApi.Tests.csproj --configuration GitHubSync`: 89 test đạt.
- API SQL Server thật trả 28 thương hiệu. Bộ Apple/Samsung và giá tối đa 20 triệu có 13 kết quả; Chrome đối chiếu đúng nội dung cả hai trang, reload giữ lựa chọn. Không tràn ngang ở 320/360/768/1366 px, không có JavaScript exception.
- Script, ảnh desktop/mobile và kết quả thử nghiệm thật ở `.vite/product-filter-check/`, được Git bỏ qua.

Bộ kiểm tra `test:browser` toàn website vẫn có kiểm tra slide trang chủ cũ cần đồng bộ với thay đổi trang chủ có sẵn. Phạm vi TM-02 và ProductFilter đã được kiểm tra bằng `test:catalog`.
