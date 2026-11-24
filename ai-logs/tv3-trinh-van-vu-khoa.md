# Nhật ký AI — TV3 Trịnh Văn Vũ Khoa

### [AI-01] Thiết kế wireframe TECHSTORE trên Figma

- Ngày / Người dùng: Chưa cung cấp ngày sử dụng / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), cùng công cụ/model đang dùng ở lần [AI-02], theo xác nhận của người dùng; chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Thiết kế.
- Task / Commit / PR: Thẻ `[DOC] Wireframe` / Chưa xác nhận commit tương ứng với lần dùng AI này / Chưa cung cấp PR tương ứng.
- Mục đích: Dùng AI hỗ trợ vẽ giao diện Figma cho TECHSTORE, thống nhất bố cục các màn hình và các thành phần chung trước khi lập trình frontend.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại): Chưa cung cấp prompt gốc hoặc link chia sẻ hội thoại của lần đầu. Nội dung được người dùng xác nhận là dùng AI của OpenAI để vẽ giao diện Figma TECHSTORE.
- Kết quả AI trả về (tóm tắt): Bản thiết kế [TechStore — Wireframe trên Figma](https://www.figma.com/design/lh8r41nY9CvxhOnWlENJXQ/TechStore-Wireframe?node-id=0-1), được người dùng cung cấp thêm qua bản xuất `TechStore — Wireframe.pdf`. PDF có 6 màn hình: Trang chủ, Danh sách / tìm kiếm, Chi tiết sản phẩm, Giỏ hàng, Đặt hàng và Quản trị đơn hàng; có chú thích thành phần và hành vi giao diện.
- Đánh giá: Đúng về phạm vi bản thiết kế được cung cấp: đủ 6 màn hình, các trang cửa hàng có header, menu danh mục và footer nhất quán. Ảnh, giá, đánh giá và số lượng bán là dữ liệu minh họa; bản wireframe chưa chứng minh chức năng nghiệp vụ chạy được.
- Đã chỉnh sửa gì: Chưa có thông tin về các chỉnh sửa thủ công của người dùng sau lần AI vẽ Figma; cần bổ sung khi có lịch sử hoặc xác nhận cụ thể.
- Cách kiểm chứng: Đối chiếu 6 trang trong bản PDF người dùng cung cấp với phần phân công TV3 trong `Ngay02_Thu3_Tuan1_01_ThuongMaiDienTu.pdf`; kiểm tra bố cục, thành phần chung và chú thích của từng màn hình. Việc đối chiếu được thực hiện khi tiếp nhận bản PDF ở lần [AI-02].
- Tỷ lệ mã AI còn giữ lại (ước lượng): Không áp dụng cho mã ứng dụng vì đầu ra được ghi nhận ở lần này là thiết kế wireframe. Chưa có số liệu để ước lượng tỷ lệ phần thiết kế AI được giữ lại.
- Điều học được: Cách mô tả yêu cầu giao diện cho AI; phân chia màn hình và thành phần dùng chung; dùng wireframe có chú thích để trao đổi bố cục và làm căn cứ khi lập trình.

### [AI-02] Dựng layout chung responsive và trang mẫu TECHSTORE

- Ngày / Người dùng: 2026-11-12 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI); chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Lập trình | Kiểm thử | Tài liệu.
- Task / Commit / PR: Thẻ `[FE] Layout chung`, nhiệm vụ 2 và 3 của TV3, nhánh `feature/layout` tạo từ `origin/develop` tại `61b5b18` / Commit `feat: layout chung header footer` (chứa mục nhật ký này) / Chưa mở PR.
- Mục đích: Dựng layout chung gồm header (logo, tìm kiếm, tài khoản, giỏ hàng), menu danh mục và footer; responsive cơ bản; tạo trang mẫu để nhóm tái sử dụng, bám theo bản PDF xuất từ Figma.
- Prompt chính (nguyên văn hoặc link chia sẻ hội thoại):

  > tôi làm TV3 lập trình front end m hãy giúp t thực hiện công việc số 2 và 3 lưu ý dự án có nhiều nhánh khác nhau và không làm ngoài yêu cầu của tv3

  Người dùng bổ sung liên kết Figma ở [AI-01] và tệp `TechStore — Wireframe.pdf` làm mẫu giao diện.

- Kết quả AI trả về (tóm tắt): Tạo frontend React + Tailwind chạy độc lập bằng Vite trong `frontend/`; tách `StoreLayout`, `Header`, `SearchForm`, `CategoryMenu`, `Footer`; tạo `LayoutSamplePage` theo Trang chủ trong PDF và `IntegrationPreviewPage` để kiểm tra điểm đến của các liên kết. Có cấu hình đường dẫn/danh mục dùng chung và hướng dẫn chạy, tái sử dụng tại `frontend/README.md`.
- Đánh giá: Đúng yêu cầu của nhiệm vụ 2 và 3: layout dùng lại được, có trang mẫu, build thành công và hiển thị được ở 360 px. Các liên kết tìm kiếm, danh mục, tài khoản, giỏ hàng và footer điều hướng được. Dữ liệu là minh họa; tìm kiếm mới chuyển từ khóa qua URL, các trang chức năng thật và API/CSDL chưa được tích hợp theo phạm vi công việc.
- Đã chỉnh sửa gì: Trong quá trình rà soát đầu ra AI, đã căn lại khoảng cách banner, danh mục, sản phẩm và footer theo PDF; điều chỉnh menu đóng/mở, vị trí ô tìm kiếm và vùng bấm trên mobile; bổ sung favicon để sửa lỗi tài nguyên 404. Tách nội dung trang khỏi layout và gom đường dẫn/danh mục vào cấu hình dùng chung.
- Cách kiểm chứng: Chạy `npm run build` thành công; bản preview trả HTTP 200. Dùng Chrome headless kiểm tra ở 320, 360, 390, 640, 768, 1024, 1240 và 1440 px, không tràn ngang. Kiểm tra tìm kiếm tiếng Việt/ký tự đặc biệt, tìm kiếm trống, menu danh mục và trạng thái đang chọn, tải lại URL, liên kết tài khoản/giỏ hàng/yêu thích, banner/thẻ sản phẩm/footer, trang không tồn tại, menu mobile và liên kết bỏ qua điều hướng bằng bàn phím. Không có lỗi console/tài nguyên. Đã đối chiếu ảnh chụp desktop/mobile với Trang chủ trong PDF trong lần kiểm tra; các tệp ảnh chụp này hiện không có trong working tree.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Khoảng 100% phần mã mới của layout và trang mẫu trong `frontend/` do AI tạo và chỉnh sửa trong phiên làm việc này.
- Điều học được: Cách tách component layout để dùng qua `children` hoặc `Outlet`; tổ chức đường dẫn chung; giữ trạng thái tìm kiếm/danh mục trên URL; xử lý responsive và kiểm tra giao diện ở 360 px; làm việc trên nhánh riêng để thuận tiện tích hợp với các thành viên.

### [AI-03] Trang chủ TM-01 với dữ liệu giả và thẻ sản phẩm dùng lại

- Ngày / Người dùng: 2026-11-12 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI); chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Lập trình | Kiểm tra giao diện | Hướng dẫn sử dụng component.
- Task / Commit / PR: `[TM-01] Trang chủ`, phần TV3 của `Ngay03_Thu4_Tuan1_01_ThuongMaiDienTu.pdf`; nhánh `feature/TM-01-trang-chu` tạo từ `develop` tại `331130c` / Commit `feat(TM-01): trang chu du lieu gia` (chứa mục nhật ký này), theo yêu cầu commit/push của người dùng / Chưa mở PR.
- Mục đích: Dựng trang chủ tĩnh trên layout có sẵn, hiển thị sản phẩm mới và sản phẩm theo danh mục bằng dữ liệu giả; tạo thẻ sản phẩm dùng lại cho TM-02, TM-03; kiểm tra 360 px và 1366 px. Giữ đề tài đồ điện tử của nhóm thay cho ví dụ bán sách trong PDF.
- Prompt chính: Người dùng yêu cầu thực hiện phần công việc có code của TV3 trong tài liệu, không làm phần của thành viên khác. Sau câu hỏi làm rõ, người dùng xác nhận: “bạn cứ làm theo yêu cầu tài liệu mà tôi gửi còn ảnh thì tôi muốn cung cấp thêm thông tin cho bạn thôi”. Phạm vi lần này là công việc ngày 3, không triển khai thêm TM-02/TM-03.
- Kết quả AI trả về: Thay `LayoutSamplePage` bằng `HomePage`; tạo `ProductCard` (ảnh, tên, giá VND, liên kết chi tiết, ảnh thay thế khi lỗi), `ProductSection`, 20 sản phẩm giả thuộc 5 danh mục và 5 hình SVG minh họa theo loại sản phẩm. Trang chủ có 4 sản phẩm mới sắp theo ngày tạo và 5 khối danh mục, mỗi khối 4 sản phẩm. Cập nhật CSS và `frontend/README.md` cho cách chạy, cấu trúc dữ liệu và cách tái sử dụng component.
- Đánh giá: Hoàn thành phần giao diện TM-01 theo tài liệu ngày 3; không sửa backend/CSDL hay triển khai nghiệp vụ của thành viên khác. TM-02/TM-03 vẫn điều hướng tới trang tạm của layout. Dữ liệu và ảnh chỉ dùng để minh họa.
- Đã chỉnh sửa gì: Tách dữ liệu khỏi component; dùng ảnh SVG cục bộ; giữ màu và bố cục của nhóm; bỏ đánh giá/số bán giả của trang mẫu; đưa số giỏ hàng về mặc định 0; căn giá ở cuối thẻ và cho tên dài xuống dòng.
- Cách kiểm chứng: `npm run build` thành công. Dùng Playwright có sẵn và Chrome headless kiểm tra bản production ở 360 px và 1366 px: chiều rộng tài liệu đúng chiều rộng viewport, không có phần tử nội dung tràn ngang; tương ứng 1 và 4 cột. Kiểm tra đủ sản phẩm mới/danh mục, ảnh tải được, định dạng giá VND, liên kết sản phẩm và danh mục, tải lại URL, menu mobile, bàn phím, URL tìm kiếm tiếng Việt và ảnh thay thế khi tải ảnh lỗi. Không có lỗi console/tài nguyên trong lượt kiểm tra thành công. Đã xem ảnh chụp desktop và khối sản phẩm mới mobile; ảnh và script kiểm tra lưu tạm tại `/private/tmp/techstore-tm01-qa*`, không kèm repository. `git diff --check` không báo lỗi.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Khoảng 100% phần mã mới và các chỉnh sửa của lần này do AI tạo/chỉnh sửa trong phiên; layout kế thừa được ghi nhận ở AI-02.
- Điều học được: Tách dữ liệu giả khỏi phần hiển thị; dùng chung thẻ sản phẩm giữa các màn hình; tạo các khối sản phẩm theo danh mục; kiểm tra responsive và điều hướng trong bản production.

