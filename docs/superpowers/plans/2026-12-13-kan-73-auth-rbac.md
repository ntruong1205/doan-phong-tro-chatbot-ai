# KAN-73 — Kế hoạch triển khai tài khoản và phân quyền

> **Cho agent triển khai** Dùng `superpowers:subagent-driven-development` hoặc `superpowers:executing-plans` để triển khai từng task. Đánh dấu checkbox sau khi xác minh kết quả.

**Mục tiêu** — Cung cấp API đăng ký, đăng nhập và kiểm tra quyền dùng chung cho KAN-76.

**Kiến trúc** — Module Auth xác thực Bearer JWT, tải danh tính và vai trò từ PostgreSQL, rồi áp dụng guard vai trò. Module tin đăng dùng danh tính đã xác thực để kiểm tra quyền sở hữu theo ERD.

**Stack** — Node.js 24 LTS, npm, TypeScript, NestJS, PostgreSQL, Prisma 7 nếu KAN-32 chưa có công cụ migration, Argon2id, Jest và Supertest. [Prisma và NestJS](https://www.prisma.io/docs/guides/v7/frameworks/nestjs)

**Thiết kế** — [Thiết kế KAN-73 đã duyệt](../specs/2026-12-13-kan-73-auth-rbac-design.md)

## Ràng buộc chung

- Nhánh `feat/KAN-73-auth-rbac`, PR chỉ cho KAN-73 và hướng vào `develop`. Mỗi commit mở đầu bằng `KAN-73:`. Review theo `AGENTS.md` và mẫu PR.
- Base path `/api/v1`. Lỗi theo `{ error: { code, message, details?, requestId } }`. Vai trò là `student`, `landlord`, `admin`. Tài khoản công khai chỉ chọn `student` hoặc `landlord`.
- Dùng schema theo ERD, dữ liệu mẫu và `.env.example` với placeholder. Mật khẩu, hash và vật liệu ký JWT được giữ trong thành phần cần chúng.
- Các giá trị tạm dùng gồm mật khẩu 15–128 ký tự và TTL mặc định 900 giây. PO còn quyết định cơ chế cấp admin chính thức, chính sách mật khẩu, thời hạn phiên và YC12. OpenAPI mô tả ba route đã duyệt. Refresh, thu hồi khi logout và xác minh email/SĐT thuộc các quyết định mở.
- Khi phối hợp KAN-76, xác nhận stack, lệnh chạy, vai trò, `AuthenticatedUser`, decorator và khóa ngoại. Với KAN-32, xác nhận bên sở hữu migration và kiểu khóa trước khi chốt migration dùng chung.

## Cấu trúc tệp

| Đường dẫn | Trách nhiệm |
| --- | --- |
| `backend/package.json`, `backend/package-lock.json`, `backend/tsconfig.json`, `backend/eslint.config.mjs`, `backend/.env.example` | Cấu hình npm, TypeScript, lint và biến môi trường mẫu |
| `backend/prisma.config.ts`, `backend/prisma/schema.prisma`, `backend/prisma/migrations/` | Kết nối CLI, ánh xạ ERD và lịch sử migration nếu KAN-73 sở hữu schema ban đầu |
| `backend/src/main.ts`, `backend/src/app.module.ts`, `backend/src/http/api-error.filter.ts` | Khởi động Nest, validation toàn cục và chuẩn hóa lỗi |
| `backend/src/database/prisma.service.ts`, `backend/src/users/users.repository.ts` | Vòng đời kết nối và truy vấn tài khoản |
| `backend/src/auth/` | Module, controller, DTO, service, hash, JWT, guard và decorator dùng chung |
| `backend/src/cli/create-admin.ts` | Cấp tài khoản quản trị qua đầu vào nội bộ |
| `backend/test/` | Cấu hình Jest và ca kiểm thử trên PostgreSQL riêng |
| `backend/openapi.yaml`, `README.md` | Hợp đồng REST, hướng dẫn chạy và ví dụ tích hợp |

## Điểm cần kiểm thử kỹ

- Hai lần đăng ký song song với email chỉ khác hoa/thường và khoảng trắng. Trả đúng một `201` và một `409`.
- Payload đăng ký chứa `role: "admin"` hoặc trường ngoài hợp đồng. Trả `400` và CSDL không tạo bản ghi.
- Tài khoản đổi vai trò sau khi cấp token. Guard áp dụng vai trò hiện tại trong CSDL.
- Tài khoản bị xóa sau khi cấp token. API bảo vệ trả `401`.
- Cấp admin với email đã tồn tại. Lệnh thất bại và vai trò tài khoản cũ được giữ nguyên.

## Task 1 — Đăng ký và migration tài khoản

**Tệp** — Cấu hình backend, bootstrap HTTP, tầng DB, `auth.module.ts`, `auth.controller.ts`, `auth.service.ts`, `register.dto.ts`, `password.service.ts`, `role.ts`, `backend/test/auth.e2e-spec.ts`.

**Giao diện** — `Role.Student = "student"`, `Role.Landlord = "landlord"`, `Role.Admin = "admin"`. `AuthenticatedUser = { id: string; role: Role }`. `UsersRepository.create(input: { email: string; passwordHash: string; role: Role }): Promise<AuthenticatedUser>`, `findByEmail(email: string): Promise<(AuthenticatedUser & { passwordHash: string }) | null>`, `findIdentityById(id: string): Promise<AuthenticatedUser | null>`. `AuthService.register(input: RegisterDto): Promise<AuthenticatedUser>`. `PasswordService.hash(password: string): Promise<string>` và `verify(hash: string, password: string): Promise<boolean>`.

- [ ] Kiểm tra `origin/develop` và bàn giao KAN-32. Dùng lại schema tài khoản đã có nếu được bàn giao. Nếu nhóm giao KAN-73 khởi tạo, tạo migration `init_nguoi_dung` cho đúng một bảng. Ánh xạ `id → ma_nguoidung`, `passwordHash → matkhau`, `role → vaitro`, `createdAt → ngaytao`. Áp dụng kiểu khóa đã thống nhất, email unique và ràng buộc ba vai trò.
- [ ] Tạo cấu hình Nest/TypeScript tối thiểu, Prisma với adapter PostgreSQL và kết nối dev/test tách riêng. Cài dependency chốt qua lockfile. Tạo scripts `db:generate`, `db:deploy`, `build`, `lint`, `test:e2e` và `start:dev`. Với Prisma 7, đặt tên tệp config theo phiên bản đã khóa. Giữ generated client và biến môi trường cục bộ ngoài Git.
- [ ] Viết ca `registersStudentAndLandlord` với `201`, body chỉ gồm `id` và `role`. Viết `storesArgon2idHash` dùng fixture và xác nhận hash kiểm tra được với mật khẩu mẫu. Viết `rejectsAdminAndUnknownFields` với `400 VALIDATION_ERROR` và số bản ghi bằng 0 cho email thử. Viết `rejectsInvalidEmailAndPasswordBounds` với email sai và mật khẩu 14 hoặc 129 ký tự. Viết `registrationIsUniqueUnderConcurrency` kỳ vọng `[201, 409]` và `EMAIL_ALREADY_REGISTERED`.
- [ ] Chạy `npm run test:e2e -- -t 'register|registration|storesArgon2idHash|rejectsAdmin|rejectsInvalidEmail'` và xác nhận thất bại vì route hoặc nghiệp vụ chưa có. Chuẩn bị PostgreSQL test và áp migration trước khi dùng kết quả test làm bằng chứng.
- [ ] Triển khai `POST /auth/register`, allowlist field/role, chuẩn hóa email, băm Argon2id theo thiết kế và chuyển lỗi trùng tại CSDL thành `409`. Dùng validation và bộ lọc lỗi chuẩn hóa, giới hạn chi tiết validation ở tên field và mã vấn đề.
- [ ] Chạy lại nhóm test đăng ký, `npm run build` và `npm run lint`. Xác minh `npm run db:deploy` thành công trên DB rỗng và lần chạy tiếp theo báo không còn migration cần áp dụng.
- [ ] Commit nhóm tệp của task với `KAN-73: Them dang ky va migration tai khoan`.

## Task 2 — Đăng nhập, danh tính và phân quyền

**Tệp** — DTO login, `auth.service.ts`, `auth.controller.ts`, `auth.module.ts`, `auth.guard.ts`, `roles.guard.ts`, `public.decorator.ts`, `roles.decorator.ts`, `current-user.decorator.ts`, `backend/test/auth.e2e-spec.ts`.

**Giao diện** — `AuthService.login(input: LoginDto): Promise<LoginResult>`. `LoginResult = { accessToken: string; tokenType: "Bearer"; expiresIn: number; user: AuthenticatedUser }`. `@Public()`, `@Roles(...roles: Role[])`, `@CurrentUser()`. Hai guard xuất từ AuthModule; AuthGuard chạy trước RolesGuard.

- [ ] Viết `loginReturnsTokenForAllRoles` với ba vai trò, token type `Bearer`, `expiresIn: 900` và user chỉ có `id`, `role`. Viết `loginRejectsInvalidCredentialsUniformly` kiểm tra email chưa đăng ký và mật khẩu sai cùng trả `401 INVALID_CREDENTIALS` với cùng thông điệp.
- [ ] Viết `meRequiresValidBearerToken` kiểm tra token thiếu, sai chữ ký, hết hạn, sai issuer hoặc audience đều trả `401 UNAUTHENTICATED` và header Bearer. Viết `meReturnsAuthenticatedIdentity` kiểm tra token hợp lệ trả `200` và `{ id, role }`. Viết `deletedAccountCannotUsePreviousToken` kỳ vọng `401` sau khi xóa bản ghi.
- [ ] Viết `roleGuardUsesCurrentRole` trên controller chỉ có trong test. Student nhận `403 FORBIDDEN` khi gọi route admin, admin nhận `200`, sau khi đổi vai trò trong CSDL thì token admin cũ nhận `403`. Kiểm tra route bảo vệ thiếu token trả `401` ngay cả khi khai báo role. Kiểm tra route `@Public()` cho khách truy cập.
- [ ] Chạy `npm run test:e2e -- -t 'login|meRequires|meReturns|deletedAccount|roleGuard'` và xác nhận test mới thất bại ở hành vi chưa triển khai.
- [ ] Triển khai `POST /auth/login`, `GET /me`, hai guard toàn cục và decorator. Kiểm tra cấu hình ký/issuer/audience khi khởi động. JWT mang `sub` và metadata phiên. Guard tải danh tính từ DB và từ chối nếu tài khoản vắng mặt. Validator login kiểm tra kiểu và cấu trúc, mật khẩu sai trả lỗi đăng nhập chung. Gắn `@Public()` cho đăng ký và đăng nhập.
- [ ] Chạy lại nhóm test mới rồi chạy `npm run test:e2e`, `npm run build` và `npm run lint`.
- [ ] Commit với `KAN-73: Them dang nhap va guard phan quyen`.

## Task 3 — Cấp admin và bàn giao hợp đồng

**Tệp** — `backend/src/cli/create-admin.ts`, `backend/package.json`, `backend/test/create-admin.e2e-spec.ts`, `backend/openapi.yaml`, `README.md`.

**Giao diện** — `npm run admin:create` đọc email và mật khẩu nội bộ qua đầu vào được bảo vệ. `createAdmin(input: { email: string; password: string }): Promise<AuthenticatedUser>` dùng cùng quy ước email và băm. Lệnh trả mã thoát khác 0 khi trùng email hoặc dữ liệu không hợp lệ.

- [ ] Viết `createAdminCanLogIn` và `createAdminRefusesExistingAccount`. Kỳ vọng đăng nhập thành công với vai trò `admin` cho bản ghi mới, thao tác trùng báo lỗi và vai trò cũ giữ nguyên.
- [ ] Chạy `npm run test:e2e -- -t 'createAdmin'` và xác nhận fail do chưa có lệnh cấp admin.
- [ ] Triển khai lệnh nội bộ cùng đường ghi tài khoản và cơ chế hash. Kiểm tra không in mật khẩu, hash hoặc token. Giữ cơ chế này ở CLI.
- [ ] Ghi OpenAPI cho ba route và các lỗi đã triển khai, khai báo Bearer JWT cho `GET /me`. Xác thực cú pháp OpenAPI bằng trình kiểm tra và đối chiếu các mã phản hồi, schema, TTL mẫu với suite API.
- [ ] Cập nhật README với `npm ci`, cấu hình PostgreSQL dev/test, `npm run db:generate`, `npm run db:deploy`, `npm run start:dev`, `npm run admin:create` và các lệnh kiểm thử. Ghi một ví dụ dùng `@Public()`, `@Roles(Role.Landlord)`, `@Roles(Role.Admin)` và `@CurrentUser()` cho KAN-76, cùng mapping khóa ngoại từ thiết kế và các mục PO còn mở.
- [ ] Chạy từ môi trường kiểm thử riêng theo README. Lưu lệnh, mã thoát và số ca pass/fail cho build, lint, API e2e, migration, kiểm tra OpenAPI và `git diff --check`. Nếu Docker chưa chạy, xác minh Docker Desktop hoặc PostgreSQL dev/test riêng trước khi chạy migration và suite API. Mọi bước bị chặn cần ghi lý do thực tế.
- [ ] Commit với `KAN-73: Them cap admin noi bo va tai lieu API`. Hoàn thiện bàn giao KAN-76, push nhánh feature và tạo draft PR vào `develop` theo template, dẫn commit và bằng chứng thực tế. Giữ KAN-10 trong quy trình Jira của nhóm.
