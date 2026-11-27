# NHẬT KÝ SỬ DỤNG AI – TV4: TẠ NGUYÊN ĐĂNG KHOA

**Dự án:** TECHSTORE – Website thương mại điện tử (ASP.NET Core Web API, ReactJS, SQL Server, Entity Framework Core)  
**Phân công:** TV4 – Cơ sở dữ liệu; hỗ trợ các chức năng TM-11 (quản lý danh mục) và TM-12 (quản lý sản phẩm).  
**Công cụ AI đã trao đổi:** ChatGPT (OpenAI).

---

## [AI-01] Ngày 1 – Phân tích CSDL và phác thảo ERD v1

- **Người thực hiện / Vai trò:** Tạ Nguyên Đăng Khoa – TV4 (CSDL).
- **Công cụ:** ChatGPT.
- **Giai đoạn:** Khởi động dự án – phân tích dữ liệu và thiết kế sơ bộ.
- **Thẻ Trello:** `[DB] ERD`, `TM-11 Quản lý danh mục`, `TM-12 Quản lý sản phẩm`.
- **Nhánh dự kiến:** `docs/erd`; **Commit/PR thực tế:** chưa xác nhận.
- **Mục đích sử dụng AI:** Hệ thống hóa các công việc TV4 theo hướng dẫn Ngày 1; xác định 6 thực thể, thuộc tính, khóa chính, khóa ngoại và quan hệ để phác ERD v1.
- **Prompt đã sử dụng (trích từ trao đổi):** “với những nội dung như này hãy hướng dẫn chi tiết để làm ngày 1 2 3 theo TV4 (CSDL)”. Prompt đi kèm ảnh công nghệ và các PDF giao nhiệm vụ.
- **Nội dung AI hỗ trợ:** Đề xuất 6 bảng `users`, `categories`, `products`, `cart_items`, `orders`, `order_items`; trình bày các quan hệ 1–N và cách vẽ ERD bằng dbdiagram.io; hướng dẫn đưa `erd-v1.png` vào `docs/database/` và tạo PR.
- **Đánh giá và chỉnh sửa:** Giữ lại mô hình 6 bảng phù hợp yêu cầu bắt buộc. Điều chỉnh ví dụ sản phẩm từ _sách_ sang _đồ điện tử_ cho phù hợp TECHSTORE. Không xem dữ liệu mẫu do AI đề xuất là yêu cầu giảng viên nếu đặc tả không quy định.
- **Cách kiểm chứng:** Đối chiếu với PDF Ngày 1 và đặc tả TM-11/TM-12, rà lại mỗi khóa ngoại và các trường hỗ trợ danh mục/sản phẩm. ZIP TECHSTORE đã gửi có `erd-v2.png` nhưng chưa thấy `erd-v1.png` trong thư mục `docs/database/`; cần bổ sung nếu chưa đưa vào Git.
- **Kết quả ghi nhận:** Có hướng dẫn và tài liệu mẫu ERD v1 để thực hiện; **chưa xác nhận** ảnh ERD v1 đã được commit/merge vào `develop`.
- **Tỷ lệ nội dung/mã AI giữ lại:** Chưa đo; cần cập nhật sau khi so sánh tài liệu cuối cùng.
- **Điều học được:** Cách tách thực thể, phân biệt PK/FK, quan hệ giữa giỏ hàng – đơn hàng – chi tiết đơn hàng và quy trình nộp thiết kế lên GitHub.

---

## [AI-02] Ngày 2 – Chuẩn hóa ERD v2, ràng buộc và chỉ mục

