# KAN-28 — Bộ dữ liệu giả và kiểm thử cơ sở dữ liệu

**Trạng thái:** Tài liệu chuẩn bị; chưa chạy trên CSDL/migration thực tế.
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
| `T28-LST-02` | OWN-01 | Đã duyệt / có | Hết | `AREA-A` | 3,500,000 | 24 m² | WIFI | Khoảng giá khác; kiểm tra hết phòng nếu schema hỗ trợ. |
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
| DBT-11 | YC03, KAN-29/32/33 | Filter fixture và query thực tế | Lọc `AREA-A`, khoảng chứa LST-01, WIFI + PARKING; thay từng điều kiện. | AND đúng; LST-01 khớp; sai khu vực/giá/thiếu tiện ích không khớp; biên theo contract. |  | Chưa chạy |  |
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

**Kết luận thực tế:** Chưa chạy migration, seed, constraint, query plan hay API test. Repo không có source/migration/schema/seed hoặc cấu hình CSDL; không có DB thử nghiệm được chỉ định. Task này không cài đặt, tạo hay sửa Backend.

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

## 9. Nội dung ngắn để người phụ trách đưa vào Jira KAN-28

> Đã chuẩn bị [KAN-28 — Bộ dữ liệu giả và kiểm thử cơ sở dữ liệu](../quality/KAN-28-du-lieu-va-checklist-kiem-thu-CSDL.md) trên `develop`. Gồm fixture logic `T28-*` không PII, checklist ERD/schema/migration/seed/constraints/index, 20 test case và mẫu ghi lỗi. Chưa chạy thực tế vì repo chưa có ERD/schema/migration/seed hoặc DB test; Jira KAN-28 không đọc được từ kết nối hiện tại. Cần đối chiếu KAN-27/29/31/32/33 khi bàn giao; không nạp fixture trước khi xác nhận schema và DB riêng.

Trạng thái test: Chưa chạy. Commit/link: bổ sung sau push. Người phụ trách có thể sao chép đoạn trên và thêm liên kết commit. Không có cập nhật Jira trong task này.
