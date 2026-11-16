# Cấu trúc thư mục – TECHSTORE

## Thư mục gốc
| Thư mục / file | Vai trò |
| --- | --- |
| `BackendApi/` | Mã nguồn backend ASP.NET Core Web API (3 lớp). |
| `frontend/` | Mã nguồn giao diện React + Vite. |
| `docs/` | Tài liệu: đề cương, Mốc 1, use case, ERD, wireframe, sequence, biên bản, test case. |
| `ai-logs/` | Mỗi thành viên một file AI log. |
| `.github/` | Mẫu pull request. |
| `.env.example` | Mẫu biến môi trường (chuỗi kết nối), không chứa mật khẩu thật. |
| `.gitignore` | File Git bỏ qua (mẫu Visual Studio, thêm `.env`). |
| `README.md` | Hướng dẫn cài đặt, chạy, tài khoản demo. |

## BackendApi/
| Thư mục / file | Vai trò |
| --- | --- |
| `Controllers/` | Nhận request, gọi Service, trả kết quả (AuthController, HealthController). |
| `Services/` | Tầng nghiệp vụ (đăng ký, đăng nhập, đăng xuất, tạo JWT). |
| `Repositories/` | Truy cập dữ liệu qua EF Core (BaseRepository, UserRepository). |
| `Models/` | Entity ánh xạ bảng CSDL (User). |
| `DTOs/` | Đối tượng nhận/trả dữ liệu của API và kiểm tra dữ liệu đầu vào. |
| `Data/` | DbContext (AppDbContext). |
| `Migrations/` | Migration EF Core. |
| `Program.cs` | Điểm khởi động, đăng ký Dependency Injection, JWT, Swagger. |
| `appsettings*.json` | Cấu hình ứng dụng. |
| `Properties/launchSettings.json` | Cấu hình chạy khi phát triển. |

## frontend/
| Thư mục | Vai trò |
| --- | --- |
| `src/pages/` | Các trang: trang chủ, danh sách sản phẩm, đăng ký/đăng nhập. |
| `src/components/` | Thành phần dùng lại: layout (Header, Footer, menu), thẻ sản phẩm, ô nhập form. |
| `src/services/` | Gọi API xác thực và lưu phiên đăng nhập. |
| `src/data/`, `src/config/` | Dữ liệu giả và cấu hình giao diện. |
| `src/assets/` | Hình ảnh sản phẩm minh họa. |

## docs/
| Thư mục / file | Nội dung |
| --- | --- |
| `database/` | ERD (v1, v2) và mô tả bảng. |
| `wireframes/` | Wireframe 6 màn hình. |
| `meetings/` | Biên bản họp. |
| `bao-cao/` | Bản gốc báo cáo cuối kỳ. |

## Luồng một request
Trình trình duyệt (React) → Controller → Service → Repository → CSDL SQL Server.