- **Người thực hiện / Vai trò:** Tạ Nguyên Đăng Khoa – TV4 (CSDL).
- **Công cụ:** ChatGPT.
- **Giai đoạn:** Thiết kế chi tiết CSDL (chuẩn hóa đến 3NF).
- **Thẻ Trello:** `[DB] ERD` → Chờ review (theo kế hoạch); reviewer dự kiến: TV2.
- **Nhánh dự kiến:** `docs/erd`; **Commit/PR thực tế:** chưa xác nhận.
- **Mục đích sử dụng AI:** Hoàn thiện ERD v2, cấu trúc bảng, ràng buộc dữ liệu và tài liệu mô tả bảng để chuẩn bị Migration trên SQL Server.
- **Prompt đã sử dụng:** Tiếp nối yêu cầu hướng dẫn chi tiết Ngày 1–3 cho TV4; đề nghị triển khai theo công nghệ TECHSTORE sử dụng SQL Server và Entity Framework Core.
- **Nội dung AI hỗ trợ:** Giải thích 1NF/2NF/3NF; gợi ý các ràng buộc `users.Email` UNIQUE, `products.Price >= 0`, `products.Stock >= 0`, `cart_items.Quantity > 0`; chỉ mục `products(Name)`, `products(CategoryId)`, `orders(UserId, Status)`; giải thích vì sao `order_items.UnitPrice` lưu giá lúc mua.
- **Đánh giá và chỉnh sửa:** Kiểm tra kiểu tiền `decimal`, không dùng `float`; giữ `UnitPrice` để giá lịch sử không thay đổi khi admin cập nhật giá sản phẩm. Kiểm tra mô tả bảng phải thống nhất với Models/`AppDbContext` thực tế. Trong ZIP dự án, `docs/database/mo-ta-bang.md` còn ghi các trường `title`, `author`, `slug` không khớp với Model hiện tại (`Name`, `Description`, …), vì vậy **cần đồng bộ lại**, không dùng nguyên mô tả cũ để khẳng định ERD đã đúng.
- **Cách kiểm chứng:** Đối chiếu PDF Ngày 2 (yêu cầu 3NF, PK/FK, chỉ mục) và kiểm tra các file `docs/database/erd-v2.png`, `docs/database/mo-ta-bang.md` trong ZIP; so sánh tiếp với `BackendApi/Data/AppDbContext.cs`.
- **Kết quả ghi nhận:** Trong ZIP đã có `erd-v2.png`, `mo-ta-bang.md` và cấu hình quan hệ trong `AppDbContext`; cần rà soát và review lại tài liệu mô tả bảng trước khi chốt.
- **Tỷ lệ nội dung/mã AI giữ lại:** Chưa đo.
- **Điều học được:** Nguyên tắc chuẩn hóa 3NF, lý do lưu giá tại thời điểm mua, cách chọn index và sự cần thiết phải đồng bộ tài liệu ERD với C# Model.

---

## [AI-03] Ngày 3 – Entity Framework Core Migration và xử lý lỗi kết nối LocalDB

- **Người thực hiện / Vai trò:** Tạ Nguyên Đăng Khoa – TV4 (CSDL).
- **Công cụ:** ChatGPT.
- **Giai đoạn:** Triển khai CSDL thực tế – Migration và chuẩn bị Seed.
- **Thẻ Trello:** `[DB] Migration & seed`.
- **Nhánh dự kiến:** `feature/database`; **Commit/PR thực tế:** chưa xác nhận.
- **Mục đích sử dụng AI:** Chuyển ERD v2 thành CSDL SQL Server bằng EF Core; tìm nguyên nhân lỗi khi chạy lệnh Migration và cấu hình đúng instance SQL Server.
- **Prompt/log lỗi tiêu biểu đã gửi AI:** `dotnet ef migrations add InitialCreate` thành công, nhưng `dotnet ef database update` lỗi `SQL Network Interfaces, error: 26 - Error Locating Server/Instance Specified`.
- **Nội dung AI hỗ trợ:**
  1. Chỉ rõ đang đứng ở thư mục `BackendApi` nên không được thêm `BackendApi/BackendApi.csproj` vào đường dẫn tương đối.
  2. Hướng dẫn dùng .NET 11, EF Core CLI 11, `dotnet restore`, `dotnet build`, `dotnet ef migrations add InitialCreate` và `dotnet ef database update`.
  3. Phân biệt **tạo Migration thành công** với **áp dụng Migration vào SQL Server**.
  4. Sau khi xem ảnh SSMS, nhận diện instance dùng Windows Authentication là `(localdb)\MSSQLLocalDB`; hướng dẫn sửa `DB_CONNECTION_STRING` từ SQLEXPRESS sang LocalDB và thử `dotnet ef database update` lại.
  5. Hướng dẫn kiểm tra 6 bảng nghiệp vụ và chuẩn bị seed 5 danh mục, 30 sản phẩm, 10 khách hàng, 1 admin, 10 đơn hàng theo PDF Ngày 3.
