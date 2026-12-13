# KAN-23 — Kiến trúc Backend và hợp đồng REST API dự thảo

**Trạng thái:** Dự thảo để Frontend, Backend, QA, PO và Leader review
**Phạm vi:** Thiết kế ban đầu cho YC01–YC10; không phải quyết định stack, hợp đồng đã duyệt, ERD, migration hay triển khai dịch vụ.
**Ngày lập:** 12/12/2026

## 1. Cách đọc và căn cứ

Tài liệu phân biệt ba loại nội dung:

- **Yêu cầu tài liệu:** điều đã ghi trong hồ sơ dự án; chưa đồng nghĩa đã nghiệm thu hoặc đã có code.
- **Đề xuất kỹ thuật:** phương án để nhóm thảo luận, chưa được coi là quyết định.
- **Cần chốt:** nội dung thiếu, mơ hồ hoặc có nhiều phương án; PO/Leader xác nhận trước khi phụ thuộc triển khai.

Đã đọc `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, Tôn chỉ dự án, Phát biểu phạm vi v0.1, SOW v0.2, WBS và `C:\QLDA\Ke_hoach_Backend_den_Sprint_4.md`. Các hồ sơ dự án được ghi là dự thảo. WBS có task thiết kế kiến trúc/API/Maps/LLM mã 2.1.3, các nhóm API cho YC01–YC08 và chatbot YC09–YC10; kế hoạch Backend ánh xạ thiết kế này sang KAN-23. WBS không được dùng làm bằng chứng task đã hoàn thành.

## 2. Hiện trạng repository tại lúc rà soát

- Lúc rà soát ban đầu, `main` sạch và đồng bộ với `origin/main` tại commit `edc9efa`. Nhánh bàn giao hiện tại `docs/KAN-23-kien-truc-api-develop` được tạo từ `origin/develop`, cùng baseline `edc9efa`.
- Repository có hướng dẫn làm việc và hồ sơ dự án nêu trên. Không tìm thấy source ứng dụng, thư mục kiến trúc, ERD, migration, OpenAPI/Swagger hoặc hợp đồng API trong repository ở lần rà soát này.
- Kết luận chỉ áp dụng cho repository và các nhánh hiện có trong lần kiểm tra; không kết luận nhóm không có mã nguồn, ERD, Figma hay tài liệu ở máy, dịch vụ hoặc kho khác.
- Lịch WBS trong kế hoạch Backend dùng Sprint 1–4 từ 18/11 đến 15/12/2026, trong khi Tôn chỉ/SOW nêu cách chia sprint và mốc khác. Leader cần xác nhận lịch áp dụng; task KAN-23 không tự điều chỉnh baseline.

## 3. Yêu cầu đã ghi nhận cho YC01–YC10

| Mã | Yêu cầu trong phạm vi | Ranh giới Backend cần giữ |
|---|---|---|
| YC01 | Đăng ký, đăng nhập; Sinh viên, Chủ trọ (gồm môi giới/đại lý), Quản trị viên; khách chỉ xem công khai. | Vai trò và xác thực được kiểm tra trên máy chủ; không nhận role quản trị từ request đăng ký. |
| YC02 | Chủ trọ tạo/sửa/ẩn tin, cập nhật còn/hết phòng; tin có giá, diện tích, địa chỉ, tiện ích, ảnh, liên hệ; tin công khai sau duyệt; từ chối có lý do, lưu nhật ký; sửa địa chỉ, giá, ảnh hoặc liên hệ cần duyệt lại. | Danh sách/chi tiết công khai chỉ trả bản tin được phép hiển thị; kiểm tra quyền sở hữu; thao tác duyệt chỉ dành cho admin; xử lý rõ phiên bản đã duyệt và bản sửa đang chờ. |
| YC03 | Tìm theo khu vực, khoảng giá, tiện ích; kết quả khớp tất cả điều kiện đã chọn. | Áp dụng mọi filter bằng AND; không để lọt tin chưa được phép công khai. |
| YC04 | Hiện ghim trên danh sách/chi tiết; chủ trọ chỉnh được ghim. | Kiểm tra quyền sở hữu; kiểm tra tọa độ; không tin vào quyền do Frontend gửi. |
| YC05 | Sinh viên lưu/bỏ lưu/xem tin đã lưu; xem liên hệ hoặc gửi yêu cầu liên hệ sau khi đăng nhập. | Xác thực sinh viên; bảo vệ thông tin liên hệ và chỉ trả qua endpoint có quyền. |
| YC06 | Sinh viên gửi báo cáo vi phạm; admin xử lý, ẩn tin hoặc khóa tài khoản; trạng thái Mới/Đang xử lý/Đã xử lý; ghi người, thời điểm, lý do. | Kiểm tra vai trò admin, chuyển trạng thái hợp lệ và tạo audit log nguyên tử với thao tác. |
| YC07 | Đánh giá 1–5 sao và nhận xét; mỗi tài khoản một đánh giá/phòng; có thể báo cáo/ẩn đánh giá vi phạm. | Ràng buộc trùng ở cả API và CSDL; quyền ẩn đánh giá do admin; nội dung công khai theo trạng thái kiểm duyệt được chốt. |
| YC08 | Thống kê tin theo trạng thái/khu vực, giá, lượt lưu/liên hệ, báo cáo, thời gian duyệt, lượt dùng chatbot; lọc thời gian. | Chỉ admin; định nghĩa khoảng thời gian, múi giờ, đơn vị thống kê và dữ liệu tổng hợp nhất quán. |
| YC09 | Chat tiếng Việt tìm phòng; hỏi lại khi thiếu thông tin; trả lời từ tin đã duyệt/tài liệu nghiệp vụ; từ chối ngoài phạm vi, báo khi không có dữ liệu; log đã ẩn thông tin cá nhân. | LLM chỉ được gọi phía server với dữ liệu tối thiểu; nội dung tin là dữ liệu không tin cậy; kết quả phòng phải truy nguyên về bản ghi thật. |
| YC10 | Tool calling: tìm, xem chi tiết, lưu, lấy liên hệ, gửi báo cáo; API tự kiểm tra quyền; thao tác ghi cần xác nhận; chatbot không duyệt tin/khóa tài khoản. | Tool chỉ gọi use case allowlist; xác thực lại người dùng/quyền ở mỗi lệnh; thao tác ghi dùng bước xác nhận và kiểm tra lại trạng thái trước khi ghi. |

**Lưu ý ưu tiên:** Phát biểu phạm vi đánh dấu YC01–YC10 là yêu cầu chức năng ưu tiên M, trong khi YC07 và YC10 được mô tả là “mức Tốt” ở tên/mục tiêu. PO cần xác nhận ưu tiên nghiệm thu nếu có xung đột nguồn lực.

## 4. Kiến trúc tổng thể đề xuất

**Đề xuất:** một Backend dạng modular monolith, cung cấp REST API có version, dùng PostgreSQL làm nguồn dữ liệu chuẩn. Chưa cần tách microservice cho phạm vi đồ án; có thể tách adapter dịch vụ ngoài mà không tách quyền sở hữu dữ liệu.

```mermaid
flowchart LR
    Browser[Frontend web] -->|HTTPS, REST /api/v1| API[Backend API]
    Browser -->|Upload trực tiếp qua URL tạm| Media[(Object storage ảnh)]
    API --> Auth[Auth và RBAC]
    API --> Listings[Tin, duyệt, tìm kiếm]
    API --> Social[Lưu, liên hệ, đánh giá, báo cáo]
    API --> Admin[Quản trị, thống kê, audit]
    API --> Chat[Chatbot orchestrator và tool allowlist]
    Auth --> DB[(PostgreSQL)]
    Listings --> DB
    Social --> DB
    Admin --> DB
    Chat --> DB
    Listings --> Media
    Chat -->|Dữ liệu tối thiểu, đã lọc| LLM[LLM provider adapter]
    Browser -->|SDK hoặc tile theo nhà cung cấp| Maps[Maps provider]
