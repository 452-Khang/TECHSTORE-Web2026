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
| TV4 | Tạ Nguyễn Đăng Khoa | Cơ sở dữ liệu |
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