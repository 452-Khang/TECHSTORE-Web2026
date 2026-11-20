# TECHSTORE – TV4 Ngày 9: Kiểm tra dữ liệu Admin và chuẩn bị demo

Nguồn: `Ngay09_Thu5_Tuan2_01_ThuongMaiDienTu.pdf`, phần TV4 trang 3.

## Nhiệm vụ và phần đã làm

1. Giữ `CategoryService` và `ProductService` đang kiểm tra dữ liệu ở server (tên,
   slug, danh mục, giá > 0, giá khuyến mãi, tồn kho 0..4294967295, JSON thông số).
2. Gắn `AdminVietnameseValidationAttribute` riêng lên hai controller Admin
   để trả `{ "message": "..." }` tiếng Việt khi JSON/kiểu dữ liệu không hợp lệ.
   Bộ lọc chạy trước ModelStateInvalidFilter mặc định (`Order=-2100`).
3. Bổ sung `AdminCategoryValidationTests`, `AdminProductValidationTests`,
   `AdminVietnameseValidationTests`.
4. `DbSeeder` bản develop (5) đã chứa 5 danh mục, 30 sản phẩm,
   1 admin, 10 khách hàng mẫu, 10 đơn hàng các trạng thái; không sửa Seeder.
   Có thêm `ngay09-du-lieu-demo.sql` tùy chọn cho database kiểm thử.

## Kiểm thử trong PowerShell

```powershell
cd H:\_DoAn\T2\TECHSTORE-Web2026
dotnet build BackendApi/BackendApi.csproj
dotnet test BackendApi.Tests/BackendApi.Tests.csproj --filter "FullyQualifiedName~AdminCategoryValidationTests|FullyQualifiedName~AdminVietnameseValidationTests|FullyQualifiedName~ProductServiceTests"
dotnet test BackendApi.Tests/BackendApi.Tests.csproj
```

Khi test trên database thật, kiểm tra 401 (chưa đăng nhập), 403 (không phải admin),
400 JSON sai định dạng, 409 tên/slug trùng, 409 xóa danh mục có sản phẩm,
400 giá <= 0, 400 tồn kho < 0, 200 thêm/sửa hợp lệ.

## Chuẩn bị dữ liệu demo

- Sử dụng **database kiểm thử riêng**, đừng chạy lên database production.
- Nếu database mới: cấu hình `DB_CONNECTION_STRING` rồi chạy backend để
  EF Core áp migration và `DbSeeder` tự tạo dữ liệu mẫu.
- Nếu muốn minh họa hết hàng và ẩn/hiện: mở `docs/database/ngay09-du-lieu-demo.sql`
  trong SSMS, chọn đúng database kiểm thử, Execute. Script an toàn chạy lặp:
  2 sản phẩm chỉ được thêm khi slug chưa tồn tại.
- Ảnh trong `BackendApi/wwwroot/images/products` phải tồn tại trên máy các TV.
  Kiểm tra tên file tham chiếu bằng:
  `powershell -ExecutionPolicy Bypass -File docs/database/kiem-tra-anh-demo-ngay9.ps1`.
- Với database đã có sản phẩm hoặc đơn hàng thật, seeder sẽ không thêm lại
  bộ sản phẩm/đơn hàng mẫu; kiểm tra trước khi demo.

## Nhánh / PR

```powershell
git status
git fetch origin
git switch -c fix/validate-admin origin/develop
# sau khi áp dụng patch và kiểm thử:
git add BackendApi/Controllers/AdminCategoriesController.cs BackendApi/Controllers/AdminProductsController.cs BackendApi/Filters/AdminVietnameseValidationAttribute.cs BackendApi.Tests/AdminCategoryValidationTests.cs BackendApi.Tests/AdminProductValidationTests.cs BackendApi.Tests/AdminVietnameseValidationTests.cs docs/database/ngay09-du-lieu-demo.sql docs/database/kiem-tra-anh-demo-ngay9.ps1 docs/database/huong-dan-tv4-ngay9.md ai-logs/tv4-ta-nguyen-dang-khoa.md
git diff --cached --check
git commit -m "fix(TV4): validate admin va thong bao loi tieng Viet"
git push -u origin fix/validate-admin
```

PR vào `develop`, nhờ TV2 hoặc TV3 review theo quy trình nhóm.
Không merge trước khi test và review. Cập nhật Trello `[DB] Validate` và AI log.
