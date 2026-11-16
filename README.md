# TECHSTORE – Website thương mại điện tử bán đồ điện tử

Đồ án Lập trình Web – Nhóm 1 – GV: Lữ Cao Tiến

## 1. Giới thiệu

Website bán đồ điện tử (laptop, điện thoại, tai nghe, phụ kiện), thanh toán khi nhận hàng (COD).
Ba phân hệ: Khách vãng lai, Khách hàng, Quản trị.

## 2. Công nghệ
<<<<<<< HEAD

ASP.NET Core MVC (.NET 11), Razor, Entity Framework Core, SQL Server, kiến trúc 3 lớp Controller – Service – Repository.
=======
ASP.NET Core API (.NET 10), React, Entity Framework Core, SQL Server, kiến trúc 3 lớp Controller – Service – Repository.
>>>>>>> origin/develop

## 3. Thành viên
<<<<<<< HEAD
| Mã | Họ tên | Vai trò |
| --- | --- | --- |
| TV1 | Lê Đức Tiến | Trưởng nhóm |
| TV2 | Lâm Thanh Phúc | Backend |
| TV3 | Trinh Văn Vũ Khoa | Frontend |
| TV4 | Tạ Nguyên Đăng Khoa | Cơ sở dữ liệu |
| TV5 | Lê Khang | Git & kiểm thử |
=======

| Mã  | Họ tên              | Vai trò        |
| --- | ------------------- | -------------- |
| TV1 | Lê Đức Tiến         | Trưởng nhóm    |
| TV2 | Lâm Thanh Phúc      | Backend        |
| TV3 | Trinh Văn Vũ Khoa   | Frontend       |
| TV4 | Tạ Nguyên Đăng Khoa | Cơ sở dữ liệu  |
| TV5 | Lê Khang            | Git & kiểm thử |
>>>>>>> 3d0dc70853c80233bf206a267b70817a82b992d8

## 4. Yêu cầu cài đặt
<<<<<<< HEAD

Visual Studio 2022 (workload "ASP.NET and web development"), .NET 11 SDK, SQL Server (LocalDB hoặc Express), Git.
=======
Visual Studio Code, .NET 10 SDK, SQL Server (LocalDB hoặc Express), Git/Github.
>>>>>>> origin/develop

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
- Không commit mật khẩu hoặc chuỗi kết nối chứa thông tin bí mật.## 6. Tài khoản demo

| Vai trò    | Email | Mật khẩu |
| ---------- | ----- | -------- |
| Admin      | [...] | [...]    |
| Khách hàng | [...] | [...]    |

## 7. Cấu trúc thư mục

Xem [docs/cau-truc-thu-muc.md](docs/cau-truc-thu-muc.md).

## 8. Quy trình Git

Xem [docs/git-rules.md](docs/git-rules.md). Mô hình nhánh: main – develop – feature/fix/docs.

## 9. Chạy unit test

[Khi có test: `dotnet test`]