### [AI-04] Giao diện đăng ký, đăng nhập TM-04 — công việc 1 ngày 4

- Ngày / Người dùng: 2026-11-12 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI); chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Lập trình | Kiểm tra giao diện | Tài liệu.
- Task / Commit / PR: `[TM-04]` phần giao diện; công việc **1** của TV3 trong `Ngay04_Thu5_Tuan1_01_ThuongMaiDienTu (1).pdf`; nhánh `feature/TM-04-giao-dien` tạo từ `develop` tại `ddae4e5` / Commit `feat(TM-04): giao dien dang ky dang nhap va dang xuat` (chứa mục nhật ký này), theo yêu cầu commit/push của người dùng / Chưa mở PR.
- Mục đích: Làm giao diện trang đăng ký, đăng nhập theo layout chung; hiển thị lỗi kiểm tra dữ liệu từ server. Đối chiếu hợp đồng API xác thực đã có của TV2, giữ đề tài đồ điện tử TECHSTORE.
- Prompt chính (nguyên văn):

  > tôi là front end lead TV3 bạn hãy dựa tài liệu hướng dẫn hãy thực hiện công việc một cho tôi

- Kết quả AI trả về: Thêm `/dang-ky`, `/dang-nhap` dùng `StoreLayout`; `AuthPage` xử lý form theo route; `AuthField` dùng chung label/input/lỗi/nút hiện mật khẩu. `authApi.js` gọi `/api/auth/register`, `/api/auth/login`, chuẩn hóa lỗi `ValidationProblemDetails` và `{ success, message, errors }`, hiển thị thông báo nghiệp vụ từ server. Thêm kiểm tra dữ liệu cơ bản, chống gửi trùng, hủy request khi đổi trang, timeout, thông báo lỗi mạng/server. Đăng ký thành công về đăng nhập và điền email; đăng nhập thành công lưu token/user trong `sessionStorage` rồi điều hướng theo hai đích nội bộ của API. Cấu hình Vite proxy `/api` tới cổng backend 5292; cập nhật hướng dẫn tích hợp ở `frontend/README.md`.
- Đánh giá: Đã hoàn thành giao diện và điểm nối API của công việc 1. Chưa kiểm chứng xác thực với BackendApi/CSDL thật; kết quả trình duyệt dưới đây dùng API giả lập theo DTO/controller hiện có. Công việc 2 (tên người dùng và đăng xuất trên header), giao diện quản trị và nhiệm vụ của thành viên khác không được triển khai trong lần này.
- Đã chỉnh sửa gì: Tái sử dụng layout/màu sắc có sẵn; map lỗi PascalCase/camelCase/tiền tố JSON về từng ô; giữ lỗi không có trường tương ứng trong phần thông báo chung; liên kết tóm tắt lỗi tới input và focus khi có lỗi; không lưu mật khẩu. Giới hạn URL điều hướng sau đăng nhập thành `/admin` hoặc `/` theo hợp đồng API. Backend/CSDL được giữ nguyên.
- Cách kiểm chứng: `npm run build` thành công. Chrome headless + Playwright chạy bản production đạt 23 nhóm kiểm tra: hai form ở 320, 360, 768, 1024, 1366 px không tràn ngang; label/autocomplete; điều hướng/tải lại URL; dữ liệu bắt buộc, email, mật khẩu, xác nhận và điện thoại; hiện/ẩn mật khẩu; focus/liên kết tới lỗi; lỗi ASP.NET ở từng ô và lỗi chung; hiển thị nội dung server như văn bản; dữ liệu gửi đúng DTO; email trùng, sai mật khẩu, tài khoản khóa; trạng thái chờ/chống gửi trùng; đăng ký thành công và điền email; lỗi mạng, 429, HTML 500, timeout, phản hồi 200 không phải JSON; đăng nhập thành công lưu phiên và chuyển URL nội bộ; bàn phím và reset trạng thái giữa hai route. Không có lỗi JavaScript chưa được xử lý trong lượt kiểm tra thành công. Đã xem ảnh desktop đăng nhập và mobile đăng ký; script/ảnh kiểm tra nằm tạm tại `/private/tmp/techstore-tm04-*`, không đưa vào repository.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Khoảng 100% mã mới và chỉnh sửa của lần này do AI tạo/chỉnh sửa trong phiên; layout dùng lại được ghi nhận ở các mục trước.
- Điều học được: Tách hiển thị lỗi form khỏi tầng gọi API; đọc lỗi tự động của `[ApiController]`; dùng label/autocomplete/ARIA và focus cho form; phân biệt kiểm tra giao diện bằng API giả lập với kiểm chứng xác thực/CSDL thật.

### [AI-05] Hiển thị tên người dùng và đăng xuất trên header — công việc 2 ngày 4

- Ngày / Người dùng: 2026-11-12 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI); chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Lập trình | Kiểm tra giao diện | Tài liệu.
- Task / Commit / PR: `[TM-04]` phần giao diện; công việc **2** của TV3 trong `Ngay04_Thu5_Tuan1_01_ThuongMaiDienTu (1).pdf`; tiếp tục nhánh `feature/TM-04-giao-dien` của công việc 1 / Commit `feat(TM-04): giao dien dang ky dang nhap va dang xuat` (chứa mục nhật ký này), theo yêu cầu commit/push của người dùng / Chưa mở PR.
- Mục đích: Header hiển thị tên người dùng và nút đăng xuất khi đã đăng nhập; nối API đăng xuất hiện có của TV2.
- Prompt chính (nguyên văn):

  > sao đó bạn hãy thực hiện tính năng thứ hai cho toi đi

- Kết quả AI trả về: Thêm `services/authSession.js` lưu và khôi phục `{ token, user }` từ `sessionStorage`, thông báo cập nhật qua `useSyncExternalStore`. Điều chỉnh `loginAccount` để header nhận trạng thái ngay sau đăng nhập. Header hiển thị lời chào/họ tên và nút đăng xuất trên cả desktop/mobile; tên dài được rút gọn khi thiếu chỗ. `logoutAccount` gửi `POST /api/auth/logout` kèm `Authorization: Bearer <token>`. Request thành công hoặc trả 401 sẽ xóa phiên và chuyển về trang chủ; lỗi mạng/server giữ phiên, báo lỗi và cho thử lại. Khóa nút trong lúc chờ để tránh gửi trùng. Cập nhật `frontend/README.md` cho cách dùng và kiểm tra.
- Đánh giá: Hoàn thành giao diện/điểm nối API của công việc 2, tiếp tục dùng hai form của công việc 1. Backend và CSDL được giữ nguyên. Kiểm tra trình duyệt dùng API giả lập theo controller/DTO hiện có; chưa chứng minh server thật đã thu hồi token hoặc xác thực đúng với CSDL.
- Đã chỉnh sửa gì: Dùng trạng thái phiên chung thay cho việc chỉ ghi `sessionStorage` mà header không biết thay đổi. Khôi phục an toàn khi dữ liệu phiên hỏng; không lưu mật khẩu. Cho tên/nút đăng xuất một hàng trong header để luôn thấy được trên mobile; không làm tràn layout khi tên dài. Thông báo lỗi có `role="alert"`, nhận focus; nút dùng được bằng Enter. Kiểm tra token trước khi xóa phiên để response đăng xuất cũ không làm mất phiên đăng nhập mới.
- Cách kiểm chứng: `npm run build` thành công; `git diff --check` không báo lỗi. Chrome headless + Playwright trên bản production đạt **17 nhóm kiểm tra mới**: header khách; đăng nhập bằng form cập nhật tên ngay; tải lại và chuyển route vẫn giữ tên; tên/nút ở 320, 360, 768, 1024, 1366 px không tràn ngang; tên dài; đăng xuất bằng bàn phím; đúng POST/Bearer token và không gửi body/mật khẩu; khóa nút/chống gửi trùng; xóa phiên/về trang chủ/tải lại vẫn là khách; lỗi mạng/server giữ phiên, focus lỗi và cho thử lại; retry thành công; 401 xóa phiên; JSON phiên hỏng/thiếu trường không gây lỗi; response đăng xuất cũ không xóa phiên mới. Không có lỗi JavaScript chưa được xử lý. Đã chạy lại **23 nhóm kiểm tra hai form** của AI-04, đều đạt. Đã xem ảnh header desktop/mobile; script và ảnh mới nằm tạm tại `/private/tmp/techstore-tm04-header-*`, không đưa vào repository.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Khoảng 100% phần mã mới/chỉnh sửa của lần này do AI tạo/chỉnh sửa trong phiên.
- Điều học được: Đồng bộ UI với dữ liệu phiên qua `useSyncExternalStore`; gửi Bearer token khi đăng xuất; phân biệt token hết hạn với lỗi kết nối; xử lý response cũ và giữ các thao tác header dùng được trên mobile.

### [AI-06] Khung trang danh sách TM-02 — công việc 2 ngày 5

- Ngày / Người dùng: 2026-11-13 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI); chưa ghi nhận tên phiên bản model cụ thể.
- Giai đoạn: Lập trình | Kiểm tra giao diện | Tài liệu.
- Task / Nhánh / Commit / PR: `[TM-02] Tìm kiếm, lọc`, công việc **2** của TV3 trong `Ngay05_Thu6_Tuan1_01_ThuongMaiDienTu.pdf` / `feature/TM-02-danh-sach`, tạo từ `origin/develop` tại `754341f` sau khi fetch / Commit `feat(TM-02): khung trang danh sach` (chứa mục nhật ký này), theo yêu cầu commit/push của người dùng; trailer `AI-assisted: Codex (OpenAI) [AI-06]` / Chưa mở PR.
- Mục đích: Tạo khung trang danh sách dùng component thẻ sản phẩm. Giữ đề tài đồ điện tử TECHSTORE thay cho ví dụ bán sách trong PDF; chỉ thực hiện phần việc số 2 của TV3 theo yêu cầu mới nhất.
- Prompt chính (nguyên văn):

  > tôi làm TV3 lập trình front end m hãy giúp t thực hiện công việc số 2 lưu ý dự án có nhiều nhánh khác nhau và không làm ngoài yêu cầu của tv3

  Người dùng sau đó yêu cầu: “cập nhật lên git cho t đi lưu ý là có nhiều nhánh”.

