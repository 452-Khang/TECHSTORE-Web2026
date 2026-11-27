# TECHSTORE – Website thương mại điện tử bán đồ điện tử

Đồ án Lập trình Web – Nhóm 1 – GV: Lữ Cao Tiến

## 1. Giới thiệu

Website bán đồ điện tử (laptop, điện thoại, tai nghe, phụ kiện), hỗ trợ COD, mã giảm giá và thanh toán VNPAY hoặc MoMo khi đã cấu hình.
Ba phân hệ: Khách vãng lai, Khách hàng, Quản trị.

## 2. Công nghệ

ASP.NET Core API (.NET 10), React, Entity Framework Core, SQL Server, kiến trúc 3 lớp Controller – Service – Repository.

## 3. Thành viên

| Mã  | Họ tên              | Vai trò        |
| --- | ------------------- | -------------- |
| TV1 | Lê Đức Tiến         | Trưởng nhóm    |
| TV2 | Lâm Thanh Phúc      | Backend        |
| TV3 | Trịnh Văn Vũ Khoa   | Frontend       |
| TV4 | Tạ Nguyễn Đăng Khoa | Cơ sở dữ liệu  |
| TV5 | Lê Khang            | Git & kiểm thử |

## 4. Yêu cầu cài đặt

Visual Studio 2022 (workload "ASP.NET and web development"), .NET 11 SDK, SQL Server (LocalDB hoặc Express), Git.

## 5. Cài đặt và chạy

### 5.1. Clone dự án

```powershell
git clone https://github.com/452-Khang/TECHSTORE-Web2026.git
cd TECHSTORE-Web2026
git checkout develop
```

### 5.2. Cấu hình cơ sở dữ liệu TECHSTORE V2

Ứng dụng sử dụng schema SQL Server V2 (`TechStore_10Bang_7TrangThai_V2`). Mở [script cài đặt CSDL](docs/database/TECHSTOREV2.sql) bằng SSMS, kết nối SQL Server trên máy và chạy toàn bộ file. Script tạo database cùng dữ liệu demo và dừng nếu database đã tồn tại. Schema V2 được cài bằng script này, còn các EF Core migrations trong dự án dành cho schema cũ. [Xem sơ đồ ERD V2](docs/database/erd_final_v2.png)

Mặc định ứng dụng kết nối LocalDB:

```text
Server=(localdb)\MSSQLLocalDB;Database=TechStore_10Bang_7TrangThai_V2;Trusted_Connection=True;TrustServerCertificate=True;
```

Nếu dùng SQL Server Express hoặc server khác, tạo `.env` từ `.env.example` tại thư mục gốc, sửa `DB_CONNECTION_STRING` theo instance của bạn. Không đưa `.env` lên GitHub. Không cần chạy lệnh seed hoặc migration khi khởi động; API đọc và ghi trực tiếp schema V2.

Trong SSMS, kiểm tra đã có database `TechStore_10Bang_7TrangThai_V2` cùng dữ liệu demo trước khi chạy backend:

```sql
USE [TechStore_10Bang_7TrangThai_V2];
SELECT COUNT(*) AS SoSanPham FROM dbo.products;
SELECT COUNT(*) AS SoDonHang FROM dbo.orders;
```

Nếu API báo `Invalid column name 'images_url'`, SQL Server đã nhận truy vấn nhưng phiên bản backend đang chạy dùng mapping ảnh cũ. Trong SSMS, kết nối đúng instance mà backend sử dụng, chọn database V2 và kiểm tra schema:

```sql
SELECT DB_NAME() AS TenDatabase;
SELECT name FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.product_images') ORDER BY column_id;
```

Schema V2 có `image_url` và `sort_order` trong `dbo.product_images`. Nếu đã thấy hai cột này, giữ nguyên database, dừng tiến trình backend đang chạy và build lại từ bản mã nguồn đã cập nhật rồi gọi `GET /api/home`.

Khởi chạy backend:

```powershell
cd BackendApi
dotnet restore
dotnet run --launch-profile http
```

