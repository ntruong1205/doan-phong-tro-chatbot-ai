# Frontend API Handoff (GĐ8)

Tài liệu đối chiếu trực tiếp giữa Frontend hiện tại với `backend/openapi.yaml`, `backend/src/auth/*` và `backend/src/listings/*`.

---

## 1. Hiện trạng chạy & Blocker tích hợp

- **Backend chưa hoạt động tại thời điểm kiểm tra**: `backend/.env` chưa tồn tại và `http://localhost:3000/api/v1/listings` bị timeout (PostgreSQL / NestJS chưa khởi chạy).
- Vì chưa thể kết nối Backend runtime, các luồng gọi API thật chỉ được đối chiếu và chuẩn hóa theo hợp đồng OpenAPI/Controller/DTO/Service; **chưa thể kiểm thử end-to-end trên server thật**.

---

## 2. API đã tích hợp (Sẵn sàng theo OpenAPI & Controller)

| Nhóm | Endpoint | Method | Service Frontend | Ghi chú |
| --- | --- | --- | --- | --- |
| Auth | `/api/v1/auth/register` | `POST` | `authService.register` | Hỗ trợ `student`, `landlord`; xử lý `400`, `409 EMAIL_ALREADY_REGISTERED`, `details` |
| Auth | `/api/v1/auth/login` | `POST` | `authService.login` | Nhận `accessToken` + gọi `/me` xác nhận vai trò; xử lý `401 INVALID_CREDENTIALS` |
| Auth | `/api/v1/me` | `GET` | `authService.getMe` | Khôi phục phiên qua `Bearer`; xử lý `401` hết hạn toàn cục trong `apiClient` |
| Public | `/api/v1/listings` | `GET` | `listingsService.listPublicListings` | Hỗ trợ `areaId`, `minRent`, `maxRent`, `amenityIds` |
| Public | `/api/v1/listings/:id` | `GET` | `listingsService.getPublicListing` | Tin `approved`, `!hidden`, `available`; không trả `contact` |
| Landlord | `/api/v1/listings` | `POST` | `landlordService.createListing` | Tạo tin chờ duyệt (`status: pending_review`) |
| Landlord | `/api/v1/listings/mine/:id` | `GET` | `landlordService.getOwnListing` | Lấy chi tiết tin thuộc chủ trọ kèm `contact` đã giải mã |
| Landlord | `/api/v1/listings/:id` | `PATCH` | `landlordService.updateOwnListing` | Đổi `monthlyRentVnd`, `address`, `imageKeys`, `contact` tạo version mới `pending_review` |
| Landlord | `/api/v1/listings/:id/hide` | `POST` | `landlordService.hideOwnListing` | Ẩn tin của chủ trọ |
| Landlord | `/api/v1/listings/:id/availability` | `PATCH` | `landlordService.setListingAvailability` | Cập nhật `available: boolean` |
| Admin | `/api/v1/listings/moderation/:versionId/approve` | `POST` | `adminService.approveListingVersion` | Xử lý `400 LOCATION_REQUIRED`, `409 VERSION_NOT_PENDING` |
| Admin | `/api/v1/listings/moderation/:versionId/reject` | `POST` | `adminService.rejectListingVersion` | Bắt buộc `{ reason }`, xử lý `400`, `409` |

---

## 3. API cần Backend chỉnh sửa

1. **`GET /api/v1/listings/moderation/pending`**:
   - **Hiện trạng (`backend/src/listings/listings.service.ts`)**: `pending()` gọi `serialize(version.listing, version, false)` nên response trả `id: listing.id.toString()` và `version: version.versionNo`, **thiếu `versionId: version.id.toString()`** và `submittedAt`.
   - **Tác động**: `POST /listings/moderation/:versionId/approve` và `/reject` truy vấn theo `listing_versions.id`. Frontend không dùng `listing.id` thay thế để tránh duyệt nhầm phiên bản, nên thao tác duyệt/từ chối bị chặn cho tới khi Backend bổ sung `versionId`.
2. **Media URLs (`images` / `imageKeys`)**:
   - Backend hiện lưu chuỗi `objectKey`. Cần thống nhất endpoint upload ảnh và quy ước trả URL công khai (hoặc signed URL) để hiển thị ảnh thực tế.