- **Đã thực hiện và kiểm chứng qua kết quả PowerShell người dùng gửi:** Có SDK `11.0.100`; `dotnet restore`/`dotnet build` thành công; `dotnet ef --version` = `11.0.0`; `dotnet ef migrations add InitialCreate` trả về `Done`.
- **Vướng mắc đang có tại thời điểm ghi log:** Lệnh `dotnet ef database update` báo lỗi 26. Đã xác định đúng tên LocalDB từ ảnh SSMS và đưa ra cách chỉnh connection string, nhưng **chưa nhận được log chạy lại thành công**, nên chưa khẳng định đã tạo đủ bảng trên SQL Server hoặc seed dữ liệu thành công.
- **Đánh giá và chỉnh sửa:** Lỗi không do Migration C# mà do chuỗi kết nối/SQL Server instance chưa đúng. Không đưa chuỗi kết nối có mật khẩu thật vào repository; dữ liệu mẫu và mật khẩu thử phải phù hợp môi trường Development.
- **Cách kiểm chứng tiếp theo:** Cập nhật `.env` (không commit), chạy `dotnet ef database update`, kiểm tra `TechStoreDb` bằng SSMS (`sys.tables`), sau đó chạy Seeder và thống kê số bản ghi; chỉ đánh dấu Done khi có kết quả thật.
- **Kết quả ghi nhận:** Model, `AppDbContext` và `InitialCreate` có trong ZIP dự án; Migration **đã tạo**, phần apply vào LocalDB và seed **chưa được xác nhận**.
- **Tỷ lệ nội dung/mã AI giữ lại:** Chưa đo.
- **Điều học được:** Khác nhau giữa `dotnet ef migrations add` và `dotnet ef database update`; cách nhận biết lỗi SQL Server error 26; cách chọn đúng instance LocalDB và quản lý connection string qua biến môi trường.

---

## [AI-04] Ngày 4 – Hoàn thiện ERD Final và tài liệu CSDL

- **Người thực hiện / Vai trò:** Tạ Nguyên Đăng Khoa – TV4 (CSDL).
- **Công cụ:** ChatGPT (OpenAI).
- **Giai đoạn:** Rà soát thiết kế CSDL trước Mốc 1; hoàn thiện ERD Final.
- **Thẻ Trello:** `[DB] ERD` (cần bổ sung link thẻ thực tế).
- **Nhánh làm việc:** `feature/database`.
- **Mục đích sử dụng AI:** Hoàn thiện sơ đồ dữ liệu để nhóm dễ đối chiếu trước khi trình bày; rà soát 6 bảng cốt lõi, khóa chính/khóa ngoại, các quan hệ, chỉ mục và ràng buộc.
- **Yêu cầu đã trao đổi với AI (tóm tắt):** Hỗ trợ tạo ERD Final bằng DBML theo thiết kế TECHSTORE, hướng dẫn xuất sơ đồ PNG và đưa tài liệu lên GitHub. Đây là tóm tắt nội dung trao đổi, không phải trích nguyên văn prompt.
- **Nội dung AI hỗ trợ:** Soạn DBML cho `users`, `categories`, `products`, `cart_items`, `orders`, `order_items` cùng các quan hệ; hướng dẫn dùng dbdiagram.io để xuất `erd-final.png`, lưu tài liệu trong `docs/database/` và commit trên nhánh phù hợp.
- **Đánh giá và chỉnh sửa:** Đối chiếu DBML với Models và `BackendApi/Data/AppDbContext.cs`; lưu ý các trường và kiểu dữ liệu phải khớp bản code đang dùng, không mặc định bản ERD đề xuất đã trùng mọi Migration của nhóm. Ưu tiên giữ mô hình sản phẩm điện tử thay vì ví dụ sách.
- **Cách kiểm chứng:** Kiểm tra ảnh `docs/database/erd-final.png` hiển thị đủ bảng/quan hệ, so sánh PK/FK với Entity và kiểm tra `git status`, `git log` trước khi push.
- **Kết quả ghi nhận:** Trong trao đổi đã ghi nhận commit **`37cce19`** tạo `docs/database/erd-final.png` trên nhánh `feature/database`. Sau đó có lỗi push nhầm ref `docs/erd-final` (`src refspec ... does not match any`); **chưa xác nhận** commit đã được đẩy lên remote hoặc PR đã merge.
- **Tỷ lệ nội dung/mã AI giữ lại:** Chưa có số liệu đối chiếu để xác nhận.
- **Điều học được:** Cách biểu diễn ERD bằng DBML, kiểm tra nhất quán giữa sơ đồ và EF Core, và phân biệt nhánh Git đang làm việc với tên ref dùng khi push.

