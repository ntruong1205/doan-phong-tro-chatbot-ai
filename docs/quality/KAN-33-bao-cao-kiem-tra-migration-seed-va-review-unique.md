# KAN-33 — Báo cáo kiểm tra migration, seed và đánh giá duy nhất

**Ngày kiểm tra:** 13/12/2026 (Asia/Saigon)
**Trạng thái tổng thể:** **Bị chặn một phần lớn — chưa thể xác nhận migration, seed hoặc ràng buộc đánh giá ở CSDL.**
**Commit được kiểm tra:** `f160b8c80d223f4a3ed25163d75fb6fb8c2a36fd` (`KAN-28: Chuan bi du lieu va kiem thu co so du lieu`)
**Nhánh:** `develop`
**Môi trường CSDL:** Không có môi trường thử nghiệm được chỉ định; không kết nối hoặc chạy lệnh CSDL.
**Dữ liệu:** Chỉ review tài liệu fixture giả KAN-28; không seed bất kỳ cơ sở dữ liệu nào.

## 1. Tóm tắt

Mục tiêu của KAN-33 là kiểm tra độc lập migration khởi tạo được DB rỗng, seed tạo đúng fixture và DB ngăn một tài khoản tạo nhiều đánh giá cho cùng phòng. Tại commit được kiểm tra, repository chỉ có tài liệu chuẩn bị và thiết kế dự thảo; không tìm thấy ERD được duyệt, schema/DDL, migration, seed, mã ứng dụng, hướng dẫn cấu hình DB test hay DB test riêng.

Vì thiếu đầu vào, không thực hiện migration, seed, insert thử review, kiểm tra FK, query/index plan hoặc API authorization. Không có lỗi migration/seed/ràng buộc nào được tái hiện; cũng không có kiểm tra nào trong các nhóm đó được đánh dấu đạt. Báo cáo hiện trạng là Bị chặn, không phải kết luận sản phẩm đạt hoặc không đạt.

Một nội dung được review tĩnh: tài liệu fixture KAN-28 dùng email miền `.invalid`, mã `SAMPLE`/`T28-*`, contact placeholder và object key giả, đồng thời nêu rõ không được nạp lên môi trường dùng chung. Review này chỉ xác nhận cách trình bày fixture trong tài liệu; nó không chứng minh có seed thực tế hoặc mọi file ngoài repo đều sạch.

## 2. Commit, repo và đầu vào

- Repo: `C:\QLDA\doan-phong-tro-chatbot-ai`
- Nhánh tại thời điểm bắt đầu: `develop`, trùng `origin/develop` tại `f160b8c` sau `git fetch origin develop`; working tree sạch.
- Tìm kiếm inventory bằng `rg --files`; kiểm tra các pattern `*.sql`, `*migration*`, `*migrate*`, `*seed*`, `*schema*`, `*erd*`, `*compose*`, `Dockerfile*`, `*.prisma`, `package.json`, `pyproject.toml`, `requirements*.txt`, `alembic.ini`, `knexfile.*`, `ormconfig.*`, `Makefile`, `justfile`. Không tìm thấy file phù hợp trong repo.
- Các file dự án hiện có: SOW v0.2, phát biểu phạm vi v0.1, WBS, `docs/backend/KAN-23-kien-truc-va-hop-dong-api-du-thao.md`, tài liệu KAN-19, KAN-24 và KAN-28.
- KAN-23 ghi PostgreSQL là phương án **đề xuất**, không phải lựa chọn đã chốt hoặc schema triển khai. KAN-28 cung cấp fixture logic và test case đề xuất nhưng không có script/DDL thực thi.
- Không tìm thấy sản phẩm KAN-27, KAN-29, KAN-31, KAN-32 hoặc KAN-33 trên `develop` tại commit kiểm tra. Không suy luận các issue hoàn tất chỉ từ tên/tiêu chí WBS.
- Jira KAN-33 không đọc được qua kết nối Atlassian; lần gọi trả về lỗi site chưa được cấp quyền rõ ràng. Không bình luận, đính kèm hoặc đổi trạng thái Jira.

