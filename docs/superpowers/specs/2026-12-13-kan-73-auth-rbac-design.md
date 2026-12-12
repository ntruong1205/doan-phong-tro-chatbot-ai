# KAN-73 — Thiết kế tài khoản và phân quyền

Trạng thái dự thảo chờ Leader duyệt. Nhánh `feat/KAN-73-auth-rbac` lấy từ `origin/develop` tại `ad546dc`. Bàn giao qua PR vào `develop`.

## Mục tiêu và phạm vi

KAN-73 thực hiện YC01 của story KAN-10. Sinh viên và chủ trọ tự đăng ký, ba vai trò đều đăng nhập được, và API có cơ chế dùng chung để xác thực và kiểm tra vai trò trên máy chủ. KAN-76 dùng cơ chế này để triển khai kiểm tra chủ sở hữu tin và quyền duyệt tin. Các API tin đăng, duyệt lại và nhật ký thuộc phần tích hợp KAN-76.

`develop` hiện có tài liệu KAN-23 và báo cáo QA KAN-33. Chưa có mã backend, tệp OpenAPI, ERD đã duyệt hoặc migration trên nhánh này. Leader xác nhận Anh Quân chưa có stack backend. Hợp đồng bên dưới là đề xuất để Leader duyệt và Anh Quân xác nhận trước khi hai nhánh phụ thuộc vào nhau.

