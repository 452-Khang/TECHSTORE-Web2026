# NHẬT KÝ SỬ DỤNG AI – TRỊNH VĂN VŨ KHOA

## 1. Thông tin chung

- **Họ và tên:** Trịnh Văn Vũ Khoa.
- **Dự án:** TECHSTORE-Web2026 – Website bán sản phẩm công nghệ.
- **Ngày ghi log:** 19/11/2026.
- **Công cụ AI:** ChatGPT/Codex.
- **Phạm vi công việc:** Frontend, chủ yếu là trang chủ, thẻ sản phẩm và trang chi tiết sản phẩm.
- **Công nghệ đã đọc từ dự án:** React 19, Vite, React Router, Tailwind CSS 4; trang chi tiết sản phẩm dùng TypeScript và CSS riêng.

Nhật ký này tổng hợp các yêu cầu và kết quả thực tế trong phiên làm việc. Nội dung yêu cầu trong bảng được tóm tắt, không phải bản chép nguyên văn prompt. Không ghi nhận các thao tác hoặc kết quả kiểm thử chưa thực hiện.

## 2. Nhật ký công việc

| STT | Yêu cầu của người sử dụng | AI đã hỗ trợ | Kết quả và điều chỉnh |
| --- | --- | --- | --- |
| 1 | Mỗi danh mục trên trang chủ hiển thị thành một hàng riêng; bỏ phần “Sản phẩm khác”. | Đọc `HomePage.jsx` và cách hiển thị `ProductSection`; thay nhóm sản phẩm gộp bằng từng danh mục riêng. | Mỗi danh mục có tiêu đề, một hàng sản phẩm và liên kết xem tất cả đúng danh mục. |
| 2 | Thu gọn “Cam kết từ TechStore”, giữ các mục trên một hàng, chiều cao gần phần thương hiệu. | Điều chỉnh CSS riêng của khối cam kết: kích thước biểu tượng, chữ, khoảng cách và cách sắp xếp. | Bốn mục cam kết gọn hơn; màn hình nhỏ cuộn ngang để giữ một hàng. |
| 3 | Đưa quảng cáo lên trước Laptop, thương hiệu nổi bật lên trước Tai nghe; giảm chiều cao header. | Sắp xếp lại các khối trên trang chủ và chỉnh CSS header theo yêu cầu tại thời điểm đó. | Quảng cáo nằm trước Laptop, thương hiệu trước Tai nghe; header còn 64px trên desktop, 56px trên điện thoại. |
| 4 | Đặt nhãn phần trăm giảm giá ở góc trên bên trái thẻ theo ảnh tham khảo, giữ các nội dung khác. | Chuyển nhãn giảm giá khỏi hàng giá và định vị nhãn trên thẻ; dùng nền đỏ, chữ trắng. | Nhãn hiển thị dạng “Giảm X%”, giữ giá gốc và các thông tin sản phẩm ở vị trí tương ứng. |
| 5 | Nâng cấp trang chi tiết sản phẩm, giới hạn chỉnh sửa trong trang và component riêng. | Cải thiện khu vực ảnh, khối mua hàng sticky, nút mua, thông số, cam kết và sản phẩm liên quan; gọi lại hàm giỏ hàng đang có. | Thêm bộ chọn số lượng theo tồn kho, phản hồi khi thêm giỏ, nhãn thông số tiếng Việt và thanh mua hàng cố định trên mobile. Không sửa service, backend hoặc store giỏ hàng. |
| 6 | Bổ sung đánh giá thật; nếu chưa có service đánh giá thì lưu riêng bằng localStorage. | Kiểm tra frontend; tạo module lưu đánh giá theo slug, component sao, tổng quan, form và danh sách. | Điểm trung bình, phân bố sao và số lượt được tính từ dữ liệu đã lưu. Có lọc, sắp xếp, xem thêm, hữu ích và chống gửi trùng. Không tự tạo đánh giá mẫu hoặc nhãn xác nhận đã mua. |
| 7 | Tiết chế màu sắc và trang trí, giữ nguyên bố cục và chức năng. | Kiểm kê màu trước khi sửa; bỏ nền chuyển màu, bóng màu và avatar nhiều màu; thay ký tự icon bằng SVG. | Dùng trung tính ấm, xanh logo `#2563EB`, vàng header `#F6D94F`; giảm bo góc và hiệu ứng hover. Skeleton chuyển sang nền phẳng với nhịp mờ nhẹ. |
| 8 | Chỉ hiện nút “Viết đánh giá”; bấm mới mở form trong modal. | Tạo modal riêng qua portal, chuyển form khỏi bố cục cố định, bổ sung quản lý focus và bản nháp. | Desktop mở giữa màn hình; mobile dưới 640px mở bottom sheet. Hỗ trợ đóng bằng X, Hủy, Esc, lớp phủ; xác nhận bỏ bản nháp; giữ dữ liệu khi gửi lỗi. Gửi thành công đóng modal, cập nhật danh sách và làm nổi bật đánh giá mới khoảng 2 giây. |

## 3. Các file chính liên quan

Các đường dẫn dưới đây tính từ thư mục `frontend`:

- **Trang chủ:** `src/pages/HomePage.jsx`.
- **Cam kết:** `src/components/store-commitments.css`.
- **Header:** `src/components/layout/header.css`, được chỉnh trong yêu cầu giảm chiều cao header ở bước 3.
- **Thẻ sản phẩm:** `src/components/products/ProductCard.jsx`, `src/styles.css`, được chỉnh trong yêu cầu đặt nhãn giảm giá ở bước 4.
- **Trang chi tiết:** `src/pages/ProductDetailPage.tsx`, `src/pages/product-detail.css`.
- **Component riêng của trang chi tiết:** `ProductGallery.tsx`, `ProductInfo.tsx`, `ProductSpecifications.tsx`, `ProductPurchaseActions.tsx`, `ProductRelated.tsx`, `productDetailUtils.ts` trong `src/components/product-detail/`.
- **Khu vực đánh giá:** `ProductReviews.tsx`, `ReviewStars.tsx`, `ReviewModal.tsx`, `reviewService.ts`, `useProductReviews.ts` trong cùng thư mục component riêng.

Toàn bộ thao tác sửa file trong phiên này giới hạn ở `frontend`. Từ khi có yêu cầu giới hạn riêng cho trang chi tiết, các thay đổi tiếp theo chỉ thực hiện ở trang chi tiết và component/style riêng của trang; không chỉnh thêm Header, Footer, trang khác, component dùng chung, CSS toàn cục, router, API hay store.

## 4. Kiểm tra đã thực hiện

| Cách kiểm tra | Nội dung và kết quả ghi nhận |
| --- | --- |
| `npm run typecheck` | Kiểm tra TypeScript cho trang chi tiết và các component được sử dụng; đã chạy thành công sau các thay đổi. |
| `npm run build` | Build bằng Vite; đã chạy thành công. Có cảnh báo kích thước bundle trong các lần build thông thường, không phải lỗi build. |
| Chrome headless với API giả lập | Kiểm tra giới hạn số lượng, đăng nhập quay lại sản phẩm, thêm giỏ, cập nhật số lượng trên header và mua ngay trên mobile. |
| Kiểm tra đánh giá | Kiểm tra dữ liệu trống, lỗi từng trường, tính điểm, lưu qua tải lại, chống gửi trùng, hữu ích, lọc, sắp xếp và xem thêm mỗi lần 5 đánh giá. |
| Kiểm tra nội dung và storage | Nội dung có thẻ HTML được hiển thị như văn bản, không chạy script. Đã kiểm tra lỗi quyền đọc, lỗi ghi và JSON lưu trữ không hợp lệ. |
| Kiểm tra modal | Kiểm tra mở/đóng, Tab/Shift+Tab, Esc, lớp phủ, khóa cuộn, trả focus, tiếp tục viết/bỏ bản nháp, gửi lỗi và gửi thành công. |
| Responsive và accessibility | Kiểm tra nhiều kích thước 320–1366px tùy hạng mục; riêng bottom sheet đánh giá kiểm tra ở 375px. Kiểm tra focus-visible, reduced motion và vị trí modal trên thanh mua hàng. |
| Kiểm tra phạm vi sửa | So sánh nội dung file trước/sau các đợt chỉnh riêng; kiểm tra khoảng trắng bằng `git diff --check`; quét các kiểu trang trí bị loại bỏ. |

Các kiểm tra trình duyệt sử dụng dữ liệu kiểm thử trong môi trường giả lập, không ghi đánh giá vào backend. Không coi kết quả này là xác nhận đã kiểm thử tích hợp với backend và cơ sở dữ liệu thật. Không ghi nhận việc chạy toàn bộ bộ kiểm thử `npm test` hoặc `npm run test:browser` của dự án trong các đợt chỉnh sửa này.

## 5. Giới hạn và quyết định sử dụng AI

- Frontend chưa có service đọc/gửi đánh giá chi tiết để tái sử dụng. Module đánh giá hiện lưu bằng localStorage với key `techstore_reviews_<slug>`; dữ liệu chỉ có trên trình duyệt đó, chưa đồng bộ giữa người dùng hoặc thiết bị.
- Module lưu đánh giá được tách riêng để có thể thay bằng API sau này. Các thao tác đọc/ghi có xử lý lỗi; không thông báo lưu thành công khi ghi thất bại.
- Service sản phẩm hiện chỉ chuyển một ảnh đến trang chi tiết. Component ảnh hỗ trợ nhiều ảnh khi nhận được dữ liệu tương ứng, nhưng không tạo thumbnail giả và không sửa service để bổ sung ảnh.
- Màu xanh thương hiệu được đọc từ code logo/header thay vì tự chọn. Yêu cầu về màu sắc và modal được người sử dụng bổ sung qua các lần phản hồi để điều chỉnh kết quả ban đầu.
- AI trực tiếp hỗ trợ đọc code, đề xuất và thực hiện chỉnh sửa, chạy công cụ kiểm tra. Các kết quả kiểm tra nêu trên là do công cụ thực hiện; nhật ký không quy thành thao tác kiểm thử thủ công của sinh viên.

## 6. Vai trò của người sử dụng và kinh nghiệm rút ra

Trịnh Văn Vũ Khoa đưa ra mục tiêu, ảnh tham khảo, giới hạn thư mục và các yêu cầu chi tiết; tiếp tục phản hồi để điều chỉnh bố cục, màu sắc và cách mở form. AI hỗ trợ triển khai theo các yêu cầu đó. Việc đã tạo hoặc sửa code không đồng nghĩa với việc người sử dụng đã nghiệm thu toàn bộ hệ thống.

Qua phiên làm việc, cần phân biệt rõ dữ liệu từ API và dữ liệu lưu cục bộ, giới hạn CSS để tránh ảnh hưởng trang khác, tái sử dụng chức năng giỏ hàng sẵn có và kiểm tra hành vi thực tế bên cạnh việc build. Khi dùng AI cho giao diện, yêu cầu cụ thể về phạm vi, dữ liệu, trạng thái lỗi và bàn phím giúp kết quả dễ kiểm tra và chỉnh sửa hơn.