- Kết quả AI trả về: Thêm `ProductListPage` tại `/san-pham`, tái sử dụng `StoreLayout`, `ProductCard` và 20 sản phẩm giả hiện có. Trang có breadcrumb, tiêu đề, danh mục, số sản phẩm, lưới responsive và trạng thái không có kết quả. Các URL `q`/`danhMuc` hiện có được xem trước trên dữ liệu mẫu; từ khóa được giữ khi đổi danh mục ở cột bên. Cập nhật `frontend/README.md` về route, cấu trúc và phạm vi khung trang.
- Đánh giá: Hoàn thành khung frontend của công việc 2 ngày 5. Chưa hoàn thành toàn bộ TM-02 theo đặc tả: chưa gọi API sản phẩm, lọc khoảng giá, sắp xếp hay phân trang phía server. Không sửa backend/CSDL, không triển khai TM-03 hoặc nghiệp vụ của thành viên khác; không thao tác Trello, tag hoặc merge.
- Đã chỉnh sửa gì: Dùng bố cục breadcrumb, cột danh mục và lưới 3 cột từ wireframe danh sách có sẵn. Danh mục chuyển lên trên ở mobile; lưới lần lượt 1/2/3 cột theo màn hình. Dùng URL làm nguồn trạng thái để tải lại và Back/Forward giữ lựa chọn; thêm liên kết xem tất cả khi không có kết quả; cho từ khóa dài xuống dòng và hiển thị nội dung như văn bản. Không thay component thẻ sản phẩm hiện có.
- Cách kiểm chứng: `npm run build` và `git diff --check` thành công. Chrome headless + Playwright trên bản production đạt 7 nhóm kiểm tra: route trực tiếp/20 thẻ/ảnh/giá/liên kết chi tiết; responsive ở 320, 360, 640, 768, 1024, 1366 px không tràn ngang và đúng số cột; liên kết trang chủ/danh mục/tải lại; tìm kiếm mẫu kết hợp danh mục/không có kết quả/xem tất cả/Back/Forward; từ khóa tiếng Việt/hoa thường/khoảng trắng/ký tự đặc biệt/từ khóa dài/danh mục không hợp lệ; điều hướng danh mục bằng bàn phím/trang chi tiết tạm/hai route tài khoản; không gọi API và không có lỗi JavaScript, console hoặc tài nguyên. Đã xem ảnh 360 và 1366 px. Script/ảnh lưu tạm tại `/private/tmp/techstore-tm02-*`, không đưa vào repository. Đây là kiểm tra giao diện bằng dữ liệu mẫu, chưa kiểm chứng tìm kiếm trên server.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Khoảng 100% mã mới và chỉnh sửa của lần này do AI tạo/chỉnh sửa trong phiên; layout và thẻ sản phẩm kế thừa từ các lần trước.
- Điều học được: Tái sử dụng thẻ sản phẩm trong trang danh sách; tổ chức bố cục sidebar/lưới responsive; giữ trạng thái giao diện trên URL; phân biệt khung trang bằng dữ liệu mẫu với chức năng TM-02 hoàn chỉnh phía server.

### [AI-07] Giao diện quản trị theo wireframe và kết nối đăng nhập admin

- Ngày / Người dùng: 2026-11-15 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), Figma MCP, Chrome headless qua Chrome DevTools Protocol.
- Giai đoạn: Lập trình | Kiểm tra giao diện và kết nối API | Tài liệu.
- Task / Nhánh / Commit / PR: TM-04 và khung giao diện quản lý đơn hàng TM-13 / working tree trên nhánh `develop` / Chưa commit, push hoặc tạo PR. Nhánh đề xuất: `feature/TM-13-giao-dien-quan-tri`.
- Mục đích: Tạo trang quản trị theo mẫu của nhóm và kết nối điểm đến sau đăng nhập admin.
- Prompt chính: Người dùng yêu cầu truy cập Figma TechStore Wireframe để tạo trang quản trị và đăng nhập thành công vào trang. Figma MCP đọc được metadata nhưng không lấy được design context/ảnh do hết hạn mức Starter; người dùng sau đó xác nhận **“Dùng wireframe trong repo (khuyến nghị)”**. Nguồn giao diện thực tế: `docs/wireframes/quantri.png`; chưa đối chiếu được với bản Figma trực tiếp hiện tại.
- Kết quả AI trả về: Thêm route `/admin`, `AdminAccess`, `AdminLayout`, `AdminOrdersPage`, CSS, service gọi `GET /api/admin/dashboard` và bốn đơn hàng minh họa tách riêng. Giao diện có menu mobile, tổng quan tính từ tập mẫu, bảng tìm/lọc theo URL, trạng thái rỗng và dialog chi tiết. Chỉ hiển thị nội dung sau khi server xác nhận quyền. Xử lý 401/403, loading, lỗi mạng/server/response, thử lại và đăng xuất qua API hiện có. Header cửa hàng có liên kết Quản trị; form đăng nhập hiển thị thông báo khi truy cập admin chưa có phiên hoặc hết hạn. Cập nhật `frontend/README.md`.
- Đánh giá kỹ thuật của agent: Đã triển khai giao diện và kết nối endpoint xác thực hiện có. Bảng/ô tổng quan ghi rõ dữ liệu mẫu; không có lưu/đổi trạng thái đơn thật. Chưa hoàn thành nghiệp vụ TM-13 hoặc các module quản trị khác. Backend, CSDL, hợp đồng API và dependency không thay đổi. Người dùng cần tự đọc/đánh giá trước khi commit.
- Đã chỉnh sửa gì: Dùng trạng thái chuẩn Chờ xác nhận/Đang giao/Hoàn thành/Đã hủy; tổng số khớp bốn dòng mẫu thay vì dùng số tổng cố định trong ảnh. Vô hiệu hóa các mục chưa khả dụng. Bỏ viền xanh chọn layer của ảnh wireframe. Chỉnh tiền trên mobile để không xuống dòng, hỗ trợ tên tài khoản dài và dữ liệu role lưu sai kiểu. Không dùng ảnh wireframe làm nội dung trang.
- Cách kiểm chứng: `npm run build` và `git diff --check` thành công. Chrome headless trên bản production đạt **17 nhóm kiểm tra**, dùng phản hồi API giả lập theo controller/DTO: khách chưa đăng nhập; sai thông tin; admin đăng nhập/chuyển route/Bearer token; tải lại; tìm/lọc/rỗng/xóa lọc/khôi phục URL; dialog Escape/khôi phục focus; responsive 360/768/1024/1366 px; loading; 403 với role client giả; 401 xóa phiên; lỗi mạng/500/response sai/thử lại; customer về cửa hàng và bị chặn admin; liên kết quản trị; tên dài/tiền mobile; role lưu sai kiểu; lỗi đăng xuất/khóa nút/thử lại; đăng xuất 401. Không có JavaScript exception chưa xử lý. Đã xem ảnh desktop và mobile; script, kết quả và ảnh lưu tạm tại `/private/tmp/techstore-admin-qa.mjs`, `/private/tmp/techstore-admin-qa-results.json`, `/private/tmp/techstore-admin-360.png`, `/private/tmp/techstore-admin-1366.png`.
- Chưa kiểm chứng: Đăng nhập/thu hồi token với BackendApi và SQL Server thật; máy hiện không có .NET SDK và không có backend lắng nghe ở cổng 5292. Repo chưa cung cấp tài khoản admin demo. Không coi kiểm tra API giả lập là bằng chứng xác thực server/CSDL thật.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Chưa được người dùng đánh giá; mã mới và các chỉnh sửa trong phiên này do agent đề xuất, chưa có chỉnh sửa thủ công của người dùng được ghi nhận.
- Điều học được đề xuất để tự kiểm tra: Giải thích vì sao thông tin role trong sessionStorage không cấp quyền server; cách route chờ API xác nhận trước khi render; phân biệt dữ liệu giao diện mẫu với đơn thật và phân biệt kiểm thử client bằng API giả lập với kiểm thử toàn hệ thống. Người dùng bổ sung điều thực tế học được sau khi đọc mã.
- Git đề xuất sau khi người dùng review: `feat(TM-13): them giao dien quan tri va ket noi dang nhap admin`; footer `AI-assisted: Codex (OpenAI) [AI-07]`. Chưa thực hiện thao tác Git ghi dữ liệu.

### [AI-08] Kiểm chứng route quản trị và chuẩn bị nhánh TM-04-quan-tri

- Ngày / Người dùng: 2026-11-16 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), Chrome headless qua Chrome DevTools Protocol, npm và Git.
- Giai đoạn: Kiểm tra giao diện | Tài liệu | Git.
- Task / Nhánh / Commit / PR: TM-04 / `feature/TM-04-quan-tri` / commit chứa mục nhật ký này; kế thừa commit triển khai `4c99a24` / Chưa tạo PR.
- Mục đích: Xác nhận đăng nhập admin dẫn tới giao diện tại `/admin` và đưa kết quả đã kiểm chứng lên nhánh người dùng yêu cầu.
- Prompt chính: Người dùng yêu cầu kiểm tra nhánh `feature/TM-04-quan_tri`, lắp giao diện quản trị vào `/admin`, sau đó yêu cầu “commit lên github cho tôi theo nhánh TM-04-quan-tri”.
- Kết quả AI trả về: Xác nhận route đã nối sẵn `AdminAccess` → `AdminLayout` → `AdminOrdersPage`, không cần sửa mã frontend. Tạo nhánh mới `feature/TM-04-quan-tri` từ `4c99a24`, giữ nguyên lịch sử nhánh cũ và bổ sung nhật ký kiểm chứng.
- Đánh giá kỹ thuật của agent: Giao diện và điều hướng admin hoạt động với phản hồi API giả lập theo controller hiện có; khách chưa đăng nhập và customer bị chặn. Đơn hàng/tổng quan tiếp tục dùng dữ liệu mẫu; chưa xác nhận xác thực với BackendApi/SQL Server thật. Người dùng cần tự đánh giá mã trước khi nộp.
- Đã chỉnh sửa gì: Chỉ thêm mục AI-08 vào nhật ký; không sửa source, backend, CSDL, dependency hay hợp đồng API. Cài dependency theo lockfile từ cache và tạo bản build cục bộ; không đưa `node_modules`, `dist` hoặc ảnh kiểm tra vào Git.
- Cách kiểm chứng: `npm ci --offline --cache /private/tmp/techstore-npm-cache --ignore-scripts --no-audit --no-fund` và `npm run build` thành công. Chrome headless kiểm tra bản production đạt 17 nhóm kiểm tra: đăng nhập/điều hướng/Bearer token, tải lại, tìm/lọc/chi tiết đơn mẫu, responsive 360/768/1024/1366 px, loading, 401/403, lỗi mạng/server/response và thử lại, liên kết quản trị, dữ liệu phiên sai kiểu và đăng xuất. Không có JavaScript exception chưa xử lý. Script/kết quả/ảnh lưu tạm tại `/private/tmp/techstore-admin-route-20261116-*`, ngoài repository. `git diff --check` thành công.
- Chưa kiểm chứng: Đăng nhập và thu hồi token với backend/CSDL thật; môi trường chưa có .NET SDK và backend chưa chạy ở cổng 5292. API giả lập chỉ phục vụ kiểm tra trình duyệt, không thay thế API trong source.
- Tỷ lệ mã AI còn giữ lại (ước lượng): Không phát sinh mã ứng dụng mới trong lần này; người dùng chưa đánh giá tỷ lệ của mã triển khai trước đó.
- Điều học được đề xuất để tự kiểm tra: Phân biệt lỗi thiếu route với lỗi API xác nhận quyền; giải thích vì sao cần kiểm tra cả đăng nhập thành công và quyền truy cập `/admin`. Người dùng bổ sung điều thực tế học được sau khi đọc mã.


