# Nhật ký AI — TV1 Lê Đức Tiến

### [AI-TV1-01] Đề cương và mô tả vai trò của dự án

- Ngày / Người dùng: 2026-11-12 / Lê Đức Tiến — TV1.
- Công cụ: ChatGPT/Codex hoặc công cụ AI hỗ trợ trong quá trình lập tài liệu; Git.
- Giai đoạn: Quản lý dự án | Tài liệu.
- Thẻ / Nhánh / Commit: `[DOC] Đề cương` / `docs/de-cuong` / `7057cdd docs: de cuong`.
- Mục đích: Hoàn thiện đề cương một trang, thông tin nhóm, vai trò 5 thành viên, phạm vi 12 chức năng bắt buộc và phân công TM-08/TM-14 cho TV1.
- Prompt chính: Yêu cầu tóm tắt đề cương dự án thương mại điện tử theo cấu trúc nhóm, vai trò, công nghệ, kiến trúc, mục tiêu và phân công chức năng.
- Kết quả AI: Gợi ý khung đề cương gồm thông tin chung, công nghệ, kiến trúc Controller–Service–Repository, bảng phân công và danh sách User Story.
- Đã chỉnh sửa: Đối chiếu tên thành viên, MSSV, vai trò và mã chức năng thực tế của repo; loại bỏ nội dung không khớp phạm vi đồ điện tử; giữ TM-08/TM-14 theo phân công TV1.
- Kiểm chứng: Đọc lại `docs/de-cuong.md`, đối chiếu bảng thành viên với `README.md` và `docs/moc-1.md`; kiểm tra tên file và lịch sử commit.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Phải tách đề cương đúng phạm vi khỏi giả định công nghệ chung; nội dung quản lý dự án phải khớp mã thành viên, User Story và repo thật.

### [AI-TV1-02] Use case tổng quan và đặc tả chức năng

- Ngày / Người dùng: 2026-11-12 / Lê Đức Tiến — TV1.
- Công cụ: Công cụ AI hỗ trợ vẽ tài liệu và vẽ sơ đồ Use case; Git.
- Giai đoạn: Phân tích thiết kế | Tài liệu.
- Thẻ / Nhánh / Commit: `[DOC] Use case` / Nhánh tài liệu của TV1 / `b9bfb26 docs: use-case và img use-case`.
- Mục đích: Viết tài liệu Use case và tạo sơ đồ tổng quan cho các luồng chính của hệ thống.
- Prompt chính: Yêu cầu mô tả Use case đăng nhập, đặt hàng COD và quản lý sản phẩm với tác nhân, tiền điều kiện, luồng chính, luồng phụ và ràng buộc nghiệp vụ.
- Kết quả AI: Bản nháp đặc tả bằng văn bản cùng gợi ý các actor/quan hệ, điều kiện lỗi và ràng buộc bảo mật/giao dịch.
- Đã chỉnh sửa: Khớp sơ đồ với 5 vai trò thành viên và 12 chức năng bắt buộc; mô tả đặt hàng COD theo transaction, lưu giá tại thời điểm mua và trừ tồn kho; bổ sung luồng tài khoản bị khóa ở TM-14.
- Kiểm chứng: Đối chiếu `docs/use-case.md`, `docs/use-case-diagram.png` và đặc tả trong `docs/de-cuong.md`; kiểm tra quan hệ actor và luồng đăng nhập/quản trị.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Sơ đồ Use case phải thể hiện ranh giới actor-hệ thống; luồng xử lý dữ liệu như transaction cần mô tả rõ bước kiểm tra, cập nhật và rollback.

### [AI-TV1-03] Sequence diagram đặt hàng COD

- Ngày / Người dùng: 2026-11-12 / Lê Đức Tiến — TV1.
- Công cụ: Công cụ AI hỗ trợ phân tích luồng và thiết kế sơ đồ; Git.
- Giai đoạn: Phân tích thiết kế | Tài liệu.
- Thẻ / Nhánh / Commit: `[DOC] Sequence đặt hàng` / Nhánh tài liệu của TV1 / `e59aadb docs: sequence dat hang`.
- Mục đích: Mô tả trình tự tương tác đặt hàng COD giữa khách hàng, frontend, API, service, repository và CSDL.
- Prompt chính: Yêu cầu vẽ sequence diagram cho luồng đặt hàng COD có kiểm tra giỏ hàng, tồn kho, tạo đơn và transaction hoàn nguyên khi lỗi.
- Kết quả AI: Bản nháp các đối tượng Frontend, Auth/Cart/Order controller, OrderService, repository và Database; gợi ý nhánh thành công và luồng không đủ tồn kho.
- Đã chỉnh sửa: Đảm bảo lưu `order_items.unit_price` tại thời điểm mua, trừ `products.stock`, xóa `cart_items`, commit khi thành công và rollback khi ngoại lệ; giữ trạng thái “Chờ xác nhận”.
- Kiểm chứng: Đối chiếu sơ đồ trong `docs/sequence diagram.png` với luồng đặt hàng và NFR trong `docs/de-cuong.md`, `docs/use-case.md`.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Sơ đồ sequence phải thể hiện ranh giới transaction và nguyên tắc rollback, không chỉ mô tả bước gọi hàm thuần túy.