### 5.3. Dữ liệu mẫu

Script SQL V2 nạp sẵn danh mục, 30 sản phẩm, tài khoản demo, giỏ hàng, 21 đơn hàng, đánh giá và thanh toán. Backend không tự chạy `DbSeeder` hoặc tự tạo/cập nhật schema khi khởi động.

Trang `/dat-hang` cho phép áp dụng mã trong bảng `dbo.coupons`. Có thể thử `TECH10` với đơn từ 1.000.000 ₫ trong thời hạn của mã demo.

Để bật VNPAY Sandbox, đặt `Vnpay__TmnCode` và `Vnpay__HashSecret` trong `.env` rồi khởi động lại backend. `Vnpay__ReturnUrl` mặc định trỏ tới `http://localhost:5173/api/payments/vnpay-return` qua proxy Vite; `Vnpay__StorefrontUrl` là địa chỉ frontend, mặc định `http://localhost:5173`. Khi đổi địa chỉ frontend, cập nhật cả hai biến này. Đăng ký một URL truy cập được từ VNPAY trỏ tới `GET /api/payments/vnpay-ipn` để backend nhận xác nhận giao dịch. Backend chỉ chấp nhận cổng sandbox và có thể truy vấn lại bằng QueryDr khi IPN chưa đến. [Tài liệu VNPAY Sandbox](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html), [QueryDr](https://sandbox.vnpayment.vn/apis/docs/truy-van-hoan-tien/querydr%26refund.html).

Để bật **MoMo Sandbox**, điền `Momo__PartnerCode`, `Momo__AccessKey` và `Momo__SecretKey` của merchant thử nghiệm vào `.env`. Đặt `Momo__IpnUrl` là địa chỉ HTTPS công khai chuyển tiếp đến `POST /api/payments/momo-ipn`. `Momo__StorefrontUrl` là địa chỉ frontend để mở chi tiết đơn sau thanh toán, mặc định `http://localhost:5173`. Khởi động lại backend rồi thử với tài khoản MoMo Test. Nếu giao dịch còn chờ xác nhận, khách có thể kiểm tra lại trong chi tiết đơn. [Tài liệu thanh toán MoMo Sandbox](https://developers.momo.vn/v3/vi/docs/payment/api/wallet/onetime/)

Khi chưa có khóa merchant, các phương thức online bị vô hiệu hóa và COD vẫn dùng được. Chỉ IPN đã xác minh hoặc kết quả truy vấn từ backend mới cập nhật trạng thái thanh toán; tham số trên URL quay về không xác nhận đã trả tiền. Chi tiết luồng TM-10 và cách kiểm thử không cần khóa tại [tài liệu giỏ hàng và thanh toán](frontend/docs/cart-checkout.md#tm-10-thanh-toán-online-thử).

### 5.4. Lưu ý

- Backend nhắm tới .NET 10 và EF Core 10; cài .NET 10 SDK trở lên.
- Không chạy `dotnet ef database update` trên database V2 vì migrations cũ dùng schema khác.
- Khi gặp lỗi kết nối SQL Server, kiểm tra tên instance trong `.env`.
- Không commit mật khẩu hoặc chuỗi kết nối chứa thông tin bí mật.

### 5.5. Cài đặt và chạy Frontend (TV3 – Trinh Văn Vũ Khoa)

Frontend sử dụng React, Tailwind CSS và Vite, nằm trong thư mục `frontend/`.

**Yêu cầu:** Cài Node.js **22.12 trở lên** và npm (đi kèm Node.js). Kiểm tra phiên bản bằng:

```sh
node --version
npm --version
```

**Bước 1: Cài thư viện và khởi chạy Frontend**

Mở Terminal tại thư mục gốc `TECHSTORE-Web2026`, sau đó chạy:

```sh
cd frontend
npm ci
npm run dev
```

`npm ci` cài đúng phiên bản thư viện trong `package-lock.json`. Những lần chạy tiếp theo chỉ cần `npm run dev`; chạy lại `npm ci` khi lockfile thay đổi.

Mở địa chỉ `Local` hiển thị trong Terminal, thường là `http://localhost:5173/`. Nếu cổng 5173 đang được sử dụng, Vite sẽ chọn cổng khác. Giữ Terminal đang chạy và nhấn `Ctrl+C` để dừng.

Các đường dẫn để kiểm tra:

| Đường dẫn    | Nội dung                                                  |
| ------------ | --------------------------------------------------------- |
| `/`          | Trang chủ                                                 |
| `/san-pham`  | Danh sách sản phẩm                                        |
| `/dang-ky`   | Đăng ký tài khoản                                         |
| `/dang-nhap` | Đăng nhập                                                 |
| `/admin`     | Trang quản trị, cần đăng nhập bằng tài khoản admin hợp lệ |

Trang chủ và danh sách sản phẩm lấy dữ liệu qua Backend từ CSDL. Cần chạy Backend và SQL Server để xem sản phẩm, giá bán, đánh giá, số lượng đã bán và thương hiệu hiện có. Khi API lỗi, trang hiển thị thông báo và nút thử lại.

**Bước 2: Chạy cùng Backend để kiểm tra chức năng tài khoản**

Sau khi cấu hình CSDL theo mục 5.2, mở Terminal thứ hai tại thư mục gốc `TECHSTORE-Web2026` và chạy:

```sh
cd BackendApi
dotnet run --launch-profile http
```

Vite đã cấu hình chuyển tiếp request `/api` tới `http://localhost:5292`, đúng với profile `http` của Backend. Với cấu hình mặc định, không cần tạo file môi trường cho Frontend.

Nếu Backend chạy ở địa chỉ khác, tạo file `frontend/.env.local` và đặt `API_PROXY_TARGET` bằng địa chỉ Backend thực tế, ví dụ:

```dotenv
API_PROXY_TARGET=http://localhost:5292
```

Khởi động lại `npm run dev` sau khi thay đổi cấu hình.

**Build và xem thử bản production (tùy chọn)**

Trong thư mục `frontend/`, chạy:

```sh
npm run build
npm run preview
```

Kết quả build nằm trong `frontend/dist/`. Mở địa chỉ `Local` mà lệnh preview hiển thị, thường là `http://localhost:4173/`. Proxy `/api` cũng áp dụng khi preview. Khi triển khai thư mục `dist/` lên hosting, cần cấu hình chuyển tiếp `/api` tới Backend và fallback các đường dẫn Frontend về `index.html`.

Chi tiết cấu trúc giao diện và cách kiểm tra từng chức năng: [frontend/README.md](frontend/README.md).

## 6. Tài khoản demo

| Vai trò    | Email                       | Mật khẩu     |
| ---------- | --------------------------- | ------------ |
| Admin      | admin.demo@techstore.local  | Password123@ |
| Khách hàng | khachhang01@techstore.local | Password123@ |

## 7. Cấu trúc thư mục

Xem [docs/cau-truc-thu-muc.md](docs/cau-truc-thu-muc.md).

## 8. Quy trình Git

Xem [docs/git-rules.md](docs/git-rules.md). Mô hình nhánh: main – develop – feature/fix/docs.

## 9. Chạy unit test

Từ thư mục gốc dự án (yêu cầu .NET 10 SDK):

```powershell
dotnet test BackendApi.Tests/BackendApi.Tests.csproj
```

Chạy riêng bài test TV4 Ngày 10 (TM-11 — danh mục đang có sản phẩm không được xóa):

```powershell
dotnet test BackendApi.Tests/BackendApi.Tests.csproj --filter "FullyQualifiedName~CategoryServiceDay10Tests"
```

Chạy tất cả bài test liên quan CategoryService:

```powershell
dotnet test BackendApi.Tests/BackendApi.Tests.csproj --filter "FullyQualifiedName~CategoryServiceDay10Tests|FullyQualifiedName~AdminCategoryValidationTests"
```

Các bài test sử dụng SQLite in-memory, không cần chạy SQL Server; sau đó kiểm tra API thực tế trên database test riêng trước khi merge.
