# Nhật ký AI — TV1 Lê Đức Tiến

### [AI-TM14-01] Quản lý người dùng và commit lên nhánh riêng

- Ngày: 2026-11-18.
- Công cụ: Codex (OpenAI), .NET SDK, Entity Framework Core, SQL Server, Node.js/npm, Chrome headless và Git.
- Phạm vi: TM-14 — danh sách người dùng, tìm theo email, khóa/mở khóa tài khoản; tài khoản bị khóa không đăng nhập được.
- Nhánh: `feature/TM-14-quan-ly-nguoi-dung`, tạo từ `develop` tại `0d40526`, đồng bộ với `origin/develop` trước khi commit.
- Thực hiện:
  - Thêm API quản lý người dùng dành cho admin, tìm kiếm email không phân biệt hoa/thường, phân trang và kiểm tra dữ liệu đầu vào.
  - Thêm `users.is_active` và migration `AddUserAccountStatus`; giữ trạng thái khóa của dữ liệu cũ dùng `role = locked`.
  - Khóa/mở khóa giữ nguyên vai trò; chặn đăng nhập và yêu cầu dùng JWT của tài khoản đang bị khóa; chặn admin tự khóa chính mình.
  - Thêm màn hình `/admin/nguoi-dung`, menu điều hướng, tìm kiếm, trạng thái, thao tác khóa/mở khóa, thông báo lỗi/thử lại và phân trang.
  - Bổ sung kiểm thử backend, tài liệu API, mô tả cột CSDL và các ca kiểm thử chấp nhận TM-14.
- Đã kiểm chứng:
  - `dotnet test BackendApi.Tests --configuration UserManagement --no-restore`: 104/104 kiểm thử đạt.
  - `npm test`: 47/47 kiểm thử đạt; `npm run typecheck` và `npm run build` thành công.
  - Backend build mặc định thành công, không có cảnh báo hoặc lỗi; model không còn thay đổi thiếu migration.
  - 31 kiểm tra HTTP với API và SQL Server tách riêng: phân quyền, tìm kiếm/phân trang, validation, tự khóa, khóa/chặn đăng nhập/chặn phiên cũ, mở khóa và đăng xuất.
  - Migration trên SQL Server tạm giữ tài khoản thường hoạt động, tài khoản khóa cũ tiếp tục bị khóa và mặc định tài khoản mới hoạt động.
  - Chrome kiểm tra tìm kiếm, trạng thái rỗng, khóa rồi bị từ chối đăng nhập, mở khóa rồi đăng nhập thành công, phân trang, lỗi/thử lại và bố cục 320/360/768/1024/1366 px; không có JavaScript exception chưa xử lý.
  - Backend hiện tại đã khởi động lại, tự áp dụng migration và phục vụ được API mới qua frontend ở cổng 5173.
- Bảo toàn dữ liệu: Cấu hình Development đã sửa sẵn giữ ở local, không đưa vào commit. Script, ảnh và build kiểm thử nằm trong thư mục được Git bỏ qua; CSDL và máy chủ thử nghiệm đã được dọn.
- Git: Người dùng yêu cầu commit và push riêng cho TM-14; không push lên `develop`, không force-push hoặc merge.
- Tỷ lệ mã AI: Mã mới và chỉnh sửa TM-14 do Codex đề xuất/chỉnh sửa; người dùng chưa đánh giá tỷ lệ giữ lại.
- Điều cần tự kiểm tra: Giải thích khác biệt giữa vai trò và trạng thái khóa, lý do kiểm tra tài khoản khi xác thực JWT và cách tìm kiếm/đếm trước khi phân trang.
- Trailer commit: `AI-assisted: Codex (OpenAI) [AI-TM14-01]`.

### [AI-TM14-02] Tạo lại commit với danh tính Git được xác nhận

- Ngày: 2026-11-18.
- Công cụ: Codex (OpenAI) và Git.
- Yêu cầu: Người dùng yêu cầu thay commit TM-14 và push lại với `user.name = Le Duc Tien`, `user.email = 0306241496@caothang.edu.vn`.
- Kiểm tra: Author và Committer của commit trước đã trùng thông tin trên; nhánh TM-14 không còn tồn tại trên remote tại thời điểm kiểm tra.
- Thực hiện: Đặt rõ tên/email trong cấu hình local của repository, tạo lại commit TM-14 với Author/Committer đã xác nhận và đẩy lại nhánh `feature/TM-14-quan-ly-nguoi-dung`.
- Phạm vi: Giữ nguyên mã nguồn đã kiểm thử của TM-14; chỉ bổ sung nhật ký này. Cấu hình Development riêng tiếp tục nằm ngoài commit; không sửa hoặc push nhánh `develop`.
- Kiểm chứng: Kiểm tra Author/Committer, danh sách tệp trong commit, commit trên nhánh remote và trạng thái working tree sau khi push. Không chạy lại kiểm thử ứng dụng vì không thay đổi mã nguồn.
- Trailer commit: `AI-assisted: Codex (OpenAI) [AI-TM14-01, AI-TM14-02]`.