### [AI-TV1-04] Biên bản họp khởi động dự án

- Ngày / Người dùng: 2026-11-16 / Lê Đức Tiến — TV1.
- Công cụ: AI hỗ trợ soạn tài liệu họp; Git.
- Giai đoạn: Quản lý dự án | Văn bản nhóm.
- Thẻ / Nhánh / Commit: `[DOC] Biên bản họp 01` / `7a486d5 docs: biên bản hop 01`.
- Mục đích: Hoàn thiện biên bản họp 01, ghi mục tiêu S1, thành viên, công nghệ, phân công, rủi ro và lịch họp tiếp theo.
- Prompt chính: Yêu cầu cấu trúc biên bản họp khởi động theo thời gian, thành phần tham dự, quyết nghị, phân công và xác nhận của nhóm.
- Kết quả AI: Khung Markdown đầy đủ các mục họp, bảng vai trò và bảng công việc.
- Đã chỉnh sửa: Điền dữ liệu thực tế ngày 09/11/2026, vai trò TV1–TV5, công nghệ ASP.NET Core/ReactJS/SQL Server, quy tắc Git/AI và mốc thời gian S1.
- Kiểm chứng: Đối chiếu thành phần tham dự và phân công với đề cương; kiểm tra file `docs/bien-ban-hop-01.md` trong Git.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Biên bản họp chỉ đáng tin khi nội dung được người chủ trì và thư ký đối chiếu lại, không để AI ghi thay kết quả quyết nghị chưa xảy ra.

### [AI-TV1-05] Biên bản họp giữa Sprint và tổng hợp Mốc 1

- Ngày / Người dùng: 2026-11-16 / Lê Đức Tiến — TV1.
- Công cụ: AI hỗ trợ soạn tài liệu; Git.
- Giai đoạn: Quản lý dự án | Mốc 1.
- Thẻ / Nhánh / Commit: `[DOC] Biên bản họp 02`, `[DOC] Mốc 1` / `25aa006 docs: bien ban hop 02`, `68fff3f docs: moc-1.md`.
- Mục đích: Viết biên bản họp 02, tổng hợp tiến độ, chuẩn API/CSDL, rủi ro, kịch bản trình bày Mốc 1 và nội dung bảo vệ.
- Prompt chính: Yêu cầu tổng hợp tiến độ từng thành viên, thống nhất REST/JWT/CSDL, lên kế hoạch đến Mốc 1 và phân công phần trình bày.
- Kết quả AI: Bản nháp biên bản và báo cáo Mốc 1 theo trạng thái Sprint S1.
- Đã chỉnh sửa: Bổ sung công việc TV1 đã hoàn thành, chuẩn tên nhánh/commit, dữ liệu thật trong repo và thời lượng phần trình bày từng thành viên; loại bỏ giả định chưa được xác minh.
- Kiểm chứng: Đọc lại `docs/bien-ban-hop-02.md` và `docs/moc-1.md`; đối chiếu trạng thái migration, seed, wireframe và các PR có trong lịch sử Git.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Báo cáo tiến độ phải lấy trạng thái code/commit/Git làm minh chứng; trạng thái Trello phải được thành viên xác nhận thay vì viết theo kế hoạch.

### [AI-TV1-06] Đồng bộ ảnh wireframe hiện trạng

- Ngày / Người dùng: 2026-11-19 / Lê Đức Tiến — TV1.
- Công cụ: Git và công cụ AI hỗ trợ đồng bộ tài liệu giao diện.
- Giai đoạn: Tài liệu giao diện | Tích hợp Git.
- Thẻ / Nhánh / Commit: `[DOC] Wireframe` / `1c93bc0` và `5d255e5` trong chuỗi cập nhật wireframe.
- Mục đích: Cập nhật ảnh wireframe theo giao diện hiện tại, đồng thời giữ thay đổi tài liệu riêng khỏi các thay đổi mã nguồn của nhánh chức năng.
- Prompt chính: Yêu cầu cập nhật hình chụp wireframe các trang chủ, danh sách/tìm kiếm, giỏ hàng, đặt hàng, chi tiết và quản trị.
- Kết quả AI: Hỗ trợ xác định danh sách ảnh cần thay đổi và cách ghi nhận nhật ký TV3 khi tệp AI log của TV3 nằm trong cùng commit tài liệu.
- Đã chỉnh sửa: Chỉ giữ các ảnh wireframe mới; kiểm tra ảnh không chứa nội dung bí mật và giữ nguyên cấu hình local/các thay đổi develop không thuộc task.
- Kiểm chứng: Đối chiếu tên và nội dung ảnh trong `docs/wireframes/` với routing/giao diện thật; kiểm tra `git diff --stat`, trạng thái working tree và commit history.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Tệp tài liệu dạng nhị phân cần xem trực tiếp trên trình duyệt hoặc công cụ preview; không nên chỉ tin mô tả tên file từ AI.

