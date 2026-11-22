### [AI-01] Đối chiếu .gitignore (Visual Studio) và bổ sung .env cho repo TECHSTORE
- Ngày / Người dùng: 2026-11-12 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Tài liệu
- Task / Commit / PR: [DOC] Quy tắc Git / docs: quy tac git va mau PR / [PR #1]
- Mục đích: Kiểm tra .gitignore mẫu VisualStudio đã đủ để không đẩy bin/, obj/, .vs/ và file bí mật lên GitHub chưa, và xác định mục cần bổ sung.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): [dán câu hỏi thật hoặc link chia sẻ]
- Kết quả AI trả về (tóm tắt): AI giải thích các nhóm mục chính của .gitignore và gợi ý thêm .env; kèm cách kiểm tra bằng git check-ignore và cách gỡ file đã lỡ commit bằng git rm --cached.
- Đánh giá: Đúng một phần. Gợi ý thêm .env hợp lý, nhưng AI chưa nêu appsettings.Development.json, nơi nhóm có thể đặt chuỗi kết nối.
- Đã chỉnh sửa gì: Tự mở .gitignore, đối chiếu với VisualStudio.gitignore trên github/gitignore, chỉ bổ sung dòng .env; chuyển việc ignore appsettings.Development.json cho TV2 quyết định.
- Cách kiểm chứng: [Chạy `git check-ignore .env` in ra ".env"; build trong Visual Studio rồi `git status` thấy bin/, obj/, .vs/ không hiện]
- Tỷ lệ mã AI còn giữ lại (ước lượng): 15%
- Điều học được: Mẫu .gitignore có sẵn chưa đủ, phải tự kiểm tra theo cách cấu hình riêng của dự án; .gitignore không có tác dụng với file đã commit từ trước nên phải gỡ bằng git rm --cached.

### [AI-02] Mẫu bảng test case TM-05 và khung mục Cài đặt README
- Ngày / Người dùng: [2026-11-16] / Lê Khang
- Công cụ: Claude
- Giai đoạn: Kiểm thử
- Task / Commit / PR: [TEST] Mẫu test case / docs: mau test case / [PR #4]
- Mục đích: Có bảng test case đúng cột theo hướng dẫn Ngày 2 và khung phần Cài đặt để kiểm tra README trên máy sạch.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): [dán câu hỏi thật hoặc link chia sẻ]
- Kết quả AI trả về (tóm tắt): Bảng test case 6 cột (ID, Mã chức năng, Bước thực hiện, Dữ liệu, Kết quả mong đợi, Kết quả thực tế) với 5 test case TM-05 (thêm hợp lệ, chưa đăng nhập, thêm trùng sản phẩm, vượt tồn kho, sửa số lượng và xóa); mục Cài đặt README mẫu.
- Đánh giá: Đúng một phần. [Bảng đúng cột và khớp tiêu chí chấp nhận TM-05; mục Cài đặt AI viết theo giả định MVC/Razor, LocalDB, không khớp dự án thật]
- Đã chỉnh sửa gì: [Đối chiếu từng test với tiêu chí TM-05 trong đặc tả; sửa bước cài đặt theo dự án thật sau khi clone repo vào thư mục mới]
- Cách kiểm chứng: [Clone repo vào thư mục mới, làm theo README, ghi lại bước thiếu và sửa; đối chiếu 5 test với tiêu chí chấp nhận TM-05]
- Tỷ lệ mã AI còn giữ lại (ước lượng): 40%
- Điều học được: AI viết theo giả định chung nên phải đối chiếu với dự án thật; test case phải bám đúng tiêu chí chấp nhận trong đặc tả.

