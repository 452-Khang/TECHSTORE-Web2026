# Giỏ hàng và đặt hàng

## Luồng sử dụng

1. Đăng nhập và mở sản phẩm tại `/san-pham/:slug`.
2. Thêm vào giỏ, hoặc bấm Mua ngay để thêm sản phẩm và mở `/dat-hang`.
3. Tại `/gio-hang`, sửa số lượng trong giới hạn tồn kho/tối đa 99 hoặc xóa sản phẩm. Ảnh, tên, giá khuyến mãi và số lượng đều lấy từ API. Badge header chỉ đếm giỏ hàng thật.
4. Bấm Mã giảm hoặc mũi tên để mở hộp thoại, nhập mã, bấm Áp dụng rồi Xác nhận. Có thể bỏ mã hoặc đổi mã trong giỏ hàng và trang đặt hàng.
5. Bấm Tiến hành đặt hàng, kiểm tra thông tin nhận hàng và chọn COD, VNPAY hoặc MoMo khi cổng thanh toán khả dụng. Mã đã chọn được kiểm tra lại khi mở trang đặt hàng.
6. Khi tạo đơn thành công, backend trừ kho, lưu đơn và xóa giỏ trong cùng transaction, sau đó giao diện xóa mã khỏi phiên. Với COD, trang hiển thị số tiền phải trả khi nhận hàng. Với thanh toán online, trang mở cổng thanh toán và khách có thể kiểm tra trạng thái trong chi tiết đơn.

Checkout áp dụng cho toàn bộ giỏ hàng. Người chưa đăng nhập có liên kết đăng nhập và quay về đúng trang sau khi đăng nhập thành công. Phiên hết hạn được xóa an toàn; không hiển thị dữ liệu giỏ của phiên cũ.

Sau khi nhận tiền COD, quản trị viên mở chi tiết đơn đang giao, đã giao hoặc đã hoàn thành và bấm **Xác nhận đã thu tiền COD**. Chi tiết đơn của khách và của quản trị viên hiển thị **Đã thanh toán** sau xác nhận.

## Tổng tiền và kiểm tra dữ liệu

- Tổng tiền lấy từ `GET /api/cart`; giá mỗi sản phẩm dùng `SalePrice ?? Price`. Phí vận chuyển hiện bằng 0 theo luồng hiện có.
- `POST /api/coupons/check` nhận `{ code, subtotal }` và trả `{ code, discountAmount, totalAmount }`. Giao diện dùng số tiền giảm từ server, chỉ lưu mã trong phiên và kiểm tra lại khi giỏ thay đổi hoặc tải lại trang. Lỗi kết nối có nút thử lại/bỏ mã; mã không còn hợp lệ được gỡ kèm thông báo.
- Thông tin nhận hàng: tên 2–100 ký tự, số di động Việt Nam 10 số hoặc +84, địa chỉ 10–255 ký tự; kiểm tra cả frontend và backend.
- Sản phẩm hết hàng/ngừng bán hoặc số lượng vượt tồn kho/99 không thể chuyển sang đặt hàng; vẫn có thể xóa khỏi giỏ.
- Khi tạo đơn, giao diện gửi tổng thanh toán sau giảm qua `expectedTotal`, kèm `couponCode` và `expectedDiscount` nếu dùng mã. Backend kiểm tra điều kiện mã, tính lại số tiền giảm từ giá đã khóa và đối chiếu báo giá. Nếu báo giá thay đổi, backend rollback toàn bộ và yêu cầu tải lại giỏ trước khi xác nhận. Các trường báo giá là tùy chọn.
- Ref khóa thao tác giúp chặn nhấn gửi trùng ngay trong cùng lần render. Các request đọc/cập nhật được hủy khi rời trang hoặc thay tài khoản.
- Mất mạng, timeout, lỗi server hoặc response không xác định khi POST không được tự động thử lại. Trang hướng dẫn kiểm tra Đơn hàng của tôi và tải lại giỏ, tránh tạo thêm đơn nếu server đã xử lý.

## Điểm nối mã nguồn