Nguồn dự án gồm [KAN-73](https://thptpvh.atlassian.net/browse/KAN-73), [KAN-10](https://thptpvh.atlassian.net/browse/KAN-10), [KAN-76](https://thptpvh.atlassian.net/browse/KAN-76), [KAN-23](../../backend/KAN-23-kien-truc-va-hop-dong-api-du-thao.md), [KAN-33](../../quality/KAN-33-bao-cao-kiem-tra-migration-seed-va-review-unique.md), [SOW v0.2](../../../SOW_Website_PhongTro_ChatbotAI_v0.2.docx) và [Phát biểu phạm vi](../../../Phat_bieu_pham_vi_Website_phong_tro_chatbot_AI.docx).

## Phương án

| Phương án | Tác động |
| --- | --- |
| NestJS, PostgreSQL và Bearer JWT | KAN-76 dùng chung guard và gọi thử API qua header dự thảo của KAN-23. JWT có hạn ngắn. Máy chủ truy vấn tài khoản mỗi lần xác thực để áp dụng vai trò hiện tại. |
| NestJS, PostgreSQL và cookie phiên | Hỗ trợ thu hồi phiên tức thời. Cần lưu phiên trên máy chủ và chốt cấu hình cookie, CSRF cùng cách frontend và API triển khai. |

Đề xuất Node.js LTS, TypeScript, NestJS và PostgreSQL với Bearer JWT để giữ hợp đồng REST của KAN-23. Backend dùng npm và lockfile, PostgreSQL phải là DB riêng cho dev/test. README khi bàn giao ghi đúng lệnh cài, migrate, chạy và kiểm thử đã xác minh.

## Hợp đồng HTTP

Base path `/api/v1`. Các lỗi dùng cấu trúc `{ error: { code, message, details?, requestId } }` theo KAN-23.

| Route | Input và kết quả |
| --- | --- |
| `POST /auth/register` | Nhận đúng `email`, `password`, `role`. Chỉ nhận `student` và `landlord`. `201` trả `{ id, role }`, `400 VALIDATION_ERROR` khi dữ liệu sai hoặc có trường ngoài danh sách, `409 EMAIL_ALREADY_REGISTERED` khi trùng email. Sau đăng ký, client gọi login. |
| `POST /auth/login` | Nhận `email`, `password`. `200` trả `{ accessToken, tokenType: "Bearer", expiresIn, user: { id, role } }`, với `expiresIn` tính theo giây. `400 VALIDATION_ERROR` khi payload sai cấu trúc. `401 INVALID_CREDENTIALS` dùng cùng phản hồi cho email chưa đăng ký và mật khẩu sai. |
| `GET /me` | Yêu cầu Bearer token. `200` trả `{ id, role }`. `401 UNAUTHENTICATED` khi thiếu token, token không hợp lệ, hết hạn hoặc tài khoản không còn tồn tại. |

`AuthGuard` kiểm tra chữ ký, issuer, audience và hạn dùng trước khi tải user từ ID trong claim `sub`. JWT chỉ chứa ID và metadata phiên cần thiết. Vai trò lấy từ CSDL. Token đã phát hành hết hiệu lực theo TTL hoặc khi tài khoản không còn tồn tại. API yêu cầu xác thực trả `401` kèm `WWW-Authenticate: Bearer` khi thiếu phiên hợp lệ. `RolesGuard` chạy sau xác thực và trả `403 FORBIDDEN` khi vai trò hiện tại không thuộc danh sách cho phép. OpenAPI ghi rõ Bearer scheme và các mã phản hồi thực tế.

## Hợp đồng cho Anh Quân và KAN-76

- `AuthenticatedUser` gồm `id: string` (UUID) và `role: Role`. `Role` có ba giá trị `student`, `landlord`, `admin`. Khách là request công khai, không phải giá trị lưu trong bảng `users`.
- Auth và kiểm tra vai trò dùng guard toàn cục, private theo mặc định. KAN-76 gắn `@Public()` cho API đọc tin đã duyệt và `@Roles(Role.Landlord)` cho tạo/sửa/ẩn tin. Endpoint duyệt hoặc từ chối dùng `@Roles(Role.Admin)`. `@CurrentUser()` trả `AuthenticatedUser` đã được guard xác thực.
- KAN-76 lấy `ownerId` từ `user.id` khi tạo tin. Khi sửa/ẩn, module tin đối chiếu `user.id` với chủ sở hữu tại thời điểm ghi và trả `403` khi sai chủ. Những khóa ngoại như `listings.owner_id` và ID người duyệt tham chiếu `users.id`.

## CSDL và thông tin xác thực

- Bảng `users` đề xuất có `id` UUID khóa chính, `email` duy nhất, `password_hash`, `role` với ràng buộc ba giá trị và `created_at`. Email được trim và chuyển thường theo cùng quy ước khi đăng ký/đăng nhập. Ràng buộc unique xử lý cả hai yêu cầu đăng ký đồng thời.
- Nếu KAN-32 đã bàn giao schema tài khoản khi bắt đầu triển khai, KAN-73 dùng lại bảng và công cụ migration của nhóm. Nếu chưa có, đề xuất KAN-73 sở hữu migration khởi tạo riêng cho `users` bằng Prisma, thống nhất hợp đồng bảng với KAN-32 và KAN-76 trước khi thêm khóa ngoại. Đưa migration tạo `users` vào `develop` trước các migration tham chiếu bảng này. Nếu hai nhánh cùng tạo bảng trong lúc làm song song, đối chiếu lại với `develop` trước khi mở PR để giữ một migration khởi tạo duy nhất.
- Dùng Argon2id cho mật khẩu với salt ngẫu nhiên từ thư viện. Khởi điểm theo OWASP là 19 MiB bộ nhớ, 2 lượt và parallelism 1. Giữ nguyên ký tự mật khẩu khi băm và kiểm tra. Vật liệu ký JWT, mật khẩu và hash chỉ xuất hiện ở nơi cần cho xác thực. Repo dùng placeholder trong `.env.example` và dữ liệu kiểm thử giả. [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

## Chính sách chờ PO quyết định

| Nội dung | Đề xuất để triển khai và kiểm thử YC01 |
| --- | --- |
| Cấp tài khoản quản trị | Dùng lệnh cấp nội bộ do người vận hành chạy, nhận mật khẩu qua đầu vào được bảo vệ, dùng cùng bộ băm và từ chối ghi đè tài khoản đã có. Test tạo admin bằng fixture riêng. API công khai luôn từ chối `admin`. |
| Chính sách mật khẩu | Tạm áp dụng 15–128 ký tự, chấp nhận khoảng trắng và Unicode, hỗ trợ passphrase. Chốt giá trị và quy tắc cuối cùng với PO. [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) |
| Thời hạn phiên | Access token mặc định 15 phút, cấu hình qua biến môi trường, hết hạn thì đăng nhập lại. Refresh và logout có thu hồi phía máy chủ nằm trong dự thảo KAN-23 và cần quyết định riêng trước khi đưa vào OpenAPI thực tế. |
| Xác minh email hoặc SĐT | Giữ YC12 trong backlog đề xuất. KAN-73 dùng email làm định danh đăng nhập và kiểm tra định dạng, chưa gửi OTP hay xác nhận quyền sở hữu email/SĐT. |

## Tiêu chí kiểm thử và bàn giao

Chạy build, lint và test trên môi trường thử nghiệm có PostgreSQL riêng. Suite API kiểm tra hai vai trò tự đăng ký, email trùng sau chuẩn hóa, đăng nhập cả ba vai trò bằng dữ liệu mẫu, sai thông tin, token thiếu/sai/hết hạn, sai vai trò và từ chối tự cấp `admin`. Kiểm tra tài khoản mới chỉ lưu hash, phản hồi không chứa credential và mỗi lỗi khớp OpenAPI. Quyền sở hữu tin được kiểm thử trong KAN-76.

Bàn giao cho Anh Quân lệnh chạy backend và DB, ba route xác thực, chữ ký guard/decorator, cấu trúc user và khóa ngoại. Ghi lệnh cùng kết quả thực tế vào PR KAN-73 theo mẫu. PR vào `develop` để người khác review. Trạng thái story KAN-10 do nhóm quản lý.