---

## [AI-05] Ngày 5 – Rà soát ERD tại Mốc 1, tiếp nhận góp ý Migration/Seed và chuẩn bị TM-11

- **Người thực hiện / Vai trò:** Tạ Nguyên Đăng Khoa – TV4 (CSDL).
- **Công cụ:** ChatGPT (OpenAI).
- **Giai đoạn:** Mốc 1 – trình bày thiết kế và chuẩn bị tích hợp CSDL với Backend.
- **Thẻ Trello:** `[DB] ERD`, `[DB] Migration & seed`, `[TM-11] Danh mục` (cần đối chiếu tên/link thẻ thật).
- **Nhánh dự kiến:** `feature/database`; phần bắt đầu TM-11 cần đối chiếu nhánh thực tế.
- **Mục đích sử dụng AI:** Chuẩn bị nội dung trình bày ERD, lập danh sách nội dung cần chỉnh sau góp ý, rà soát Migration/Seeder và xác định bước triển khai TM-11.
- **Yêu cầu đã trao đổi với AI (tóm tắt):** Ngày 5 trình bày ERD tại Mốc 1; sửa Migration/Seed theo góp ý và bắt đầu TM-11; PR cần có người review. Đây là tóm tắt nhiệm vụ/trao đổi, không phải trích nguyên văn prompt.
- **Nội dung AI hỗ trợ:** Gợi ý thứ tự kiểm tra từ ERD → Entity → `AppDbContext` → Migration → Seeder; cách giải thích các mối quan hệ PK/FK và việc lưu `order_items.UnitPrice`; cách kiểm tra dữ liệu mẫu, chuẩn bị kiểm thử CRUD danh mục và mô tả PR để thành viên khác review.
- **Đánh giá và chỉnh sửa:** Không chỉnh Migration hay dữ liệu đang có chỉ vì ERD thay đổi; trước tiên đối chiếu góp ý thực tế và trạng thái database. Các thay đổi ảnh hưởng bảng `users`, `products` hoặc khóa ngoại cần được nhóm thống nhất, thử trên database kiểm thử và tránh xóa dữ liệu cũ.
- **Cách kiểm chứng:** So sánh bản ERD đã trình bày với Models/Migration và bảng trong SSMS; chạy `dotnet build`, `dotnet ef database update` trên database thử nghiệm khi có thể; kiểm tra dữ liệu Seeder và PR/review trên GitHub trước khi ghi hoàn thành.
- **Kết quả ghi nhận:** Có trao đổi về nhiệm vụ Mốc 1 và kế hoạch rà soát Migration/Seed để bắt đầu TM-11. **Chưa có minh chứng trong dữ liệu hiện tại** xác nhận góp ý cụ thể của giảng viên, Migration/Seed đã được sửa và chạy thành công, hoặc PR được review/merge trong Ngày 5.
- **Commit/PR thực tế:** Chưa xác nhận; cần bổ sung mã commit, URL PR và người review từ GitHub nếu có.
- **Tỷ lệ nội dung/mã AI giữ lại:** Chưa đo.
- **Điều học được:** Khi điều chỉnh CSDL phải kiểm tra tác động tới API và dữ liệu mẫu; nghiệm thu một nhiệm vụ cần có bằng chứng build, kết quả SQL và review, không chỉ dựa trên bản đề xuất AI.

