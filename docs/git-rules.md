# Quy tắc Git – Nhóm 1 – TECHSTORE

## 1. Mô hình nhánh
| Nhánh | Mục đích | Quy tắc |
| --- | --- | --- |
| main | Bản phát hành theo mốc | Chỉ merge từ develop khi gắn tag v0.1, v0.5, v1.0 |
| develop | Tích hợp mã cả nhóm | Chỉ nhận PR đã được review |
| feature/TM-xx-mo-ta | Làm một chức năng | Tạo từ develop, xóa sau khi merge |
| fix/TM-xx-mo-ta | Sửa lỗi | Tạo từ develop |
| docs/mo-ta | Tài liệu, báo cáo | Tạo từ develop |

Ví dụ: feature/TM-05-gio-hang, fix/TM-06-tru-ton-kho, docs/git-rules.

## 2. Quy trình mỗi ngày
1. `git checkout develop` → `git pull origin develop` → `git checkout -b <nhánh>`
2. Commit nhỏ, thường xuyên (mỗi phần chạy được là một commit).
3. Cuối buổi `git push -u origin <nhánh>` (kể cả khi chưa xong).
4. Mở PR vào develop, điền mẫu PR, chọn 1 reviewer, dán link PR vào thẻ Trello, kéo thẻ sang "Chờ review".
5. Reviewer Approve/Request changes kèm nhận xét thực chất; sau khi Approve thì Create a merge commit → Delete branch.
6. Thẻ chỉ sang "Hoàn thành" khi PR đã merge.

## 3. Quy ước commit (Conventional Commits)
`<loại>(<mã chức năng>): <mô tả ngắn>`
- Loại: feat, fix, refactor, test, docs, chore.
- Ví dụ: `feat(TM-05): them san pham vao gio hang`, `docs: bien ban hop so 02`.
- Commit có mã do AI sinh thêm trailer: `AI-assisted: Claude [AI-05]`.
- Cấm các thông điệp vô nghĩa: update, fix, aaa, final.

## 4. Quy tắc cấm
- Không commit thẳng main hoặc develop; không `git push --force` lên develop/main.
- Không tự merge PR của mình khi chưa có Approve.
- Không commit hộ người khác.
- Không đẩy .env, mật khẩu, khóa API, thư mục bin/, obj/, .vs/.
- Có xung đột ở file người khác viết: hỏi người đó trước khi chọn.

## 5. Quy tắc review
- Nhận xét phải cụ thể (ví dụ: "Thiếu kiểm tra tồn kho ở server"), không chỉ "OK".
- Review trong vòng 24 giờ.
- Kiểm tra: chạy được, có kiểm tra dữ liệu ở server, không lộ bí mật, tiền dùng decimal, commit đúng quy ước.

## 6. AI log
- Mỗi người một file `ai-logs/tvX-ho-ten.md`, ghi ngay sau khi dùng AI, cùng commit liên quan.
- Mô tả PR có mục "Phần có AI hỗ trợ" và "Đã kiểm chứng bằng".