## 3. Kết quả từng kiểm tra

| Mã | Nội dung | Commit / môi trường / dữ liệu | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Bằng chứng / ghi chú |
|---|---|---|---|---|---|---|
| T33-01 | Đầu vào migration và hướng dẫn DB | Commit `f160b8c`; inventory repo; không có DB | Tìm thấy versioned migration, lệnh và cấu hình an toàn cho DB test | Không tìm thấy migration/schema/config/hướng dẫn DB trong repo | **Bị chặn** | `rg --files` inventory; pattern search nêu ở mục 2 |
| T33-02 | Migration từ CSDL thử nghiệm rỗng | Không có engine/schema/migration hoặc target DB được chỉ định | Migration chạy thành công trên DB rỗng; exit code/log được lưu | Không chạy; không có migration hay môi trường được xác nhận | **Bị chặn** | Không chạy lệnh tạo/reset DB |
| T33-03 | Bảng, PK, FK và constraint sau migration | ERD/schema/migration chưa có | Cấu trúc khớp ERD/schema được duyệt | Không có cấu trúc triển khai để so sánh | **Bị chặn** | KAN-23 là dự thảo; KAN-27/31/32 vắng trên nhánh |
| T33-04 | Kiểm tra migration chạy lại/rollback | Không có chỉ dẫn hoặc cơ chế migration | Chỉ thực hiện nếu dự án hỗ trợ và tài liệu hóa | Không chạy; không giả định có rerun/rollback | **Chưa chạy** | Phụ thuộc đầu vào KAN-32 và hướng dẫn chính thức |
| T33-05 | Seed dữ liệu mẫu | Không có seed script hoặc DB thử nghiệm | Fixture phù hợp được tạo; count/liên kết đúng; dữ liệu giả | Không chạy seed; KAN-29 chưa có sản phẩm trên nhánh | **Bị chặn** | KAN-28 chỉ có fixture logic; không nạp DB |
| T33-06 | Review tĩnh fixture KAN-28 về dữ liệu nhạy cảm | `docs/quality/KAN-28-du-lieu-va-checklist-kiem-thu-CSDL.md` tại commit `f160b8c`; chỉ tài liệu | Ví dụ không chứa PII/credential thật; rõ ràng là giả | Các email `.invalid`, mã `SAMPLE`/`T28-*`, contact/object key placeholder; tài liệu cảnh báo không seed DB chung | **Đạt — review tài liệu** | Không phải kiểm tra seed, dump DB, cấu hình hoặc ứng dụng |
| T33-07 | Khóa ngoại và dữ liệu invalid | Không có DDL/schema/DB test | Orphan bị từ chối theo FK đã duyệt | Không chạy insert/update thử | **Bị chặn** | Không có constraint triển khai để kiểm tra |
| T33-08 | Đánh giá hợp lệ đầu tiên account A → room X | Không có schema, DB test hoặc seed | Lưu được một review hợp lệ | Không chạy | **Bị chặn** | Phải chờ KAN-32/33 bàn giao; dùng fixture giả T28 khi đã map schema |
| T33-09 | Đánh giá thứ hai cùng account A → room X | Không có schema, DB test hoặc seed | DB từ chối duplicate theo unique rule đã duyệt | Không chạy; không có bằng chứng về unique constraint | **Bị chặn** | Không suy ra từ API/UI hoặc test case kế hoạch |
| T33-10 | Tài khoản B → room X và account A → room Y | Không có schema hoặc DB test | Hai cặp account/room khác được chấp nhận | Không chạy | **Bị chặn** | Cần test để chắc unique key không quá rộng |
| T33-11 | Hành vi sửa đánh giá hiện có | Chưa tìm thấy policy/schema/API | Hành vi đúng quy tắc chỉnh sửa đã thống nhất | Không xác định; không tự đặt quy tắc nghiệp vụ | **Bị chặn** | PO/Backend cần nêu update vs reject/replace và lưu lịch sử nếu có |
| T33-12 | Quyền sở hữu/role ở API | Không có ứng dụng/API test env | API chặn role sai/cross-owner; bằng chứng độc lập với DB | Không chạy và không kết luận an toàn từ ERD/FK | **Bị chặn** | Nằm ngoài bằng chứng kiểm tra CSDL; cần suite API riêng |