### [AI-03] Checklist review đăng ký, migration và test case TM-04
- Ngày / Người dùng: 2026-11-16 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Kiểm thử
- Task / Commit / PR: [TEST] Kiểm tra môi trường / [mã commit] / [PR #23]
- Mục đích: Có checklist để review PR đăng ký (TM-04) của TV2 và PR migration của TV4, và viết test case TM-04.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): [dán câu hỏi thật hoặc link chia sẻ]
- Kết quả AI trả về (tóm tắt): Checklist (băm mật khẩu, không log mật khẩu, kiểm tra email trùng, mật khẩu tối thiểu 8 ký tự, khóa bí mật), câu SQL kiểm tra float/decimal, khóa ngoại và số bản ghi seed, và 7 test case TM-04. Sau khi gửi mã nguồn, AI chỉ ra mật khẩu tối thiểu 6 ký tự (đặc tả yêu cầu 8), khóa JWT ghi cứng trong mã, vai trò viết lẫn hoa thường.
- Đánh giá: Đúng một phần. [Mục CSRF AI đưa ra không áp dụng vì dự án là Web API dùng JWT; các lỗi 6 ký tự và khóa JWT ghi cứng tôi đã tự mở file xác nhận đúng]
- Đã chỉnh sửa gì: [Bỏ mục CSRF; viết lại test case theo thao tác gọi API; chỉ nêu lỗi tôi đã tự xác nhận trong RegisterRequestDto.cs và AuthService.cs]
- Cách kiểm chứng: [Mở RegisterRequestDto.cs, AuthService.cs, Program.cs; đối chiếu đặc tả TM-04; chạy câu SQL kiểm tra trên CSDL trống]
- Tỷ lệ mã AI còn giữ lại (ước lượng): 40%
- Điều học được: Checklist chung phải điều chỉnh theo kiến trúc thật (Web API/JWT khác MVC); kết luận của AI về mã chỉ dùng khi tự mở đúng file xác nhận.

### [AI-04] Cấu trúc thư mục và sửa README theo mã thật
- Ngày / Người dùng: 2026-11-16 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Tài liệu
- Task / Commit / PR: [DOC] Kiểm tra repo Mốc 1 / docs: cau truc thu muc va test case TM-04 / [PR #23]
- Mục đích: Viết docs/cau-truc-thu-muc.md khớp thư mục thật, sửa README và rà 5 file AI log.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): [dán câu hỏi thật hoặc link chia sẻ]
- Kết quả AI trả về (tóm tắt): Bản nháp cau-truc-thu-muc.md theo cấu trúc BackendApi/frontend/docs, các mục README cần sửa (công nghệ, yêu cầu cài đặt, lệnh migration và seed, tài khoản demo), lệnh grep đếm mục AI log.
- Đánh giá: Đúng một phần. [Bản đầu AI viết theo MVC/Razor; sau khi gửi mã nguồn thì viết lại theo Web API và frontend React; phiên bản .NET phải tự đối chiếu với TargetFramework trong BackendApi.csproj]
- Đã chỉnh sửa gì: [Đối chiếu từng dòng với cây thư mục thật bằng `tree /F /A`; bỏ dòng thư mục chưa tồn tại; sửa phiên bản .NET và URL repo theo thực tế]
- Cách kiểm chứng: [Chạy `tree /F /A`; chạy `grep -c "^### \[AI-[0-9]" ai-logs/*.md`; clone sạch và làm theo README]
- Tỷ lệ mã AI còn giữ lại (ước lượng): 30%
- Điều học được: Tài liệu cấu trúc phải đối chiếu với repo thật chứ không dùng mẫu chung; README chỉ đáng tin khi đã chạy thử trên máy sạch.

### [AI-05] Khung giỏ hàng backend: CartController, CartService, CartRepository (TM-05)
- Ngày / Người dùng: 2026-11-17 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Lập trình
- Task / Commit / PR: [TM-05] Giỏ hàng / feat(TM-05): them san pham vao gio / PR #42
- Mục đích: Cài đặt chức năng thêm sản phẩm vào giỏ (tạo hoặc cộng dồn, không vượt tồn kho) theo kiến trúc 3 lớp Controller – Service – Repository của nhóm.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại):
- Kết quả AI trả về (tóm tắt): Các DTO giỏ hàng, ICartRepository/CartRepository (đọc giỏ kèm sản phẩm, tìm dòng theo người dùng và sản phẩm), ICartService/CartService (kiểm tra sản phẩm đang bán, cộng dồn số lượng, so với tồn kho, tính tổng tiền), CartController với 4 endpoint dưới /api/cart, và hai dòng đăng ký dịch vụ trong Program.cs.
- Đánh giá: Đúng một phần. Cấu trúc đúng với 3 lớp và đúng tiêu chí chấp nhận TM-05, nhưng AI không thể biên dịch hay chạy mã nên không bảo đảm khớp với dự án (tên DbSet, namespace, constructor). Tôi phải tự build và chạy thử để xác nhận.
- Đã chỉnh sửa gì: Tự chạy `dotnet build` và đối chiếu với AppDbContext, CartItem, Product thật của nhóm; giữ cấu trúc 3 lớp; chỉnh thông báo lỗi dùng từ "sản phẩm" cho phù hợp cửa hàng đồ điện tử.
- Cách kiểm chứng: `dotnet build` thành công 0 lỗi; chạy API và gọi bằng BackendApi.http với tài khoản khachhang01: thêm hợp lệ (200), thêm cùng sản phẩm hai lần (một dòng, cộng dồn), thêm vượt tồn kho (400 kèm thông báo), thêm không có token (401); kiểm tra bảng cart_items bằng SELECT thấy dữ liệu được lưu; chạy `dotnet test BackendApi.Tests` test cũ vẫn xanh; đối chiếu tiêu chí chấp nhận TM-05 trong đặc tả.
- Tỷ lệ mã AI còn giữ lại (ước lượng): 70%
- Điều học được: Kiểm tra tồn kho phải thực hiện ở tầng Service trên máy chủ, không tin số lượng từ giao diện; khi thêm cùng một sản phẩm phải cộng với số lượng đang có trong giỏ rồi mới so với tồn kho.