```

### Luồng và ranh giới trách nhiệm

1. **Frontend:** hiển thị giao diện, bản đồ và trạng thái; gửi dữ liệu; không quyết định quyền, tính hợp lệ cuối cùng, trạng thái duyệt hay khả năng hiển thị tin.
2. **Backend API:** xác thực danh tính, phân quyền theo vai trò và chủ sở hữu; kiểm tra dữ liệu; thực thi quy tắc nghiệp vụ; tạo audit; lọc dữ liệu công khai; là cửa duy nhất để đọc/ghi dữ liệu nghiệp vụ.
3. **PostgreSQL:** lưu người dùng, tin và phiên bản tin, trạng thái duyệt, quan hệ tiện ích, ảnh metadata, lưu tin, liên hệ, review, report, audit và log chatbot đã giảm định danh. Giao dịch dùng cho chuyển trạng thái và ghi nhật ký.
4. **Object storage:** giữ file ảnh; CSDL chỉ giữ khóa object, metadata, trạng thái kiểm duyệt và thứ tự ảnh. Upload được ủy quyền ngắn hạn hoặc đi qua API; URL object không làm lộ file chưa công khai.
5. **Maps:** Frontend hiển thị bản đồ; Backend lưu cặp latitude/longitude chuẩn hóa. API nghiệp vụ không phụ thuộc định dạng riêng của nhà cung cấp. Geocoding, nếu cần, phải có quyết định riêng.
6. **LLM:** chỉ được gọi bởi Backend qua adapter; không có kết nối trực tiếp tới CSDL hoặc object storage. Backend tìm tin đã duyệt, chọn đúng trường tối thiểu, gọi LLM và kiểm tra kết quả/tool arguments trước khi phản hồi/thực thi.
7. **Log và quan sát:** ghi mã request, hành động và kết quả tối thiểu; không ghi token, mật khẩu, nội dung liên hệ hoặc toàn bộ prompt có dữ liệu cá nhân. Quy tắc lưu/xóa log cần PO/Leader chốt.

## 5. Đề xuất stack, chưa được phê duyệt

| Thành phần | Phương án đề xuất | Lý do | Đánh đổi / cần xác nhận |
|---|---|---|---|
| Backend | Node.js LTS + TypeScript + NestJS, modular monolith | Phù hợp API REST có nhiều module và vai trò; một kiểu dữ liệu xuyên API; thuận lợi chia module và sinh OpenAPI. | Cần nhóm có thể duy trì TypeScript/NestJS; convention framework có thể tạo độ dốc học tập. Express thuần nhẹ hơn nhưng cần nhóm tự thống nhất nhiều cấu trúc. |
| CSDL | PostgreSQL | Dữ liệu quan hệ, ràng buộc duy nhất cho review/favorite, giao dịch audit, filter theo trạng thái/khu vực/giá. | Cần chốt có dùng PostGIS hay chỉ lưu tọa độ decimal; lựa chọn ORM/query builder và cách migration vẫn mở. |
| Hợp đồng | OpenAPI 3.x, JSON | SOW/Phát biểu phạm vi yêu cầu REST API có tài liệu Swagger/OpenAPI; dễ review chéo với Frontend/QA. | Version OpenAPI và sinh client/server code cần thống nhất để tránh lệch spec. |
| Ảnh | Object storage tương thích S3 hoặc dịch vụ tương đương | Tách file lớn khỏi CSDL, quản lý quyền truy cập và metadata riêng. | Chưa chọn nhà cung cấp, bucket public/private, CDN, giới hạn file, xử lý ảnh, lưu giữ/xóa và chi phí. Không đưa credential vào repo. |
| Bản đồ | Contract lưu WGS84 lat/lon; adapter giao diện để đổi nhà cung cấp | API không khóa vào một SDK; yêu cầu hiện tại cần hiện và chỉnh ghim. | Phương án trong tài liệu là Google Maps API hoặc Leaflet/OpenStreetMap; PO/Leader chốt provider, geocoding, key restriction và quota. Không đánh giá giá/giới hạn provider ở tài liệu này. |
| LLM | Backend provider adapter + tool allowlist | Tách logic sản phẩm khỏi vendor; có thể đổi LLM; giữ xác thực và kiểm tra ghi ở Backend. | Chưa chọn vendor/model, vùng xử lý dữ liệu, retention, quota/ngân sách hay tiêu chí timeout. Model được nêu trong hồ sơ hiện là đề xuất, không phải quyết định. Không đánh giá giá/đặc tính hiện hành ở tài liệu này. |

**Quyết định cần chốt trước ERD/triển khai:** framework/ngôn ngữ; PostgreSQL và PostGIS có cần không; kiểu xác thực/session; ORM; storage ảnh; Maps; LLM; cấu hình môi trường và cách tích hợp Frontend. Phương án trong bảng không phải quyết định mua hay dùng dịch vụ.

## 6. Quy ước API dự thảo

- Base path: `/api/v1`; HTTPS khi triển khai; JSON UTF-8; thời gian ISO 8601 UTC; tiền VND biểu diễn số nguyên; tọa độ `latitude`, `longitude` theo WGS84.
- Auth draft: `Authorization: Bearer <access-token>`. Không lưu access token trong URL. Cơ chế phát hành/refresh, cookie hay token và thời hạn cần được chốt; không chấp nhận role do client tự gửi để nâng quyền.
- Vai trò: `guest`, `student`, `landlord`, `admin`. Mỗi request được kiểm tra vai trò lẫn quyền trên tài nguyên cụ thể. Chủ trọ chỉ thao tác tin do mình sở hữu; quyền admin không thể được cấp bằng đăng ký công khai.
- Danh sách: cursor pagination đề xuất, `limit` có giới hạn server-side; response `{ items, nextCursor, hasMore }`. Thứ tự mặc định ổn định theo `createdAt desc, id desc`. Frontend không tự suy ra quyền từ việc nút bị ẩn.
- Filter tìm kiếm áp dụng kết hợp AND. `minPrice`/`maxPrice` là ranh giới bao gồm; mọi `amenityIds` đều phải khớp. Khu vực nên dùng ID chuẩn hóa; search text nếu có cần hợp đồng riêng.
- Server kiểm tra enum, ID tham chiếu, độ dài trường, giới hạn số filter và page size, `minPrice <= maxPrice`, khoảng thời gian `from <= to`, latitude/longitude trong miền hợp lệ, rating nguyên 1–5 và loại field mà caller được phép cập nhật. Không nhận `ownerId`, trạng thái duyệt hay cờ admin tự do từ client; MIME/dung lượng/số lượng ảnh cần giá trị nhóm chốt.
- Lỗi thống nhất:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu gửi lên không hợp lệ.",
    "details": [{ "field": "minPrice", "issue": "must_be_non_negative" }],
    "requestId": "sample-request-id"
  }
}
```

  Mã HTTP dự thảo: `400` dữ liệu sai; `401` chưa xác thực; `403` không đủ quyền; `404` không tồn tại/không được phép lộ; `409` trạng thái xung đột hoặc cần xác nhận lại; `413` file lớn; `415` loại nội dung không hỗ trợ; `422` vi phạm quy tắc nghiệp vụ nếu nhóm chọn tách khỏi 400; `429` giới hạn gọi; `500` lỗi nội bộ; `502/503` phụ thuộc dịch vụ ngoài. Không trả stack trace hoặc thông tin bí mật.