---

## [AI-06] Ngày 6 – TM-11: CRUD danh mục dành cho Admin

- **Người thực hiện / Vai trò:** TV4 – Cơ sở dữ liệu.
- **Công cụ:** ChatGPT (OpenAI).
- **Thẻ Trello:** `[TM-11] Danh mục` – chuyển `Chờ review` sau khi kiểm thử và mở PR.
- **Nhánh làm việc:** `feature/TM-11-danh-muc` (cần xác nhận nhánh và commit khi áp dụng patch vào repository).
- **Prompt chính:** “hãy chỉnh lại này theo nhiệm vụ của tôi” và bản mã nguồn `TECHSTORE-Web2026(8).rar`; trước đó trao đổi lỗi API HTTP 500 và conflict `Program.cs`.
- **Phần AI hỗ trợ:** Xây dựng `CategoryService`, `AdminCategoriesController`, giao diện React Admin; chuẩn hóa slug từ tiếng Việt; kiểm tra tên/slug trùng; không xóa danh mục còn sản phẩm; dùng JWT quyền `admin`; tách phần frontend API và thông báo lỗi.
- **Điều chỉnh thủ công / đối chiếu code nhóm:** Sử dụng đúng `Category` hiện hành (`Id`, `Name`, `Slug`), **không thêm** `Description`/`IsDeleted`. Chỉ thêm DI `CategoryService` vào `Program.cs` để giảm conflict; không sửa Migration, Seeder, AuthService hoặc JWT.
- **Kiểm chứng đã thực hiện với gói mã nguồn này:** Kiểm tra cú pháp JavaScript/JSX; `npm test` chạy **21/21** bài test frontend thành công (trong đó 5 bài mới cho TM-11).
- **Chưa xác nhận:** `dotnet build`, `dotnet test`, `dotnet run`, đăng nhập Admin và CRUD trên SQL Server cần chạy trên máy có .NET 10 + LocalDB; chưa xác nhận commit/PR được merge.
- **Kiểm thử nghiệp vụ cần làm:** GET/POST/PUT/DELETE; không trùng tên và slug; tên rỗng; chặn xóa có sản phẩm; mã 401/403 cho người không có quyền; không thay đổi chức năng đăng nhập/đặt hàng.
- **Điều học được:** EF Core phải khớp Model và Migration; việc đổi nhiều cấu hình `Program.cs` làm tăng conflict; kiểm chứng cả mã C# và thao tác thực tế trên SQL Server trước khi đánh dấu hoàn thành.

---

## [AI-08] Ngày 8 – TM-12: Tìm kiếm, lọc danh mục và phân trang Admin