### [AI-TV1-07] Hồ sơ cá nhân và đổi mật khẩu (TM-08)

- Ngày / Người dùng: 2026-11-19 / Lê Đức Tiến — TV1.
- Công cụ: Codex (OpenAI), ASP.NET Core, EF Core, SQL Server, ReactJS và Git.
- Giai đoạn: Backend | Frontend | CSDL | Kiểm thử.
- Thẻ / Nhánh / Commit: `[TM-08] Hồ sơ cá nhân + đổi mật khẩu` / `feature/TM08-ho-so` / `abf9795 ho so khach hang`.
- Mục đích: Cho phép khách hàng xem/cập nhật họ tên, điện thoại, địa chỉ và đổi mật khẩu bằng mật khẩu hiện tại.
- Prompt chính: Yêu cầu triển khai TM-08 theo dự án thật, gồm API bảo vệ bằng `[Authorize]`, migration bổ sung `address`, DTO validation tiếng Việt và giao diện `/ho-so`.
- Kết quả AI: Đề xuất bổ sung `Address` cho `User`, migration `AddUserAddress`, endpoint lấy/cập nhật hồ sơ, endpoint đổi mật khẩu và trang React hiển thị hai form riêng.
- Đã chỉnh sửa: Chuẩn hóa số điện thoại theo mẫu Việt Nam, yêu cầu họ tên 2–100 ký tự, địa chỉ tối đa 255 ký tự và mật khẩu mới tối thiểu 8 ký tự; đổi mật khẩu bằng BCrypt và yêu cầu nhập lại mật khẩu mới.
- Kiểm chứng: Đối chiếu DTO/controller/service thực tế; kiểm tra endpoint cần JWT; kiểm tra cập nhật hồ sơ không cho thay email/role; kiểm tra thay đổi mật khẩu với tài khoản hợp lệ và trường hợp sai mật khẩu cũ.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Validation phải kiểm tra đồng thời ở backend và frontend; thông tin nhạy cảm phải lấy `userId` từ claim JWT thay vì nhận ID từ request; mật khẩu chỉ lưu dạng BCrypt hash.

### [AI-TV1-08] Biên bản họp 04 và kịch bản demo Mốc 2

- Ngày / Người dùng: 2026-11-21 / Lê Đức Tiến — TV1.
- Công cụ: AI hỗ trợ soạn tài liệu; Git.
- Giai đoạn: Quản lý Sprint S3 | Họp tiến độ | Chuẩn bị demo.
- Thẻ / Nhánh / Commit: `[DOC] Biên bản họp 04` / `8083cbe docs: bien ban hop so 04`, `f9f254c docs: bien ban hop so 04`.
- Mục đích: Ghi nội dung họp 18/11/2026, tiến độ từng thành viên, luồng kiểm tra trên `develop`, rủi ro và kịch bản demo khoảng 10 phút.
- Prompt chính: Yêu cầu tạo biên bản họp giữa Sprint S3, kịch bản 9 bước demo Mốc 2 và checklist công việc còn lại.
- Kết quả AI: Bản nháp đầy đủ mục tiêu họp, bảng tiến độ, checklist chất lượng, rủi ro và bảng phân công người thao tác.
- Đã chỉnh sửa: Chốt vai trò TV1 cho TM-08/TM-14, xác nhận TV1 chủ trì/ghi biên bản, phân demo TM-13/TM-14 cho TV5/TV1 và không ghi trạng thái đã hoàn thành khi còn ô chờ xác nhận.
- Kiểm chứng: Đối chiếu `docs/bien-ban-hop-04.md` với `docs/moc-2.md`, board Trello và trạng thái các chức năng thực tế trong repo.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Kịch bản demo phải theo thứ tự phụ thuộc dữ liệu và có phương án dự phòng khi chức năng chưa merge.

### [AI-TV1-09] Tổng hợp báo cáo Mốc 2

