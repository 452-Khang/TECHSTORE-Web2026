# TECHSTORE – Website thương mại điện tử bán đồ điện tử

Đồ án Lập trình Web – Nhóm 1 – GV: Lữ Cao Tiến

## 1. Giới thiệu
Website bán đồ điện tử (laptop, điện thoại, tai nghe, phụ kiện), thanh toán khi nhận hàng (COD).
Ba phân hệ: Khách vãng lai, Khách hàng, Quản trị.

## 2. Công nghệ
ASP.NET Core MVC (.NET 8), Razor, Entity Framework Core, SQL Server, kiến trúc 3 lớp Controller – Service – Repository.

## 3. Thành viên
| Mã | Họ tên | Vai trò |
| --- | --- | --- |
| TV1 | Lê Đức Tiến | Trưởng nhóm |
| TV2 | Lâm Thanh Phúc | Backend |
| TV3 | Trinh Văn Vũ Khoa | Frontend |
| TV4 | Tạ Nguyên Đăng Khoa | Cơ sở dữ liệu |
| TV5 | Lê Khang | Git & kiểm thử |

## 4. Yêu cầu cài đặt
Visual Studio 2022 (workload "ASP.NET and web development"), .NET 8 SDK, SQL Server (LocalDB hoặc Express), Git.

## 5. Cài đặt và chạy
1. `git clone https://github.com/452-Khang/TECHSTORE-Thuong-mai-dien-tu-Web2026.git`
2. `git checkout develop`
3. Mở file `.sln` bằng Visual Studio.
4. Cấu hình chuỗi kết nối trong `appsettings.Development.json` (không commit mật khẩu thật).
5. Tạo CSDL và dữ liệu mẫu (migration + seed): [lệnh TV4 cung cấp, ví dụ `Update-Database`].
6. Nhấn F5 để chạy.

### 5.1. Cài đặt và chạy Frontend (TV3 – Trinh Văn Vũ Khoa)

Frontend sử dụng React, Tailwind CSS và Vite, nằm trong thư mục `frontend/`.

**Yêu cầu:** Cài Node.js 22.12 trở lên và npm. Kiểm tra phiên bản bằng:

```sh
node --version
npm --version
```

**Bước 1: Cài thư viện**

Mở Terminal tại thư mục gốc `TECHSTORE-Web2026`, sau đó chạy:

```sh
cd frontend
npm ci
```

Lệnh `npm ci` cài đúng phiên bản thư viện trong `frontend/package-lock.json`.

**Bước 2: Khởi chạy Frontend**

Trong thư mục `frontend/`, chạy:

```sh
npm run dev
```

Mở địa chỉ `Local` hiển thị trong Terminal, thường là `http://localhost:5173/`. Nếu cổng 5173 đang được sử dụng, Vite sẽ chọn cổng khác; dùng địa chỉ thực tế trong Terminal. Giữ Terminal đang chạy và nhấn `Ctrl+C` khi muốn dừng.

Các đường dẫn để kiểm tra:

| Đường dẫn | Nội dung |
| --------- | -------- |
| `/` | Trang chủ |
| `/san-pham` | Danh sách sản phẩm |
| `/dang-ky` | Đăng ký tài khoản |
| `/dang-nhap` | Đăng nhập |
| `/admin` | Trang quản trị, cần đăng nhập bằng tài khoản admin hợp lệ |

Trang chủ và danh sách sản phẩm hiện dùng dữ liệu mẫu nên có thể xem khi chưa chạy Backend. Đăng ký, đăng nhập, đăng xuất và kiểm tra quyền quản trị cần Backend và CSDL hoạt động.

**Bước 3: Chạy cùng Backend khi kiểm tra chức năng tài khoản**

Sau khi cấu hình CSDL và Backend theo hướng dẫn của nhóm, mở Terminal thứ hai tại thư mục gốc `TECHSTORE-Web2026` và chạy:

```sh
cd BackendApi
dotnet run --launch-profile http
```

Vite đã cấu hình chuyển tiếp các request `/api` tới `http://localhost:5292`, tương ứng với profile `http` của Backend. Với cấu hình mặc định, không cần tạo file môi trường cho Frontend.

Nếu Backend chạy ở địa chỉ khác, tạo file `frontend/.env.local` và đặt `API_PROXY_TARGET` bằng địa chỉ Backend thực tế, ví dụ:

```dotenv
API_PROXY_TARGET=http://localhost:5292
```

Khởi động lại `npm run dev` sau khi thay đổi cấu hình. Không commit file `.env.local`.

**Build và xem thử bản production (tùy chọn)**

Trong thư mục `frontend/`, chạy:

```sh
npm run build
npm run preview
```

Kết quả build nằm trong `frontend/dist/`. Mở địa chỉ `Local` mà lệnh preview hiển thị, thường là `http://localhost:4173/`. Khi triển khai thư mục `dist/` lên hosting, cần cấu hình chuyển tiếp `/api` tới Backend và fallback các đường dẫn Frontend về `index.html`.

Chi tiết cấu trúc giao diện và cách kiểm tra từng chức năng: [frontend/README.md](frontend/README.md).

## 6. Tài khoản demo
| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Admin | [...] | [...] |
| Khách hàng | [...] | [...] |

## 7. Cấu trúc thư mục
Xem [docs/cau-truc-thu-muc.md](docs/cau-truc-thu-muc.md).

## 8. Quy trình Git
Xem [docs/git-rules.md](docs/git-rules.md). Mô hình nhánh: main – develop – feature/fix/docs.

## 9. Chạy unit test
[Khi có test: `dotnet test`]