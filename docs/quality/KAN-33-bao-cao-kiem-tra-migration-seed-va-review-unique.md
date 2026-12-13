# KAN-33 — Báo cáo kiểm thử migration, seed và ràng buộc đánh giá duy nhất

- Cập nhật: 13/12/2026 (Asia/Saigon)
- Kết luận: **PARTIAL** — migration và các ràng buộc thuộc schema tích hợp KAN-73/76 đã kiểm tra trên PostgreSQL cô lập; seed KAN-29 và các ca review trên schema tích hợp bị chặn vì chưa có sản phẩm tương ứng. Đây không phải kết quả nghiệm thu Jira.
- Nhánh kiểm tra: docs/KAN-33-db-verification
- Commit nền/source được kiểm tra: 28d31b4105f01c503558ee826ae9921667eaf117 (origin/develop, merge PR #3 KAN-76)
- Môi trường mới: Docker image postgres:17, PostgreSQL 17.12, container dùng riêng kan33-db-verify-20261213, DB kan33_test, cổng host chỉ bind loopback ngẫu nhiên 127.0.0.1:58580. Không dùng DB production/chung.

## 1. Kết luận điều hành

- Hai migration Prisma trên develop chạy từ database rỗng theo thứ tự và hoàn tất; chạy migrate deploy lần nữa báo không còn migration chờ. prisma generate thành công.
- Script SQL mới kiểm tra các PK/FK/CHECK/UNIQUE hiện có, thử dữ liệu hợp lệ và các trường hợp vi phạm trong transaction; tất cả assertion hoàn tất, ROLLBACK, exit 0. Sau rollback còn 0 hàng fixture; catalog public có 9 PK, 8 FK, 18 CHECK và 4 UNIQUE constraints.
- Không có bảng users thứ hai; không có bảng reviews. Schema hiện tích hợp không chứa bảng đánh giá, do đó không thể chạy trên schema này các ca tạo review lần đầu, review trùng, hai cặp account/listing khác nhau, rating không hợp lệ hoặc chính sách sửa review.
- KAN-28 đã thực thi SQL gốc KAN-32 trên PostgreSQL 17 với attachment có cùng SHA-256 ghi dưới đây: 001_up.sql và test.sql đều exit 0 ở phạm vi SQL gốc. Bằng chứng này kiểm tra schema cũ (ID BIGINT, bảng users, role owner), không chứng minh schema Prisma UUID hiện tại.
- Chưa có seed KAN-29 để kiểm tra. Không tạo seed hoặc bảng nghiệp vụ thay nhóm Backend.
- Kết quả DB không xác nhận phân quyền API, tính năng ứng dụng hoặc QA độc lập của KAN-89.

## 2. Inventory và nguồn đầu vào

| Đầu vào | Bản/hash được dùng | Tình trạng và phạm vi |
|---|---|---|
| origin/develop | 28d31b4105f01c503558ee826ae9921667eaf117 | Chứa source Backend KAN-73/76, Prisma schema và hai migration bên dưới. Remote HEAD được kiểm tra bằng git ls-remote trước lượt chạy, cùng SHA. |
| Nhánh docs/KAN-28-doi-chieu-csdl | 921f7e6095b6ddfe841c3e7fb76acaefe74e5975 | Có các cập nhật KAN-28 và docs/quality/KAN-28-kiem-thu-search-tich-hop.sql; không nhập commit nhánh này vào nhánh KAN-33. |
| Checklist/bằng chứng KAN-28 | Sections 12–14 trên commit 921f7e6 | Đã review để tái sử dụng kết quả có cùng input hash/source SHA; chi tiết ở mục 4. |
| backend/prisma/schema.prisma | SHA-256 928EE9E12DDD8097FF6FCB7D7300AD914AA441D87D5EEC529B8323544E3965FF | Lược đồ Prisma tích hợp tại commit nền. |
| 20261213000000_init_nguoi_dung/migration.sql | SHA-256 3E74D5AEEFB7E6CAD9B691CC0459ECC6CC2E27DCB42A40BF82ECFDD889E8B98F | Tạo enum vai trò và bảng nguoi_dung với UUID. |
| 20261213010000_listing_moderation/migration.sql | SHA-256 3018B1B3FE373DE06261E9CD784AF40F614C5BCCA2A4D74E580F4ACCB5A8EA0D | Tạo area/amenity/listing/version/image/association/moderation log và hàm tìm kiếm. Không sửa migration trong KAN-33. |
| Attachment KAN-32 001_up.sql | SHA-256 CBBDF3F82AE064484A4D621F94C6DDF2DB34F14990254A1ED3DA7C9A3593869F | Bản tải ở Downloads, trùng hash đã ghi trong kiểm tra KAN-28; tạo SQL gốc KAN-32. |
| Attachment KAN-32 001_down.sql | SHA-256 9385888192EB1CA8E18E89DC454090B968FB537171C251E313A2783B44D0883C | Đã đọc/hash, không chạy. Script có thao tác xóa cả bảng users; không cần downgrade để kiểm tra yêu cầu này. |
| Attachment KAN-32 test.sql | SHA-256 8EDBFF14C80D7F515B3AAED7C040D19C2AC7AF4B0478EA14386D47BBECE76758 | Đã đọc/hash và đối chiếu log KAN-28; không chạy lại trên schema tích hợp vì tham chiếu users, reviews, favorites không có ở đó. |
| SOW/phát biểu phạm vi/WBS | Tài liệu dự án trên develop | Dùng làm căn cứ phạm vi tổng thể; không có sản phẩm KAN-29 seed hoặc model reviews trong source tích hợp tại commit nền. |

Jira không được thay đổi trong task này. Trạng thái, tiêu chí Jira mới nhất và quyền nghiệm thu vẫn cần người phụ trách/PO xác nhận qua quy trình của nhóm.

## 3. Đối chiếu SQL gốc KAN-32 với schema Prisma tích hợp

| Chủ đề | SQL KAN-32 đính kèm | Prisma KAN-73/76 trên develop | Nhận xét kiểm thử |
|---|---|---|---|
| Người dùng | users; id BIGINT; vai trò student/owner/admin | nguoi_dung; ma_nguoidung UUID; enum student/landlord/admin | Không được đưa nguyên SQL cũ lên schema tích hợp; owner/listing owner và moderator FK hiện tham chiếu nguoi_dung UUID. |
| Bảng KAN-76 | areas, amenities, listings, listing_versions, listing_images, listing_amenities, moderation_logs | Cùng các nhóm bảng, dùng bảng tài khoản và FK UUID đã tích hợp | Migration hiện tại tạo các cấu trúc trong phạm vi KAN-76; test mới xác minh các PK/FK/CHECK/UNIQUE đang có. |
| Đánh giá | reviews, FK tới users, rating CHECK 1..5, UNIQUE(student_id, listing_id) | Không có model/table reviews trong Prisma hoặc migration | Unique review và rating không thể xác minh trên schema tích hợp. Không thêm bảng reviews trong KAN-33. |
| Tính năng ngoài KAN-76 | favorites, contact_requests, reports, chat_sessions, chat_logs | Chưa có trong hai migration tích hợp | Không đưa các bảng này vào script kiểm tra; cần đối chiếu ở task/schema owner tương ứng. |
| Tìm kiếm | Hàm search_rooms và index theo khu vực/giá/tiện ích | Hàm search_rooms và index tích hợp có tên phù hợp schema | Bằng chứng KAN-28 mục 14 kiểm tra truy vấn tìm kiếm SQL; không kết luận hiệu năng tổng thể. |
| Liên hệ | contact_encrypted | contact_encrypted | Kiểm thử chỉ dùng chuỗi sample-only; không xác minh cơ chế mã hóa hay khóa. |

SQL gốc có 14 bảng ứng dụng. Migration Prisma hiện tạo 8 bảng ứng dụng (cộng _prisma_migrations khi quan sát DB), và cố ý chưa bao gồm review/favorite/contact request/report/chat. Đây là khác biệt phạm vi/schema cần KAN-29/32/Leader xác nhận tiếp; không phải lỗi được suy diễn từ khác biệt đơn thuần.

## 4. Bằng chứng KAN-28 được tái sử dụng

1. **SQL gốc KAN-32, KAN-28 mục 12:** trên PostgreSQL 17 cô lập, 001_up.sql chạy exit 0, tạo 14 bảng ứng dụng, 3 index, 1 function; test.sql chạy exit 0 và rollback fixture. Bằng chứng được tái sử dụng vì SHA-256 attachment khớp chính xác các hash trong mục 2. Scope chỉ là KAN-32 SQL cũ; không xem đây là bằng chứng KAN-73/76.
2. **KAN-28 mục 13:** trên cùng source nền 28d31b4, PostgreSQL 17 rỗng, db:generate, db:deploy:test, và suite hiện có (npm test: 4 suite, 26/26 test) đã chạy thành công. Đây là bằng chứng KAN-28, không phải lượt độc lập KAN-33 và không thay thế các assertion DB mới trong báo cáo này.
3. **KAN-28 mục 14:** DB kan28_second trên source 28d31b4 đã được migrate rỗng lần thứ hai và script KAN-28-kiem-thu-search-tich-hop.sql (SHA-256 79DFCF3E2992FD4C30926AD67B787A090AD69C94858688E37EFA07AB10B1233C) exit 0, có rollback; kiểm tra tổ hợp tìm kiếm và một phần check giá/tọa độ. DBT-12 mới là bằng chứng một phần. KAN-33 không sao chép/tuyên bố rộng hơn kết quả đó.

## 5. Lượt kiểm tra độc lập KAN-33

### 5.1 Môi trường và lệnh

- Docker image: postgres:17; server báo 17.12 (Debian 17.12-1.pgdg13+1).
- Container: kan33-db-verify-20261213, DB kan33_test; publish cổng loopback ngẫu nhiên 127.0.0.1:58580 để Prisma trên host kết nối. Mật khẩu chỉ là test-local, truyền qua biến môi trường, không ghi vào repo/báo cáo.
- Migration chạy bằng TEST_DATABASE_URL trỏ đúng DB test và npm run db:deploy:test; không gọi db:deploy tới môi trường dev. Container được dừng/xóa sau khi lưu bằng chứng.
- Lệnh và kết quả:

| Lệnh | Exit | Kết quả |
|---|---:|---|
| npm ci | 0 | Cài dependency để dùng Prisma CLI. npm có báo 19 moderate vulnerabilities trong dependency audit; không chạy npm audit fix và không sửa dependency trong phạm vi KAN-33. |
| npm run db:generate | 0 | Prisma Client 7.10.1 generate thành công. |
| npm run db:deploy:test (DB rỗng) | 0 | Áp dụng 20261213000000_init_nguoi_dung, sau đó 20261213010000_listing_moderation. |
| psql -v ON_ERROR_STOP=1 + KAN-33-kiem-tra-rang-buoc-schema-tich-hop.sql | 0 | Các khẳng định hoàn tất; ROLLBACK. Fixture cuối lượt: 0 hàng. |
| Kiểm tra catalog PostgreSQL trong schema public | 0 | 9 PK, 8 FK, 18 CHECK, 4 UNIQUE constraints; 2 migration đã hoàn tất; không có users hay reviews. |
| npm run db:deploy:test lần hai | 0 | No pending migrations to apply. Không chạy downgrade/rollback migration. |
| npm test (TEST_DATABASE_URL trỏ DB cô lập) | 0 | Build TypeScript thành công; 4 suite và 26/26 test đạt, 0 snapshot. |

Kết quả cụ thể của script transaction được lưu tại [evidence/KAN-33-postgres17-integrated-constraints.txt](evidence/KAN-33-postgres17-integrated-constraints.txt). SQL chạy tại [KAN-33-kiem-tra-rang-buoc-schema-tich-hop.sql](KAN-33-kiem-tra-rang-buoc-schema-tich-hop.sql). Đây là bằng chứng migration/constraint của source commit 28d31b4, không phải test API hay benchmark hiệu năng.

### 5.2 Phạm vi assertion SQL tích hợp

Script kiểm tra hiện diện các bảng KAN-73/76, vắng bảng tài khoản trùng và reviews; chèn dữ liệu giả hợp lệ cho student/landlord/admin, khu vực/tiện ích, listing/version/ảnh/liên kết tiện ích/log; sau đó xác nhận DB từ chối PK trùng, version trùng, vị trí ảnh trùng, association trùng, FK orphan, giá/diện tích/version không hợp lệ, latitude ngoài biên, cặp tọa độ thiếu và lý do từ chối chỉ có khoảng trắng. Toàn bộ dữ liệu được rollback.

Giới hạn: đây là test constraint cho cấu trúc hiện có; không khẳng định tính đúng đắn phân quyền API, logic authorization theo role, mã hóa contact_encrypted, hay mọi quy tắc nghiệp vụ chưa được chốt.

## 6. Bảng T33-01 đến T33-12

Quy ước: **PASS** chỉ cho đúng phạm vi đã chạy; **PARTIAL** nghĩa là có bằng chứng nhưng chưa bao phủ đủ tiêu chí; **BLOCKED** nghĩa là thiếu sản phẩm/điều kiện để thực hiện. Không có trạng thái nào là nghiệm thu Jira.

| Mã | Nội dung | Kết quả thực tế trên lượt này và bằng chứng | Trạng thái |
|---|---|---|---|
| T33-01 | Inventory source, migration, hướng dẫn DB và đầu vào | HEAD 28d31b4; tìm thấy Prisma schema và 2 migration KAN-73/76; xác nhận chưa có seed KAN-29/reviews ở source. PostgreSQL 17 cô lập sẵn sàng. | **PASS** — inventory tại mục 2 |
| T33-02 | Đối chiếu thiết kế/schema tích hợp với SQL KAN-32 | Đã lập bảng chuyển đổi users BIGINT/owner sang nguoi_dung UUID/landlord, xác định nhóm bảng thiếu ngoài KAN-76 và review chưa tích hợp. Chưa có ERD được duyệt để đối chiếu đầy đủ thiết kế. | **PARTIAL** — mục 3 |
| T33-03 | Migration từ database rỗng | Hai Prisma migration được áp dụng theo thứ tự trên DB PostgreSQL 17 rỗng, exit 0; catalog ghi 2 migration hoàn tất. | **PASS** — mục 5.1 |
| T33-04 | Rerun/downgrade migration | Rerun db:deploy:test exit 0, không có migration chờ. Downgrade chưa chạy; 001_down.sql KAN-32 không áp dụng schema tích hợp và có thể xóa bảng users. | **PARTIAL** — rerun đạt; rollback chưa kiểm tra và không chạy script nguy hiểm |
| T33-05 | Seed KAN-29 và dữ liệu mẫu của dự án | Không có seed KAN-29 trong source đầu vào; chỉ dùng fixture tạm trong transaction tự rollback. | **BLOCKED** — cần seed KAN-29 và hướng dẫn target DB test |
| T33-06 | Chạy bộ fixture/test SQL KAN-32 gốc | KAN-28 mục 12 có bằng chứng 001_up.sql và test.sql exit 0 với đúng hashes. Ca review hợp lệ đầu tiên và duplicate trong test.sql thuộc schema gốc KAN-32. | **PASS — chỉ SQL KAN-32 gốc**, không áp dụng schema KAN-73/76 |
| T33-07 | PK/FK/CHECK/UNIQUE và dữ liệu bất hợp lệ trên schema tích hợp | Script mới kiểm tra catalog, fixture hợp lệ và các vi phạm PK/FK/CHECK/UNIQUE nêu tại mục 5.2; exit 0, rollback; 0 fixture còn lại. | **PASS — phạm vi assertion đã nêu** |
| T33-08 | Review hợp lệ đầu tiên (student A, listing X) | SQL gốc KAN-32 test.sql đã insert review đầu tiên thành công trong transaction rollback (bằng chứng KAN-28 mục 12). Không thể lặp trên Prisma schema tích hợp vì không có reviews. | **PARTIAL — SQL gốc đạt; integrated BLOCKED** |
| T33-09 | Chặn review thứ hai cùng student/listing | SQL gốc KAN-32 test.sql đã xác nhận unique violation cho cặp trùng (bằng chứng KAN-28 mục 12). Chưa có bằng chứng trên schema tích hợp do thiếu reviews. | **PARTIAL — SQL gốc đạt; integrated BLOCKED** |
| T33-10 | Chấp nhận cặp khác student/listing | test.sql gốc không kiểm ma trận hai cặp khác; schema tích hợp không có reviews. Chưa có dữ liệu thực tế chứng minh các cặp (B,X) và (A,Y) được chấp nhận. | **BLOCKED** |
| T33-11 | Rating ngoài 1–5 và hành vi sửa review | SQL KAN-32 có CHECK rating BETWEEN 1 AND 5, nhưng attachment test.sql không thử rating invalid. Prisma schema tích hợp không có bảng review; chính sách sửa review cũng chưa được kiểm tra/chốt. | **BLOCKED** |
| T33-12 | Phân quyền API theo vai trò/quyền sở hữu | npm test được chạy lại trên commit nền với DB test cô lập: build thành công, 4 suite/26 test đạt, gồm auth/authorization và listing. Đây là test của source hiện có, không phải QA độc lập KAN-89. | **PASS — phạm vi suite API hiện có** |

## 7. Blocker và việc cần tiếp tục

1. **KAN-29:** cần bàn giao seed có version/commit, mapping fixture, lệnh chạy và quy tắc chạy lại trên DB thử nghiệm riêng. Sau đó mới chạy seed và xác nhận số lượng/liên kết/dữ liệu giả.
2. **Reviews:** cần người phụ trách schema/Leader xác nhận thiết kế và tích hợp reviews bằng task/migration được duyệt. KAN-33 không tự thêm model/table. Sau khi bàn giao, chạy lần lượt review hợp lệ đầu tiên; duplicate cùng student/listing phải bị DB chặn; (B,X) và (A,Y) được chấp nhận; rating ngoài 1–5 bị chặn; hành vi sửa review theo policy đã chốt.
3. **KAN-32:** thống nhất hồ sơ mapping SQL gốc ↔ Prisma tích hợp và định trách nhiệm đưa các bảng favorites, contact_requests, reports, chat_sessions, chat_logs vào backlog/schema owner tương ứng.
4. **PO/Leader:** xác nhận scope unique review, cách xử lý review ẩn/xóa/sửa, chính sách rollback/recovery và liệu ngưỡng hoàn tất KAN-33 đòi kiểm tra review trên đúng schema sản phẩm hay chấp nhận phụ thuộc task schema.
5. Chạy lại toàn bộ T33-05 và T33-08–T33-11 trên commit/schema mới khi blocker được giải quyết; ghi lại commit/hash đầu vào mới. Không suy ra PASS từ test SQL gốc hoặc test API.

## 8. Kết luận và quyền nghiệm thu

Kết quả KAN-33 hiện là **PARTIAL**: đã xác minh migration Prisma từ DB PostgreSQL 17 rỗng, rerun, và các ràng buộc hiện diện trong phạm vi KAN-73/76. Chưa xác minh seed KAN-29 và đánh giá duy nhất/rating trên schema tích hợp vì các cấu trúc đó chưa có. KAN-33 không tạo issue Jira, không đổi trạng thái Jira và không tự quyết định nghiệm thu. PO/đại diện được giao quyết định nghiệm thu sau khi xem bằng chứng và xử lý các blocker.

**Tóm tắt để người phụ trách Jira tham khảo:** KAN-33 kiểm tra trên develop 28d31b4105f01c503558ee826ae9921667eaf117, PostgreSQL 17.12 cô lập. Prisma generate, migrate từ DB rỗng, script constraint PK/FK/CHECK/UNIQUE và deploy lần hai đều exit 0; fixture được rollback. Không có bảng reviews hoặc seed KAN-29; test review/rating trên schema tích hợp tiếp tục BLOCKED. Bằng chứng KAN-28 SQL gốc KAN-32 được tái sử dụng riêng theo đúng hash, không đại diện schema UUID KAN-73/76. Báo cáo: docs/quality/KAN-33-bao-cao-kiem-tra-migration-seed-va-review-unique.md.
