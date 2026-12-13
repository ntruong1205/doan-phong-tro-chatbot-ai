# KAN-25 · Biên bản rà soát giai đoạn xây dựng cơ sở dữ liệu

**Ngày rà soát** 13/12/2026 · **Phạm vi** WBS 3, Sprint 2 · **Phụ trách** Nhật Trường

**Hồ sơ Jira** [KAN-25](https://thptpvh.atlassian.net/browse/KAN-25) thuộc epic [KAN-5](https://thptpvh.atlassian.net/browse/KAN-5).

Biên bản tổng hợp kết quả từ Jira và mã nguồn để nhóm dùng khi bàn giao sang Sprint 3. Các việc cần xác nhận được ghi ở cuối.

## Hồ sơ đã rà soát

| Hạng mục | Kết quả đối chiếu |
| --- | --- |
| Thiết kế và rà soát ERD · [KAN-27](https://thptpvh.atlassian.net/browse/KAN-27), [KAN-64](https://thptpvh.atlassian.net/browse/KAN-64) | Cả hai ở trạng thái Done trên Jira. KAN-27 đính kèm ERD và phản hồi KAN-64 ghi nhận 14 bảng, vượt ngưỡng 8 bảng của KAN-27. [KAN-31](https://thptpvh.atlassian.net/browse/KAN-31) là bản tiếp nối ở Sprint 3, có tệp DBML. |
| Kiểm thử CSDL · [KAN-28](https://thptpvh.atlassian.net/browse/KAN-28) | Jira ghi Done. Báo cáo QA trên bản tích hợp sau KAN-80 (`1117c381`) ghi nhận migration chạy từ DB rỗng, SQL lọc kết hợp và ràng buộc lưu tin/liên hệ đạt, Backend e2e 31/31. Báo cáo còn để mở seed, review và report trên bản đó. [Báo cáo KAN-28](https://github.com/ntruong1205/doan-phong-tro-chatbot-ai/blob/65f3dc2ce9ecc11a8f760c92517a324e97b03b90/docs/quality/KAN-28-bao-cao-tiep-tuc-sau-KAN80.md) |
| Schema và migration · [KAN-32](https://thptpvh.atlassian.net/browse/KAN-32), [KAN-76](https://thptpvh.atlassian.net/browse/KAN-76) | SQL gốc KAN-32 dùng tài khoản `users` với khóa BIGINT. KAN-76 ánh xạ chủ tin và người duyệt sang khóa UUID của `nguoi_dung`, sử dụng vai trò `landlord` theo KAN-73. [Hồ sơ đối chiếu KAN-76](https://github.com/ntruong1205/doan-phong-tro-chatbot-ai/blob/65f3dc2ce9ecc11a8f760c92517a324e97b03b90/docs/backend/KAN-76-doi-chieu-KAN-32-va-huong-dan.md) |
| Migration, seed và đánh giá duy nhất · [KAN-33](https://thptpvh.atlassian.net/browse/KAN-33) | Jira ghi Done. Báo cáo QA ghi PARTIAL trên bản `28d31b4`. Kết quả chống đánh giá trùng trên SQL gốc KAN-32 có bằng chứng chạy riêng. Các ca review trên Prisma tích hợp và seed KAN-29 còn thiếu bằng chứng trên bản báo cáo. [Báo cáo KAN-33](https://github.com/ntruong1205/doan-phong-tro-chatbot-ai/blob/65f3dc2ce9ecc11a8f760c92517a324e97b03b90/docs/quality/KAN-33-bao-cao-kiem-tra-migration-seed-va-review-unique.md) |
| Seed, ảnh và demo · [KAN-29](https://thptpvh.atlassian.net/browse/KAN-29), [KAN-26](https://thptpvh.atlassian.net/browse/KAN-26) | Cả hai ở trạng thái To Do. Trên bản `65f3dc2`, seed cục bộ tạo danh mục và tài khoản quản trị mẫu. Điều kiện bàn giao KAN-29 còn cần bằng chứng tạo tin demo và tải ảnh mẫu. [Seed hiện tại](https://github.com/ntruong1205/doan-phong-tro-chatbot-ai/blob/65f3dc2ce9ecc11a8f760c92517a324e97b03b90/backend/scripts/seed.cjs) |

## Quyết định bàn giao

1. Dùng ERD KAN-27 và rà soát KAN-64 làm hồ sơ thiết kế của Sprint 2. Khi bàn giao kỹ thuật, đối chiếu với bản DBML KAN-31 và schema Prisma đang tích hợp trên `develop`. Ghi rõ các tên bảng và kiểu khóa khác nhau, nhất là khóa UUID của tài khoản.
2. Dùng migration Prisma của đúng commit tích hợp để dựng CSDL thử nghiệm và chạy kiểm thử hồi quy. Giữ bằng chứng SQL gốc KAN-32 gắn với phiên bản SQL đã chạy. Khi lưu kết quả mới, ghi SHA, phiên bản PostgreSQL, lệnh chạy và kết quả từng nhóm ca.
3. Đưa ca review và report vào lượt kiểm thử tiếp theo. Rà soát mã trên `65f3dc2` thấy migration đã có `reviews` với `UNIQUE (student_id, listing_id)` và `CHECK` cho điểm 1–5, cùng bảng `violation_reports`. Các thay đổi này cho phép chạy lại các ca trước đây bị chặn vì thiếu bảng. [Migration review](https://github.com/ntruong1205/doan-phong-tro-chatbot-ai/blob/65f3dc2ce9ecc11a8f760c92517a324e97b03b90/backend/prisma/migrations/20261213040000_room_reviews/migration.sql) · [Migration report](https://github.com/ntruong1205/doan-phong-tro-chatbot-ai/blob/65f3dc2ce9ecc11a8f760c92517a324e97b03b90/backend/prisma/migrations/20261213050000_violation_reports/migration.sql)
4. Dùng dữ liệu giả trên PostgreSQL thử nghiệm riêng cho QA và demo. Điều kiện bàn giao dữ liệu gồm script có lệnh chạy lại được, tin mẫu có đủ dữ liệu liên kết và bằng chứng tải ảnh mẫu.

## Việc tiếp theo

| Đầu mối | Việc cần làm | Bằng chứng cần bàn giao |
| --- | --- | --- |
| Đức Quang · [KAN-31](https://thptpvh.atlassian.net/browse/KAN-31), [KAN-32](https://thptpvh.atlassian.net/browse/KAN-32) | Đối chiếu DBML, SQL gốc và Prisma. Xác nhận ánh xạ tài khoản, bảng đánh giá/báo cáo và bảng phiên/tin nhắn chatbot với bản tích hợp. | Bảng ánh xạ gắn SHA và danh sách chênh lệch cần xử lý. |
| Nhật Trường · [KAN-29](https://thptpvh.atlassian.net/browse/KAN-29) | Bàn giao seed tin mẫu, cách chạy lại và cấu hình tải ảnh mẫu. Cung cấp bản seed cho QA trước lượt kiểm thử dữ liệu. | Commit và lệnh chạy, kết quả trên DB rỗng và khi chạy lại, ảnh mẫu tải thành công. |
| Anh Quân và Trung Đạt · [KAN-28](https://thptpvh.atlassian.net/browse/KAN-28), [KAN-33](https://thptpvh.atlassian.net/browse/KAN-33), [KAN-65](https://thptpvh.atlassian.net/browse/KAN-65) | Chạy migration từ DB rỗng trên bản bàn giao. Thử review hợp lệ, trùng cặp sinh viên/tin, điểm ngoài 1–5 và hành vi report theo checklist. Bổ sung lượt chạy seed sau khi KAN-29 bàn giao. | Kết quả theo từng ca kèm SHA. Ghi rõ ca còn bị chặn và điều kiện chạy lại. |
| Cao Trung · [KAN-26](https://thptpvh.atlassian.net/browse/KAN-26), [KAN-30](https://thptpvh.atlassian.net/browse/KAN-30) | Rà soát demo với dữ liệu đã nạp. Kiểm tra tin mẫu xuất hiện đúng trạng thái và ảnh tải/hiển thị được. | Ảnh chụp hoặc kịch bản demo có kết quả và danh sách lỗi còn mở. |
| Nhật Trường và PO | Xác nhận phạm vi nghiệp vụ còn mở, gồm cách xử lý review ẩn/xóa và chính sách lưu giữ báo cáo, trước khi QA kết luận các ca tương ứng. | Quyết định có người xác nhận, ghi vào issue nghiệp vụ liên quan. |

KAN-25 bàn giao biên bản này để nhóm theo dõi quyết định và đầu việc. Kết quả thực thi nêu trên lấy từ hồ sơ QA tại các commit đã ghi. Lượt rà soát KAN-25 đối chiếu Jira và mã nguồn, chưa chạy lại migration, seed hoặc test ứng dụng.