### [AI-06] Tìm nguyên nhân thêm sản phẩm nhưng giỏ hàng không hiện
- Ngày / Người dùng: 2026-11-17 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Lập trình
- Task / Commit / PR: [TM-05] Giỏ hàng / feat(TM-05): sua so luong xoa tong tien / PR #52
- Mục đích: Kết nối API vào giỏ hàng, tìm vì sao bấm "Thêm vào giỏ" ở trang chi tiết nhưng trang /gio-hang không hiện sản phẩm.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): Kiểm tra xem nguyên nhân gì khiến cho giao diện chưa hiện sản phẩm khi thêm giỏ hàng
- Kết quả AI trả về (tóm tắt): ProductDetailPage ghi vào giỏ minh họa (usePreviewCart, sessionStorage) trong khi CartPage đọc giỏ từ API /api/cart (useServerCart), nên hai bên không thấy dữ liệu của nhau. Ngoài ra ID sản phẩm mock dạng chữ không khớp ID số trong CSDL, và backend lúc đó chưa có API sản phẩm công khai.
- Đánh giá: Đúng — đối chiếu mã thấy đúng hai nguồn dữ liệu khác nhau.
- Đã chỉnh sửa gì: Đổi nút thêm vào giỏ sang gọi API thật (useAddToCart), CartPage dùng useServerCart nối /api/cart, thêm kiểm tra tồn kho ở giao diện. Phần mã tự viết/chỉnh: [liệt kê].
- Cách kiểm chứng: Đăng nhập khách hàng → thêm sản phẩm → mở /gio-hang thấy dòng sản phẩm; tăng/giảm/xóa và kiểm tra bảng cart_items trong SQL Server; thử nhập số lượng vượt tồn kho; số trên header cập nhật theo.
- Tỷ lệ mã AI còn giữ lại (ước lượng): 40%
- Điều học được: Khi dữ liệu không hiện, kiểm tra trước xem các trang có đọc cùng một nguồn dữ liệu không; mã preview của người khác chỉ cần đổi nơi lưu dữ liệu, giữ nguyên giao diện.

### [AI-07] Đơn hàng của tôi, hủy đơn và chặn xem đơn người khác (TM-07)
- Ngày / Người dùng: 2026-11-18 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Lập trình
- Task / Commit / PR: [TM-07] Đơn hàng của tôi / feat(TM-07): don hang cua toi, feat(TM-07): trang don hang cua toi va huy don / PR #54
- Mục đích: Xem danh sách, chi tiết đơn của chính mình, hủy đơn chờ xác nhận có hoàn tồn kho, và chặn xem đơn của người khác.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): "Đã xong ngày 7 tiếp tục ngày 8 cần làm gì?"
- Kết quả AI trả về (tóm tắt): MyOrderService, MyOrdersController, hủy đơn trong transaction (đổi trạng thái nguyên tử rồi hoàn kho bằng ExecuteUpdateAsync), hàm OrderStatus.Normalize, các trang danh sách và chi tiết đơn.
- Đánh giá: Đúng một phần. Khi đọc mã, AI phát hiện OrderService ghi trạng thái "Chờ xác nhận" còn dữ liệu seed dùng "pending", nên phải thêm hàm chuẩn hóa; AI không chạy được mã nên phải tự build và thử.
- Cách kiểm chứng: dotnet run → npm run dev → Đăng nhập tài khoản → URL: /don-hang-cua-toi. Đơn chờ xác nhận ở khachhang01 có thể hủy khi ấn xem chi tiết, khachhang02 không thể thấy đơn của khachhang01 khi tìm id trên URL, đơn đã xác nhận của khachhang03 không còn nút hủy khi ấn xem chi tiết
- Tỷ lệ mã AI còn giữ lại (ước lượng): 40%
- Điều học được: Đưa điều kiện chủ sở hữu vào chính truy vấn an toàn hơn lấy đơn ra rồi mới so sánh; thao tác hủy phải nguyên tử để không hoàn kho hai lần.

