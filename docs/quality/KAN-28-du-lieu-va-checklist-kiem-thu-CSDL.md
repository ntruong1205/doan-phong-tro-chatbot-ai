# KAN-28 — Bộ dữ liệu giả và kiểm thử cơ sở dữ liệu

**Trạng thái:** Có checklist/fixture, 20 test case và bằng chứng chạy trên PostgreSQL riêng. Bổ sung kiểm thử sau khi KAN-80 được tích hợp ở mục 15 và báo cáo riêng `KAN-28-bao-cao-tiep-tuc-sau-KAN80.md`. Một số DBT vẫn một phần/bị chặn; không tuyên bố toàn bộ DBT-01–20 đã đạt.
**Cập nhật đối chiếu:** 13/12/2026, `origin/develop` tại `1117c3816e69b92aa2230899aa6c756bf288bf09`.
**Ngày:** 12/12/2026
**Mục đích:** Chuẩn bị fixture giả, checklist và test case để QA dùng khi Backend bàn giao schema.
**An toàn dữ liệu:** Tất cả giá trị đều giả; không nạp vào môi trường dùng chung, staging hoặc CSDL thật.

## 1. Căn cứ và giới hạn hiện trạng

Đã rà soát `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, SOW v0.2, Phát biểu phạm vi v0.1, WBS, KAN-19, KAN-24 và dự thảo kiến trúc/API KAN-23. SOW/Phát biểu phạm vi yêu cầu ERD tối thiểu 8 bảng; danh sách 12 thực thể trong hồ sơ chỉ là dự kiến. Nghiệp vụ gồm tài khoản/vai trò, tin/duyệt, khu vực/tiện ích, lưu tin, liên hệ, đánh giá một tài khoản mỗi phòng, báo cáo và nhật ký. WBS mục 3.2.1 yêu cầu kiểm tra migration, dữ liệu mẫu và ràng buộc đánh giá duy nhất.

Tại `origin/develop` kiểm tra đầu task (`dd218e7`), repo chưa có ERD, schema, migration, seed script, mã ứng dụng hoặc hướng dẫn khởi tạo CSDL. KAN-23 đề xuất PostgreSQL nhưng ghi rõ chưa phải quyết định stack/ERD/migration được duyệt; tên thực thể/payload trong đó không phải tên bảng/cột đã chốt. Không tìm thấy sản phẩm KAN-27, KAN-29, KAN-31, KAN-32 hoặc KAN-33 trên nhánh. Đầu ra KAN-19/24 đã có và được tham chiếu.

Không thể đọc trực tiếp mô tả Jira KAN-28: kết nối Atlassian trả lỗi site chưa được cấp quyền rõ ràng. WBS và nội dung task được giao là căn cứ hiện có; không thay đổi Jira.

Vì thiếu schema, dữ liệu dưới đây là **fixture logic theo khái niệm nghiệp vụ**, không phải seed SQL/ORM có thể chạy. Backend/PO cần ánh xạ field, state, constraint, kiểu dữ liệu và cách lưu liên hệ sau khi chốt schema.

## 2. Nguyên tắc sử dụng

- Chỉ nạp vào CSDL riêng cho kiểm thử sau khi xác minh đúng môi trường, tên CSDL và khả năng reset. Không dùng production, staging dùng chung hoặc dữ liệu người thật.
- Dùng ID tiền tố `T28-` và giá trị `SAMPLE`. Email chỉ dùng miền `.invalid`; liên hệ dùng placeholder không thể gọi/nhắn.
- Không lưu mật khẩu rõ. Nếu cần tài khoản đăng nhập, Backend cung cấp cơ chế fixture/hash an toàn; tài liệu không chứa password, token, API key hay hash dùng được.
- Tên field bên dưới là nhãn nghiệp vụ, không khẳng định tên cột. Map trạng thái theo enum đã thống nhất; không tự đổi nghĩa pending/approved/rejected/hidden.
- Dữ liệu owner dùng để kiểm tra liên kết; quyền sở hữu phải kiểm tra riêng ở API. FK/ERD không chứng minh API đã chặn truy cập trái phép.
- Khi chạy ghi commit/schema version, migration version, lệnh, môi trường DB rỗng hay snapshot, trạng thái và bằng chứng đã khử dữ liệu.

## 3. Bộ fixture giả

### 3.1 Tài khoản

| Fixture ID | Vai trò | Mục đích | Dữ liệu giả | Expected |
|---|---|---|---|---|
| `T28-STU-01` | Sinh viên | Tạo lưu tin, liên hệ, đánh giá, báo cáo | `student01@example.invalid` | Tài khoản fixture, không đại diện người thật. |
| `T28-OWN-01` | Chủ trọ A | Sở hữu tin A | `owner01@example.invalid` | Listing A liên kết owner A. |
| `T28-OWN-02` | Chủ trọ B | Chủ sở hữu thứ hai, phân biệt quyền | `owner02@example.invalid` | ID khác owner A; dùng cho listing B. |
| `T28-ADM-01` | Quản trị viên | Người xử lý duyệt/report/audit | `admin01@example.invalid` | Chỉ fixture riêng; không cấp admin qua đăng ký công khai. |

### 3.2 Khu vực, tiện ích và tin

Giá/diện tích là số minh họa, **không phải ngưỡng đã chốt**. Khu vực/tiện ích đều giả, không gắn địa chỉ thật.

| Fixture ID | Owner | Trạng thái duyệt / public | Còn phòng | Khu vực | Giá giả/tháng | Diện tích giả | Tiện ích | Mục đích |
|---|---|---|---|---|---:|---:|---|---|
| `T28-LST-01` | OWN-01 | Đã duyệt / có | Còn | `AREA-A` | 2,500,000 | 18 m² | WIFI, PARKING | Khớp lọc kết hợp; có ảnh, tọa độ, contact giả. |
| `T28-LST-02` | OWN-01 | Đã duyệt / không trong search hoặc public detail hiện tại | Hết | `AREA-A` | 3,500,000 | 24 m² | WIFI | Khoảng giá khác; kiểm tra hết phòng nếu schema hỗ trợ. |
| `T28-LST-03` | OWN-02 | Đã duyệt / có | Còn | `AREA-B` | 2,800,000 | 20 m² | WIFI, LAUNDRY | Khu vực khác; kiểm tra liên kết owner B. |
| `T28-LST-04` | OWN-02 | Chờ duyệt / không | Còn | `AREA-A` | 2,000,000 | 16 m² | PARKING | Có trong DB nhưng không được trả qua tìm kiếm public. |
| `T28-LST-05` | OWN-01 | Bị từ chối / không | Chưa xác định | `AREA-C` | 4,000,000 | 30 m² | WIFI | Có lý do từ chối giả; không public. |
| `T28-LST-06` | OWN-02 | Đã ẩn / không | Hết | `AREA-B` | 1,800,000 | 14 m² | Không có | Kiểm tra tin ẩn và hết phòng. |

Fixture phụ trợ:

| ID | Liên kết/giá trị giả | Mục đích và expected |
|---|---|---|
| `T28-IMG-01/02` | Hai metadata ảnh của LST-01; `sample/never-uploaded/01.jpg`, MIME `image/jpeg`, thứ tự 1/2 | Chỉ metadata/path giả; không upload/object thật; thứ tự ổn định nếu schema có. |
| `T28-IMG-03` | Metadata ảnh pending cho LST-04; `sample/pending/03.jpg` | Chưa duyệt không bị coi là public; không lưu file. |
| `T28-GEO-01/02` | LST-01/03: cặp tọa độ giả `10.0001,106.0001`; `10.0002,106.0002` | Kiểm tra miền tọa độ theo constraint đã chốt; không đại diện nhà thật. |
| `T28-CON-01` | LST-01: `CONTACT-SAMPLE-01`, mode `REQUEST_ONLY` | Placeholder không thể liên hệ; cách hiện theo policy PO. |
| `T28-CON-02` | LST-03: `owner03@example.invalid` | Email miền `.invalid`, không nhận thư. |

### 3.3 Dữ liệu nghiệp vụ liên quan

| Fixture ID | Thực thể/link giả | Mục đích / expected |
|---|---|---|
| `T28-FAV-01` | STU-01 → LST-01 | Kiểm tra link và uniqueness cặp nếu schema yêu cầu. |
| `T28-CONREQ-01` | STU-01 → LST-01/contact 01; `MSG-SAMPLE-01` | FK hợp lệ; không có thông tin liên hệ thật. |
| `T28-REV-01` | STU-01 → LST-01; rating 5; `REVIEW-SAMPLE-01` | Một đánh giá hợp lệ cho cặp account/room. |
| `T28-REV-DUP-01` | Ca chèn thử, cùng cặp STU-01/LST-01; rating 2 | Không seed chung với REV-01; dùng kiểm tra duplicate và mong DB/API từ chối theo contract. |
| `T28-REV-02` | STU-01 → LST-03; rating 1 | Cặp khác vẫn hợp lệ; unique key không chặn quá rộng. |
| `T28-REPORT-01` | STU-01 → LST-03; `REPORT-SAMPLE-01`, trạng thái mới | FK hợp lệ; enum theo quy trình đã duyệt. |
| `T28-AUD-01` | ADM-01 xử lý REPORT-01; `AUDIT-SAMPLE-01`, thời điểm cố định | Actor/target đúng; atomicity theo thiết kế được duyệt. |
| `T28-REJECT-01` | ADM-01 từ chối LST-05; `REASON-SAMPLE-01` | Có lý do giả; FK/required đúng schema. |

### 3.4 Giá trị thử không hợp lệ — không nạp trong seed

Thử từng thao tác riêng trong DB test có thể reset. Chưa có ngưỡng giá/diện tích số được chốt; các expected đó phải đợi PO/Backend.

| ID | Biến thể | Điều kiện cần xác nhận | Expected sau khi chốt |
|---|---|---|---|
| `T28-INV-PRICE-01/02` | Giá âm; giá null/thiếu | Miền giá, required theo draft/publish | Từ chối ngoài miền; draft và publish theo rule, không tự đặt min/max. |
| `T28-INV-AREA-01` | Diện tích 0 hoặc âm | Positive/non-negative và nullability | Từ chối nếu ngoài miền được duyệt. |
| `T28-INV-REVIEW-01` | Rating 0, 6, decimal, null | Integer/range/null rule | Chỉ integer 1–5 nếu được xác nhận; không tự làm tròn. |
| `T28-INV-FK-01/02` | Owner/area/listing không tồn tại | FK và cascade/restrict | Từ chối orphan; hành vi xóa theo policy. |
| `T28-INV-REVIEW-DUP-01` | Trùng account + room/listing | Composite unique | Giữ tối đa một đánh giá cho cặp theo YC07. |
| `T28-INV-ROLE-01` | Role ngoài enum | Role lookup/constraint | DB/API từ chối giá trị không hỗ trợ; test quyền API riêng. |

## 4. Checklist rà soát CSDL

Mỗi mục mặc định **Chưa kiểm tra**. Chỉ đánh Đạt/Không đạt/Bị chặn khi có bằng chứng; `N/A` cần lý do. Đạt checklist DB không tự chứng minh API an toàn.

| ID | Mục | Cách xác minh / điều kiện đạt | Trạng thái | Bằng chứng/ghi chú |
|---|---|---|---|---|
| DB-01 | ERD/version | Có version/ngày/người duyệt; entity, PK/FK, cardinality/optional và enum rõ. | Chưa kiểm tra | |
| DB-02 | Bao phủ schema | Hỗ trợ YC đã duyệt; ERD đạt tối thiểu bảng theo SOW; không bắt buộc danh sách 12 dự kiến nguyên dạng. | Chưa kiểm tra | |
| DB-03 | Schema so thiết kế | Đối chiếu DDL với ERD KAN-27/31 đã duyệt; khác biệt có quyết định/version. | Chưa kiểm tra | |
| DB-04 | Migration từ DB rỗng | Chạy hướng dẫn trên DB test rỗng; thành công, xác định version cuối. | Chưa kiểm tra | |
| DB-05 | Tái lập/reset | Khởi tạo sạch lần hai cho cùng schema; không phụ thuộc dữ liệu cũ; không thử trên production. | Chưa kiểm tra | |
| DB-06 | Seed | Count/liên kết khớp manifest; lặp theo chính sách không tạo duplicate/trạng thái nửa chừng. | Chưa kiểm tra | |
| DB-07 | Required/nullability | Thiếu/null field theo draft/publish xử lý đúng rule đã duyệt. | Chưa kiểm tra | |
| DB-08 | Giá/diện tích | Miền, precision/scale/nullability theo PO/Backend; không tự suy ngưỡng từ fixture. | Chưa kiểm tra | |
| DB-09 | FK | Orphan bị từ chối; update/delete theo restrict/cascade/set-null được duyệt. | Chưa kiểm tra | |
| DB-10 | Review unique | DB bảo đảm một review/account-room, kể cả cạnh tranh đồng thời; cặp khác vẫn hợp lệ. | Chưa kiểm tra | |
| DB-11 | Unique khác | Rà email/username, favorite pair, object key và rule khác có trong schema duyệt. | Chưa kiểm tra | |
| DB-12 | Trạng thái duyệt | Enum/check hợp lệ; fixture đúng state. Query/API public phải lọc pending/rejected/hidden. | Chưa kiểm tra | |
| DB-13 | Ảnh/amenity/location/contact | FK/multiplicity đúng; fixture liên kết chính xác; không có object/liên hệ thật. | Chưa kiểm tra | |
| DB-14 | Filter kết hợp | Query thực áp dụng area/price/amenity/state đúng AND và expected fixture. | Chưa kiểm tra | |
| DB-15 | Index/query plan | Backend đưa truy vấn thực tế/EXPLAIN; index hỗ trợ filter/sort; không áp latency chưa duyệt. | Chưa kiểm tra | |
| DB-16 | Report/contact/audit | FK, state, actor/time/reason và transaction theo hợp đồng; deletion theo retention. | Chưa kiểm tra | |
| DB-17 | An toàn dữ liệu | Seed/log/config không có password rõ, token, key, PII, liên hệ/địa chỉ thật. | Chưa kiểm tra | |
| DB-18 | API authorization riêng | API test chứng minh owner A không sửa listing B; guest/student không làm admin action. ERD/FK không đủ. | Chưa kiểm tra | |
| DB-19 | Evidence và cleanup | DB test riêng; commit/schema version, lệnh, reset và evidence khử secret/PII được ghi. | Chưa kiểm tra | |

**Quy ước:** Chưa kiểm tra = chưa có evidence; Đạt = expected đã chốt được xác minh; Không đạt = sai khác tái hiện, ghi defect; Bị chặn = thiếu schema/môi trường/quyết định/quyền, ghi dependency/owner.

## 5. Test case CSDL

Tất cả test dưới đây mặc định **Chưa chạy**, kết quả thực tế để trống. Chỉ dùng DB test tách biệt có thể reset; không chạy thao tác destructive trên DB dùng chung.

| Mã | YC/Jira | Điều kiện trước | Các bước | Kết quả mong đợi | Thực tế | Trạng thái | Evidence |
|---|---|---|---|---|---|---|---|
| DBT-01 | WBS 3.1.2/3.2.1, KAN-32/33 | Migration, commit/version, lệnh, DB test rỗng | Xác minh đúng target test; chạy toàn bộ migration; lưu version/log; so schema với ERD. | Chạy tuần tự thành công; schema cuối khớp bàn giao, không có thao tác thủ công ngoài hướng dẫn. |  | Chưa chạy |  |
| DBT-02 | KAN-32/33 | DB reset được, DBT-01 qua | Tạo DB rỗng thứ hai/reset; chạy clean install; so object/schema. | Cùng version cho cùng schema; sai khác được giải thích. |  | Chưa chạy |  |
| DBT-03 | WBS 3.1.3, KAN-29 | Seed và mapping được Backend duyệt | Nạp seed; so count/link với manifest; chạy lại theo chính sách. | Count/link chính xác; không orphan; lần chạy lại đúng chính sách. |  | Chưa chạy |  |
| DBT-04 | KAN-32/33 | Schema, fixture, DB test | Kiểm tra PK account/listing/image/review/report; thử duplicate trong transaction. | PK duy nhất; duplicate bị từ chối; rollback dữ liệu invalid. |  | Chưa chạy |  |
| DBT-05 | YC02/06/07, KAN-32/33 | FK và fixture cha/con | Thử child trỏ owner/listing/user không tồn tại cho listing, favorite, review, report, audit nếu có. | FK chặn orphan; dùng tên cột theo schema bàn giao. |  | Chưa chạy |  |
| DBT-06 | YC02, KAN-32/33 | Required/nullability theo state đã duyệt | Thiếu từng field bắt buộc khi gửi duyệt; thử draft thiếu nếu workflow hỗ trợ. | Hành vi đúng rule; chưa chốt field thì Bị chặn. |  | Chưa chạy |  |
| DBT-07 | YC02, KAN-32/33 | Miền/precision giá, diện tích được chốt | Thử biên hợp lệ, âm, vượt min/max, 0/null và precision dư. | Chấp nhận/từ chối đúng rule; không âm thầm làm tròn; thiếu rule thì Bị chặn. |  | Chưa chạy |  |
| DBT-08 | YC07, WBS 3.2.1, KAN-32/33 | Có REV-01; transaction DB test | Thử review thứ hai cùng account + room trong transaction rồi rollback. | DB chặn duplicate kể cả cạnh tranh; lỗi theo contract. |  | Chưa chạy |  |
| DBT-09 | YC07, KAN-32/33 | DBT-08, account hoặc listing khác | Insert review cho cặp khác như REV-02. | Cặp khác được phép; unique key không chặn quá rộng. |  | Chưa chạy |  |
| DBT-10 | YC07, KAN-32/33 | Rating type/range đã chốt | Thử 0, 1, 5, 6, decimal, null; rollback. | Miền hợp lệ được nhận; ngoài miền bị từ chối theo rule. |  | Chưa chạy |  |
| DBT-11 | YC03, KAN-29/32/33 | Filter fixture và query thực tế | Lọc khu vực, khoảng giá và hai tiện ích; thay từng điều kiện. | AND đúng; loại bản ghi sai khu vực/giá/tiện ích; kiểm tra biên. | Script SQL tích hợp đạt trên fixture tương đương; xem mục 14. | Đạt ở mức SQL | Mục 14 |
| DBT-12 | YC03, KAN-32/33 | Query/index bàn giao | Đọc index và EXPLAIN cho area/price/amenity/state; so query với rule. | Lưu plan; index phù hợp query thực; không tuyên bố performance nếu thiếu ngưỡng/data volume. |  | Chưa chạy |  |
| DBT-13 | YC02/09, KAN-32/33 | Listing public/pending/rejected/hidden seeded | Xác nhận các bản ghi trong DB; chạy query/API public/search/retrieval. | DB giữ đúng state; kênh public chỉ trả bản được phép. Tách kết quả DB và query/API. |  | Chưa chạy |  |
| DBT-14 | YC02/04/05, KAN-29/32/33 | LST-01/03 thuộc owner A/B; suite API riêng | Xác nhận FK owner/ảnh/vị trí/tiện ích/contact; gọi API owner A thử thao tác lên tin B. | FK chính xác; API từ chối cross-owner. Hai lớp có evidence riêng. |  | Chưa chạy |  |
| DBT-15 | YC05, KAN-32/33 | Favorite fixture, policy uniqueness | Thử thêm trùng cặp user/listing và cùng user/listing khác. | Trùng/khác xử lý theo unique policy đã duyệt. |  | Chưa chạy |  |
| DBT-16 | YC05/06, KAN-32/33 | Contact/report fixture và state đã chốt | Thử parent hợp lệ, parent thiếu và state ngoài enum. | FK/enum đúng; orphan/state sai bị chặn; không có PII thật. |  | Chưa chạy |  |
| DBT-17 | YC06, KAN-32/33 | Audit/report transaction rule được duyệt | Đổi report state cùng audit; giả lập lỗi giữa hai thao tác; rollback và đọc lại. | Cùng commit hoặc rollback theo contract; actor/time/reason đúng. |  | Chưa chạy |  |
| DBT-18 | YC02/03/06, KAN-32/33 | Delete/retention policy đã chốt | Thử xóa/update parent trong transaction; kiểm tra child theo policy. | History không mất ngoài policy; đúng cascade/restrict/soft delete; chưa chốt thì Bị chặn. |  | Chưa chạy |  |
| DBT-19 | AGENTS.md | Seed/fixture/config artifacts | Rà credential/PII; kiểm tra `.invalid`, contact placeholder, object key giả. | Không secret/password rõ/PII/liên hệ thật; chỉ SAMPLE. |  | Chưa chạy |  |
| DBT-20 | YC01/02/06/08, KAN-24 | API test env và role accounts giả | Chạy suite: guest/student không admin; owner A không sửa tin B; admin action chỉ admin. | Server kiểm role/resource/action; evidence khử token; không suy từ ERD/DB. |  | Chưa chạy |  |

## 6. Mẫu ghi nhận lỗi / vấn đề cần kiểm tra

Sao chép cho mỗi vấn đề. Chỉ ghi defect đã tái hiện; nếu chưa tái hiện, chọn “Cần kiểm tra” hoặc “Bị chặn”.

```text
[Mã defect/ghi chú]
Tiêu đề:
Phân loại: Defect tái hiện | Cần kiểm tra | Bị chặn | Câu hỏi thiết kế
Môi trường / loại DB (không ghi credential):
Commit/build Backend:
Schema/migration version:
Điều kiện trước:
ID fixture SAMPLE liên quan:
Các bước tái hiện:
Kết quả mong đợi (nguồn/rule đã duyệt):
Kết quả thực tế:
Mức ảnh hưởng: Critical | High | Medium | Low | Chưa phân loại
Phạm vi ảnh hưởng / đường vòng an toàn:
Bằng chứng đã khử secret/PII:
Liên kết issue nếu đã tạo:
Người cần xem xét:
Trạng thái / người xử lý / retest build:
```

Không đính kèm SQL có PII, password/hash thật, token, connection string, raw production dump hoặc hội thoại thật. Nếu expected chưa được PO duyệt, ghi câu hỏi quyết định thay cho defect.

## 7. Trạng thái kiểm tra thực tế và điều kiện bị chặn

**Kết luận tại thời điểm lập bản gốc:** Chưa chạy migration, seed, constraint, query plan hay API test. Khi đó chưa thấy source/migration/schema/seed hoặc CSDL thử nghiệm. Đây là mô tả lịch sử; xem mục 10 cho hiện trạng và đối chiếu tại commit mới hơn. Đợt cập nhật mục 10 chỉ đọc tĩnh, không chạy kiểm thử CSDL.

| Nhóm | Trạng thái | Điều kiện bỏ chặn |
|---|---|---|
| ERD/schema | Bị chặn — thiếu ERD duyệt/KAN-27 hoặc KAN-31 | Bàn giao ERD versioned và mapping state/field. |
| Migration | Bị chặn — chưa tìm thấy KAN-32/migration | Bàn giao migration/version/lệnh và DB test rỗng riêng. |
| Seed | Bị chặn — chưa tìm thấy KAN-29/seed | Bàn giao script, fixture mapping, reset/idempotence policy. |
| Constraint/index | Bị chặn — thiếu DDL/index/query và KAN-33 | Bàn giao schema/query; PO chốt miền giá/diện tích, deletion, state, uniqueness. |
| API authorization | Bị chặn — thiếu API/test environment | Bàn giao build, role fixtures và suite riêng; báo riêng DB/API. |
| Jira KAN-28 | Bị chặn — site chưa cấp quyền cho kết nối | Cấp quyền hoặc gửi description; không có Jira nào bị sửa. |

## 8. Phối hợp và điểm cần đối chiếu

- **KAN-27/KAN-31:** thay fixture labels bằng ERD/table/column/relationship chính thức; rà cardinality, FK, nullability, enum, delete rules. Không coi danh sách 12 thực thể SOW là schema đã duyệt.
- **KAN-29:** ánh xạ `T28-*`/counts vào seed được duyệt; giữ pending/rejected/hidden; chốt reset/idempotence. Không nạp vào DB chung.
- **KAN-32:** đối chiếu migration/version, clean install, phụ thuộc, recovery policy, index/query. PostgreSQL/PostGIS trong KAN-23 chỉ là đề xuất.
- **KAN-33:** ánh xạ DBT-01–20 với test chính thức, chia sẻ evidence/owner; KAN-28 không thay KAN-33.
- **KAN-24:** đối chiếu mức lỗi, evidence/defect, fixture và phân quyền; tài liệu đã có trên develop. Dùng namespace `T28-*`, không sửa KAN-24.
- **KAN-19:** nối test DB với UAT về listing public, availability, save/contact/review/report khi schema/API sẵn sàng. Test DB không thay UAT.
- **PO/Leader cần chốt:** enum role/state; revision chờ duyệt giữ snapshot hay ẩn; policy contact; uniqueness/state review; min/max/precision giá/diện tích; delete/retention; audit transaction; filter boundary; DB engine và môi trường.

## 9. Nội dung bàn giao gốc (lịch sử)

Đoạn dưới phản ánh thời điểm lập tài liệu, không phải hiện trạng sau khi KAN-76 được hợp nhất. Xem mục 10 và 11 để gửi review hiện tại.

### Nội dung gốc để người phụ trách đưa vào Jira KAN-28

> Đã chuẩn bị [KAN-28 — Bộ dữ liệu giả và kiểm thử cơ sở dữ liệu](../quality/KAN-28-du-lieu-va-checklist-kiem-thu-CSDL.md) trên `develop`. Gồm fixture logic `T28-*` không PII, checklist ERD/schema/migration/seed/constraints/index, 20 test case và mẫu ghi lỗi. Chưa chạy thực tế vì repo chưa có ERD/schema/migration/seed hoặc DB test; Jira KAN-28 không đọc được từ kết nối hiện tại. Cần đối chiếu KAN-27/29/31/32/33 khi bàn giao; không nạp fixture trước khi xác nhận schema và DB riêng.

Trạng thái test: Chưa chạy. Commit/link: bổ sung sau push. Người phụ trách có thể sao chép đoạn trên và thêm liên kết commit. Không có cập nhật Jira trong task này.


## 10. Đối chiếu tĩnh KAN-27, KAN-31, KAN-32 và KAN-76 — 13/12/2026

### Nguồn, phạm vi và giới hạn

- [KAN-27](https://thptpvh.atlassian.net/browse/KAN-27): attachment `KAN-27-erd.md`, ERD logic đề xuất 14 bảng; Jira hiển thị Done. Thiết kế ghi nhận tin gốc, phiên bản, ảnh/tiện ích theo phiên bản, nhật ký, tương tác và chat.
- [KAN-31](https://thptpvh.atlassian.net/browse/KAN-31): attachment `KAN-31.md` và `KAN-31.dbml`, kế thừa KAN-27; Jira hiển thị Done. Đây là mô hình logic, chưa tự chứng minh migration đã được áp dụng hoặc được QA chấp nhận.
- [KAN-32](https://thptpvh.atlassian.net/browse/KAN-32): attachment `001_up.sql`, `001_down.sql`, `test.sql`; Jira hiển thị Done. `001_up.sql` là DDL PostgreSQL; `test.sql` có fixture giả và các phép kiểm tra, không phải bằng chứng đã chạy trong đợt rà soát này. `001_down.sql` có DROP TABLE users; không chạy trên CSDL thật hoặc dùng chung.
- [KAN-76](https://thptpvh.atlassian.net/browse/KAN-76): source và `docs/backend/KAN-76-doi-chieu-KAN-32-va-huong-dan.md` trên `develop` tại `28d31b4`. Migration `backend/prisma/migrations/20261213010000_listing_moderation/migration.sql` chạy sau migration user KAN-73 theo tên/chuỗi migration trong repository. Chưa chạy migration tại đợt đối chiếu này.
- Báo cáo KAN-76 ghi **người triển khai** đã chạy migration và 4 suites/26 tests trên PostgreSQL cô lập. Đây là bằng chứng do người triển khai báo cáo, không phải kết quả KAN-28 hoặc QA độc lập KAN-33/65. Không suy diễn các test DBT của tài liệu này đã đạt.
- Trạng thái Jira ghi nhận khi rà soát: KAN-27, 31, 32, 76 là Done; KAN-29, 33, 64, 65 là To Do. Trạng thái có thể thay đổi; Jira Done không tự chứng minh tương thích hoặc QA độc lập.

### Ánh xạ fixture và checklist sang nguồn thực tế

| Nội dung KAN-28 | ERD KAN-27/31 và SQL KAN-32 | Schema/migration KAN-76 trên develop | Trạng thái đối chiếu / bước tiếp theo |
|---|---|---|---|
| STU/OWN/ADM; DB-09, DB-18 | `users.id bigint`, role `student/owner/admin`; owner và moderator FK đến `users` | `nguoi_dung.ma_nguoidung UUID`, role `student/landlord/admin`; `listings.owner_id` và `moderation_logs.moderator_id` là UUID FK đến user | Ánh xạ `T28-*` là mã logic, không ghi thẳng vào trường UUID/BIGINT. Dùng fixture test giả với UUID hợp lệ và mã vai trò `landlord`; DB-18 vẫn cần test API riêng. |
| LST-01–06; DB-03/07/08/12 | `listings` giữ owner/ẩn/còn phòng; `listing_versions` giữ nội dung, area, giá, diện tích và trạng thái | Có `listings`, `listing_versions`, enum `draft/pending_review/approved/rejected`, cờ `is_hidden/is_available`; tạo/sửa và duyệt do Backend xử lý | Map một tin logic sang listing + version; giá, diện tích, required/check theo migration. Chưa chạy DBT-01/04–07,13. |
| IMG/GEO/amenities/contact; DB-13 | Ảnh/tiện ích gắn version; có ràng buộc vị trí và cặp tọa độ; `contact_encrypted` | `listing_images`, `listing_amenities`, `areas`, `amenities` và `contact_encrypted`; Backend ghi nhận mã hóa, `imageKeys` chưa đồng nghĩa file ảnh đã upload | Map IMG vào version và position, không dùng URL/khóa thật; không ghi giả định rằng object tồn tại. Chính sách storage/kiểm soát object, key liên hệ cần Leader xác nhận. |
| REJECT/AUD; DB-16/17 | `moderation_logs` gắn version, moderator; từ chối bắt buộc lý do; ERD yêu cầu audit và transition cùng transaction | `moderation_logs` với `moderator_id UUID`, decision enum, CHECK lý do; báo cáo KAN-76 ghi có test audit/rollback và cạnh tranh | Chỉ đối chiếu tĩnh; đối chiếu độc lập quyền admin và transaction ở KAN-89/QA. DBT-17 nói audit **report**, không đồng nhất với audit kiểm duyệt tin. |
| REV-01/DUP/02; DB-10, DBT-08/09/10 | KAN-27/31 và SQL KAN-32 có `reviews` và UNIQUE(student_id, listing_id), rating 1–5 | Migration KAN-76 chỉ tích hợp tin và duyệt; chưa có bảng `reviews` trên schema hiện tại | Chưa thể chạy đánh giá duy nhất trên schema tích hợp; chờ task triển khai reviews và KAN-33. SQL KAN-32 có test duplicate, chưa chạy trong đợt này. |
| Favorites/contact requests/reports/chat; DBT-15–17 | Có trong thiết kế logic và SQL KAN-32 | Chưa nằm trong migration KAN-76 | Giữ fixture và test làm kế hoạch; không đánh dấu đã hỗ trợ trên develop. Chờ task tương ứng, đối chiếu lại UUID/FK trước khi chạy. |
| DB-14/15; DBT-11/12/13 | KAN-32 có index area/price, amenity và `search_rooms` lọc AND; lấy phiên bản mới nhất trước khi xét trạng thái | Migration KAN-76 có function tương ứng, các index và filter `NOT is_hidden`, `is_available`, `approved` | Đối chiếu tĩnh: test khu vực/giá/tiện ích theo ID sau mapping, search loại tin hết phòng. Chưa chạy EXPLAIN hoặc chứng minh hiệu năng. |
| DBT-01/02/03 | SQL KAN-32 chạy theo script riêng; `test.sql` bắt đầu transaction và ROLLBACK | Prisma deploy gồm migration user trước listing; tài liệu KAN-76 không cung cấp seed catalog chung và yêu cầu danh mục trước khi tạo tin | KAN-29 vẫn cần script demo/catalog và ảnh; chạy theo hướng dẫn trên DB test riêng. Không coi SQL `test.sql` là seed lâu dài. |

### Quy tắc công khai và fixture T28-LST-02

- KAN-27/31 mô tả chọn **phiên bản mới nhất** trước khi xét duyệt; bản mới chờ/từ chối không được lùi về bản đã duyệt cũ. SQL KAN-32 và function trong migration KAN-76 thực hiện điều kiện không có version mới hơn.
- Đối với tìm kiếm, cả hai SQL dùng `NOT is_hidden AND is_available AND status = approved`. Do đó T28-LST-02 đã duyệt nhưng **hết phòng** không có trong `search_rooms`.
- Tại `backend/src/listings/listings.service.ts`, `publicDetail` kiểm tra `listing.hidden`, `listing.available` và bản mới nhất approved. Do đó ở mức **đọc source**, tin đã duyệt nhưng hết phòng không xuất hiện trong search và nhận 404 khi truy cập public detail. Đây là hành vi hiện tại, chưa phải kiểm thử đã chạy hay chính sách đã được PO duyệt.
- Leader/PO xác nhận đây có phải hành vi mong muốn. Nếu không, mở/ghi nhận vấn đề theo quy trình; không coi sự khác biệt là defect đã tái hiện chỉ từ tài liệu.

### Các vấn đề cần Leader/QA xem xét

1. KAN-27/31 nêu đề xuất giữ lịch sử bằng cách ẩn tin thay vì xóa dây chuyền; migration KAN-76 có `ON DELETE CASCADE` từ listing → versions và version → moderation_logs/images/amenities. Đây là khác biệt thiết kế cần Leader xác nhận chính sách xóa/retention; chưa kiểm tra runtime hay kết luận defect.
2. KAN-32 có nhiều bảng ngoài KAN-76 (favorites, contact_requests, reviews, reports, chat); không suy ra `develop` đã có các bảng này. KAN-33 chưa có bằng chứng chạy review-unique trên schema tích hợp; không phụ thuộc việc chuẩn bị KAN-28 phải chạy trước mới có checklist.
3. Một số test trong mục 5 còn dùng tên state, field và dữ liệu logic hoặc expected phụ thuộc quyết định. Khi thực thi, QA phải tạo UUID/ID thật trong DB test riêng, mapping theo schema hiện tại, ghi commit/migration và kết quả thực tế; test không phù hợp/chưa có schema đánh Bị chặn hoặc N/A có lý do.
4. Chính sách ảnh, cấp catalog `areas/amenities`, bảo quản/rotation key liên hệ, quy tắc sửa trường ngoài bốn trường và quyền hiển thị liên hệ cần nhóm xác nhận. Không đưa secret/PII vào evidence.

## 11. Tóm tắt gửi Leader review tại thời điểm đối chiếu tĩnh (lịch sử)

KAN-28 đã chuẩn bị fixture logic giả, 19 checklist và 20 test case cùng mẫu lỗi; bản gốc đã lưu trong issue Jira. Đợt cập nhật này đối chiếu tĩnh với attachment KAN-27/31/32 và source KAN-76 trên `develop` commit `28d31b4`, làm rõ mapping user UUID, version tin, tìm kiếm và phạm vi bảng chưa được tích hợp. Tất cả test DBT trong bộ KAN-28 vẫn **Chưa chạy**; xem mục 12 về lần chạy riêng SQL gốc KAN-32. Chưa chạy migration tích hợp, seed KAN-29 hoặc API test trong lượt KAN-28.

Đề nghị Leader review: (1) chấp nhận sản phẩm chuẩn bị theo tiêu chí KAN-28 hoặc yêu cầu bổ sung; (2) xác nhận việc ẩn tin hết phòng khỏi cả tìm kiếm và chi tiết công khai, chính sách xóa/giữ nhật ký và phạm vi schema; (3) phân công KAN-29/33/64/65 và QA độc lập để thực hiện các kiểm tra còn lại. Việc chuyển Jira sang Done do người có trách nhiệm quyết định sau review.


## 12. Kiểm tra độc lập SQL KAN-32 trên PostgreSQL riêng — 13/12/2026

**Phạm vi:** chỉ kiểm tra hai file attachment của KAN-32, không phải migration Prisma tích hợp KAN-76. Dùng PostgreSQL `postgres:17`, container `kan28-qa-isolated` do lượt kiểm tra này tạo, database `kan28_test` rỗng, không publish cổng ra máy chủ, chỉ dữ liệu giả. Container đã dừng và tự xóa sau kiểm tra; không dùng DB dùng chung.

| File Jira đã tải | SHA-256 |
|---|---|
| `001_up.sql` | `CBBDF3F82AE064484A4D621F94C6DDF2DB34F14990254A1ED3DA7C9A3593869F` |
| `test.sql` | `8EDBFF14C80D7F515B3AAED7C040D19C2AC7AF4B0478EA14386D47BBECE76758` |

| Kiểm tra | Kết quả thực tế | Giới hạn |
|---|---|---|
| `001_up.sql` trên DB rỗng qua `psql -v ON_ERROR_STOP=1` | Exit 0; 14 bảng, 3 index, 1 function được tạo và COMMIT | Chỉ DDL gốc KAN-32, dùng bảng users bigint, không phải Prisma/KAN-73 UUID. |
| `test.sql` trên DB vừa tạo, `psql -v ON_ERROR_STOP=1` | Exit 0; các INSERT fixture, khối DO và ROLLBACK hoàn tất | Script kiểm tra tìm kiếm kết hợp, giá biên, tin ẩn/hết phòng/có phiên bản mới, chặn review trùng, FK thiếu, giá 0 và tọa độ thiếu. Đây là bộ mẫu của KAN-32, không chạy đủ 20 test KAN-28. |
| Seed KAN-29 / ảnh mẫu | Chưa chạy | `test.sql` rollback và không thay script seed demo. |
| Migration Prisma KAN-73 + KAN-76, API và review unique trên schema tích hợp | Chưa chạy trong lượt KAN-28 | KAN-76 chưa tích hợp bảng reviews. Cần QA đối chiếu và chạy riêng trên commit thực tế. |

Lệnh: `Get-Content -Raw -Encoding UTF8 <file> | docker exec -i kan28-qa-isolated psql -U postgres -d kan28_test -v ON_ERROR_STOP=1`. Hai file dùng đúng hash trên. Kết quả là kiểm tra độc lập ở phạm vi SQL gốc, không xác nhận review unique trên schema tích hợp hay các test DBT-01–20 đã đạt. Tại thời điểm chạy SQL gốc, các test trong mục 5 được giữ Chưa chạy; xem mục 13–14 cho các kiểm tra bổ sung. Chưa sửa hoặc chuyển trạng thái Jira.


## 13. Kiểm tra tích hợp KAN-73/76 — 13/12/2026

Nền source: `develop` commit `28d31b4105f01c503558ee826ae9921667eaf117`, nhánh tài liệu `34ab51c`; PostgreSQL 17 container riêng, database rỗng, chỉ mở cổng loopback, dữ liệu test giả. Container đã dừng và tự xóa. Node v24.14.0.

- `npm run db:generate`: thành công. `npm run db:deploy:test`: thành công, áp dụng lần lượt `20261213000000_init_nguoi_dung` và `20261213010000_listing_moderation` trên database rỗng. Đây là bằng chứng một lần khởi tạo sạch, chưa kiểm tra khởi tạo lần hai.
- `npm test`: build thành công; 4 suite, 26/26 test đạt, không có test bỏ qua trong báo cáo. Suite listing kiểm tra quyền chủ sở hữu/vai trò, phiên bản duyệt công khai, ràng buộc CSDL, nhật ký duyệt và rollback khi ghi audit thất bại; suite auth/authorization kiểm tra token và phân quyền. Đây là kiểm tra bộ test hiện có, không phải chạy đầy đủ fixture hay từng bước DBT-01–20.
- DBT-01 và DBT-14/20 có **bằng chứng một phần** tương ứng migration và API; chưa đánh Đạt toàn bộ vì các điều kiện còn lại của từng ca chưa được kiểm đủ. DBT-17 yêu cầu audit report, không đồng nhất với audit duyệt listing đã kiểm tra.
- Các ca review, favorite, report trên schema tích hợp chưa thể chạy vì các bảng tương ứng chưa được tích hợp; seed KAN-29, tái lập DB thứ hai, EXPLAIN và các quy tắc retention chưa được kiểm tra. Các trạng thái trong bảng mục 5 phản ánh từng test case đầy đủ, không tự chuyển Đạt từ suite liên quan.

**Quyết định:** KAN-28 đã có checklist/test case và bằng chứng bổ sung; Leader cần xác nhận phạm vi nghiệm thu của task chuẩn bị kiểm thử so với các ca phụ thuộc task khác. Không tự khẳng định toàn bộ 20 ca đã đạt.


## 14. Kiểm tra bổ sung trên schema tích hợp — 13/12/2026

Source nền `develop` commit `28d31b4`, PostgreSQL 17 trong container riêng, DB `kan28_second` rỗng. Chạy lại `npm run db:deploy:test`: cả hai migration KAN-73/76 thành công, bảng `_prisma_migrations` ghi hoàn thành hai migration. Đây là lần khởi tạo sạch thứ hai độc lập với mục 13; chưa so sánh toàn bộ object giữa hai DB nên DBT-02 chưa được đánh đạt toàn bộ.

Chạy [script kiểm thử SQL tích hợp](KAN-28-kiem-thu-search-tich-hop.sql) bằng `psql -v ON_ERROR_STOP=1`. Script điều chỉnh fixture từ `test.sql` KAN-32 sang UUID/enum của KAN-73/76, dùng dữ liệu giả trong transaction và rollback. Lần chạy đầu báo lỗi ép kiểu enum trong fixture, đã sửa script; lần chạy sau exit 0, khối DO hoàn tất, rollback thành công và xác nhận còn 0 user fixture. Container sau đó được dừng và tự xóa.

- **DBT-11 — đạt ở mức SQL:** `search_rooms` cho kết quả đúng với tổ hợp khu vực, giá và hai tiện ích; kiểm tra riêng biên giá, khu vực khác, giá thấp, tiện ích không tồn tại. Fixture cũng kiểm tra tin ẩn, hết phòng, từ chối, chờ duyệt và bản mới chờ duyệt không hiển thị. Không suy diễn đây là kiểm thử đầy đủ frontend hoặc hiệu năng.
- **DBT-12 — bằng chứng một phần:** EXPLAIN trên bộ mẫu nhỏ ghi index scan `listing_versions_price`, `listings_pkey`, `listing_versions_listing_id_version_no_key`, `listing_amenities_amenity_version`. Chưa có khối lượng dữ liệu và ngưỡng hiệu năng để đánh giá hiệu năng hay kết luận mọi chỉ mục phù hợp.
- **DBT-07/13 — bằng chứng một phần:** script xác nhận DB từ chối giá bằng 0, tọa độ thiếu cặp; kiểm tra trạng thái qua hàm tìm kiếm. Chưa kiểm đủ các biên giá/diện tích, chính sách đã duyệt và toàn bộ đường public API theo đề bài.
- **Chưa thể hoàn tất:** review/favorite/report trên schema tích hợp chưa có bảng; seed KAN-29 chưa bàn giao, retention và một số quy tắc miền chưa chốt. Các ca còn lại giữ nguyên trạng thái hoặc chỉ có bằng chứng một phần; Leader quyết định nghiệm thu KAN-28 theo tiêu chí Jira.


## 15. Retest sau khi KAN-80 được tích hợp — 13/12/2026

### Nền và môi trường

- Jira KAN-28 đang `In Progress`; KAN-29 đang `To Do`; KAN-32 và KAN-33 hiển thị `Done`. Jira KAN-28 có attachment checklist gốc. Không cập nhật Jira trong lượt này.
- `origin/develop` sau khi merge KAN-80: `1117c3816e69b92aa2230899aa6c756bf288bf09`, tree `3d8ce3dafffe7fc511effa2fe3765209f84ceeb6`. Test dùng source commit `8849d13fd8308456b0eef9e6dc59ea7e7c9b6371`; tree SHA bằng tree của `origin/develop` nên nội dung source/schema được kiểm thử trùng với develop.
- PostgreSQL `17.12`, Docker image `postgres:17`, container tạm `roomie-kan28-post-kan80-20261213`, chỉ publish loopback `127.0.0.1:63993`. Hai database mới: `kan28_migrate` và `kan28_e2e`. Container đã dừng sau test.
- Fixture trong SQL được đánh dấu giả và rollback. Sau script, DB `kan28_migrate` có 0 fixture user, 0 favorite, 0 contact request.

### Lệnh và kết quả

| Lệnh/thao tác | Kết quả |
|---|---|
| `npm run db:deploy` trên DB mới `kan28_migrate` | Exit 0; áp dụng lần lượt KAN-73 `20261213000000_init_nguoi_dung`, KAN-76 `20261213010000_listing_moderation`, KAN-80 `20261213020000_listing_discovery`. |
| `npm run db:deploy:test` trên DB mới `kan28_e2e` | Exit 0; áp dụng đủ ba migration trên. |
| `psql -v ON_ERROR_STOP=1 -f docs/quality/KAN-28-kiem-thu-search-tich-hop.sql` | Exit 0; khối `DO` hoàn tất, truy vấn `EXPLAIN` tạo plan, `ROLLBACK` hoàn tất. DBT-11 đạt ở mức SQL; không chứng minh API/performance. |
| `psql -v ON_ERROR_STOP=1 -f docs/quality/KAN-28-kiem-thu-favorites-contact-KAN80.sql` | Exit 0; khối assertion hoàn tất và `ROLLBACK`. Kiểm tra các cặp favorite, unique duplicate, FK user/listing, contact request FK, nội dung rỗng và độ dài tối đa. |
| `npm run test:e2e` | Exit 0; 4 suites, 31 passed, 0 failed, 0 skipped; `pretest:e2e` chạy build và build đạt. Đây là suite Backend trên PostgreSQL test riêng, không phải QA độc lập. |

### Mapping test case KAN-28

| Test/Checklist | Kết luận sau lượt này | Giới hạn còn lại |
|---|---|---|
| DBT-01 | Một phần đạt: migrate từ hai DB rỗng, thứ tự ba migration đúng | Chưa đối chiếu toàn bộ ERD/version được duyệt nên không đánh Đạt trọn test case. |
| DBT-02 | Một phần đạt: clean install trên DB độc lập thứ hai | Chưa so sánh toàn bộ object/schema giữa hai DB. |
| DBT-05 | Một phần: FK favorite/contact request với user và listing được thử | Chưa thử mọi FK của toàn schema. |
| DBT-11 | Đạt ở mức SQL | Search kết hợp khu vực, giá, tiện ích, biên giá, trạng thái công khai; không phải kiểm thử API/UI. |
| DBT-12 | Một phần: EXPLAIN trên fixture nhỏ cho thấy index scan | Chưa có dữ liệu tải hoặc ngưỡng hiệu năng được PO duyệt. |
| DBT-13 | Một phần: SQL search loại tin không public; e2e trước đó kiểm một số route | Chưa kiểm hết các public/retrieval route độc lập. |
| DBT-15 | Đạt ở mức ràng buộc favorite: cặp trùng bị chặn, cặp user/listing khác được nhận | Không thay thế QA toàn bộ endpoint/API favorite. |
| DBT-16 | Một phần: contact request hợp lệ, FK và CHECK nội dung được xác minh | Bảng report vẫn chưa có trên schema tích hợp. |
| DBT-03, DBT-08/09/10, DBT-17/18 | Bị chặn/chưa kiểm | Seed KAN-29 chưa bàn giao; `reviews`, `reports` và policy retention/audit report chưa có trong schema tích hợp. |

Jira KAN-29 vẫn `To Do`, do đó seed demo và ảnh mẫu chưa kiểm tra. Truy vấn catalog xác nhận `favorites` và `contact_requests` đã có; `reviews` chưa tồn tại. Không chạy seed hoặc tự thêm bảng nghiệp vụ để gỡ blocker.

Chi tiết lệnh, scope và kết quả để người phụ trách đính kèm Jira nằm trong [`KAN-28-bao-cao-tiep-tuc-sau-KAN80.md`](KAN-28-bao-cao-tiep-tuc-sau-KAN80.md). Không thay đổi migration/source Backend và không đánh dấu Jira Done.
