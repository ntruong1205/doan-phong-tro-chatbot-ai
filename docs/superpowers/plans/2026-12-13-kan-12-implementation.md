# KAN-12 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bàn giao xử lý vi phạm, đánh giá phòng và thống kê quản trị theo YC06–08.

**Architecture:** KAN-77 và KAN-82 là một gói Backend. Dùng lại xác thực và truy vấn tin hiện có, thêm ràng buộc vào PostgreSQL và cập nhật hợp đồng OpenAPI để KAN-84 tích hợp từng luồng. KAN-40 kiểm tra liên luồng, bao gồm tích hợp với KAN-13.

**Tech Stack:** Node.js 24, NestJS, TypeScript, Prisma 7, PostgreSQL, Jest/Supertest, React 19, Vite, Leaflet và Recharts.

**Spec:** [Thiết kế KAN-12](../specs/2026-12-13-kan-12-design.md) · [Quyết định PO](https://thptpvh.atlassian.net/browse/KAN-12)

## Mốc kỹ thuật và phụ thuộc

- Baseline triển khai là [`origin/develop` tại `7c6601c`](https://github.com/ntruong1205/doan-phong-tro-chatbot-ai/tree/7c6601ca67d573138741766b72d0cfe61ce2a717). Backend KAN-73, KAN-76, KAN-80 đã có. Frontend Roomie của KAN-79 cũng đã có, với các màn hình admin dùng dữ liệu xem trước. Khi bắt đầu code, đồng bộ `main` và xác nhận nhánh tích hợp có các phụ thuộc trên trước khi tạo nhánh làm việc. Không thay đổi trực tiếp `main`.
- [KAN-77](https://thptpvh.atlassian.net/browse/KAN-77) và [KAN-82](https://thptpvh.atlassian.net/browse/KAN-82) cùng theo dõi gói Backend của bước 1–4. Dùng mã KAN-12 cho PR Backend của story. [KAN-84](https://thptpvh.atlassian.net/browse/KAN-84) là bước 5 và [KAN-40](https://thptpvh.atlassian.net/browse/KAN-40) là bước 6. Commit và PR dùng mã Jira đúng phạm vi và có người khác review.
- [KAN-13](https://thptpvh.atlassian.net/browse/KAN-13), gồm bàn giao log ở [KAN-87](https://thptpvh.atlassian.net/browse/KAN-87), là phụ thuộc tích hợp chatbot. Dù một số ticket đã Done, baseline chỉ có `chatService.isReady = false` ở frontend và chưa có module/log chatbot ở backend. Lấy commit triển khai và schema log từ người phụ trách KAN-13 trước khi nối dữ liệu thực.

## Global Constraints

- Với mỗi bước Backend, cập nhật `backend/openapi.yaml` trong cùng commit với route, mã lỗi và schema trả về.
- Giữ base path `/api/v1`, guard và định dạng lỗi hiện có. Khách gọi API yêu cầu đăng nhập nhận `401`. Người đã đăng nhập sai vai trò nhận `403`.
- Tính kỳ lọc theo khoảng nửa mở `[from, to)` và dùng mốc ISO 8601 có múi giờ. Frontend đổi ngày chọn theo múi giờ hiển thị sang mốc UTC trước khi gửi. Khoảng thiếu/sai mốc hoặc `from >= to` trả `400`.
- Chỉ dùng dữ liệu và tài khoản mẫu trong test. Dùng `TEST_DATABASE_URL` cho PostgreSQL test riêng. Ghi kết quả thực tế vào PR và KAN-40.
- MVP tiếp nhận khiếu nại qua kênh hỗ trợ. Sửa/xóa đánh giá, màn hình khiếu nại và xuất CSV/Excel thuộc backlog.

## Review Focus

1. JWT ký trước khóa vẫn bị từ chối sau mở khóa. Kiểm tra ở bước 1.
2. Tin bị admin ẩn trong lúc chủ trọ bị khóa vẫn bị ẩn sau mở khóa. Kiểm tra ở bước 1.
3. Khi ghi báo cáo và ẩn đối tượng diễn ra đồng thời, báo cáo mới chỉ hợp lệ nếu đối tượng còn công khai lúc giao dịch ghi báo cáo được xử lý. Kiểm tra ở bước 3.
4. Hai yêu cầu đánh giá đồng thời và việc thử lại sau khi admin ẩn đánh giá đều giữ một hàng duy nhất. Kiểm tra ở bước 2.
5. Bỏ lưu sau kỳ lọc có thể thay đổi bảng `favorites` nhưng không thay đổi số lượt lưu lịch sử. Bản ghi ở đúng `to` thuộc kỳ kế tiếp. Kiểm tra ở bước 4.

## Bản đồ file

| Khu vực | File và trách nhiệm |
| --- | --- |
| CSDL | `backend/prisma/schema.prisma` và migration mới trong `backend/prisma/migrations/` để thêm tài khoản, đánh giá, báo cáo, audit và sự kiện lưu. Migration thay đổi `search_rooms()` theo trật tự áp dụng, giữ các migration đã phát hành. |
| Xác thực và công khai | `backend/src/auth/auth.service.ts`, `auth.guard.ts` cùng thư mục, `backend/src/users/users.repository.ts`, `backend/src/listings/listings.service.ts`. Dùng lại guard và điều kiện tin hiện có. |
| Nghiệp vụ | Thêm `backend/src/reviews/reviews.module.ts`, `reviews.controller.ts`, `reviews.service.ts`; `backend/src/violations/violations.module.ts`, `violations.controller.ts`, `violations.service.ts`; `backend/src/stats/stats.module.ts`, `stats.controller.ts`, `stats.service.ts`. Thêm DTO vào thư mục tính năng tương ứng. Đăng ký module trong `backend/src/app.module.ts`. |
| Hợp đồng | `backend/openapi.yaml` mô tả API thực, dữ liệu mẫu và quy tắc tương thích với frontend, chatbot. |
| Giao diện | `frontend/src/pages/listings/ListingDetailPage.tsx`, `frontend/src/components/listings/ReviewFormModal.tsx`, `ViolationReportModal.tsx` và các trang admin `AdminReportsPage.tsx`, `AdminReviewsPage.tsx`, `AdminListingsPage.tsx`, `AdminUsersPage.tsx`, `AdminAuditLogsPage.tsx`, `AdminAnalyticsPage.tsx`. Mở rộng `frontend/src/services/adminService.ts`, `listingsService.ts` và kiểu API hiện có. |

### Task 1: Khóa tài khoản và điều kiện công khai

**Files kiểm thử** `backend/test/auth.e2e-spec.ts`, `backend/test/listings.e2e-spec.ts`, thêm `backend/test/violations.e2e-spec.ts`.

**Giao diện** `POST /admin/accounts/{accountId}/lock`, `POST /admin/accounts/{accountId}/unlock` và `POST /admin/listings/{listingId}/hide` nhận `{ reason: string }`. Quy tắc công khai áp dụng cho `search_rooms()`, danh sách, chi tiết, ghim, xem liên hệ, lưu và gửi yêu cầu liên hệ. Backend chatbot gọi luồng truy vấn công khai thay vì truy vấn dữ liệu tin riêng.

- [ ] Viết test cho tài khoản đang khóa, JWT phát trước khóa, client đăng nhập lại sau mở khóa, tin ẩn vi phạm và hai tài khoản chủ trọ độc lập. Kiểm tra các URL công khai hoặc URL trực tiếp theo kết quả tương ứng và kiểm tra nhật ký có người, thời điểm, lý do.
- [ ] Chạy `npm run test:e2e -- auth.e2e-spec.ts listings.e2e-spec.ts violations.e2e-spec.ts` trong `backend`. Xác nhận fail vì chưa có route/trạng thái khóa.
- [ ] Thêm trạng thái khóa và phiên bản phiên mặc định 0. Khi khóa, tăng phiên bản trong cùng giao dịch với thay đổi trạng thái và audit. JWT cũ thiếu trường phiên bản được đọc là 0 để tài khoản chưa từng khóa tiếp tục dùng phiên hiện có. Login chặn tài khoản khóa, guard kiểm tra trạng thái và phiên bản từ CSDL.
- [ ] Triển khai quyền admin ẩn tin và khóa/mở khóa. Tách khóa chủ trọ khỏi cờ ẩn của tin. Ghép quy tắc khóa vào điều kiện đủ chuẩn công khai hiện dùng, kể cả SQL, đường chi tiết/liên hệ và kiểm tra báo cáo ở bước sau. Tránh trả lỗi toàn bộ danh sách nếu một tin hết điều kiện giữa truy vấn danh sách và đọc chi tiết.
- [ ] Chạy lại bộ e2e ở trên, `npm run build` và `npm run openapi:validate`. Dùng dữ liệu có sẵn trong DB test để xác minh nâng cấp, kiểm tra thêm một DB test rỗng. Commit `KAN-12: Them khoa tai khoan va quy tac cong khai tin`.

### Task 2: Đánh giá phòng và ẩn đánh giá

**Files kiểm thử** Thêm `backend/test/reviews.e2e-spec.ts`.

**Giao diện** `GET /listings/{listingId}/reviews` trả đánh giá công khai và tổng hợp `{ averageRating: number | null, sampleSize: number }`. `POST /listings/{listingId}/reviews` nhận `{ rating: number, comment: string }`. `POST /admin/reviews/{reviewId}/hide` nhận `{ reason: string }`. Dùng ID string trên API theo quy ước của backend hiện tại.

- [ ] Viết test điểm nguyên 1–5, nhận xét có nội dung, phân quyền, tin đang công khai, hai POST đồng thời, đánh giá ẩn và điểm trung bình. Với điểm 5 và 1, tổng hợp là 3. Sau khi ẩn điểm 1, tổng hợp là 5, số mẫu là 1, gửi lại từ cùng sinh viên nhận `409`.
- [ ] Chạy `npm run test:e2e -- reviews.e2e-spec.ts` và xác nhận fail vì route chưa có.
- [ ] Thêm schema review với khóa duy nhất `(student_id, listing_id)`, kiểm tra miền điểm ở DB và FK theo ID ổn định. Đọc/tạo theo điều kiện công khai ở bước 1. Chuyển lỗi xung đột khóa duy nhất thành `409` và dùng nhật ký bước 1 khi admin ẩn.
- [ ] Chạy `npm run test:e2e -- reviews.e2e-spec.ts` và `npm run openapi:validate`. Commit `KAN-12: Them danh gia phong va an danh gia vi pham`.

### Task 3: Báo cáo vi phạm và đọc nhật ký

**Files kiểm thử** `backend/test/violations.e2e-spec.ts` và `backend/test/reviews.e2e-spec.ts`.

**Giao diện** `POST /reports` nhận `{ targetType: "listing" | "review", targetId: string, reason: string }`. Admin dùng `GET /admin/reports`, `PATCH /admin/reports/{reportId}/status` với `{ status: "in_progress" | "resolved", reason: string }`, và `GET /admin/handling-log`. Danh sách hỗ trợ phân trang và thứ tự ổn định. Cấp dữ liệu cho các màn hình admin đang dùng bản xem trước qua `GET /admin/accounts`, `GET /admin/listings` và `GET /admin/reviews`. Trả ID, trạng thái và thông tin tóm tắt cần để chọn đối tượng xử lý.

- [ ] Viết test báo cáo tin hoặc đánh giá công khai, khách/chủ trọ gửi báo cáo, đối tượng đã ẩn, báo cáo đồng thời với ẩn, hai nhánh xử lý và cập nhật cạnh tranh. Chuyển sai hoặc đổi trạng thái đã đóng trả `409`. Nhật ký không có bản ghi cho thao tác thất bại.
- [ ] Chạy `npm run test:e2e -- violations.e2e-spec.ts reviews.e2e-spec.ts` và xác nhận các assertion mới fail.
- [ ] Thêm schema với FK tới tin/đánh giá và ràng buộc mỗi báo cáo có đúng một đối tượng. Dùng lại điều kiện công khai của bước 1–2 và bảo đảm kiểm tra cùng thao tác ghi có thứ tự nhất quán khi tài nguyên bị ẩn đồng thời. Chuyển trạng thái và ghi audit trong một giao dịch. Chỉ admin đọc nhật ký và danh sách quản trị.
- [ ] Chạy lại test theo bước trên và `npm run openapi:validate`. Commit `KAN-12: Them bao cao vi pham va nhat ky xu ly`.

### Task 4: Sáu nhóm thống kê

**Files kiểm thử** Thêm `backend/test/stats.e2e-spec.ts`, cập nhật `backend/test/listings.e2e-spec.ts` với trường hợp lưu lặp, bỏ lưu và lưu lại.

**Giao diện** `GET /admin/stats?from=<ISO-8601>&to=<ISO-8601>` trả `{ period, listingCounts, roomPrices, interactions, reportCounts, reviewTime, chatUsage }`. `roomPrices` dùng `{ sampleSize, averageVnd }`. `reviewTime` dùng `{ sampleSize, averageSeconds }`, frontend hiển thị theo giờ thực.

| Chỉ số | Nguồn dữ liệu và mốc lọc |
| --- | --- |
| Tin theo khu vực/trạng thái | `Listing.createdAt` trong kỳ. Đếm một lần mỗi tin theo khu vực và trạng thái phiên bản mới nhất, với cờ ẩn được tính thành nhóm `hidden`. Trạng thái tài khoản khóa là điều kiện hiển thị. |
| Giá phòng | Giá tháng của phiên bản mới nhất của tin hiện đủ điều kiện công khai và có `Listing.createdAt` trong kỳ. |
| Lưu và liên hệ | Sự kiện ghi cùng giao dịch khi thao tác lưu tạo mới mục yêu thích và `ContactRequest.createdAt` cho yêu cầu đã gửi. Sự kiện lưu chỉ đếm được từ khi bắt đầu thu thập. |
| Báo cáo vi phạm | Đếm theo thời điểm tạo báo cáo và nhóm theo trạng thái hiện tại. |
| Thời gian duyệt | Khoảng từ `ListingVersion.submittedAt` đến `ModerationLog.decidedAt`, lọc theo `decidedAt`, một mẫu cho mỗi quyết định duyệt/từ chối. |
| Lượt dùng chatbot | Đếm lượt gửi tin nhắn người dùng được KAN-13 ghi nhận, lọc theo thời điểm sự kiện. Xác nhận schema và quy ước đếm với KAN-13 trước khi kết nối. Khi nguồn chưa sẵn sàng, trả `chatUsage: { status: "unavailable", count: null }`. Khi có nguồn, trả `{ status: "available", count: number }`. |

- [ ] Viết test với một mẫu đúng `from`, một mẫu đúng `to`, kỳ rỗng, tài khoản khóa, hai phiên bản duyệt của cùng tin, thao tác lưu gửi trùng và lưu lại sau khi bỏ. Ví dụ fixture hai lượt duyệt 1 và 3 giờ cho kết quả `averageSeconds: 7200`, `sampleSize: 2`. Kiểm tra khách `401`, sai vai trò `403` và mốc sai `400`.
- [ ] Chạy `npm run test:e2e -- stats.e2e-spec.ts listings.e2e-spec.ts` và xác nhận fail ở assertion mới.
- [ ] Thêm lịch sử lượt lưu, lời gọi ghi sự kiện cùng lần tạo favorite, và truy vấn thống kê theo bảng trên. Trả `null` cho trung bình khi không có mẫu. Kiểm tra count chatbot trên nguồn mẫu có cùng schema với KAN-13 khi đã bàn giao. Hiển thị trạng thái nguồn chưa sẵn sàng rõ ràng cho tới khi tích hợp thực.
- [ ] Chạy lại e2e và `npm run openapi:validate`. Commit `KAN-12: Tong hop thong ke quan tri theo thoi gian`.

### Task 5: Nối giao diện thật trong KAN-84

- [ ] Trên `develop` đã có Roomie, nối form báo cáo và đánh giá vào API bước 2–3. Kiểm tra thành công, sai vai trò, lỗi trùng và tính lại điểm sao sau khi đọc lại dữ liệu.
- [ ] Nối các màn hình admin vào chức năng báo cáo, ẩn nội dung, khóa/mở khóa và nhật ký. Dùng enum API `new`, `in_progress`, `resolved`. Dùng modal nhập lý do hiện có. Đọc lại dữ liệu theo kết quả server.
- [ ] Nối `AdminAnalyticsPage.tsx` vào API thống kê. Hiển thị sáu nhóm, hai số mẫu, **Chưa có dữ liệu** khi kỳ rỗng và trạng thái riêng khi nguồn chatbot chưa sẵn sàng. Kiểm tra quyền hiển thị nút bằng thông tin vai trò từ cơ chế xác thực hiện có.
- [ ] Chạy `npm run build` và `npm run lint` trong `frontend`, kiểm tra tay với backend test theo vai trò. Commit `KAN-84: Noi giao dien quan tri va danh gia voi API`.

### Task 6: Nghiệm thu KAN-40

- [ ] Trong `backend`, chạy `npm run db:generate`, `npm run db:deploy:test` trên DB test riêng, `npm run build`, `npm run lint`, `npm run openapi:validate`, `npm run test:e2e`. Ghi commit, lệnh và kết quả thực tế vào phần bằng chứng.
- [ ] Dùng chủ trọ A, chủ trọ B, sinh viên và admin mẫu. Kiểm tra URL chi tiết và liên hệ đã lưu, phiên JWT trước và sau mở khóa, tìm kiếm và bản đồ, đánh giá bị ẩn, hai nhánh kết thúc báo cáo và audit. Đối chiếu đủ sáu nhóm thống kê với fixture.
- [ ] Khi KAN-13 có bản tích hợp, gửi lượt chat mẫu để xác minh chỉ số tăng đúng và tin chủ trọ bị khóa không xuất hiện trong đề xuất. Nếu thiếu nguồn thực, ghi rõ hai ca còn chờ. Xác nhận ca chatbot của YC06 trên luồng tìm phòng thật và chỉ nghiệm thu đủ YC08 sau khi đối chiếu dữ liệu lượt chatbot thật.
- [ ] Ghi checklist và bằng chứng KAN-12 vào [KAN-40](https://thptpvh.atlassian.net/browse/KAN-40). PR tương ứng điền mẫu repo và có reviewer khác người mở.