| Phần | Tệp |
| --- | --- |
| Giao diện giỏ hàng | `src/pages/CartPage.jsx` |
| Giao diện đặt hàng và xác nhận | `src/pages/CheckoutPage.jsx` |
| Trạng thái tải/cập nhật giỏ | `src/services/useServerCart.js` |
| Hộp thoại và dòng giảm giá | `src/components/cart/CartCoupon.jsx`, `src/styles/cart-coupon.css` |
| Kiểm tra và lưu mã đã chọn | `src/services/couponApi.js`, `src/services/useCartCoupon.js` |
| API giỏ hàng, kiểm tra response | `src/services/cartApi.js` |
| API đặt hàng, kiểm tra địa chỉ/lỗi | `src/services/checkoutApi.js` |
| Backend giỏ/đơn | `BackendApi/Services/CartService.cs`, `OrderService.cs` |

API sử dụng:

```text
GET    /api/cart
POST   /api/cart/items
PUT    /api/cart/items/{productId}
DELETE /api/cart/items/{productId}
POST   /api/coupons/check
POST   /api/orders
POST   /api/coupons/check
GET    /api/payments/methods
POST   /api/payments/create-url
POST   /api/payments/momo/create-url
POST   /api/payments/momo/status
GET    /api/my-orders/{id}
```

Request POST `/api/orders`:

```json
{
  "receiverName": "Nguyễn Văn An",
  "receiverPhone": "0901234567",
  "shippingAddress": "123 Nguyễn Văn Cừ, Phường 1, TP.HCM",
  "paymentMethod": "COD",
  "expectedTotal": 1500000
}
```

Response giỏ bổ sung `productSlug` và `isAvailable`; không thay bảng hoặc tạo migration mới. Ảnh thiếu/lỗi có placeholder, không thay ảnh của sản phẩm khác.

## Kiểm chứng mã giảm giá

- `npm test`: 78 kiểm thử đạt, gồm hợp đồng kiểm tra mã, thông báo lỗi, kiểm tra số tiền và biên nhận có giảm giá/toàn bộ giá trị đơn.
- `npm run build`: đạt.
- `npm run test:checkout`: Chrome với API giả lập đạt cho hộp thoại ở 320/390/1366 px, mã sai, xác nhận, đổi số lượng, tải lại trang, thử lại khi lỗi server, mã hết hạn, bỏ mã và tạo đơn có giảm giá. Kiểm tra mã trong hộp thoại không gửi nhầm form đặt hàng. Ảnh kiểm tra tại `.vite/coupon-check/` khi chạy với `SCREENSHOT_DIR=.vite/coupon-check`.
- `dotnet test BackendApi.Tests/BackendApi.Tests.csproj --no-restore --configuration CouponVerify`: 163 kiểm thử đạt; có kiểm thử lưu đơn giảm theo phần trăm, giới hạn mức giảm, giảm toàn bộ và rollback khi báo giá sau giảm thay đổi.

## Kiểm chứng phiên hoàn thiện trước khi thêm mã giảm giá

- `npm test`: 47 test đạt trên bản code được commit; có test cho hợp đồng đặt hàng, validation, tổng giỏ, HTTP 400 và kết quả không xác định.
- `npm run typecheck` và `npm run build`: đạt.
- `npm run test:catalog`: 15 nhóm Chrome đạt sau tích hợp giỏ/checkout.
- `dotnet test BackendApi.Tests/BackendApi.Tests.csproj --configuration CheckoutVerify`: 93 test đạt, gồm kiểm tra rollback khi báo giá thay đổi, giá khuyến mãi, sản phẩm ẩn và giới hạn số lượng tích lũy.
- Chrome với backend thật cổng 5295 và CSDL SQL Server tạm riêng: đăng ký/đăng nhập, quay lại checkout, chi tiết sản phẩm → thêm giỏ, cập nhật/giới hạn số lượng, tải lại, validation, kiểm tra đổi giá/rollback, nhấn gửi hai lần chỉ có một POST, tạo đơn COD, trừ kho/xóa giỏ và xem lại đơn.
- Proxy kiểm tra giả lập mất phản hồi sau khi server đã commit: không tự gửi lại; kiểm tra đơn và tải lại giỏ phục hồi đúng. Đã kiểm tra lỗi tải giỏ/thử lại, xóa và phiên hết hạn; không có JavaScript exception hoặc tràn ngang ở 320/360/768/1366 px.
- Các đơn kiểm thử chỉ được tạo trong CSDL tạm; CSDL tạm được dọn sau kiểm tra. Script, kết quả và ảnh tại `.vite/checkout-check/`, được Git bỏ qua. Không đưa thông tin kết nối hoặc token vào source.