- **Vai trò:** TV4 – Cơ sở dữ liệu; Trello `[TM-12] Sản phẩm`.
- **Công cụ / prompt:** ChatGPT; “Hướng dẫn làm bài ngày hôm nay”, kèm PDF Ngày 8 và ZIP develop (3).
- **AI hỗ trợ:** Đối chiếu schema mới `Name`, `Brand`, `StockQuantity`, `IsVisible`, ID `long`; bổ sung query/DTO phân trang, truy vấn `Where` → `CountAsync` → `OrderByDescending` → `Skip` → `Take` trước khi chiếu DTO; kết nối bộ lọc React với API; cập nhật form theo schema điện tử để giữ được giá khuyến mãi và thông số JSON khi sửa.
- **Kiểm chứng:** Bản vá cũ từ develop (2) không áp dụng được tại ba file Backend; tạo bản vá mới trên develop (3). Giữ nguyên Migration, Model, Program.cs, giỏ hàng, đặt hàng, đánh giá và API catalog.
- **Test bổ sung:** Tìm theo tên + danh mục kiểu long, gồm sản phẩm ẩn, chuyển trang, trang vượt phạm vi và kết quả rỗng; từ chối cập nhật giá 0/âm, tồn kho âm, cho phép tồn kho 0; test API JavaScript với metadata phân trang.
- **Kiểm thử trong môi trường AI:** `npm test` 39/39 bài đạt; phân tích cú pháp JSX không báo lỗi.
- **Cần kiểm chứng trên máy:** `dotnet build`, `dotnet test`, `npm run build`, kiểm tra SQL Server với database kiểm thử, F12 Network và CRUD Admin thực tế. Chỉ ghi kết quả đạt sau khi chạy; chưa xác nhận PR/merge.
- **Kết quả mong đợi:** TM-12 được TV3 review và merge vào develop, cập nhật Trello/AI log. Điền link PR và commit thực tế sau khi push.
- **Điều học được:** Lọc/phân trang trước khi chiếu DTO giúp EF Core dịch truy vấn; phải đồng bộ hợp đồng API với schema mới, giữ các trường đã lưu khi cập nhật bằng PUT.

---

## Việc TV4 cần bổ sung trước khi nộp AI log

- [ ] Gắn liên kết Trello thực tế cho từng mục AI-01, AI-02, AI-03.
- [ ] Điền mã commit/PR sau khi đẩy các thay đổi lên nhánh đúng quy trình nhóm.
- [ ] Chỉnh mô tả bảng cho khớp với `AppDbContext`/Migration hiện tại.
- [ ] Ghi lại kết quả `dotnet ef database update` sau khi sửa kết nối LocalDB.
- [ ] Ghi lại việc seed dữ liệu sau khi **thực sự chạy thành công**.
- [ ] Tự đánh giá tỷ lệ nội dung AI giữ lại (nếu rubric yêu cầu), tránh ghi số phần trăm không có căn cứ.

---

## [AI-09] Ngày 9 – Kiểm tra dữ liệu server ở form Admin

- **Vai trò và yêu cầu:** TV4 – Cơ sở dữ liệu, thẻ `[DB] Validate`, nhánh dự kiến `fix/validate-admin`.
- **Nguồn:** PDF hướng dẫn Ngày 9; ZIP mã nguồn `TECHSTORE-Web2026-develop (5)(1).zip`.
- **Prompt:** "Hướng dẫn và làm bài theo TV4".
- **AI hỗ trợ:** Rà soát `CategoryService` (tên, slug, trùng dữ liệu, chặn xóa) và `ProductService` (giá, tồn kho, danh mục, JSON, slug); bổ sung bộ lọc thông báo tiếng Việt khi model binding thất bại và kiểm thử các trường hợp invalid.
- **Dữ liệu demo:** Kiểm tra Seeder đã có 5 danh mục, 30 sản phẩm, 10 đơn nhiều trạng thái; cung cấp script SQL tùy chọn thêm 2 sản phẩm demo để thử hết hàng/ẩn hiện (không chèn đơn để tránh ảnh hưởng giao dịch).
- **Kiểm chứng cần thực hiện trên máy:** `dotnet build`, `dotnet test`, kiểm tra HTTP 400/409/401/403 và chạy UI Admin với SQL Server test; chưa xác nhận kết quả chạy thực tế hoặc PR đã merge.
- **Điều học được:** Phải kiểm tra trên Backend, không tin validation Frontend; `[ApiController]` có thể trả lỗi tiếng Anh khi JSON sai kiểu; cần chuẩn hóa message mà không thay thế xử lý nghiệp vụ hoặc sửa `Program.cs` của nhóm.
- **Commit/PR:** Chưa xác nhận; điền sau khi push và review.

