# Tailwind CSS trong frontend

Các component và trang dùng utility Tailwind v4 trực tiếp trong `className` của
JSX. Đã bỏ 19 stylesheet component; `src/styles.css` là stylesheet duy nhất, nhập
Tailwind, khai báo token bằng `@theme`, style nền, biến thể và `@keyframes`.

Các class đã có được giữ để JavaScript, React và kiểm tra trình duyệt tiếp tục tìm
đúng menu, dialog, slider và trạng thái. Chúng không còn định nghĩa style riêng
trong CSS. Utility có giá trị tùy ý được dùng khi giá trị mặc định của Tailwind
không khớp thiết kế hiện tại.

Biến thể `component:` giữ thứ tự ưu tiên của layer component cũ, còn `override:`
giữ các phần trước đây nằm ngoài layer. Các biến thể `max-767:`, `max-479:`… dùng
đúng breakpoint bao gồm điểm cuối như CSS ban đầu. Utility điều kiện và selector
tùy ý giữ style theo trạng thái, phần tử con và ngữ cảnh trang.

Phạm vi gồm header/footer, trang chủ, danh mục, thẻ sản phẩm, carousel, bộ lọc,
chi tiết sản phẩm/đánh giá, giỏ hàng, đặt hàng, đăng nhập/đăng ký, hồ sơ, đơn hàng,
các trang quản trị.

CSS viết trực tiếp chỉ còn theme, style nền, biến thể và `@keyframes`. Các giá trị
động từ dữ liệu, như chiều rộng sao đánh giá, tiến trình range, vị trí popover và
animation Framer Motion, tiếp tục được cập nhật bằng biến CSS hoặc inline style.

Trong Vite, Tailwind đặt `optimize: false` để dùng một bước minify của Vite.
Điều này tránh bước tối ưu bổ sung chuyển các phép biến đổi 3D thành 2D, làm
thay đổi cách trình duyệt rasterize animation dù bố cục không đổi.

## Viết tiếp giao diện

- Dùng utility trong JSX; tách component React khi cần tái sử dụng giao diện.
- Dùng variant cho responsive, hover, focus và các trạng thái khác.
- Giữ giá trị pixel/breakpoint đã có khi chưa có yêu cầu đổi thiết kế.
- Giữ class hoặc thuộc tính được dùng làm hook cho hành vi JavaScript.

## Cảnh báo CSS trong VS Code

Mở thư mục `frontend` hoặc file `frontend.code-workspace` để dùng cấu hình
`.vscode/settings.json`. CSS custom data khai báo ba chỉ thị `@custom-variant`,
`@theme` và `@slot`, giúp trình kiểm tra CSS nhận diện Tailwind và vẫn báo lỗi cú pháp
khác. Khi vừa thêm cấu hình, chạy `Developer: Reload Window` nếu cảnh báo chưa cập nhật.
Workspace cũng đề xuất extension Tailwind CSS IntelliSense để bổ sung gợi ý utility.

Ví dụ component hiện có:

```jsx
<div className="profile-layout override:grid override:grid-cols-[minmax(0,_1fr)_minmax(0,_1fr)] override:[gap:24px] override:max-760:grid-cols-[1fr]">
  {/* Nội dung hồ sơ */}
</div>
```

Tài liệu chính thức: [chỉ thị Tailwind](https://tailwindcss.com/docs/functions-and-directives),
[giá trị tùy ý](https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values).

## Kiểm tra

```powershell
npm test
npm run build
npm run test:catalog
npm run test:menu
```

Kiểm tra giao diện so sánh 17 trang và các trạng thái menu, bộ lọc, lỗi đăng ký,
form quản trị, dialog đơn hàng, ảnh lỗi, form đánh giá và lỗi nhập đánh giá
ở 1366, 1024, 768, 360 và 320 px (140 lần chụp).
Dữ liệu được giả lập, không sửa CSDL hoặc đăng nhập tài khoản thật. Khi chụp,
animation được cố định, con trỏ nhập liệu và thanh cuộn tự ẩn của trình duyệt
được ẩn ở cả hai bản để ảnh có thể lặp lại. Thuộc tính CSS của thanh cuộn vẫn
được so sánh.
Hình học và thuộc tính hiển thị phải khớp chính xác. Ảnh dùng
[pixelmatch](https://github.com/mapbox/pixelmatch) với ngưỡng mặc định `0.1`,
bỏ qua khử răng cưa; báo cáo vẫn giữ số pixel khác biệt thô để xem lại.

Trước một thay đổi giao diện, build bản hiện tại và ghi ảnh gốc:

```powershell
npm run build
npm run test:visual:record
```

Sau thay đổi, build và đối chiếu:

```powershell
npm run build
npm run test:visual
```

Ảnh, thuộc tính hiển thị và báo cáo nằm trong
`node_modules/.cache/tailwind-migration/visual/` (không commit).
`VISUAL_DIST_DIR` cho phép phục vụ một bản build khác bên trong `frontend`;
`VISUAL_OUTPUT_DIR` đổi thư mục lưu ảnh. Đặt `CHROME_BIN` khi Chrome không nằm
ở vị trí cài đặt mặc định.

Để chỉ đối chiếu lại ảnh đã chụp, không mở lại Chrome:

```powershell
node tests/visualComparison.mjs --compare-existing
```
