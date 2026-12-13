# KAN-80 — Tìm kiếm, ghim vị trí, tin đã lưu và liên hệ

## Phạm vi và đối chiếu KAN-75

KAN-75 được bàn giao dưới dạng demo KAN-48 dùng PGlite, dữ liệu mẫu và cookie. Bản demo xác minh lọc kết hợp, ghim, favorites, xem contact và gửi contact request; kết quả demo không phải kiểm thử tích hợp backend chính.

| Chức năng | Backend `develop` trước KAN-80 | Tích hợp KAN-80 |
|---|---|---|
| Lọc | `GET /listings` dùng `areaId`, `minRent`, `maxRent`, CSV `amenityIds`; gọi `search_rooms()` | Giữ alias cũ, thêm `minPrice`/`maxPrice`, cho phép `amenityIds` lặp hoặc CSV; lọc AND và cả hai biên giá đều bao gồm |
| Công khai/vị trí | Chỉ phiên bản mới nhất được duyệt, tin không ẩn và còn phòng; list/detail có tọa độ | Giữ quy tắc; thêm `PATCH /listings/{id}/location` cho chủ tin đang công khai |
| Favorites | Chưa có route/model | Lưu, bỏ lưu, xem danh sách; danh tính từ Bearer JWT; cặp student/listing duy nhất |
| Liên hệ | Chỉ chủ tin đọc contact qua `/listings/mine/{id}`; không có contact request | Sinh viên đăng nhập xem contact qua route riêng; có thể gửi yêu cầu; sinh viên chỉ xem yêu cầu của mình, chủ trọ chỉ xem yêu cầu của tin mình |

Demo KAN-75 dùng cookie và vai trò `owner`; backend chính dùng Bearer token, UUID và vai trò `landlord`. Không tái sử dụng session hay schema demo.

## API

Gửi `Authorization: Bearer <accessToken>` cho mọi route cần tài khoản. Guest nhận `401`; tài khoản sai vai trò nhận `403`. API công khai không chứa contact hoặc user ID.

### Lọc tin

`GET /api/v1/listings?areaId=1&minPrice=2000000&maxPrice=3000000&amenityIds=1&amenityIds=2`

- Giá VND/tháng, bao gồm min và max. `minRent`/`maxRent` vẫn hoạt động để tương thích với client cũ; không gửi alias và tên cũ cùng lúc.
- Nhiều tiện ích có thể truyền lặp hoặc CSV; tất cả tiện ích phải khớp. Kết quả chỉ có tin thuộc khu vực/giá/tiện ích và trạng thái công khai.
- `areaId` và amenity IDs phải là số nguyên dương. Giá có thể là 0; khoảng min lớn hơn max trả `400 INVALID_FILTER`.
- Response giữ định dạng mảng hiện tại. KAN-80 chưa thêm cursor/pagination vì hợp đồng hiện hành của backend không có phân trang.

### Ghim vị trí

`PATCH /api/v1/listings/{id}/location` nhận `{ "latitude": 10.8, "longitude": 106.8 }`. Chỉ `landlord` sở hữu tin mới cập nhật được. Guest nhận 401; sinh viên/admin hoặc chủ khác nhận 403/404 theo auth và kiểm tra sở hữu. Tin của chủ nhưng không còn công khai trả `409 LISTING_NOT_PUBLIC`. Endpoint cập nhật trực tiếp tọa độ phiên bản đã duyệt mới nhất; không thay đổi trạng thái kiểm duyệt.

### Favorites

- `PUT /api/v1/listings/{id}/favorite` — sinh viên lưu tin công khai; lặp an toàn, trả `{ "listingId": "…", "saved": true }`.
- `DELETE /api/v1/listings/{id}/favorite` — bỏ lưu, kể cả khi đã bỏ lưu trước đó; trả `saved: false`.
- `GET /api/v1/me/favorites` — trả danh sách tin đã lưu còn công khai. ID người dùng luôn lấy từ JWT, không nhận ID do client gửi.
- Lưu tin không tồn tại/không công khai trả 404. Unique constraint ở PostgreSQL chặn bản ghi trùng dưới gọi đồng thời.

### Liên hệ

- `GET /api/v1/listings/{id}/contact` chỉ cho sinh viên đăng nhập xem contact của tin công khai. Contact được giải mã bằng `CONTACT_ENCRYPTION_KEY` hiện có; key là base64 của 32 byte, không commit key.
- `POST /api/v1/listings/{id}/contact-requests` nhận `{ "message": "…" }`, dài 1–300 ký tự sau trim. Tạo yêu cầu trong CSDL, không gửi email.
- `GET /api/v1/me/contact-requests` cho sinh viên xem yêu cầu mình đã gửi. `GET /api/v1/landlord/contact-requests` cho chủ trọ xem yêu cầu gửi tới tin của mình.
- Tin pending/rejected/hidden/unavailable không trả contact và không nhận favorite/contact request mới.

## Migration và kiểm tra

Migration `20261213020000_listing_discovery` thêm `favorites` và `contact_requests`, FK tới `nguoi_dung(ma_nguoidung)` UUID và `listings(id)` BIGINT, unique composite favorite, index đọc theo tài khoản/tin. Không thay đổi migration KAN-73/76 và không đưa schema KAN-32 cũ vào trực tiếp.

Local:

```powershell
cd backend
npm ci
npm run db:generate
$env:DATABASE_URL = '<PostgreSQL local riêng>'
npm run db:deploy
npm run build
npm run lint
npm run openapi:validate
$env:TEST_DATABASE_URL = '<PostgreSQL test riêng, khác DATABASE_URL>'
npm run db:deploy:test
npm run test:e2e
```

Không dùng database production hoặc database dùng chung. Test migration trên DB mới phải chạy tuần tự KAN-73/76/KAN-80.

## Cần PO/Leader xác nhận

1. Jira KAN-11 nêu sinh viên đã đăng nhập có thể xem thông tin liên hệ; kiến trúc KAN-23 vẫn ghi quyền xem contact trực tiếp hay chỉ gửi yêu cầu là câu hỏi PO. KAN-80 hiện triển khai cả hai theo tiêu chí KAN-11/Jira KAN-75; cần PO xác nhận chính sách trước production.
2. KAN-75 demo ghi ghim-only giữ trạng thái duyệt nhưng còn chờ PO. Backend KAN-76 hiện cho phép đổi tọa độ trên phiên bản đã duyệt mà không chuyển về chờ duyệt. KAN-80 giữ hành vi đó trong endpoint vị trí riêng; cần PO xác nhận có chấp nhận ghim không duyệt lại không.
3. Request contact có trạng thái response cố định `pending`; quy trình xử lý/đóng yêu cầu chưa có endpoint trong KAN-80.

## Trạng thái bằng chứng

Kiểm thử tích hợp cần được chạy trên PostgreSQL thử nghiệm riêng. Không dùng kết quả của demo KAN-75 làm bằng chứng cho backend chính. Ghi SHA, lệnh và số test thực tế trong PR sau lần kiểm tra cuối.