---

## [AI-10] Ngày 10 – Unit test CategoryService TM-11 (Mốc 2)

- **Vai trò:** TV4 – Cơ sở dữ liệu. **Thẻ Trello:** `[TEST] Unit test`. **Nhánh dự kiến:** `test/TM-11`.
- **Nguồn / prompt:** PDF `Ngay10_Thu6_Tuan2_01_ThuongMaiDienTu.pdf`, bản `TECHSTORE-Web2026-develop (6).zip`; yêu cầu “hướng dẫn và làm theo TV4”.
- **Mục đích:** Chứng minh `CategoryService.DeleteAsync()` từ chối xóa danh mục đang có sản phẩm (kể cả sản phẩm ẩn), không làm mất dữ liệu.
- **AI hỗ trợ:** Rà soát logic `DeleteAsync` và bài test đã có; tạo thêm `CategoryServiceDay10Tests.cs` sử dụng SQLite in-memory để kiểm tra: có sản phẩm hiển thị, có sản phẩm ẩn, danh mục rỗng, danh mục không tồn tại.
- **Đối chiếu thủ công:** `CategoryService` đang trả `has_products` khi có FK sản phẩm; không sửa `CategoryService`, `AppDbContext`, Migration hoặc `Program.cs` để tránh gây conflict.
- **Kiểm chứng trong gói tạo file:** Đối chiếu cấu trúc Models, test hiện có và SDK `net10.0`; kiểm tra bản vá Git. **Chưa xác nhận** `dotnet test` chạy xanh trên máy Windows, kết quả demo hay PR đã merge.
- **Lệnh cần chạy:** `dotnet test BackendApi.Tests/BackendApi.Tests.csproj --filter "FullyQualifiedName~CategoryServiceDay10Tests"`; sau đó chạy toàn bộ test suite.
- **Điều học được:** Unit test cần kiểm tra cả mã lỗi lẫn dữ liệu sau thao tác thất bại; dùng truy vấn `AsNoTracking()` sau `ChangeTracker.Clear()` để kiểm tra dữ liệu thực tế trong database test.
- **Commit / PR thực tế:** Bổ sung sau khi push, không ghi trước khi có xác nhận.

---

## [AI-11] Ngày 25/11/2026 – Đồng bộ nhánh TM-12 với PR #94

- **Công cụ** Codex.
- **Yêu cầu** Đồng bộ `develop` sau PR #94 và giữ các chức năng trên `fix/TM-12-product-images-v2`.
- **AI hỗ trợ** Hợp nhất hộp thoại mã giảm giá với checkout COD, MoMo và VNPAY. Backend đối chiếu báo giá sau giảm và kiểm tra hạn mức thanh toán trong giao dịch đặt hàng.
- **Kiểm chứng** Build frontend, 88 bài kiểm thử frontend, 183 bài kiểm thử backend và các bộ kiểm thử Chrome cho checkout, quyền đặt hàng và quản lý mã giảm giá đều qua.

---

## [AI-12] Ngày 26/11/2026 – Bàn giao bộ ảnh phụ sản phẩm

- **Công cụ** Codex.
- **Yêu cầu** Tìm ảnh mặt sau và hai cạnh cho các sản phẩm trong LocalDB, lưu vào `product_images` và đẩy lên nhánh `fix/TM-12-product-images-v2`.
- **AI hỗ trợ** Đối chiếu ảnh theo từng SKU, tải 66 tệp mới và dùng lại 24 ảnh đã có trong repository. Ghi rõ góc chụp thực tế và nguồn đã đối chiếu. Bổ sung script để nhóm nhập danh sách ảnh trên SQL Server V2.
- **Kiểm chứng** API trả đúng bộ ảnh cho 26 sản phẩm đang bán và cả 90 URL ảnh đều tải được. Script đã chạy trên 30 sản phẩm ở LocalDB và qua kiểm thử nhập lần đầu, bỏ qua SKU sai tên và chạy lại trên DB thử nghiệm.