### [AI-08] Máy trạng thái đơn hàng và trang quản lý đơn hàng admin (TM-13)
- Ngày / Người dùng: 2026-11-19 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Lập trình
- Task / Commit / PR: [TM-13] Quản lý đơn hàng / feat(TM-13): chuyen trang thai don, test(TM-13): test chuyen trang thai don, feat(TM-13): giao dien quan ly don hang admin,  / PR #57
- Mục đích: Lọc đơn theo trạng thái và chuyển trạng thái không đi ngược, hủy đơn có hoàn tồn kho, nối vào trang admin đơn hàng có sẵn.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): Tiếp tục ngày 9.
- Kết quả AI trả về (tóm tắt): AdminOrderService với bảng chuyển trạng thái hợp lệ (Dictionary), đổi trạng thái nguyên tử bằng ExecuteUpdateAsync, hoàn tồn kho khi hủy trong transaction, AdminOrdersController phân quyền admin, thay dữ liệu giả trong AdminOrdersPage bằng API, 5 unit test.
- Đánh giá: Đúng một phần. Đặc tả chỉ có 4 trạng thái còn seed có thêm "confirmed" và OrderService ghi "Chờ xác nhận", nên máy trạng thái phải xử lý cả ba trường hợp; AI không chạy được mã nên tôi phải tự build và thử.
- Cách kiểm chứng: dotnet test; thử chuyển pending → completed bị 400; completed → shipping bị 400; hủy đơn đang giao rồi SELECT tồn kho; gọi API bằng token khách hàng được 403
- Tỷ lệ mã AI còn giữ lại (ước lượng): 30%
- Điều học được: Máy trạng thái nên khai báo thành bảng dữ liệu để dễ kiểm chứng; đổi trạng thái bằng một câu cập nhật có điều kiện để hai thao tác đồng thời không làm hoàn kho hai lần.

### [AI-09] Unit test CartService và bảng test case 12 chức năng
- Ngày / Người dùng: 2026-11-23 / Lê Khang
- Công cụ: Claude
- Giai đoạn: Kiểm thử
- Task / Commit / PR: [TEST] Unit test / test(TM-05): unit test CartService / PR #75
- Mục đích: Có unit test cho tầng Service giỏ hàng và bảng test case đủ 12 chức năng cho Mốc 2.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): "Tiếp tục ngày 10".
- Kết quả AI trả về (tóm tắt): CartServiceTests (7 test) theo cách dựng SQLite in-memory và TestAppDbContext của project test; bảng test case TM-04 và các chức năng còn lại; nội dung retrospective, phiếu đánh giá chéo.
- Đánh giá: Đúng một phần. Test case phải viết theo đặc tả và thông báo thật trong mã; AI không chạy được mã nên các dòng TM-06, TM-08, TM-14 chỉ là dự kiến, tôi phải tự chạy và sửa.
- Cách kiểm chứng: `dotnet test BackendApi.Tests` xanh; cố tình đổi điều kiện kiểm tra tồn kho thì test VuotTonKho báo đỏ; chạy thử tay các dòng test case và điền cột "Kết quả thực tế"
- Tỷ lệ mã AI còn giữ lại (ước lượng): 40%
- Điều học được: Test phải dùng cùng cách dựng CSDL với project hiện có; test case chỉ có giá trị khi đã chạy thật với hệ thống của nhóm.