### [AI-09] Đồng bộ products, reviews và dữ liệu trang chủ với CSDL

- Ngày / Người dùng: 2026-11-17 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), .NET SDK, EF Core, SQL Server, Node.js/npm, Chrome headless qua Chrome DevTools Protocol và Git.
- Giai đoạn: Backend | Tích hợp frontend với CSDL | Kiểm thử | Tài liệu | Git.
- Nhánh / Commit: `feature/TM-12-products-reviews-home-csdl`, tạo từ `develop` tại `035aaae`; commit chứa mục nhật ký này, theo yêu cầu commit và push của người dùng.
- Yêu cầu chính: Cập nhật backend sản phẩm theo ảnh bảng `products` 14 cột; đồng bộ code GitHub mới nhất với thay đổi local; thêm bảng `reviews` 6 cột theo ảnh; chuyển dữ liệu demo trên trang chủ sang truy xuất CSDL; commit và push lên một nhánh mới.
- Kết quả:
  - Chuyển model/DTO/API sản phẩm sang tên, slug, thương hiệu, thông số JSON, giá gốc/giá khuyến mãi, tồn kho, đường dẫn ảnh, trạng thái hiển thị và hai mốc thời gian. Đồng bộ khóa bigint và giá thập phân trong các quan hệ giỏ hàng/đơn hàng. Giữ các tên trường API tương thích với form quản trị hiện tại.
  - Thêm migration `AlignProductsWithSchema` giữ dữ liệu cũ bằng đổi tên cột, tạo slug cho bản ghi cũ và xử lý các khóa ngoại; tiếp tục dùng SQL Server với ánh xạ kiểu dữ liệu phù hợp.
  - Lấy code `origin/develop` mới nhất, tích hợp chức năng Đơn hàng của tôi/hủy đơn và đổi phần hoàn kho sang model sản phẩm mới, có kiểm tra giới hạn tồn kho và cập nhật timestamp.
  - Thêm bảng `reviews`, model, migration, DTO và API xem/tạo/sửa/xóa. Số sao từ 1 đến 5; mỗi chi tiết đơn hàng có tối đa một đánh giá; người mua gửi/sửa khi đơn hoàn thành và chỉ quản lý đánh giá của mình. Bổ sung `orderItemId` trong response đơn hàng.
  - Thêm API công khai `GET /api/home`; lấy danh mục, nhóm sản phẩm, giá, ảnh, thương hiệu, số sao, lượt đánh giá và số lượng đã bán từ CSDL. Chỉ tính lượt bán từ đơn hoàn thành; nhóm giảm giá/bán chạy truy vấn toàn bộ sản phẩm đang hiển thị.
  - Bỏ các sao/lượt bán/phần trăm giảm mẫu trên thẻ sản phẩm; banner dùng sản phẩm và mức giảm hiện có; thương hiệu xuất phát từ CSDL. Xử lý CSDL trống, ảnh thiếu và lỗi API; thêm liên kết xem tất cả theo giảm giá/bán chạy.
- Kiểm chứng:
  - `dotnet test BackendApi.Tests/BackendApi.Tests.csproj --configuration HomeCheck --no-restore --verbosity minimal`: 70 test đạt.
  - `npm test`: 34 test đạt; `npm run build` thành công.
  - `npm run test:browser` với Chrome trên Windows: các kiểm tra carousel, danh mục, bộ lọc, lỗi/thử lại, tài khoản, API giỏ hàng, responsive và quản trị đều đạt; không có JavaScript exception chưa xử lý.
  - Migration nâng/hạ cấp được thử trên CSDL SQL Server tạm; kiểm tra dữ liệu cũ, khóa ngoại, giới hạn sao/tồn kho, ID vượt int và unique index.
  - API reviews được kiểm tra với SQL Server thật, gồm quyền sở hữu và 8 request gửi đồng thời cho cùng một chi tiết đơn hàng: 1 response 201, 7 response 409.
  - Kiểm tra trang chủ trong trình duyệt ở 1366/360 px, đối chiếu giá, đánh giá, lượng bán, thương hiệu và banner với API đọc SQL Server; xác nhận Vite ở cổng 5173 truy cập được backend ở 5292 với CSDL hiện tại.
  - `dotnet ef migrations has-pending-model-changes`: không có thay đổi model chưa có migration. `git diff --check` đạt.
- Dữ liệu và cấu hình: Cấu hình kết nối SQL Server riêng của máy giữ ở local. CSDL tạm đã được dọn; ảnh/script kiểm tra và output build nằm trong thư mục được Git bỏ qua. Ảnh thiếu/lỗi hiển thị “Chưa có ảnh”; không tự gán ảnh của sản phẩm khác.
- Tỷ lệ mã AI: Mã mới và chỉnh sửa trong phạm vi này do Codex đề xuất/chỉnh sửa; người dùng chưa đánh giá tỷ lệ giữ lại.
- Điều cần tự kiểm tra: Phân biệt dữ liệu mẫu phía frontend với dữ liệu đọc từ CSDL; cách bảo toàn dữ liệu khi migration; lý do giới hạn quyền đánh giá theo người mua; cách tính lượt bán và điểm trung bình từ các quan hệ.
- Trailer commit: `AI-assisted: Codex (OpenAI) [AI-09]`.

### [AI-10] Hoàn thiện và kiểm chứng TM-02 theo phân công Ngày 7

- Ngày / Người dùng: 2026-11-17 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), Node.js/npm, .NET SDK, Chrome headless qua CDP và API đang nối SQL Server.
- Yêu cầu: Sau khi phân tích `Ngay07_Thu3_Tuan2_01_ThuongMaiDienTu.pdf`, người dùng yêu cầu “đầu tiên bạn hãy giúp tôi hoàn thành công việc của tôi trước đi”. Phạm vi thực hiện là lập trình/kiểm chứng TM-02 của Ngày 7.
- Nhánh: Tạo `feature/TM-02-tim-kiem` từ HEAD `533a9ee` của nhánh sản phẩm hiện tại để kế thừa schema/API đã tích hợp. Chưa commit, push, mở PR hoặc gửi cập nhật Trello; không thao tác review PR của thành viên khác.
- Hiện trạng: Repo đã có `ProductService.search()` phía frontend, `CatalogService.SearchAsync()` phía backend và giao diện lọc/phân trang server 12 sản phẩm. Giữ cách tổ chức này để không sửa service CRUD TM-12 của TV4.
- Thay đổi:
  - Dùng chung kiểm tra đầu vào giữa đọc URL và gọi API: từ khóa 120 ký tự, danh mục nguyên dương theo giới hạn long, giá nguyên VND trong miền backend, trang không vượt int. URL sai có thông báo; trang sai dùng trang 1.
  - Hiển thị thông báo validation dạng `errors` của ASP.NET cho lỗi 4xx; lỗi 5xx tiếp tục dùng thông báo chung.
  - Bổ sung 3 test frontend và 10 trường hợp backend cho TM-02; thêm kiểm tra trình duyệt chặn URL sai và phục hồi.
  - Thêm `npm run test:catalog` để kiểm tra TM-02 riêng với API giả lập; hỗ trợ tìm Chrome trên Windows/macOS/Linux và sửa kiểm tra đường dẫn screenshot cho Windows.
  - Cập nhật README và `frontend/docs/tm02-search.md` với phạm vi, API, checklist và điểm phối hợp TV4/TV5.
- Kiểm chứng:
  - `npm test`: 37/37 test đạt. `npm run build`: thành công; còn cảnh báo kích thước bundle có sẵn.
  - `dotnet test BackendApi.Tests/BackendApi.Tests.csproj --configuration TM02Check --no-restore --verbosity minimal`: 80/80 test đạt. Test relational SQLite kiểm tra truy vấn/lọc/phân trang, tính giá khuyến mãi, ký tự tìm kiếm như văn bản, sản phẩm ẩn, giá 0 và metadata trang lớn.
  - `npm run test:catalog`: 9 nhóm Chrome đạt, gồm phân trang, giữ URL/reload/Back/Forward, đổi lọc về trang 1, lỗi/thử lại, URL sai, responsive và không có runtime exception.
  - API thật cổng 5292: đối chiếu 80 sản phẩm qua các trang, thứ tự giá/mới nhất, lọc danh mục/giá, trang rỗng và HTTP 400 cho đầu vào sai.
  - Chrome trên bản production cổng 4173 nối backend thật: thẻ sản phẩm khớp response, chuyển trang và lịch sử giữ bộ lọc, tìm kiếm header/đổi sort đúng dữ liệu; viewport 320/360/768/1366 px không tràn ngang, không có runtime exception.
  - Bộ kiểm tra toàn website `test:browser` dừng ở selector nút slide trang chủ đã bị xóa trong thay đổi có sẵn trước phiên. Không sửa các thay đổi trang chủ đó; bộ TM-02 riêng đã chạy đủ.