- Ngày / Người dùng: 2026-11-21 / Lê Đức Tiến — TV1.
- Công cụ: AI hỗ trợ tổng hợp tài liệu; Git.
- Giai đoạn: Quản lý dự án | Báo cáo Mốc 2.
- Thẻ / Nhánh / Commit: `[DOC] Mốc 2` / `ab91904 docs: moc-2`.
- Mục đích: Tổng hợp mục tiêu Sprint S3, tiến độ 12 chức năng, rủi ro trễ, kịch bản 10 phút, minh chứng quản lý và checklist trước demo.
- Prompt chính: Yêu cầu lập báo cáo Mốc 2 bằng số liệu thực tế và đường găng đạt tối thiểu 9/12 chức năng.
- Kết quả AI: Bản nháp bảng tiến độ, tổng hợp đã merge/đang làm/chưa làm, rủi ro và checklist môi trường/dữ liệu demo.
- Đã chỉnh sửa: Ghi rõ `v0.5` chỉ gắn sau khi Mốc 2 được duyệt; không kết luận ≥9/12 đã đạt nếu dữ liệu lúc lập chưa đủ; giữ khoảng thời gian chuẩn bị và kiểm tra cuối ngày cho TV1.
- Kiểm chứng: Đối chiếu số liệu trong `docs/moc-2.md` với commit/PR/thẻ thực tế; kiểm tra ngày lập, nhánh `develop`, tài khoản demo và checklist repo sạch.
- Tỷ lệ AI còn giữ lại: Chưa ghi nhận tỷ lệ giữ lại chính thức.
- Điều học được: Báo cáo tiến độ cần ghi rõ trạng thái tại thời điểm chốt và không lẫn trộn kế hoạch tương lai với kết quả đã merge.

### [AI-TM14-01] Quản lý người dùng và commit TM-14

- Ngày: 2026-11-18 / Lê Đức Tiến — TV1.
- Công cụ: Codex (OpenAI), .NET SDK, Entity Framework Core, SQL Server, Node.js/npm, Chrome headless và Git.
- Giai đoạn: Backend | Frontend | CSDL | Kiểm thử | Tài liệu | Git.
- Phạm vi: TM-14 — danh sách người dùng, tìm kiếm theo email, khóa/mở khóa tài khoản; tài khoản bị khóa không đăng nhập được.
- Nhánh / Commit: `feature/TM-14-quan-ly-nguoi-dung`, tạo từ `develop` tại `0d40526`; commit `b4622af feat(TM-14): them quan ly nguoi dung`.
- Thực hiện:
  - Thêm API quản lý người dùng dành cho admin, tìm kiếm email không phân biệt hoa/thường, phân trang và validation.
  - Thêm `users.is_active` và migration `AddUserAccountStatus`; bảo toàn trạng thái khóa của dữ liệu cũ bằng `role = locked`.
  - Giữ vai trò khi khóa/mở khóa; chặn đăng nhập, chặn JWT của tài khoản bị khóa và chặn admin tự khóa chính mình.
  - Thêm `/admin/nguoi-dung`, menu điều hướng, tìm kiếm, trạng thái, thao tác khóa/mở khóa, lỗi/thử lại và phân trang.
  - Bổ sung unit test, tài liệu API, mô tả CSDL và ca kiểm thử TM-14.
- Đã kiểm chứng:
  - 104/104 backend test đạt trong cấu hình kiểm thử TM-14; 47/47 frontend test đạt; typecheck/build thành công.
  - Backend build và migration model đạt; không còn thay đổi model thiếu migration.
  - Kiểm tra API/SQL Server tách riêng phân quyền, tìm kiếm, phân trang, validation, tự khóa, khóa/chặn phiên cũ, mở khóa và đăng xuất.
  - Kiểm tra migration trên SQL Server tạm: tài khoản thường hoạt động, tài khoản khóa cũ giữ khóa và tài khoản mới hoạt động.
  - Chrome kiểm tra tìm kiếm, trạng thái rỗng, khóa/đăng nhập bị từ chối, mở khóa/đăng nhập lại, phân trang, lỗi/thử lại và responsive 320/360/768/1024/1366 px.
- Bảo toàn dữ liệu: Không commit cấu hình Development riêng, script/ảnh/build kiểm thử nằm trong thư mục Git bỏ qua; CSDL và máy chủ thử nghiệm được dọn sau kiểm tra.
- Git: Được yêu cầu commit/push riêng TM-14; không push `develop`, không force-push hoặc merge trong phiên này.
- Tỷ lệ mã AI: Mã mới/chỉnh sửa TM-14 do Codex đề xuất/chỉnh sửa; người dùng chưa đánh giá tỷ lệ giữ lại.
- Điều cần tự kiểm tra: Phân biệt vai trò và trạng thái khóa; lý do kiểm tra tài khoản khi xác thực JWT; cách tìm kiếm/đếm trước khi phân trang.
- Trailer commit: `AI-assisted: Codex (OpenAI) [AI-TM14-01]`.