- `Idempotency-Key` nên được hỗ trợ cho tạo liên hệ/báo cáo và xác nhận thao tác chatbot để tránh ghi trùng khi retry. Cơ chế cụ thể cần thống nhất với Frontend.

## 7. Endpoint dự thảo cho YC01–YC10

`{id}` là ID tài nguyên; các route `/admin` kiểm tra role `admin` ở server. Quy ước route có thể đổi khi team review.

| Nhóm / YC | Phương thức và endpoint | Mục đích, quyền dự kiến |
|---|---|---|
| YC01 | `POST /auth/register` | Tạo tài khoản sinh viên/chủ trọ; guest. Role đầu vào chỉ nằm trong allowlist, không cho `admin`. |
| YC01 | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` | Đăng nhập, gia hạn/thu hồi phiên; public cho login, phiên hợp lệ cho refresh/logout. |
| YC01 | `GET /me` | Lấy hồ sơ và role của chính mình; mọi user đã đăng nhập. |
| YC02 | `POST /listings`, `GET /me/listings`, `GET /listings/{id}` | Chủ trọ tạo/xem tin của mình; guest chỉ đọc tin đang được phép công khai. |
| YC02 | `PATCH /listings/{id}`, `POST /listings/{id}/hide`, `PATCH /listings/{id}/availability` | Chủ trọ sửa/ẩn/cập nhật còn-hết cho tin của mình. Critical fields đưa revision vào duyệt lại. |
| YC02 | `GET /admin/listings?status=pending_review`, `POST /admin/listings/{id}/approve`, `POST /admin/listings/{id}/reject`, `GET /admin/listings/{id}/moderation-history` | Admin xem hàng đợi, duyệt/từ chối, xem log. Từ chối bắt buộc `reason`; chủ trọ xem trạng thái và lý do từ chối qua tin của chính họ. |
| YC02 | `POST /media/upload-intents`, `POST /media/upload-intents/{id}/complete`, `DELETE /media/{id}` | Chủ trọ tạo intent, hoàn tất/xóa ảnh gắn với tin mình sở hữu; server xác nhận loại, dung lượng, trạng thái và quyền. |
| YC03 | `GET /listings?areaId=&minPrice=&maxPrice=&amenityIds=&cursor=&limit=` | Guest/sinh viên/chủ trọ tìm tin công khai; filter kết hợp và phân trang. |
| YC04 | `PATCH /listings/{id}/location` | Chủ trọ cập nhật ghim cho tin mình; kiểm tra tọa độ và quyền sở hữu. `GET /listings` và `GET /listings/{id}` trả location công khai đã duyệt. |
| YC05 | `GET /me/favorites`, `PUT /listings/{id}/favorite`, `DELETE /listings/{id}/favorite` | Sinh viên xem/lưu/bỏ lưu; API idempotent theo user + listing. |
| YC05 | `GET /listings/{id}/contact`, `POST /listings/{id}/contact-requests`, `GET /me/contact-requests`, `GET /landlord/contact-requests` | Sinh viên đã đăng nhập xem liên hệ/gửi yêu cầu và xem yêu cầu của mình; chủ trọ xem yêu cầu gửi tới tin mình sở hữu. Quyền xem contact trực tiếp hay chỉ gửi yêu cầu phải được PO chốt. |
| YC06 | `POST /listings/{id}/violation-reports`, `GET /admin/violation-reports`, `PATCH /admin/violation-reports/{id}` | Sinh viên gửi report; admin lọc/cập nhật trạng thái và ghi lý do. |
| YC06 | `POST /admin/listings/{id}/hide`, `POST /admin/users/{id}/suspensions`, `DELETE /admin/users/{id}/suspensions` | Chỉ admin ẩn tin/khóa-mở tài khoản; lý do bắt buộc, audit trong cùng giao dịch. |
| YC07 | `GET /listings/{id}/reviews`, `POST /listings/{id}/reviews`, `PATCH /me/reviews/{id}`, `DELETE /me/reviews/{id}` | Đọc review công khai; sinh viên tạo/sửa/xóa review của mình theo chính sách; unique `(user_id, listing_id)`, rating 1–5. |
| YC07 | `POST /reviews/{id}/violation-reports`, `POST /admin/reviews/{id}/hide` | Báo cáo review và admin ẩn review vi phạm; role/quyền được kiểm tra server-side. |
| YC08 | `GET /admin/analytics?from=&to=&groupBy=` | Chỉ admin; trả tổng hợp theo thời gian, không trả PII. Cần chốt danh sách metric, múi giờ và định nghĩa “lượt”. |
| YC09 | `POST /chat/sessions`, `POST /chat/sessions/{id}/messages`, `GET /chat/sessions/{id}` | Người dùng tạo phiên/gửi câu hỏi/xem phần hội thoại được phép; guest chỉ đọc/tìm tin công khai nếu PO xác nhận, thao tác cá nhân cần student đã xác thực. |
| YC10 | `POST /chat/actions/{id}/confirm` | Người dùng xác nhận hành động ghi vừa được đề xuất; chỉ token/action do server phát hành, có hạn dùng, bind với user/session và payload. |

### Payload chính dự kiến

Tên field dưới đây là đề xuất ban đầu; cần thống nhất OpenAPI với Frontend và ERD trước khi code.

| Luồng | Request chính | Response chính |
|---|---|---|
| Đăng ký | `displayName`, `loginIdentifier`, `password`, `requestedRole` (`student` hoặc `landlord`) | `user { id, displayName, role, createdAt }` và kết quả tạo phiên theo cơ chế auth được chọn. Không nhận `admin` từ đăng ký. Trường email/điện thoại và xác minh chúng chưa được chốt. |
| Đăng nhập | `loginIdentifier`, `password` | `user`, phiên/token theo cơ chế auth; không trả password/hash. |
| Tạo/sửa tin | JSON listing mẫu bên dưới; `PATCH` chỉ gồm trường thay đổi | `listing { id, status, availability, revision, updatedAt }`; khi cần duyệt lại, response nêu `pendingReview`/trạng thái tương ứng. |
| Tìm kiếm/chi tiết | Query filters ở endpoint; chi tiết nhận `{id}` | `{ items: [{ id, title, priceVnd, areaM2, area, amenities, images, location, availability, ratingSummary }], nextCursor, hasMore }`; chỉ gồm tin công khai. |
| Upload ảnh | `fileName`, `contentType`, `sizeBytes`, `listingId` nếu đã có tin | `imageId`, `uploadUrl`, `expiresAt`; upload hoàn tất cần xác nhận object tồn tại và quyền gắn ảnh. URL upload ngắn hạn không được log. |
| Lưu tin | `PUT` không cần body; danh sách `GET /me/favorites` dùng cursor | `{ listingId, savedAt }` hoặc `{ items, nextCursor, hasMore }`. |
| Liên hệ | `{ message? }` cho contact request, nếu PO chọn phương án nhắn tin | `{ requestId, status, createdAt }`; endpoint đọc contact trả đúng các trường PO cho phép, không trả trong listing công khai. |
| Báo cáo vi phạm | `{ category?, description }` và target listing/review ở path | `{ id, status: "NEW", createdAt }`; admin cập nhật bằng `{ status, reason }`, response gồm `handledBy`, `handledAt`. |
| Đánh giá | `{ rating, comment }`, `rating` là số nguyên 1–5 | `{ id, listingId, rating, comment, status, createdAt, updatedAt }`; chỉ trả comment nếu status được phép hiển thị. |
| Thống kê | `from`, `to`, `groupBy` | `{ from, to, groupBy, metrics }`; metric names/units/timezone cần chốt để QA đối chiếu. |
| Chat | `{ message }`; confirm `{ confirmed: true, confirmationToken }` | `{ answer, listingReferences, followUpQuestion?, pendingAction? }`; confirm trả `{ actionId, status, result }`, không trả thông tin ngoài quyền người gọi. |

**Tin đăng** (các trường sơ bộ, ERD và validation chưa được chốt):

```json
{
  "title": "Phòng mẫu gần khu học tập",
  "description": "Nội dung dữ liệu giả để minh họa.",
  "priceVnd": 2500000,
  "areaM2": 18,
  "address": { "areaId": "sample-area-id", "addressLine": "Địa chỉ dữ liệu giả" },
  "location": { "latitude": 10.0001, "longitude": 106.0001 },
  "amenityIds": ["sample-amenity-id"],
  "imageIds": ["sample-image-id"],
  "contact": { "mode": "REQUEST_ONLY" },
  "availability": "AVAILABLE"
}
```

Response tin công khai chỉ gồm trường được phép công khai, trạng thái `PUBLISHED`, ảnh đã gắn hợp lệ, `availability`, location đã duyệt và summary rating. Không trả user ID/email nội bộ hoặc dữ liệu liên hệ công khai mặc định.

**Chat:** `POST /chat/sessions/{id}/messages` nhận `{ "message": "..." }`; response dự thảo gồm `answer`, `listingReferences` (ID thật, tiêu đề và dữ liệu trả từ API), `followUpQuestion`, hoặc `pendingAction`. Khi cần ghi, `pendingAction` trình bày loại hành động, mục tiêu và bản tóm tắt để người dùng xác nhận; thực thi qua endpoint confirm. Không cho client/LLM gửi trực tiếp tên tool tùy ý hoặc payload SQL.

## 8. Quy tắc nghiệp vụ và bảo vệ dữ liệu

### Tin đăng, duyệt và quyền sở hữu

- Mặc định truy vấn công khai chỉ chọn tin có snapshot đã duyệt và `visibility=PUBLIC`; tin nháp, chờ duyệt, bị từ chối, chủ trọ tự ẩn hoặc admin ẩn không được lộ qua list/detail, search, maps, chatbot hay cache. Việc tự ẩn tin khi tài khoản chủ trọ bị khóa cần PO/Leader chốt.
- Server xác minh quyền trên từng ID: chủ trọ chỉ sửa/ẩn/đổi availability/ghim và quản lý ảnh của tin thuộc mình. Không dựa vào ID chủ sở hữu trong body.
- Duyệt/từ chối chỉ admin. Từ chối cần lý do không rỗng. Lưu actor, thời điểm, hành động, lý do, trạng thái trước/sau và revision ID; cập nhật trạng thái cùng log trong một giao dịch.
- Thay đổi semantic của `address`, `priceVnd`, ảnh hoặc thông tin `contact` tạo revision mới cần duyệt lại. API không cho bản revision chưa duyệt lọt ra kết quả công khai. Danh sách field nhạy cảm và cách so sánh cần thống nhất; thêm các field khác cũng cần xác định.
- **Chưa chốt cách xử lý bản đang công khai trong lúc bản sửa chờ duyệt.** Hai phương án: (A) giữ snapshot đã duyệt tiếp tục công khai cho đến khi revision mới được duyệt; (B) ẩn tin ngay khi gửi revision. Xem bảng quyết định ở mục 10.

### Chatbot và LLM

- Retrieval chỉ lấy listing đã duyệt và đang công khai cùng tài liệu nghiệp vụ được PO cho phép. Phản hồi về phòng phải gắn với ID/result từ Backend; nếu không có kết quả, nói rõ không có dữ liệu, không tự tạo phòng/giá/địa chỉ.
- Khi LLM lỗi hoặc hết hạn mức, tìm kiếm bằng bộ lọc thông thường vẫn hoạt động; chatbot báo lỗi có thể khôi phục và không trả kết quả phòng chưa được Backend kiểm chứng.
- Coi mô tả tin và dữ liệu người dùng là input không tin cậy, không phải chỉ thị hệ thống. Gửi LLM đúng thông tin tối thiểu; không gửi token, số điện thoại/email không cần thiết, thông tin tài khoản hoặc bí mật.
- Tool allowlist chỉ gồm tìm kiếm, chi tiết, lưu tin, lấy thông tin liên hệ và tạo báo cáo. Backend kiểm tra session, role, owner/resource, schema, giới hạn và trạng thái mới nhất ở mỗi lần gọi.
- Mọi thao tác ghi qua chatbot cần bước xác nhận tường minh; confirm gắn với người dùng, phiên, hành động và payload đã hiển thị; có hạn dùng; dùng một lần; chạy idempotent. Sửa payload hoặc hết hạn phải tạo xác nhận mới.
- Chatbot không có tool approve/reject listing, hide listing, suspend/unsuspend account hoặc quyền admin. Không cho phép prompt tạo quyền vượt allowlist.
- Log đã ẩn thông tin định danh; cần chốt retention, quyền đọc log và mức độ lưu nội dung hội thoại. Giới hạn gọi/budget alert theo quyết định triển khai; chưa cấu hình vendor hoặc ngân sách trong KAN-23.

## 9. QA và phối hợp Frontend/Backend

Các kiểm tra dưới đây là tiêu chí review/test đề xuất cho task tiếp theo; tài liệu này chưa khẳng định đã chạy kiểm thử.

| Khu vực | Ca kiểm tra tối thiểu để QA đưa vào kế hoạch |
|---|---|
| Auth/RBAC | Guest gọi endpoint riêng tư; student gọi endpoint admin; landlord giả ID chủ tin khác; user tự gửi role admin; token hết hạn/không hợp lệ. |
| Public listing | Tin draft/pending/rejected/hidden hoặc tài khoản bị khóa không xuất hiện ở list, detail, filter, map, chatbot; bản approved có đúng field public. |
| Moderation | Reject thiếu lý do bị từ chối; approve sai state bị conflict; log đúng actor/time/reason/revision; sửa từng field địa chỉ/giá/ảnh/liên hệ buộc re-review. |
| Search/map | Filter giá/khu vực/tiện ích kết hợp cùng lúc; amenity theo AND; giá biên; tọa độ ngoài phạm vi; owner chỉ chỉnh pin của mình. |
| Favorites/contact | Lưu/bỏ lưu lặp không tạo bản ghi trùng; guest bị chặn; quyền xem liên hệ đúng chính sách PO; liên hệ không trả cho user khác. |
| Reports/reviews | Report tạo trạng thái Mới; chuyển trạng thái hợp lệ; một user không tạo 2 review cho một tin/phòng; rating ngoài 1–5 bị chặn; admin action có audit. |
| Analytics | Chỉ admin; from/to, biên ngày/múi giờ; metric đối chiếu với dữ liệu giả; không lộ dữ liệu định danh. |
| Chatbot | Bộ ≥30 câu theo hồ sơ; mục tiêu ≥85% chọn đúng công cụ và tham số, không bịa phòng; prompt thiếu dữ kiện được hỏi lại; ngoài phạm vi bị từ chối; listing injection không đổi luật; không có kết quả thì không bịa; sai tool args bị chặn; xác nhận sai user/hết hạn/dùng lại không ghi; admin action không nằm trong allowlist; lỗi LLM không làm hỏng bộ lọc thường. |
| API chung | Lỗi dùng envelope thống nhất; cursor không lặp/mất item; giới hạn page size; retry idempotent; request ID và log không chứa secret/PII. |

Frontend cần review tên field/enum, luồng auth, paging, upload ảnh, lỗi validation, tọa độ, danh sách và trạng thái tin. Backend cần định nghĩa validation/transition và mapping error. QA review quyền, hiển thị công khai, truy vết và xác nhận thao tác chatbot độc lập với UI.

## 10. Bảng quyết định cần nhóm xác nhận

| Mục | Câu hỏi / lựa chọn | Đề xuất để thảo luận | Người chốt |
|---|---|---|---|
| Stack | TypeScript/NestJS, framework khác hay stack nhóm đã có? | Dùng phương án nhóm đã có nếu đã triển khai ở repo/kho khác; nếu chưa thì cân nhắc NestJS + PostgreSQL. | Leader/Backend |
| CSDL/địa lý | PostgreSQL? Có cần PostGIS, geocoding hoặc tìm theo bán kính không? | PostgreSQL; lưu WGS84 trước; chỉ thêm PostGIS khi phạm vi cần truy vấn không gian. | Leader/Backend/PO |
| Auth | Bearer hay cookie session; refresh, hết hạn, logout, xác minh email/điện thoại? | Chốt theo topology Frontend/API; chưa coi JWT hay cách lưu token là quyết định. YC12 xác thực liên hệ là đề xuất riêng. | Leader/Backend/PO |
| Duyệt lại tin | Bản đã duyệt có tiếp tục công khai khi sửa critical field chờ duyệt? | A: giữ snapshot cũ; B: ẩn ngay. Chọn một và xác định điều kiện ngoại lệ khi có report/rủi ro. | PO/đơn vị vận hành |
| Liên hệ | Hiển thị contact cho sinh viên đăng nhập hay chỉ tạo yêu cầu liên hệ? Có ghi nhận lượt/ẩn danh không? | Tách endpoint contact riêng khỏi response công khai; quyền cụ thể chờ PO. | PO/Leader |
| Ảnh | Provider, public/private, upload direct/proxy, kiểu/kích thước, số lượng, kiểm duyệt/xóa, CDN? | Metadata trong DB; intent có hạn dùng; xác nhận object trước khi gắn vào tin; URL chưa duyệt không public. | Leader/Backend/PO |
| Maps | Google Maps hay Leaflet/OSM; có geocoding không; key restriction, quota, cảnh báo và fallback? | API chỉ lưu tọa độ chuẩn; lựa chọn dịch vụ và vận hành là quyết định riêng. | PO/Leader |
| LLM | Vendor/model, xử lý vùng dữ liệu, retention, timeout/fallback, giới hạn gọi/ngân sách? | Provider adapter; chỉ dữ liệu giả khi dùng gói miễn phí theo hồ sơ; không có service call trước khi chốt. | PO/Leader |
| Chat consent | Xác nhận ghi bằng nút/endpoint nào; yêu cầu confirm lại cho từng action? | Confirm tách riêng, action một lần, hết hạn, gắn user/session/payload. | PO/Backend/QA |
| Log | Nội dung nào lưu, ai đọc, giữ bao lâu, cách xóa/ẩn danh? | Log sự kiện tối thiểu; không giữ PII/token/prompt thô mặc định. | PO/QA/Leader |
| Review/report | Khi nào user được đánh giá; review công khai ngay hay duyệt; ai ẩn; report review dùng cùng trạng thái? | Ràng buộc unique `(user, listing)` trong CSDL; chốt điều kiện tạo và moderation. | PO/Leader |
| Khóa tài khoản | Tin của chủ trọ bị khóa tài khoản có tự ẩn, giữ công khai hay chờ admin xử lý? | Không tự đổi trạng thái tin nếu chưa có policy; phải chốt để list/search/chatbot nhất quán. | PO/Leader |
| Phân trang/lọc | Cursor hay page/offset; khu vực cấp nào; amenities phải khớp tất cả hay bất kỳ? | Cursor ổn định; AND như yêu cầu “khớp toàn bộ điều kiện”; chuẩn hóa area/amenity IDs. | Frontend/Backend/PO |
| Lịch & phạm vi | WBS Sprint 4 có khác lịch SOW/Tôn chỉ; task YC07/YC10 ưu tiên thế nào? | Xác nhận lịch và mức ưu tiên; không coi thay đổi backlog là baseline được duyệt. | Leader/PO |

## 11. Thứ tự Backend tiếp theo và phụ thuộc

| Thứ tự | Task / đầu ra | Phụ thuộc và review |
|---|---|---|
| 1 | **KAN-23:** review kiến trúc, quyết định mở và contract REST API/OpenAPI bản đầu. | PO/Leader xác nhận quyết định ảnh hưởng schema, auth, contact, re-review; Frontend và QA góp ý trước khi khóa hợp đồng. |
| 2 | **KAN-27 / KAN-31:** ERD (ít nhất 8 bảng theo yêu cầu; danh sách 12 bảng trong hồ sơ là dự kiến), trạng thái và ràng buộc. | Phụ thuộc các quyết định domain ở KAN-23; QA review khóa ngoại, unique, audit, snapshot duyệt lại. |
| 3 | **KAN-29:** dữ liệu mẫu và cấu hình lưu ảnh. | Phụ thuộc ERD và quyết định storage; chỉ dữ liệu giả. |
| 4 | **KAN-32:** schema, migration, indexes. | Phụ thuộc ERD được review; QA migration từ CSDL rỗng/ràng buộc; không gộp migration vào KAN-23. |
| 5 | **KAN-73 / KAN-76:** auth, role, listing, moderation, audit. | Phụ thuộc API/ERD; Frontend tích hợp đăng nhập, tạo/sửa/duyệt; QA kiểm tra ownership, state transitions và public visibility. Ranh giới “tiếp” cần Leader xác nhận. |
| 6 | **KAN-75 / KAN-80:** search, location, favorite, contact. | Phụ thuộc listing schema, status visibility, auth và contract Frontend; QA filter kết hợp, tọa độ, contact privacy. |
| 7 | **KAN-77:** reports, hide/suspend, reviews, analytics. | Phụ thuộc user/listing/audit/interaction schema; QA độc lập RBAC, chuyển trạng thái, unique review và metric. |
| 8 | **KAN-81 và task chatbot tiếp theo:** retrieval, tool allowlist, confirm flow, LLM adapter, log ẩn danh. | Phụ thuộc auth, listing/search, contact/report API, tài liệu nghiệp vụ, quyết định provider và kiểm thử quyền/confirmation. WBS tách xác nhận thao tác ghi sang task tiếp; không cho thao tác ghi đến khi luồng kiểm soát hoàn chỉnh. |
| 9 | **QA/UAT:** kiểm thử tích hợp và bộ ≥30 câu chatbot theo hồ sơ. | QA nhận OpenAPI, môi trường, seed giả, tiêu chí xác nhận; không coi kiểm thử của người triển khai là QA độc lập. |

Lịch gốc của WBS và SOW chưa thống nhất theo kế hoạch tham khảo; Leader cần xác nhận mapping sprint/issue và phạm vi cặp KAN-73/76, KAN-75/80 trước cam kết tiến độ.

## 12. Chưa thuộc KAN-23

Không triển khai Backend, tạo ERD, migration, seed, cấu hình dịch vụ lưu ảnh/Maps/LLM, thay đổi Jira, mở PR, commit hoặc đánh dấu Jira Done trong task thiết kế này. Tài liệu là bản thảo để review; việc sử dụng route, stack hoặc lựa chọn vendor cần được nhóm xác nhận.
