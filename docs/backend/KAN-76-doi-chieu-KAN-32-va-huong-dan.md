# KAN-76 — Tích hợp schema KAN-32 và hướng dẫn API

## Nguồn và giới hạn đối chiếu

- Nền code kiểm tra: `origin/develop` tại `a83d398392be133427db08252244f4b5ddae95db` (KAN-73 đã hợp nhất).
- SQL tham khảo đã dùng: `001_up.sql`, `001_down.sql`, `test.sql` trong Downloads của người giao việc. Jira không truy cập được qua kết nối hiện tại nên chưa xác minh được attachment có phải revision mới nhất hay không.
- `001_down.sql` chỉ được đọc. Không chạy vì script xóa bảng `users`.
- KAN-76 chỉ thêm cấu trúc listing/moderation; các bảng favorite, contact request, review, report, chat session/log trong KAN-32 không nằm trong migration này.

## Ánh xạ SQL KAN-32 sang hợp đồng KAN-73

| KAN-32 SQL | Migration KAN-76 | Lý do |
| --- | --- | --- |
| `users.id BIGINT`, `role=owner` | `nguoi_dung.ma_nguoidung UUID`, role hiện hữu `landlord` | Tái sử dụng tài khoản KAN-73; không tạo bảng account thứ hai hoặc thay enum role. |
| `listings.owner_id BIGINT` | `listings.owner_id UUID REFERENCES nguoi_dung(ma_nguoidung)` | Chủ sở hữu lấy từ token và quan hệ với đúng bảng user. |
| `moderation_logs.moderator_id BIGINT` | `moderation_logs.moderator_id UUID REFERENCES nguoi_dung(ma_nguoidung)` | Người duyệt là user hiện thực từ KAN-73. |
| các ID nội bộ BIGINT | BIGINT identity cho listing, version, area, amenity, image, audit | Không phải khóa tài khoản; giữ kiểu dữ liệu thiết kế gốc. API trả ID BIGINT dạng chuỗi để tránh mất chính xác JSON number. |
| `status`/`decision` varchar + CHECK | enum PostgreSQL/Prisma `listing_status`, `moderation_decision` | Giá trị hợp lệ được giữ nguyên và giới hạn ở DB. |
| `search_rooms(...)` | Hàm PostgreSQL `search_rooms(...)` được đưa vào migration | Cả tìm kiếm danh sách lẫn chi tiết dùng quy tắc chỉ phiên bản mới nhất đã duyệt; bộ lọc khu vực, giá và tiện ích chạy trong DB. |

Đã giữ các bảng `areas`, `amenities`, `listings`, `listing_versions`, `listing_images`, `listing_amenities`, `moderation_logs`; các CHECK về giá/diện tích/địa chỉ/tọa độ, thứ tự ảnh duy nhất, phiên bản, FK và lý do từ chối. Tạo tin mới bắt đầu `pending_review`; thay đổi giá, địa chỉ, ảnh hoặc liên hệ trên bản đã duyệt sinh phiên bản mới chờ duyệt. Thay đổi trường khác cập nhật phiên bản hiện tại; chính sách này cần PO/Leader xác nhận do Jira để mở.

Migration user KAN-73 được giữ nguyên và có timestamp trước migration listing KAN-76.

## Dữ liệu liên hệ

`contact` nhận từ API được mã hóa AES-256-GCM ở backend trước khi lưu `contact_encrypted`. Cần cấp `CONTACT_ENCRYPTION_KEY` qua secret manager/runtime environment, là chuỗi base64 giải mã thành đúng 32 byte. Không commit key. Thiếu key thì tạo/sửa liên hệ trả lỗi `503 CONTACT_ENCRYPTION_UNAVAILABLE`. API công khai không trả liên hệ; endpoint chủ trọ `GET /api/v1/listings/mine/{id}` giải mã để chủ tin đọc lại. KAN-10 chưa nêu cách quản lý/luân chuyển key; Leader cần xác nhận nơi lưu, backup và rotation trước production.

Ảnh hiện nhận `imageKeys` do client cung cấp; backend lưu khóa object, chưa tải lên/lưu file ảnh. Hợp đồng lưu trữ ảnh, xác thực key, giới hạn số ảnh/loại/dung lượng cần thống nhất với task media/UI trước production.

## Khởi động local và kiểm thử

1. Tạo CSDL PostgreSQL rỗng riêng cho local/test, cấu hình `DATABASE_URL`, `TEST_DATABASE_URL` (hai CSDL phải khác nhau), JWT và `CONTACT_ENCRYPTION_KEY` trong môi trường tiến trình; không dùng dữ liệu thật.
2. `npm ci`, `npm run db:generate`, `npm run db:deploy` trong `backend`.
3. Cấp dữ liệu danh mục `areas` và `amenities` theo nguồn được PO/Leader thống nhất; migration không tự bịa danh mục khu vực/tiện ích. Các ID này cần có trước khi gửi tin.
4. `npm run db:deploy:test`, rồi `npm test`, `npm run build`, `npm run lint`, `npm run openapi:validate`.

API: `POST /listings`, `PATCH /listings/{id}`, `POST /listings/{id}/hide`, `PATCH /listings/{id}/availability`, `GET /listings`, `GET /listings/{id}`, `GET /listings/mine/{id}`, và `/listings/moderation/...`. Tất cả route trừ danh sách/chi tiết công khai dùng Bearer token của KAN-73; thao tác quản lý yêu cầu `landlord`, kiểm duyệt yêu cầu `admin`.

## Bằng chứng chạy trên môi trường cô lập

Đã dùng PostgreSQL 17 container dùng một lần tại `127.0.0.1:55433`, hai database cô lập `kan76_test` và `kan76_test_runner`, dữ liệu synthetic. Migration áp dụng thành công từ CSDL rỗng sau KAN-73. Lệnh cuối đã chạy: `npm run openapi:validate` (hợp lệ), `npm run build` (đạt), `npm run lint` (đạt), `npm test` (4 Jest suites / 26 tests đạt) và `git diff --check` (đạt). Test bao gồm quyền sở hữu, forged owner, tìm kiếm lọc kết hợp, public visibility/re-review, từ chối không lý do, audit, lỗi ghi audit rollback, hai yêu cầu duyệt cạnh tranh, FK UUID và CHECK giá DB. Đây là test do người triển khai chạy, không thay QA độc lập KAN-89.

## Việc cần xác nhận

- PO/Leader xác nhận sửa mô tả/diện tích/tiện ích và gửi lại tin bị từ chối có cần luồng duyệt lại riêng không.
- PO/Leader xác nhận chính sách unhide, giới hạn và storage ảnh, catalog areas/amenities, cùng quản lý/rotation key liên hệ.
- Backend/Leader xác nhận danh sách admin pending, cơ chế cung cấp catalog, và các API/đường tìm kiếm ngoài phạm vi KAN-76 có dùng chung hàm `search_rooms`.
- KAN-32 tiếp tục tích hợp favorites, contact requests, reviews, reports và chatbot vào bảng người dùng UUID khi các task tương ứng triển khai.
