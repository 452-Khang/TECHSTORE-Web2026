# API đánh giá sản phẩm

Bảng `reviews` có đúng 6 cột: `id`, `order_item_id`, `rating`, `comment`, `created_at`, `updated_at`.
Kiểu dữ liệu và các khóa: [mo-ta-bang.md](mo-ta-bang.md#reviews).

## Áp dụng migration

Từ thư mục gốc `TECHSTORE-Web2026`, sau khi cấu hình kết nối CSDL:

```powershell
dotnet ef database update --project BackendApi/BackendApi.csproj
```

Migration `20261118052739_AddReviews` giữ nguyên dữ liệu chi tiết đơn hàng, đổi `order_items.id` sang `bigint`,
rồi thêm bảng `reviews`, khóa ngoại và các ràng buộc. Các migration cũ được giữ nguyên.
Ứng dụng cũng áp dụng migration khi khởi động qua `DbSeeder.SeedAsync`.
Hạ migration sẽ xóa bảng đánh giá; nếu đã có ID chi tiết đơn hàng vượt miền `int`, thao tác hạ bị chặn
để giữ dữ liệu hiện tại.

## Quy tắc

- Khách đăng nhập chỉ gửi đánh giá cho chi tiết đơn hàng thuộc tài khoản của mình.
- Đơn phải có trạng thái `completed` hoặc trạng thái cũ `Hoàn thành` để gửi/sửa đánh giá.
- Một `order_item_id` có tối đa một đánh giá; mua lại trong đơn khác có thể gửi đánh giá mới.
- Số sao là số nguyên từ 1 đến 5. Nhận xét tùy chọn, cắt khoảng trắng ở hai đầu; chuỗi trắng lưu NULL.
- Người viết có thể sửa số sao/nhận xét hoặc xóa đánh giá. Sau khi xóa có thể gửi lại cho cùng lần mua.
- Backend quản lý hai mốc thời gian theo UTC. Khi sửa, `created_at` được giữ nguyên.
- Người mua, sản phẩm và đơn hàng được xác định qua khóa ngoại; body không nhận `userId` hay `productId`.

## Endpoint

| Phương thức | Đường dẫn | Quyền |
|---|---|---|
| GET | `/api/products/{productId}/reviews?page=1&pageSize=10` | Công khai, chỉ sản phẩm đang hiển thị |
| GET | `/api/reviews/mine` | Danh sách đánh giá của tài khoản đang đăng nhập |
| GET | `/api/reviews/{id}` | Đọc đánh giá của mình |
| POST | `/api/reviews` | Gửi đánh giá cho lần mua đã hoàn thành |
| PUT | `/api/reviews/{id}` | Sửa đánh giá của mình |
| DELETE | `/api/reviews/{id}` | Xóa đánh giá của mình |

Các endpoint ngoài GET danh sách công khai cần header `Authorization: Bearer <token>`.
API đặt hàng và `/api/my-orders` trả thêm `items[].orderItemId` để frontend biết ID dùng khi gửi đánh giá.
ID sản phẩm, chi tiết đơn hàng và đánh giá dùng `long`; ID đơn hàng và người dùng giữ kiểu hiện tại.

Tạo đánh giá:

```http
POST /api/reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderItemId": 123,
  "rating": 5,
  "comment": "Máy chạy tốt, đúng mô tả."
}
```

Sửa đánh giá:

```json
{
  "rating": 4,
  "comment": "Cập nhật nhận xét sau khi sử dụng."
}
```

`PUT` thay thế cả số sao và nhận xét; bỏ `comment`, truyền NULL hoặc chuỗi trắng để xóa nhận xét.
Không thể chuyển đánh giá sang chi tiết đơn hàng khác.

Response tạo/sửa/đọc một đánh giá:

```json
{
  "id": 1,
  "orderItemId": 123,
  "productId": 10,
  "rating": 5,
  "comment": "Máy chạy tốt, đúng mô tả.",
  "createdAt": "2026-11-17T10:00:00",
  "updatedAt": "2026-11-17T10:00:00"
}
```

Danh sách công khai trả `{ items, totalCount, averageRating, page, pageSize }`.
`page` từ 1, `pageSize` từ 1 đến 50, mặc định 10. Đánh giá mới nhất đứng trước;
`averageRating` tính trên toàn bộ đánh giá của sản phẩm, làm tròn 2 chữ số, NULL khi chưa có đánh giá.
Trang vượt phạm vi trả `items: []`, giữ nguyên tổng số và số sao trung bình.
Danh sách `/mine` trả mảng đánh giá của tài khoản hiện tại. Các response không chứa địa chỉ,
số điện thoại, email hay nội dung đơn hàng của người mua.

## Mã trạng thái

| HTTP | Ý nghĩa |
|---|---|
| 200 | Đọc hoặc sửa thành công |
| 201 | Tạo thành công, kèm Location của đánh giá |
| 204 | Xóa thành công |
| 400 | Số sao, ID hoặc tham số phân trang không hợp lệ |
| 401 | Chưa đăng nhập hoặc token không hợp lệ |
| 404 | Không tìm thấy, không thuộc tài khoản, hoặc sản phẩm công khai đang ẩn |
| 409 | Chi tiết đơn hàng đã có đánh giá hoặc đơn chưa hoàn thành |

Unique index ở CSDL chặn cả các request gửi trùng đồng thời. Khóa ngoại dùng RESTRICT để tránh
xóa chi tiết đơn hàng đã được đánh giá.

## Kiểm thử

```powershell
dotnet test BackendApi.Tests/BackendApi.Tests.csproj
```

Test bao phủ quyền sở hữu, trạng thái đơn, giới hạn số sao, chống trùng, timestamp, phân trang,
điểm trung bình, ID vượt `int`, và các ràng buộc CSDL. `orderItemId` trong response đặt hàng cũng được kiểm tra.