3. **Danh mục khu vực & tiện ích cho bộ lọc / đăng tin**:
   - `POST /api/v1/listings` bắt buộc `areaId` nhưng chưa có endpoint danh mục `areas` và `amenities` độc lập.

---

## 4. API chưa triển khai (Backend chưa có module/endpoint)

- **Public Catalogs**: `GET /api/v1/areas`, `GET /api/v1/amenities`, phân trang / sắp xếp / từ khóa tìm kiếm phía server (nếu mở rộng).
- **Student Portal**:
  - Phòng đã lưu (lấy danh sách, lưu, bỏ lưu).
  - Liên hệ chủ trọ (lấy thông tin liên hệ hợp lệ / lịch sử liên hệ).
  - Đánh giá phòng (tạo, sửa, xem đánh giá của tôi, danh sách đánh giá theo phòng).
  - Báo cáo vi phạm (gửi báo cáo, xem danh sách báo cáo đã gửi).
- **Landlord Portal**:
  - `GET /api/v1/listings/mine` (danh sách tất cả tin đăng của chủ trọ gồm `draft`, `pending_review`, `approved`, `rejected`, lý do từ chối).
  - Upload & quản lý media ảnh phòng.
- **Admin Portal**:
  - Quản lý danh sách toàn bộ tin đăng & ẩn tin vi phạm.
  - Quản lý người dùng & khóa tài khoản.
  - Danh sách & cập nhật xử lý báo cáo vi phạm.
  - Quản lý & ẩn đánh giá vi phạm.
  - Thống kê hệ thống (`analytics`) & nhật ký quản trị (`audit-logs`).
- **Roomie AI**:
  - Gửi tin nhắn hội thoại AI (`reply`, `rooms`, `searchFilters`, `actionIntent`).
  - Lịch sử hội thoại khi đăng nhập.

---

## 5. Endpoint, Method, Request & Response đề xuất thống nhất cho GĐ8+

| Chức năng | Method & Path đề xuất | Request | Response mong đợi |
| --- | --- | --- | --- |
| Pending moderation fix | `GET /api/v1/listings/moderation/pending` | — | Mảng item bổ sung `versionId: string`, `submittedAt?: string` |
| Danh mục khu vực | `GET /api/v1/areas` | — | `Array<{ id: string; code: string; name: string }>` |
| Danh mục tiện ích | `GET /api/v1/amenities` | — | `Array<{ id: string; code: string; name: string }>` |
| Tin đăng của chủ trọ | `GET /api/v1/listings/mine` | — | `Listing[]` (kèm `rejectionReason?`, `updatedAt?`) |
| Upload ảnh phòng | `POST /api/v1/media/upload` | `multipart/form-data` (`file`) | `{ objectKey: string; url: string }` |
| Lưu / Bỏ lưu phòng | `POST/DELETE /api/v1/favorites/:listingId` & `GET /api/v1/favorites` | — | `{ listingId, saved }` / `Listing[]` |
| Đánh giá phòng | `GET /api/v1/listings/:id/reviews`, `POST/PATCH /api/v1/reviews` | `{ listingId, rating: 1..5, comment }` | Review record |
| Báo cáo vi phạm | `POST /api/v1/reports`, `GET /api/v1/reports/mine` | `{ targetType, targetId, reason, description }` | Report record (`new\|processing\|resolved`) |
| Roomie AI Chat | `POST /api/v1/chat/messages`, `GET /api/v1/chat/conversations` | `{ conversationId?, message }` | `{ conversationId, reply, rooms?: Listing[], searchFilters? }` |

---

## 6. Kết quả kiểm thử thực tế

- `npx tsc -b`: **PASS** (exit `0`).
- `npm run build`: **PASS** (exit `0`, bundle production loại trừ Dev UI Preview & fixture data).
- `npm run lint` (`oxlint`): **PASS** (`0` warnings, `0` errors).
- **Kiểm thử API trực tiếp với Backend**: **Chưa thực hiện được** do Backend chưa cấu hình `.env` và chưa chạy trên port `3000`.