## 4. Lỗi và vấn đề cần xác minh

Không có defect migration, seed hoặc unique constraint nào được tái hiện vì không có sản phẩm để chạy. Không tạo báo cáo lỗi giả và không mở issue Jira.

Các câu hỏi thiết kế cần đóng trước khi đánh giá constraint:

1. ERD chính thức chọn ID nào cho “phòng” trong review: phòng vật lý hay tin đăng/listing; unique key dùng `(account_id, room_id)` hay một cặp khác?
2. Review bị xóa/ẩn có còn chiếm unique slot không? Một account có thể sửa review hiện có không; nếu có, update trực tiếp hay giữ lịch sử revision?
3. Rating là integer 1–5 ở DB? Quy tắc review trùng cần enforcement bằng unique constraint/index ở DB, ngoài kiểm tra API.
4. FK/delete policy cho account, listing/room và review là restrict, cascade, soft-delete hay set-null?
5. Engine DB, lệnh migration, phiên bản, rollback/recovery và fixture account hợp lệ được cung cấp theo cách nào?

Các câu hỏi này không phải lỗi đã xác nhận; chúng là điều kiện để đặt expected result trước khi kiểm thử.

## 5. Điều kiện để chạy lại

Khi Backend bàn giao, QA cần yêu cầu:

- ERD/schema được PO/Leader duyệt, với rule review uniqueness và hành vi sửa/xóa review.
- Migration có version, commit, lệnh chạy, yêu cầu quyền và hướng dẫn khởi tạo DB test rỗng.
- Hướng dẫn rollback/re-run chỉ khi dự án hỗ trợ; backup/reset chỉ áp dụng DB kiểm thử được chỉ định rõ.
- Script seed KAN-29 và mapping fixture KAN-28 vào schema; quy tắc chạy lại seed nếu có.
- DB riêng được chỉ định rõ (engine, host/service, tên DB test) và xác nhận không chứa dữ liệu thật. Không gửi credential vào báo cáo hoặc git.
- Cơ chế log/evidence đã khử secret, và suite/API riêng nếu cần xác minh phân quyền.

Sau khi đủ đầu vào, chạy T33-02, T33-03, T33-05, T33-07–T33-11 trên DB test; ghi commit của migration/seed được kiểm tra, lệnh, mã thoát, kết quả, và bằng chứng. Nếu phát hiện lỗi, giữ nguyên bước tái hiện và chuyển cho Backend sửa; KAN-33 không sửa source/migration/seed.

## 6. Tóm tắt để người phụ trách cập nhật Jira

> KAN-33 kiểm tra repo `develop` tại commit `f160b8c` (KAN-28). Không tìm thấy ERD/schema/migration/seed, hướng dẫn DB hoặc DB test; vì vậy migration từ DB rỗng, seed, FK/invalid data và unique review chưa chạy, trạng thái Bị chặn. Review tĩnh fixture trong tài liệu KAN-28 đạt phạm vi an toàn dữ liệu mẫu (không thay kiểm tra seed/DB). Không có lỗi thực tế được tái hiện. Cần Backend bàn giao KAN-27/29/31/32 cùng môi trường DB test và PO chốt unique/review-update/delete rules trước khi chạy lại. Báo cáo: `docs/quality/KAN-33-bao-cao-kiem-tra-migration-seed-va-review-unique.md`.

Không cập nhật Jira từ task này; người phụ trách có thể sao chép đoạn tóm tắt và thêm commit/link sau khi tài liệu được đẩy lên remote.