- Bảo toàn dữ liệu: Không đổi schema/migration hoặc dữ liệu CSDL. Giữ nguyên 5 tệp đã sửa từ trước phiên: cấu hình backend riêng và các thay đổi trang chủ. Script/ảnh/kết quả thử nghiệm thật ở `frontend/.vite/tm02-check/`, không đưa vào Git.
- Tỷ lệ mã AI: Các chỉnh sửa trong phiên do Codex đề xuất; người dùng chưa đánh giá tỷ lệ giữ lại.
- Điều cần tự kiểm tra: Giải thích vì sao phải lọc và đếm trước Skip/Take; vì sao sắp xếp có khóa phụ để không trùng sản phẩm giữa các trang; cách dùng URL làm nguồn trạng thái; phân biệt kiểm tra API giả lập với API/CSDL thật.

### [AI-11] ProductFilter thương hiệu/giá dạng popover và bottom sheet

- Ngày / Người dùng: 2026-11-17 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), React/Tailwind CSS hiện có, .NET SDK, Node.js/npm và Chrome headless qua CDP.
- Yêu cầu: Viết UI bộ lọc lấy cảm hứng CellphoneS với trigger, chip thương hiệu, giá nhanh và min/max, footer Bỏ chọn/Xem kết quả, animation desktop/mobile và mock data. Người dùng xác nhận “Thay bộ lọc hiện tại ngay trên /san-pham”.
- Nhánh: Tiếp tục `feature/TM-02-tim-kiem`; chưa commit/push hoặc mở PR.
- Thực hiện:
  - Thêm `ProductFilter`, các phần BrandFilter/PriceFilter/FilterChip, model preset và CSS animation. Dùng native dialog trong portal để làm popover trên desktop, bottom sheet trên mobile; hỗ trợ Escape, click ngoài, Tab/Shift+Tab, focus restoration, khóa cuộn và reduced motion.
  - Thay sidebar của `/san-pham` bằng trigger. Chỉ panel chứa thương hiệu và giá; danh mục/sắp xếp giữ riêng ở toolbar. Áp dụng mới đổi URL/đưa về trang 1; thay đổi nháp hoặc Bỏ chọn chưa ảnh hưởng kết quả; đóng sẽ hủy nháp. Có chip xóa từng điều kiện.
  - Thêm endpoint GET `/api/products/brands` đọc thương hiệu thật; thêm `brands` dạng nhiều tham số để lọc chính xác theo OR và kết hợp giá/danh mục/từ khóa theo AND trước khi phân trang. Không đổi schema, migration hoặc service CRUD của TV4.
  - Thêm `/mau-bo-loc`, 12 sản phẩm giả/8 thương hiệu riêng để thử component mà không cần API sản phẩm. Tài liệu tại `frontend/docs/product-filter.md`.
- Kiểm chứng: 40/40 test frontend; build thành công; 82/82 test backend; 14 nhóm `npm run test:catalog` đạt. Test trình duyệt gồm cả bộ lọc thật theo fixture, kiểm tra bàn phím và demo; không có runtime exception.
- Kiểm chứng API/CSDL thật: 28 thương hiệu; chọn Apple/Samsung và giá tối đa 20 triệu trả 13 kết quả, UI khớp API ở trang 1/2, reload giữ lựa chọn. Viewport 320/360/768/1366 px không tràn ngang; đã xem ảnh panel desktop/mobile. Script, ảnh và kết quả cục bộ ở `frontend/.vite/product-filter-check/` (Git bỏ qua).
- Runtime: Kiểm tra tiến trình cổng 5292 đúng executable trong workspace rồi khởi động lại backend với bản build TM02Check để nạp endpoint mới. Giữ proxy hiện có; frontend dev cổng 5173 và preview 4173 truy cập được. Không tạo migration mới; startup báo CSDL đã cập nhật.
- Giới hạn: Bộ test toàn website vẫn vướng selector slide trang chủ cũ đã ghi ở AI-10; kiểm tra TM-02/ProductFilter riêng đạt. Các thay đổi có sẵn ở cấu hình backend và trang chủ được giữ nguyên.
- Tỷ lệ mã AI: Mã/chỉnh sửa trong phiên do Codex đề xuất; người dùng chưa đánh giá tỷ lệ giữ lại.
- Điều cần tự kiểm tra: Tách bản nháp khỏi bộ lọc đang áp dụng; lý do dùng giá trị controlled và callback; xử lý nhiều thương hiệu trong query string và truy vấn server; phân biệt mock demo với dữ liệu thật.

### [AI-12] Đồng bộ GitHub và commit TM-02 lên nhánh chức năng

- Ngày / Người dùng: 2026-11-17 / Trịnh Văn Vũ Khoa — TV3.
- Yêu cầu: “cập nhật code mới nhất từ trên github xuống”, sau đó “thực hiện coomit lên nhánh đi”.
- Nhánh: `feature/TM-02-tim-kiem`. Lấy `origin/develop` và fast-forward từ `533a9ee` lên `dc23c1e`; không xung đột, giữ nguyên mọi thay đổi local. Đã sao lưu 27 tệp thay đổi ngoài repo trước khi tích hợp và kiểm tra hash bảo toàn.
- Phạm vi commit: Phần TM-02 và ProductFilter đã mô tả ở AI-10/AI-11, test, demo và tài liệu liên quan. Giữ local cấu hình riêng `BackendApi/appsettings.Development.json` và bốn tệp thay đổi trang chủ có sẵn trước phiên, không commit chúng.
- Kiểm chứng sau đồng bộ: 40/40 test frontend; build thành công; 14 nhóm `npm run test:catalog` đạt; 89/89 test backend với cấu hình GitHubSync. `git diff --check` đạt. Không phát sinh thay đổi mã ứng dụng sau các kiểm tra này.
- Git: Người dùng cho phép commit/push lên nhánh; commit chứa mục nhật ký này dùng thông điệp `feat(TM-02): hoan thien tim kiem va bo loc san pham`, trailer `AI-assisted: Codex (OpenAI) [AI-10, AI-11, AI-12]`. Không merge vào develop hoặc tạo PR trong bước này.

### [AI-13] Mở rộng bộ lọc và thay ô giá bằng thanh trượt Min–Max

- Ngày / Người dùng: 2026-11-17 / Trịnh Văn Vũ Khoa — TV3.
- Yêu cầu: “bộ lọc thì tăng chiều ngang lên ở khoảng giá thay hai ô nhập liệu thành dạng thanh trượt min và max”.
- Thực hiện: Tăng panel desktop từ 600 lên 760 px, giới hạn theo viewport; xếp thương hiệu thành 6 cột trên desktop để giữ chỗ cho thanh giá. Thêm `PriceRangeSlider` với hai đầu kéo, nhãn giá tức thời, phần khoảng được chọn màu đỏ và điều kiện Min không vượt Max. Giữ mức giá nhanh, bản nháp, áp dụng/xóa và bottom sheet.
- Tương tác: Hỗ trợ pointer capture cho kéo chuột/chạm, click rail chọn đầu gần nhất; mũi tên đổi 100.000 ₫, Page Up/Down 1 triệu, Home/End. Đầu Max ở cuối bỏ giới hạn trên. Thang 0–50 triệu mặc định tự mở rộng theo giá trong URL và giữ ổn định suốt lần mở; không tự cắt giá đang áp dụng.
- Kiểm chứng: 40 test frontend đạt, build thành công; 15 nhóm Chrome gồm kéo chuột và cảm ứng thật, bàn phím, không vượt hai đầu, URL giá lớn, preset và phân trang. Đối chiếu UI với API thật: bộ Apple/Samsung + max 20 triệu vẫn khớp 13 sản phẩm; viewport 320/360/768/1366 px, không có runtime exception. Đã xem ảnh desktop/mobile.
- Phạm vi: Chỉ frontend/test/tài liệu; không đổi backend, CSDL hoặc dependency. Tiếp tục nhánh `feature/TM-02-tim-kiem`, chưa commit/push thay đổi lần này. Giữ các thay đổi trang chủ và cấu hình riêng có sẵn.

### [AI-14] Thay khung quảng cáo dưới Điện thoại bằng hai carousel

- Ngày / Người dùng: 2026-11-18 / Trịnh Văn Vũ Khoa — TV3.
- Yêu cầu: Hai slideshow 50–50 ở vị trí khung quảng cáo dưới danh mục Điện thoại; dùng sáu ảnh assets/abs; tự chuyển 3–5 giây, nút trước/sau khi hover, responsive một cột tablet/mobile. Người dùng yêu cầu dừng BE/FE khi xong; sau đó bổ sung hoàn thiện giỏ hàng và đặt hàng nên việc dừng server thực hiện sau toàn bộ công việc.
- Thực hiện: `AdvertisementBanners` + CSS và `advertisementSlides.js`; chia ảnh h1/h3/h5 và h2/h4/h6, timer độc lập 4 và 5 giây, fade 550 ms, ảnh contain không cắt chữ, bo góc; dưới 1024 px xếp dọc. Nút điều hướng, chấm chọn, tạm dừng; dừng autoplay khi hover/focus, ngoài viewport, tab ẩn hoặc reduced motion. Thay đúng khối quảng cáo cũ, giữ hero trên cùng.
- Kiểm chứng: Build thành công, 40 test frontend đạt. Chrome trên trang chủ/API thật kiểm tra vị trí ngay sau Điện thoại, 6 ảnh tải thành công, autoplay 4s/5s, điều hướng độc lập/wrap/dots, hover một khung vẫn cho khung kia chạy, tạm dừng/reduced motion, bố cục ở 1366/1024/768/360/320 px không tràn ngang. Không có JavaScript exception. Script/kết quả/ảnh tại frontend/.vite/banner-check/ (Git bỏ qua).

### [AI-15] Hoàn thiện giỏ hàng và đặt hàng COD

