# Website đăng tin cho thuê phòng trọ cho sinh viên tích hợp chatbot AI

Repository lưu trữ hồ sơ dự án, quy trình phát triển và mã nguồn của nhóm thực hiện đồ án **Website phòng trọ sinh viên tích hợp chatbot AI**.

## Chạy Roomie trên máy phát triển

Xem [hướng dẫn backend và Laragon](backend/ROOMIE.md) và [hợp đồng OpenAPI](backend/openapi.yaml).
Trên máy Windows đã cấu hình, chạy `Roomie.cmd` từ thư mục gốc dự án.

## Chạy API tài khoản KAN-73

Chuẩn bị Node.js 24, npm và PostgreSQL. Tạo hai database riêng cho phát triển và kiểm thử. Trên PowerShell, ở thư mục repo:

```powershell
cd backend
Copy-Item .env.example .env
```

Điền `DATABASE_URL`, `TEST_DATABASE_URL` và `JWT_SECRET` vào `.env`. Dùng khóa JWT ngẫu nhiên tối thiểu 32 byte và giữ `.env` ở máy chạy API. `JWT_TTL_SECONDS` mặc định là 900 giây.

```powershell
npm ci
npm run db:generate
npm run db:deploy
npm run start:dev
```

API mặc định chạy ở cổng 3000 dưới `/api/v1`. Xem schema, payload và lỗi trong [OpenAPI KAN-73](backend/openapi.yaml).

| Endpoint | Cách dùng |
| --- | --- |
| `POST /api/v1/auth/register` | Nhận `email`, `password`, `role` với vai trò `student` hoặc `landlord`. Trả `201` cùng `{ id, role }`. |
| `POST /api/v1/auth/login` | Nhận `email`, `password`. Trả `accessToken`, `tokenType`, `expiresIn` và `user`. |
| `GET /api/v1/me` | Gửi `Authorization: Bearer <accessToken>` để nhận `{ id, role }`. |

### Cấp tài khoản quản trị nội bộ

Sau khi build và migrate database đích, nhập mật khẩu qua dấu nhắc ẩn trên PowerShell 7. Email và mật khẩu được truyền qua stdin.

```powershell
npm run build
$adminEmail = Read-Host 'Email quản trị'
$adminPassword = Read-Host 'Mật khẩu quản trị' -MaskInput
try {
    @{ email = $adminEmail; password = $adminPassword } |
        ConvertTo-Json -Compress |
        npm run --silent admin:create
} finally {
    Remove-Variable adminEmail, adminPassword
}
```

Lệnh dùng cùng chính sách mật khẩu và trả lỗi nếu email đã tồn tại. Chính sách cấp admin, mật khẩu 15–128 ký tự, thời hạn phiên và việc xác minh email/SĐT theo YC12 vẫn chờ PO chốt. Khi token hết hạn, client đăng nhập lại.

### Tích hợp KAN-76

Guard được đăng ký qua `AuthModule` trong `AppModule`. Route mặc định cần xác thực. Gắn `@Public()` lên route đọc tin đã duyệt, `@Roles(Role.Landlord)` lên route tạo, sửa hoặc ẩn tin và `@Roles(Role.Admin)` lên route duyệt hoặc từ chối. `@CurrentUser()` trả `AuthenticatedUser` cho handler đã xác thực.

```typescript
@Roles(Role.Landlord)
@Post('listings')
createListing(@CurrentUser() user: AuthenticatedUser, @Body() input: CreateListingDto) {
  return this.listings.create(input, user.id);
}
```

Các decorator và kiểu dùng chung ở `backend/src/auth/`. Khi thiếu phiên hợp lệ, API trả `401 UNAUTHENTICATED`. Khi sai vai trò, API trả `403 FORBIDDEN`. Module tin đăng cần so sánh `user.id` với chủ sở hữu khi sửa hoặc ẩn tin. Khóa ngoại `tin_dang.ma_nguoidung` và `nhat_ky_kiem_duyet.ma_nguoi_duyet` trỏ tới `nguoi_dung.ma_nguoidung` (UUID). Phối hợp KAN-32 trước khi tạo migration tham chiếu bảng này.

### Kiểm thử

Trong `backend`, áp migration lên PostgreSQL test riêng rồi chạy các kiểm tra.

```powershell
npm run db:deploy:test
npm run build
npm run lint
npm run test:e2e
npm run openapi:validate
```

## Liên kết quản lý dự án
- **Jira Board (ID 2):** https://thptpvh.atlassian.net/jira/software/projects/KAN/boards/2
- **Issue thiết lập quy trình (`KAN-21`):** https://thptpvh.atlassian.net/browse/KAN-21

## Hồ sơ hiện có trong repository
- `Ton_chi_du_an_Website_phong_tro_chatbot_AI.docx` — Tôn chỉ dự án (v0.1, dự thảo)
- `Phat_bieu_pham_vi_Website_phong_tro_chatbot_AI.docx` — Phát biểu phạm vi & 5 lớp quyết định AI (v0.1, dự thảo)
- `SOW_Website_PhongTro_ChatbotAI_v0.2.docx` — Statement of Work (v0.2, dự thảo)
- `WBS_Nhom_intern_PhongTro_ChatbotAI.xlsx` — WBS, Gantt, Nhân lực, Backlog Scrum, Jira CSV (lịch 40 ngày `18/11/2026 – 14/01/2027`, đã khóa `Baseline Start` và `Baseline Finish`)

## Quy trình làm việc với AI Agent & Review PR
Nhóm làm việc chủ yếu cùng AI coding agent trên nhánh riêng và **bắt buộc review chéo giữa các thành viên** trước khi merge vào `main`:
1. Mọi AI agent phải tuân thủ [AGENTS.md](AGENTS.md).
2. Thành viên thực hiện theo hướng dẫn 6 bước trong [CONTRIBUTING.md](CONTRIBUTING.md).
3. Mọi Pull Request nhắm vào `main` sử dụng mẫu [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md), vượt qua check tự động `pr-policy-check` ([.github/workflows/pr-check.yml](.github/workflows/pr-check.yml)) và được ít nhất **1 người khác tác giả** phê duyệt (`Approve`).
