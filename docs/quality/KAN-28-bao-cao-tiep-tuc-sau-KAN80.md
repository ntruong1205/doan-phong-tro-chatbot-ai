# KAN-28 — Bằng chứng kiểm thử bổ sung sau KAN-80

**Ngày:** 13/12/2026 (Asia/Saigon)

**Task Jira:** [KAN-28](https://thptpvh.atlassian.net/browse/KAN-28) — hiện `In Progress`

**Source/schema:** `origin/develop` `1117c3816e69b92aa2230899aa6c756bf288bf09`, tree `3d8ce3dafffe7fc511effa2fe3765209f84ceeb6`

**Tree được chạy:** commit `8849d13fd8308456b0eef9e6dc59ea7e7c9b6371`; tree trùng với `origin/develop` đã merge KAN-80

**Môi trường:** Node.js 24.14.0, PostgreSQL 17.12, Docker image `postgres:17`, hai database thử nghiệm mới; dữ liệu giả, không dùng DB thật/chung.

SHA-256 script favorite/contact: `CCCD1BFDC073108DE7E36F34683DE44D3A7E3D36961D5E768D97976207B5C170`.

## Kết luận

KAN-28 đủ điều kiện tiếp tục và có thêm bằng chứng chạy trên schema hiện tại sau KAN-80. Migration KAN-73/76/80 đã chạy trên hai database mới; script tìm kiếm tích hợp và script ràng buộc favorites/contact request đều chạy thành công; Backend e2e đạt 31/31.

Điều này không có nghĩa tất cả 20 DBT đã đạt. Seed KAN-29 chưa bàn giao; bảng `reviews` và `reports` chưa có trên schema tích hợp nên các test phụ thuộc chúng vẫn bị chặn. Checklist/test case KAN-28 đã được đính kèm Jira trước đó; report này có thể đính kèm bổ sung để người phụ trách/Leader xem xét nghiệm thu. Jira chưa được cập nhật hoặc chuyển trạng thái.

## Môi trường tách biệt

- Container tạm: `roomie-kan28-post-kan80-20261213`, PostgreSQL 17.12, chỉ bind vào `127.0.0.1:63993`; container đã dừng sau test.
- `kan28_migrate`: database mới dùng `npm run db:deploy` và SQL fixture.
- `kan28_e2e`: database mới dùng `npm run db:deploy:test` và Jest.
- Sau hai SQL script, `kan28_migrate` còn 0 fixture user, 0 favorite, 0 contact request. Fixture được rollback.
- Catalog CSDL: `favorites` và `contact_requests` tồn tại; `reviews` chưa tồn tại. Jira KAN-29 đang `To Do`.

## Lệnh và kết quả

| Lệnh | Kết quả thực tế |
|---|---|
| `npm run db:deploy` | Exit 0 trên database rỗng `kan28_migrate`; áp dụng `20261213000000_init_nguoi_dung`, `20261213010000_listing_moderation`, `20261213020000_listing_discovery`. |
| `npm run db:deploy:test` | Exit 0 trên database rỗng độc lập `kan28_e2e`; áp dụng đủ ba migration. |
| `psql -v ON_ERROR_STOP=1 -f docs/quality/KAN-28-kiem-thu-search-tich-hop.sql` | Exit 0; fixture + kiểm tra `DO` thành công, `EXPLAIN` có plan, `ROLLBACK` thành công. |
| `psql -v ON_ERROR_STOP=1 -f docs/quality/KAN-28-kiem-thu-favorites-contact-KAN80.sql` | Exit 0; duplicate favorite và các FK/check invalid bị chặn; cặp user/listing khác và contact request hợp lệ được nhận; `ROLLBACK` thành công. |
| `npm run test:e2e` | Exit 0; 4 suites, 31 passed, 0 failed, 0 skipped. `pretest:e2e` chạy build và build đạt. |

## Test mới cho KAN-80

File [`KAN-28-kiem-thu-favorites-contact-KAN80.sql`](KAN-28-kiem-thu-favorites-contact-KAN80.sql) chạy trong transaction và rollback toàn bộ fixture. Nó kiểm tra:

- Student A lưu listing X; student B lưu cùng listing X; student A lưu listing Y: ba cặp hợp lệ.
- Student A lưu listing X lần hai: primary key/unique chặn bản ghi trùng.
- Favorite/contact request tham chiếu student hoặc listing không tồn tại: FK chặn.
- Contact request hợp lệ được thêm; nội dung rỗng và dài trên 300 ký tự bị CHECK chặn.
- Fixture chỉ dùng UUID/ID giả, email `.invalid`, contact `SAMPLE-ENCRYPTED`; không chứa PII/credential thật.

## Ma trận KAN-28

| Hạng mục | Kết quả sau retest |
|---|---|
| Clean migration từ DB rỗng | Một phần đạt: cả ba migration áp dụng thành công trên hai DB mới; chưa đối chiếu đầy đủ schema với ERD được duyệt. |
| Tìm kiếm kết hợp area/price/amenity/state | Đạt ở mức SQL qua script tích hợp; không phải API/UI/performance QA. |
| Favorite uniqueness và cặp khác nhau | Đạt ở mức ràng buộc CSDL; không thay thế QA độc lập API. |
| Contact request FK/check | Đạt ở mức các ràng buộc đã thử; chưa có luồng xử lý/retention ngoài scope. |
| EXPLAIN/index | Bằng chứng một phần từ fixture nhỏ; chưa có workload/ngưỡng hiệu năng được duyệt. |
| Seed và ảnh KAN-29 | Bị chặn: KAN-29 đang `To Do`, chưa có seed được bàn giao. |
| Review unique trên schema tích hợp | Bị chặn: bảng `reviews` chưa có; không tự thêm bảng. |
| Report DBT-16/17 và retention | Bị chặn/chưa kiểm: bảng reports và policy tương ứng chưa tích hợp/chưa chốt. |

## Jira-ready summary

> KAN-28: Đã bổ sung bằng chứng trên source tree trùng `origin/develop` sau KAN-80 (`1117c381`, tree `3d8ce3d`). PostgreSQL 17.12: 3 migration chạy thành công từ hai DB thử nghiệm mới; SQL search tích hợp và SQL favorite/contact request chạy exit 0, fixture rollback; Backend e2e 4 suites, 31/31 passed. Favorite unique/FK, contact request FK/CHECK được xác minh ở mức DB. KAN-29 seed vẫn chưa bàn giao; reviews/reports chưa có trong schema tích hợp nên các test tương ứng chưa chạy. Chi tiết ở `docs/quality/KAN-28-bao-cao-tiep-tuc-sau-KAN80.md` và script SQL liên quan. Chưa cập nhật trạng thái Jira; Leader/PO quyết định nghiệm thu.

## Git/readback

Nhánh `docs/KAN-28-doi-chieu-csdl` đã đồng bộ với `origin/develop` bằng merge commit `b637152` và được cập nhật tài liệu/script bằng commit `6ac2489765f8f0d36ca6001e41e545d1ed34ce28`. Push xác nhận thành công; remote branch readback là `6ac2489765f8f0d36ca6001e41e545d1ed34ce28`.

PR #5 `KAN-28: Doi chieu va kiem thu co so du lieu` đang `OPEN`, base `develop`, mergeable. Tại thời điểm kiểm tra chưa có review approval hoặc status checks được báo cáo. `origin/develop` vẫn ở `1117c3816e69b92aa2230899aa6c756bf288bf09`; tài liệu và test bổ sung đang trong PR, chưa được merge vào develop. Jira không được cập nhật. File blocker KAN-76 chưa commit được giữ nguyên.
