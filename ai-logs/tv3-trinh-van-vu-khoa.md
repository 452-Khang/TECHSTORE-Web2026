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