- Ngày / Người dùng: 2026-11-18 / Trịnh Văn Vũ Khoa — TV3.
- Yêu cầu: “hoàn thiện tính giỏ hàng và đặt hàng cho tôi”; tiếp tục yêu cầu dừng server BE/FE sau khi hoàn tất của AI-14.
- Kết quả: Giỏ theo tài khoản có ảnh/giá/tồn kho thật, sửa số lượng/tối đa 99, xóa, tổng tiền server, xử lý loading/lỗi/thử lại và phiên hết hạn. Bỏ mã giảm giá demo và giỏ preview khỏi tổng/badge thật. Thêm CheckoutPage tại /dat-hang với form giao hàng, COD, xác nhận thành công và liên kết xem lại đơn. Mua ngay đưa vào checkout; đăng nhập có thể quay lại checkout.
- Backend: Cart DTO thêm productSlug/isAvailable, giới hạn số lượng tích lũy; Order DTO kiểm tra thông tin giao hàng và expectedTotal tùy chọn. OrderService so báo giá với tổng server sau khi đọc lại giá, rollback toàn bộ nếu khác; giữ transaction trừ kho/lưu đơn/xóa giỏ hiện có. Không đổi schema/migration.
- Chống sai trạng thái: ref khóa request trùng, hủy request khi đổi phiên/rời trang, không áp dụng response cũ; POST mất phản hồi không tự retry, hướng dẫn kiểm tra đơn và tải lại giỏ trước khi đặt tiếp.
- Kiểm chứng: 49 test frontend, typecheck và build đạt; 15 nhóm catalog Chrome đạt; 93 test backend với CheckoutVerify đạt. Test riêng giá thay đổi rollback và metadata/giới hạn cart. Chrome qua proxy tới API thật và SQL Server tạm kiểm tra cả luồng từ đăng nhập/sản phẩm/giỏ đến tạo đơn COD, xem lại sau reload, tồn kho và giỏ; gửi kép chỉ một POST; mất response sau commit không tạo thêm đơn; lỗi tải/thử lại/xóa/401; responsive 320/360/768/1366 px không tràn ngang và không có runtime exception. Đã xem ảnh checkout và success.
- Dữ liệu: CSDL tạm có tên bắt đầu TechStoreCheckoutCheck_ và đã xác minh DB_NAME trước các test tạo đơn; hai đơn kiểm thử chỉ nằm trong CSDL này. Không thêm đơn vào CSDL chính. Kết quả/ảnh/script ở frontend/.vite/checkout-check/ (Git bỏ qua); CSDL tạm và server được dọn sau kiểm tra.
- Phạm vi phối hợp: Giữ các thay đổi thông số/đánh giá sản phẩm đang có trong working tree; chỉ thay đích điều hướng Mua ngay ở ProductDetailPage. Không commit/push trong phiên này.

### [AI-16] Commit và push giỏ hàng/đặt hàng COD

- Ngày / Người dùng: 2026-11-18 / Trịnh Văn Vũ Khoa — TV3.
- Yêu cầu: “cập nhật lên nhánh github cho t”.
- Nhánh: Tiếp tục `feature/TM-02-tim-kiem`; kiểm tra remote trước khi push, không force-push hoặc merge vào develop.
- Phạm vi: Mã giỏ hàng, checkout COD, DTO/service backend, kiểm thử và tài liệu của AI-15; chỉ stage riêng hunk điều hướng Mua ngay trong ProductDetailPage. Không đưa cấu hình Development riêng hoặc các chỉnh sửa thông số/đánh giá sản phẩm có sẵn vào commit. Banner và thanh trượt đã có trong HEAD `d9878a4`, được giữ trong lịch sử nhánh.
- Kiểm chứng trước đó: 49 test frontend và 93 test backend đạt trong working tree hiện tại; typecheck/build, 15 nhóm catalog Chrome và kiểm tra SQL Server tạm ở AI-15 đạt. Server BE/FE đã dừng theo yêu cầu; không khởi động lại để commit/push.
- Git: Commit chứa mục nhật ký này dùng `feat(TM-06): hoan thien gio hang va dat hang COD`, trailer `AI-assisted: Codex (OpenAI) [AI-15, AI-16]`.
- Kiểm chứng đúng nội dung stage: Xuất index sang snapshot tạm riêng, dùng dependency hiện có; 47 test frontend, typecheck/build và 93 test backend đạt. Hai test đánh giá sản phẩm còn ở working tree không được tính vào bộ code của commit. Không khởi động server hoặc ghi CSDL trong lần kiểm tra snapshot này.


### [AI-17] Chuyển frontend sang JavaScript/JSX và cập nhật lược đồ use case

- Ngày / Người dùng: 2026-11-21 / Trịnh Văn Vũ Khoa — TV3.
- Yêu cầu: Chuyển toàn bộ TypeScript trong frontend sang JS/JSX; commit và push frontend cùng lược đồ use case lên GitHub.
- Frontend: Chuyển component sang `.jsx`, hook và tiện ích sang `.js`; cập nhật import, bỏ module chỉ chứa kiểu, tsconfig và dependency TypeScript; cập nhật README. Service đánh giá dùng JavaScript với chú thích JSDoc.
- Use case: Thay ảnh PNG đã xóa bằng PDF tổng quan Include/Extend do người dùng cung cấp; cập nhật liên kết trong docs/use-case.md.
- Kiểm chứng: Đối chiếu kết quả biên dịch để xác nhận logic tương đương khi chuyển 12 file; rà soát 320 import và không còn file TS/TSX trong src; npm test đạt 47/47, npm run build thành công; build còn cảnh báo kích thước bundle. Không chạy kiểm thử trình duyệt trong phiên này.
- Git: Nhánh riêng `refactor/frontend-js-usecase-20261121` từ develop; không đưa .DS_Store ngoài phạm vi vào commit; không force-push hoặc merge.
- Trailer commit: `AI-assisted: Codex (OpenAI) [AI-17]`.

### [AI-18] Chỉnh dữ liệu danh mục, sản phẩm và thông số kỹ thuật trong SQL Server

- Ngày / Người dùng: 2026-11-24 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ: Codex (OpenAI), PowerShell, SQL Server và các công cụ đọc mã nguồn trong workspace; không ghi nhận phiên bản model cụ thể.
- Giai đoạn: Chỉnh dữ liệu | Kiểm tra tích hợp | Tài liệu.
- Task / Commit / PR: Dữ liệu phục vụ danh sách và chi tiết sản phẩm, theo yêu cầu trực tiếp của người dùng, có thao tác ngoài frontend / Nhánh hiện tại `develop` / Chưa commit, push hoặc mở PR cho các thay đổi của phiên này.
- Mục đích và prompt chính: Người dùng yêu cầu xóa các danh mục Thiết bị văn phòng, Đồng hồ thông minh, Thiết bị mạng, Máy tính để bàn, Màn hình và sản phẩm liên quan; yêu cầu thêm 10 sản phẩm mẫu; sau đó yêu cầu: “ở bảng product bạn hãy xóa toàn bộ dữ liệu của trường specfications rồi thay bằng dữ liệu phù hợp với sản phẩm”.
- Kết quả AI thực hiện: Đọc cấu hình kết nối và schema thực tế của `TechStore_10Bang_7TrangThai_V2`; đối chiếu danh mục, sản phẩm và khóa ngoại trước từng lần thao tác. Viết các script xóa đúng danh mục đã xác định; xử lý giỏ hàng, ảnh, đánh giá và chi tiết đơn liên quan theo thứ tự khóa ngoại. Với sản phẩm đã có đơn hàng, người dùng chọn “Xóa vĩnh viễn và xử lý lại đơn hàng liên quan”; các đơn chỉ chứa sản phẩm bị xóa được xóa cùng bản ghi thanh toán. Những lần ghi nhận sản phẩm/đơn bị xóa được phân biệt với lần cuối, khi cả 5 danh mục cần xóa đã rỗng.
- Đã điều chỉnh gì: Dùng đúng các cột hiện tại `stock`, `thumbnail_url`, giá `bigint` VND; không dùng tên cột cũ `stock_quantity`, `image_path`. Script xóa 5 danh mục chọn theo slug và dùng transaction. Script thêm 10 sản phẩm có SKU/slug riêng, JSON hợp lệ, ảnh có trong dự án tại thời điểm thêm và không thêm trùng khi chạy lại. Thay toàn bộ `specifications` của 30 sản phẩm đang có bằng JSON riêng, dựa trên tên/mô tả đã lưu; bỏ các trường mẫu `demo`, `warranty_months` và không bổ sung cấu hình chưa được mô tả.
- Đánh giá: Dữ liệu đã thay đổi giữa các lần kiểm tra nên AI đọc lại database, không suy luận sản phẩm từ ID hoặc kết quả của lần trước. Lần thêm 10 sản phẩm từng làm tổng tăng từ 27 lên 37; đây là kết quả của thời điểm đó. Trạng thái được kiểm chứng khi chốt các công việc tiếp theo là **5 danh mục và 30 sản phẩm**, không khẳng định 10 bản ghi đã thêm trước đó vẫn còn trong dữ liệu hiện tại.
- Cách kiểm chứng: Sao lưu database trước các lần xóa/thay dữ liệu và kiểm tra bản sao bằng `RESTORE VERIFYONLY ... WITH CHECKSUM`. Đối chiếu số dòng trước/sau; chạy `DBCC CHECKCONSTRAINTS WITH ALL_CONSTRAINTS`, kiểm tra không còn sản phẩm mất danh mục, kiểm tra JSON và các trường mẫu cũ sau khi thay thông số. Đã kiểm tra script thêm sản phẩm chạy lại không thêm trùng. Các kiểm tra do AI chạy công cụ, không quy thành thao tác kiểm thử thủ công của sinh viên.
- Tệp liên quan: `docs/database/xoa-4-danh-muc-cuoi.sql`, `xoa-danh-muc-man-hinh.sql`, `xoa-5-danh-muc.sql`, `them-10-san-pham.sql`, `cap-nhat-thong-so-san-pham.sql`.
- Tỷ lệ mã AI còn giữ lại: Các script và chỉnh sửa trong lần này do Codex tạo/chỉnh sửa; chưa đo tỷ lệ giữ lại sau nghiệm thu.
- Điều học được: Cần đọc schema và dữ liệu thật trước khi viết SQL; xóa theo quan hệ khóa ngoại; dùng transaction, sao lưu và kiểm tra lại sau thao tác; phân biệt dữ liệu đã từng thêm với trạng thái database ở thời điểm báo cáo.

### [AI-19] Đối chiếu CSDL và dọn ảnh sản phẩm không còn được sử dụng

