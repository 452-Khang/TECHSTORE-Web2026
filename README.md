# TECHSTORE – Website thương mại điện tử bán đồ điện tử

Đồ án Lập trình Web – Nhóm 1 – GV: Lữ Cao Tiến

## 1. Giới thiệu

Website bán đồ điện tử (laptop, điện thoại, tai nghe, phụ kiện), thanh toán khi nhận hàng (COD).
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

### 5.2. Cấu hình cơ sở dữ liệu (TV4 – Tạ Nguyên Đăng Khoa)

**Công nghệ sử dụng:**

- SQL Server LocalDB hoặc SQL Server Express
- Entity Framework Core 10.0.0
- ASP.NET Core Web API (.NET 10)
- Phương pháp Code First Migration

**Bước 1: Cấu hình kết nối SQL Server**

Tạo file `.env` từ `.env.example` tại thư mục gốc của dự án.

Ví dụ sử dụng SQL Server LocalDB:

```dotenv
DB_CONNECTION_STRING="Server=(localdb)\MSSQLLocalDB;Database=TechStoreDb;Trusted_Connection=True;TrustServerCertificate=True;"
```

Nếu sử dụng SQL Server Express, thay tên máy chủ cho phù hợp.

Không đưa file `.env` chứa thông tin bảo mật lên GitHub.

**Bước 2: Di chuyển vào thư mục BackendApi**

Mở Terminal và chạy:

```powershell
cd BackendApi
```

**Bước 3: Khôi phục các thư viện**

```powershell
dotnet restore
```

**Bước 4: Kiểm tra dự án**

```powershell
dotnet build
```

**Bước 5: Tạo CSDL bằng Entity Framework Core Migration**

Dự án đã có Migration `InitialCreate`. Chạy:

```powershell
dotnet ef database update
```

Lệnh trên tự động áp dụng Migration để tạo CSDL `TechStoreDb` và sáu bảng nghiệp vụ:

1. `users` – Quản lý tài khoản người dùng.
2. `categories` – Quản lý danh mục sản phẩm.
3. `products` – Quản lý sản phẩm.
4. `cart_items` – Quản lý giỏ hàng.
5. `orders` – Quản lý đơn hàng.
6. `order_items` – Quản lý chi tiết đơn hàng.

Ngoài ra, EF Core tạo bảng `__EFMigrationsHistory` để quản lý lịch sử Migration.

**Bước 6: Kiểm tra CSDL**

Mở SQL Server Management Studio (SSMS), kết nối tới:

```text
(localdb)\MSSQLLocalDB
```

Chọn Windows Authentication, sau đó kiểm tra:

```text
Databases → TechStoreDb → Tables
```

Có thể chạy câu lệnh:

```sql
USE TechStoreDb;
SELECT name FROM sys.tables;
```

**Bước 7: Khởi chạy Backend**

```powershell
dotnet run
```

Kiểm tra API theo địa chỉ và cổng được hiển thị trong Terminal.

### 5.3. Dữ liệu mẫu (Seed Data)

Dữ liệu mẫu dự kiến theo yêu cầu đề tài:

| Dữ liệu       | Số lượng |
| ------------- | -------: |
| Danh mục      |        5 |
| Sản phẩm      |       30 |
| Khách hàng    |       10 |
| Quản trị viên |        1 |
| Đơn hàng      |       10 |

**Trạng thái:** Cần hoàn thiện và kiểm thử `DbSeeder.cs` trước khi bổ sung hướng dẫn chạy seed chính thức.

### 5.4. Lưu ý

- Sử dụng .NET 11 SDK và EF Core 11.0.0.
- Không cần chạy lại `dotnet ef migrations add InitialCreate` khi thiết lập dự án trên máy khác.
- Sau khi pull mã nguồn mới có Migration, chạy `dotnet ef database update`.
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

|  Đường dẫn   | Nội dung  |
| ------------ | --------- |
| `/`          | Trang chủ |
| `/san-pham`  | Danh sách sản phẩm |
| `/dang-ky`   | Đăng ký tài khoản |
| `/dang-nhap` | Đăng nhập |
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

| Vai trò    | Email | Mật khẩu |
| ---------- | ----- | -------- |
| Admin      | admin.seed@techstore.vn  | Password123@    |
| Khách hàng | khachhang01@techstore.vn | Password123@    |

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