- Ngày / Người dùng: 2026-11-24 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ / Giai đoạn: Codex (OpenAI), PowerShell, SQL Server, ZIP và SHA-256 / Bảo trì dữ liệu, tài nguyên ảnh.
- Task / Commit / PR: Tài nguyên ảnh phục vụ sản phẩm / Tiếp tục working tree trên `develop`; chưa commit, push hoặc mở PR.
- Prompt chính: “kiểm tra trong thư mục wwwroot/images/products tìm và xóa tất cả các ảnh không có liên quan đến các sản phẩm có trong sql hiện tại”.
- Kết quả AI thực hiện: Đọc ảnh đại diện trong `products.thumbnail_url` và ảnh liên quan trong `product_images` tại thời điểm dọn; đối chiếu với `BackendApi/wwwroot/images/products`. Sao lưu toàn bộ thư mục ảnh rồi xóa **45 ảnh không được SQL tham chiếu**, giữ **30 ảnh đang được sử dụng** và `.gitkeep`.
- Đánh giá và chỉnh sửa: Danh sách ảnh cần giữ được tính lại theo database mới nhất ngay trước khi xóa. Không xóa theo tên sản phẩm suy đoán hoặc theo danh sách của lần truy vấn cũ. Các thao tác xóa giới hạn ở tệp ảnh trong đúng thư mục, không xóa đệ quy thư mục dự án.
- Cách kiểm chứng: Kiểm tra các tệp có trong ZIP trước khi xóa; sau khi dọn, xác nhận toàn bộ đường dẫn SQL còn có tệp tương ứng, không còn ảnh dư theo danh sách tham chiếu và SHA-256 của 30 ảnh giữ lại không đổi.
- Bằng chứng cục bộ: Bản sao `product-images-before-cleanup.zip` và danh sách `deleted-images.json` nằm trong `%LOCALAPPDATA%/TechStore/Backups/product-images-20261124_153851_519/`, ngoài repository. Kết quả 30 ảnh được giữ là trạng thái trước khi bổ sung 90 ảnh ở AI-21.
- Tỷ lệ mã AI còn giữ lại: Không có tính năng ứng dụng mới trong bước này; lệnh đối chiếu, sao lưu và xóa do AI thực hiện theo yêu cầu.
- Điều học được: Phải đối chiếu cả ảnh đại diện và ảnh phụ; sao lưu tệp độc lập với sao lưu database; kiểm tra hash để xác nhận tài nguyên đang dùng không bị sửa khi dọn ảnh.

### [AI-20] Chuyển product_images.images_url thành mảng JSON chứa 3 ảnh phụ

- Ngày / Người dùng: 2026-11-24 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ / Giai đoạn: Codex (OpenAI), C#/EF Core, SQL Server 2022, React/JavaScript, .NET SDK, Node.js/npm / Chỉnh CSDL, tích hợp API và giao diện, kiểm thử.
- Task / Commit / PR: Danh sách ảnh của trang chi tiết sản phẩm và quản trị sản phẩm / `develop`; chưa commit, push hoặc mở PR.
- Prompt chính và phản hồi: Ban đầu người dùng yêu cầu thuộc tính lưu danh sách đường dẫn ảnh. AI triển khai mỗi ảnh một dòng và thuộc tính API `images`; người dùng đính chính: “Không ý là chỉnh lại csdl thuộc tính images_url là danh sách gồm 3 có thể hiển thị ở trang chi tiết á”. AI sửa lại thiết kế theo yêu cầu này. Khi được hỏi về ảnh phụ còn thiếu, người dùng trả lời: “Tôi sẽ cung cấp 3 đường dẫn ảnh phụ”.
- Kết quả cuối cùng: Mỗi sản phẩm có một bản ghi `product_images`; cột **`images_url nvarchar(max)`** lưu mảng JSON tối đa 3 đường dẫn ảnh phụ. Ảnh đại diện lưu riêng ở `products.thumbnail_url`. Script chuyển đổi từ `image_url`/`sort_order` cũ, gộp dữ liệu theo sản phẩm, loại ảnh đại diện khỏi ảnh phụ, không tự cắt dữ liệu nếu vượt 3 ảnh và hỗ trợ chạy lại.
- Ràng buộc CSDL: Khóa ngoại tới `products`, unique index trên `product_id`, giá trị mặc định `[]`, kiểm tra JSON phải là mảng; trigger kiểm tra tối đa 3 phần tử, mỗi phần tử là chuỗi không rỗng, không trùng và không quá 500 ký tự. Khi chuyển đổi, xử lý chỉ mục/default/check constraint phụ thuộc cột cũ trong transaction; sao lưu trước khi áp dụng chính thức.
- Tích hợp mã: Thêm model `ProductImage`, quan hệ một-một `Product.ImageGallery` và `DbSet` tương ứng. DTO/service đọc và ghi `imagesUrl` dạng danh sách; response `images` kết hợp ảnh đại diện với ảnh phụ theo thứ tự, bỏ đường dẫn trùng để bộ chọn ảnh sử dụng. EF Core tắt SQL `OUTPUT` trực tiếp cho bảng có trigger. Trang quản trị có ô nhập tối đa 3 đường dẫn ảnh phụ, mỗi dòng một đường dẫn; đổi ảnh đại diện hoặc sửa thông tin sản phẩm không làm mất danh sách ảnh phụ.
- Đánh giá: Đã sửa hiểu nhầm ban đầu theo phản hồi của người dùng, thay đổi trực tiếp schema chứ không chỉ thêm thuộc tính ở API. Sau khi chuyển đổi, 30 danh sách được để `[]` vì chưa có 3 ảnh phụ thật; không điền đường dẫn giả. Việc tìm và điền ảnh sau đó được người dùng yêu cầu riêng ở AI-21.
- Cách kiểm chứng: **142/142 test backend**, **52/52 test frontend** và build thành công; frontend còn cảnh báo kích thước bundle. Test kiểm tra một dòng JSON cho 3 ảnh, thứ tự, giữ ảnh khi không gửi danh sách, thay/xóa ảnh phụ, giữ ảnh đại diện, từ chối dữ liệu không hợp lệ và quan hệ một-một. Chạy thử chuyển đổi/rerun trong transaction rồi rollback trước khi áp dụng thật. Trên SQL Server thật, thử ghi 3 đường dẫn và rollback; xác nhận object JSON, 4 ảnh, null, chuỗi rỗng và đường dẫn trùng bị từ chối. Mọi dữ liệu thử được rollback. Kiểm tra API theo ID/slug, tìm kiếm và trang chủ đọc được cấu trúc mới; khởi động lại backend cục bộ để nạp mã mới.
- Tệp chính: `docs/database/product-images.sql`; `BackendApi/Models/ProductImage.cs`, `Models/Product.cs`, `Data/AppDbContext.cs`, `DTOs/ProductImagePaths.cs`, các DTO/service sản phẩm; `frontend/src/services/ProductService.js`, `pages/AdminProductsPage.jsx`; `BackendApi.Tests/ProductImageTests.cs`, `frontend/tests/productImages.test.js`.
- Tỷ lệ mã AI còn giữ lại: Các chỉnh sửa trong phiên do Codex thực hiện; chưa đo tỷ lệ sau nghiệm thu. Kết quả kiểm thử nêu trên là kiểm thử bằng công cụ của AI.
- Điều học được: Cần chốt nơi lưu dữ liệu và cấu trúc cột trước khi triển khai API; phân biệt ảnh đại diện với 3 ảnh phụ; giữ đồng bộ schema, model, DTO và giao diện; kiểm tra cả ràng buộc SQL và hành vi cập nhật qua EF Core.

### [AI-21] Tìm, tải 90 ảnh phụ và hiển thị 4 ảnh cho mỗi sản phẩm

- Ngày / Người dùng: 2026-11-24 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ / Giai đoạn: Codex (OpenAI), tìm kiếm web/hình ảnh, Node.js, PowerShell, SQL Server, Chrome headless qua CDP / Chuẩn bị tài nguyên, cập nhật dữ liệu và kiểm tra tích hợp.
- Task / Commit / PR: Ảnh thật cho trang chi tiết sản phẩm / `develop`; chưa commit, push hoặc mở PR.
- Prompt chính: “lên mạng tìm 3 hình ảnh cho mỗi sản phẩm và tải về lưu trong wwwroot/images/products và chèn đường dẫn vào trong bảng product_images”.
- Kết quả AI thực hiện: Đọc lại 30 sản phẩm trong SQL, tìm bộ ảnh theo đúng mẫu sản phẩm từ trang hãng hoặc nhà bán lẻ; tải **90 ảnh phụ** vào `BackendApi/wwwroot/images/products`. Tên tệp theo mẫu `<ten-anh-dai-dien>-gallery-1/2/3.<jpg|png|webp>`. Ghi đúng 3 đường dẫn cục bộ cho từng bản ghi `product_images.images_url`, giữ 30 ảnh đại diện; thư mục có **120 ảnh sản phẩm** sau khi hoàn tất, không tính `.gitkeep`.
- Đánh giá và chỉnh sửa: Một số nguồn chặn tải hoặc không còn trang sản phẩm nên đổi nguồn. Khi rà ảnh, phát hiện nguồn Razer dùng ảnh mẫu có dây dù tiêu đề là V3 Pro và ảnh Lenovo chứa cấu hình không khớp mô tả SQL; đã thay bộ ảnh tương ứng. Thay ảnh Seagate 200px bằng ảnh lớn hơn. Đối chiếu ảnh bằng bảng xem trước trước khi ghi dữ liệu; không dùng ảnh AI sinh hoặc nhân bản ảnh đại diện để đủ số lượng.
- Dữ liệu và khả năng chạy lại: Sao lưu database trước khi điền ảnh. Script SQL kiểm tra ID, SKU, tên và ảnh đại diện để tránh gắn nhầm sau khi dữ liệu thay đổi; kiểm tra mảng có đúng 3 đường dẫn; dừng nếu danh sách ảnh đã bị sửa bởi thao tác khác. Chạy lại không chèn bản ghi trùng và không cập nhật lại các danh sách đã giống kết quả cần ghi.
- Cách kiểm chứng tệp/API: Trình duyệt giải mã được cả 120 ảnh; kiểm tra 90 ảnh mới có định dạng thực phù hợp phần mở rộng, kích thước ảnh hợp lệ, SHA-256 không trùng trong từng bộ ảnh hoặc trùng nguyên tệp ảnh đại diện. Kiểm tra cả 30 API chi tiết trả `imagesUrl` có 3 ảnh phụ và `images` có 4 ảnh; tải cả 90 URL ảnh qua backend đều thành công và hash khớp tệp cục bộ. Kiểm tra ràng buộc SQL không phát hiện lỗi; chạy lại script cho kết quả 0 insert/0 update, cả 30 bản ghi vẫn có đúng 3 ảnh phụ.
- Cách kiểm chứng giao diện: Chrome headless mở trang chi tiết của 4 sản phẩm đại diện ID **1, 2, 23, 30** qua frontend cổng 5173 và backend/SQL thật. Mỗi trang có 4 nút chọn ảnh; lần lượt chọn cả 4, kiểm tra ảnh lớn tải được, đường dẫn đúng và trạng thái `aria-pressed` cập nhật. Đây là 16 lượt chọn trên 4 trang đại diện, không khẳng định đã thao tác thủ công hoặc chạy toàn bộ kiểm thử giao diện cho cả 30 trang.
- Tệp bàn giao: `docs/database/cap-nhat-anh-phu-san-pham.sql`; `docs/database/product-image-sources.json` ghi nguồn trang, URL tải, đường dẫn cục bộ, kích thước, dung lượng và SHA-256 cho từng ảnh; 90 tệp ảnh mới trong `BackendApi/wwwroot/images/products`.
- Bằng chứng cục bộ: Script tải/đối chiếu, ảnh chụp xem trước và kết quả kiểm tra nằm trong `BackendApi/obj/product-image-import/`, được Git bỏ qua. Bản sao database được SQL Server lưu ngoài repository và đã kiểm tra bằng `RESTORE VERIFYONLY ... WITH CHECKSUM`.
- Tỷ lệ mã AI còn giữ lại: Script SQL, manifest và thao tác chuẩn bị dữ liệu do Codex thực hiện; các ảnh được tải từ nguồn web đã ghi nhận, không phải ảnh do AI tạo. Chưa có tỷ lệ nghiệm thu hoặc xác nhận kiểm thử thủ công của người dùng.
- Điều học được: Không chỉ dựa vào tiêu đề trang bán hàng khi chọn ảnh; cần rà đúng mẫu máy/phiên bản, kiểm tra tệp ảnh thực, lưu nguồn và hash, rồi kiểm chứng đường dẫn xuyên suốt từ CSDL qua API tới bộ chọn ảnh trên trang chi tiết.

### [AI-22] Chuẩn bị commit tính năng hiển thị nhiều ảnh trên nhánh riêng

- Ngày / Người dùng: 2026-11-24 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ / Giai đoạn: Codex (OpenAI), Git, .NET SDK, Node.js/npm / Kiểm tra nội dung commit và bàn giao mã nguồn.
- Yêu cầu: Commit/push lên một nhánh riêng, nội dung tập trung vào tính năng hiển thị nhiều ảnh, dùng thông điệp đúng chuẩn; không đưa thư mục `docs` và `appsettings` của backend lên GitHub, cập nhật những thay đổi còn lại.
- Nhánh: `feature/TM-03-hien-thi-nhieu-anh`, tạo từ `develop` tại `ef08c45`. Git HTTPS ban đầu chưa chọn được tài khoản; kết nối GitHub trong phiên cũng chưa truy cập được repository. Sau khi chỉ định tài khoản `0306241458-debug` đã lưu trong Git Credential Manager, `git fetch origin` thành công và xác nhận `origin/develop` vẫn ở đúng commit nền này; nhánh chức năng chỉ có thêm commit của tính năng.
- Phạm vi chuẩn bị commit: Mã backend/frontend và kiểm thử cho mảng 3 ảnh phụ, AI log, 90 ảnh mới và việc xóa 45 ảnh không còn sử dụng. Tổng cộng 149 tệp; chỉ stage theo phạm vi cho phép. Các tệp trong mọi thư mục `docs` và `BackendApi/**/appsettings*.json` được giữ ở máy, không stage; không đưa thư mục sinh tự động, dependency hoặc thông tin xác thực vào commit.
- Kiểm chứng: Xuất mã đã stage sang snapshot tạm riêng; chạy **142/142 test backend**, **52/52 test frontend** và build frontend thành công. Snapshot dùng nội dung cấu hình đã có trong Git thay vì cấu hình Development đang sửa trên máy. Sau kiểm tra chỉ bổ sung mục nhật ký này, không thay đổi mã đã kiểm thử. `git diff --cached --check` đạt; kiểm tra danh sách stage không có đường dẫn bị loại và có đủ 90 ảnh phụ.
- Nội dung commit: `feat(TM-03): hien thi nhieu anh tren trang chi tiet san pham`; trailer `AI-assisted: Codex (OpenAI) [AI-18, AI-19, AI-20, AI-21, AI-22]`. Nội dung mô tả mảng ảnh phụ, ảnh đại diện, API/giao diện, tài nguyên ảnh và kiểm thử; không dùng thông điệp chung chung như “update”.
- Giới hạn bàn giao: Các script schema/dữ liệu SQL và manifest nguồn ảnh trong `docs/database` chỉ ở máy theo yêu cầu loại `docs`; việc push mã nguồn không tự chuyển database cục bộ sang GitHub. CSDL chạy tính năng cần cấu trúc `product_images.images_url` đã mô tả ở AI-20. Không merge vào `develop` hoặc `main` trong bước này.
- Vai trò và điều học được: Người dùng quyết định nhánh và phạm vi loại trừ; AI chuẩn bị, rà soát và kiểm thử nội dung commit. Cần phân biệt working tree với index, kiểm tra đúng phần được đưa lên và phân biệt commit cục bộ với push thành công lên remote.

### [AI-23] Hiển thị đánh giá, số sao và lượt bán theo CSDL

- Ngày / Người dùng: 2026-11-24 / Trịnh Văn Vũ Khoa — TV3.
- Công cụ / Giai đoạn: Codex (OpenAI), .NET/EF Core, SQL Server, Node.js/npm, Chrome headless / Kiểm tra và tích hợp dữ liệu backend với giao diện.
- Yêu cầu: Kiểm tra dự án và hiển thị đánh giá, lượt bán, số sao theo backend/CSDL hiện tại.
- Phát hiện: Trang chi tiết dùng đánh giá trong localStorage thay vì API; bước chuẩn hóa riêng của trang chi tiết bỏ các trường sold/reviewCount/rating. API danh mục chưa loại đánh giá ẩn/xóa. Khi kiểm tra trên SQL Server thật, endpoint đánh giá có dữ liệu lỗi 500 do ánh xạ navigation tạo cột UserId1 không tồn tại.
- Thay đổi backend: Gắn navigation Review.User/Review.Product với đúng user_id/product_id; thống kê điểm và số đánh giá chỉ lấy reviews đang hiển thị và chưa xóa, thống nhất product_id với danh sách đánh giá; loại sản phẩm đã xóa khỏi trang chủ/API đánh giá. Lượt bán cộng quantity của đơn hoàn thành (SQL status=5), hỗ trợ các tên trạng thái hoàn thành cũ.
- Thay đổi frontend: Hiển thị sao trung bình, số đánh giá và số lượng đã bán ở đầu trang chi tiết; giữ thống kê backend qua bước chuẩn hóa. Đọc nội dung đánh giá qua API, tải đủ các trang để lọc/phân bố sao chính xác, giữ totalCount/averageRating từ backend; bỏ localStorage và các điều khiển hữu ích/tiêu đề mà backend chưa có trường tương ứng. Form gửi đúng orderItemId/rating/comment và token, lấy tên từ tài khoản; chỉ cho gửi khi có đơn hoàn thành và chưa đánh giá. Lỗi tải được hiển thị với nút thử lại, không biến thành trạng thái chưa có đánh giá.
- Kiểm chứng tự động: 145/145 test backend và 62/62 test frontend đạt. Có kiểm thử SQL sinh ra không chứa shadow FK, đánh giá ẩn/xóa, đơn chưa hoàn thành/đã trả/hủy, nhiều trang đánh giá, payload gửi và lỗi backend. Production build frontend thành công; còn cảnh báo kích thước bundle sẵn có.
- Đối chiếu CSDL thật: Cả 30 sản phẩm khớp số sao/số đánh giá/lượt bán trên API trang chủ, danh sách, chi tiết và đánh giá; tổng 10 đánh giá đang hiển thị, 18 đơn vị sản phẩm trong đơn hoàn thành. Đối chiếu 60 lần xuất hiện sản phẩm trong các nhóm trang chủ và 30 sản phẩm qua phân trang danh sách.
- Kiểm chứng giao diện: Chrome headless kiểm tra 32 thẻ trang chủ, 12 thẻ trang danh sách, chi tiết ID 3/5/1/14; có sao 5/3, chưa có đánh giá, đã bán 0/1/2. Kiểm tra màn hình 1440/390px không tràn ngang, đánh giá localStorage cũ không ảnh hưởng, khách chưa đăng nhập/tài khoản mẫu chưa mua không gửi được, giả lập API 503 hiển thị lỗi và thử lại thành công. Đường gửi đánh giá được kiểm thử qua mock frontend và service backend, không tạo đơn/đánh giá giả trong CSDL thật.
- Bằng chứng cục bộ: BackendApi/obj/review-integration/sql-api-verified.json, ui-verified.json, verify-ui.mjs, reviews-desktop.png và reviews-mobile.png; đều trong thư mục obj được Git bỏ qua.
- Giới hạn: Dữ liệu CSDL trong bước này chỉ đọc; không bổ sung đánh giá/lượt bán mẫu. Chưa commit/push các thay đổi của yêu cầu này. Giữ nguyên các tệp docs và appsettings đang có ở máy theo phạm vi loại trừ trước đó.

### [AI-24] Commit và push phần đánh giá, số sao, lượt bán

- Ngày / Người dùng: 2026-11-24 / Trịnh Văn Vũ Khoa — TV3.
- Yêu cầu: “commit push lên nhánh github”. Tiếp tục giữ local toàn bộ thư mục docs và các tệp appsettings của backend theo yêu cầu trước đó.
- Phạm vi: Các thay đổi backend/frontend và kiểm thử của AI-23; nhật ký AI cùng commit. Dùng nhánh hiện tại feature/TM-03-hien-thi-nhieu-anh, bổ sung commit riêng cho chức năng TM-09. Không đưa dữ liệu CSDL cục bộ, cấu hình appsettings, tệp docs hoặc thư mục build vào commit.
- Kiểm tra trước commit: Đọc lại diff, xác nhận không có thay đổi mã nguồn sau lần kiểm chứng AI-23 (145 test backend, 62 test frontend, production build và đối chiếu SQL/API/giao diện đạt). Fetch origin bằng tài khoản Git Credential Manager đã có; local và remote của nhánh đều ở 378ffce trước commit. Kiểm tra nội dung stage và git diff --cached --check trước khi ghi commit.
- Nội dung commit: feat(TM-09): dong bo danh gia va luot ban theo CSDL; trailer AI-assisted: Codex (OpenAI) [AI-23, AI-24]. Push thường lên nhánh hiện tại, không force push hoặc merge vào develop/main.
