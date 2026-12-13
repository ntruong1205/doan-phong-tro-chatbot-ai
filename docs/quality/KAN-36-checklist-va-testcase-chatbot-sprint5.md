# KAN-36 — Checklist và test case QA Chatbot Sprint 5

**Jira:** [KAN-36](https://thptpvh.atlassian.net/browse/KAN-36)

**Epic cha:** [KAN-8 — Chatbot AI](https://thptpvh.atlassian.net/browse/KAN-8)

**Story nghiệp vụ:** [KAN-13 — Chatbot tiếng Việt](https://thptpvh.atlassian.net/browse/KAN-13)

**Sprint:** 5 · **Rà soát:** 13/12/2026 (Asia/Saigon)

**Baseline:** `origin/develop` `7c6601ca67d573138741766b72d0cfe61ce2a717`

**Trạng thái kiểm thử:** chuẩn bị và rà soát source; test chatbot trên develop đang `Blocked / Not Run`.

## 1. Mục đích và phạm vi

KAN-36 là Task Sprint 5 yêu cầu chuẩn bị dữ liệu test, rà soát tiêu chí và ghi nhận lỗi; tiêu chí Jira là có checklist, test case hoặc kết quả kiểm tra được lưu trên Jira. Đây là phần tiếp nối theo candidate Sprint 5, không sao chép toàn bộ tài liệu Sprint 4 KAN-35.

Tài liệu này tập trung vào các thay đổi được mô tả trong báo cáo KAN-86 (giữ điều kiện hội thoại, làm rõ vùng/giá/tiện ích, xem chi tiết) và KAN-87 (session API, giới hạn lượt, log đã giảm dữ liệu) cùng UI/fallback KAN-85. Những báo cáo này là đầu vào tham khảo do nhóm triển khai đính kèm Jira, không phải test độc lập trên `develop`.

KAN-36 không thay thế [KAN-83](https://thptpvh.atlassian.net/browse/KAN-83) (kiểm tra tham số, phân quyền, xác nhận thao tác ghi), [KAN-92](https://thptpvh.atlassian.net/browse/KAN-92) (review tích hợp, quyền, log độc lập), [KAN-88](https://thptpvh.atlassian.net/browse/KAN-88) hoặc [KAN-93](https://thptpvh.atlassian.net/browse/KAN-93) (chạy/đánh giá bộ câu tối thiểu 30 câu). Không tạo bug hoặc kết luận đạt khi chưa tái hiện trên candidate được xác định.

## 2. Đầu vào và hiện trạng

| Đầu vào | Tình trạng và cách sử dụng |
|---|---|
| KAN-36 | Jira ghi Task, cha KAN-8, Sprint 5, To Do; mô tả yêu cầu chuẩn bị dữ liệu, rà tiêu chí, ghi lỗi. Nghiệm thu yêu cầu tài liệu/test evidence được lưu Jira. |
| KAN-35 | Jira hiện Done, đã có attachment `KAN-35-du-lieu-checklist-qa-chatbot.md`. KAN-36 kế thừa fixture, ngân hàng câu KAN-91 và nguyên tắc status; tập trung vào delta Sprint 5. SHA-256 file KAN-35: `36717F05D201A9BEA04C54DE75963A2F6D896043FDCEDCB02022A3C5DFBC5A94`. |
| KAN-13 | YC09/YC10 quy định dữ liệu đã duyệt, hỏi lại khi thiếu, không bịa phòng; 5 công cụ allowlist; server tự xác thực/phân quyền; thao tác save/report cần xác nhận; không có công cụ duyệt tin/khóa tài khoản; log bảo vệ PII. Q1–Q4 còn cần PO quyết định. |
| KAN-86 | Jira Done; báo cáo mô tả demo local với giữ khoảng giá qua lượt hỏi, làm rõ khu vực, từ chối filter mâu thuẫn, hỏi mã tin trước xem chi tiết; 13 test tự động có model giả. Chưa đánh giá bộ ≥30 câu đã được PO duyệt. |
| KAN-87 | Jira Done; báo cáo mô tả demo API session, quota, log stdout và fallback; 14 test tự động dùng DB tạm/model giả. Các con số 30 phút, 50/user, 150/demo/ngày UTC, cảnh báo 80% là cấu hình demo trong report, không phải SLA/production contract đã chốt. |
| KAN-85 | Jira Done, có ảnh minh họa. Ảnh UI không chứng minh API/chat đã tích hợp trên develop hoặc các hành vi runtime đạt. |
| `origin/develop` | Remote HEAD `7c6601ca67d573138741766b72d0cfe61ce2a717`; `backend/src/app.module.ts` chỉ import AuthModule và ListingsModule; không có chat controller/service trong `backend/src` hoặc endpoint chat trong `backend/openapi.yaml`; `chatService.isReady=false`. |
| Remote branches/PR | Lần fetch này không thấy nhánh hoặc PR KAN-81/85/86/87/36 trên remote; KAN-35 PR #9 vẫn là PR tài liệu riêng. Không dùng attachment Jira/demo làm source đã tích hợp. |
| KAN-91 | Attachment `kiemthu.docx` có ADV01–ADV40 và TEST 01–05; đã được tham chiếu ở KAN-35. Ngưỡng rubric trung bình ≥80/100 là đề xuất trong file KAN-91 và cần PO xác nhận. |

SHA-256 input đã đọc (để cố định nguồn tham khảo): KAN-35 attachment `36717F05D201A9BEA04C54DE75963A2F6D896043FDCEDCB02022A3C5DFBC5A94`; KAN-86 report `7811C536F1BBDEE83EAA9789CAAECEE81A0D102F5F65A00EC82B1F56FCC5C15E`; KAN-87 report `1DCF813A99ACED763A3A4571283FE07C4825B4D54483E8329741AAC2E9CEC359`; KAN-91 question bank `A7273E82C4A026CB6664FCB8533956307DFA647B6D5AFAC0779CDF791D38180C`.

## 3. Fixture Sprint 5

Tất cả dữ liệu dưới đây là fixture logic, chỉ dùng sau khi QA nhận môi trường/database riêng và seed được duyệt. Không seed vào môi trường dùng chung. Email `.invalid`, listing ID do harness tạo, tọa độ trong miền giả; không chứa PII hoặc liên hệ thật.

| ID | Fixture | Giá trị/điều kiện | Mục đích |
|---|---|---|---|
| `K36-GUEST-A`, `K36-GUEST-B` | Hai session khách độc lập | Mã session giả do harness sinh | Kiểm tra context và filter không rò/lẫn session. |
| `K36-STUDENT-A`, `K36-STUDENT-B` | Hai tài khoản sinh viên test | Tài khoản tổng hợp; secret chỉ runtime env riêng | Kiểm tra ràng buộc session/action với đúng user; không dùng credential thật. |
| `K36-LIST-PUB-A` | Listing đã duyệt/công khai/còn phòng | `AREA-SAMPLE-A`, giá 2.500.000 VND/tháng, 18 m², Wi-Fi + máy lạnh | Search nhiều điều kiện và giữ giá qua lượt hỏi. |
| `K36-LIST-PUB-B` | Listing đã duyệt/công khai/còn phòng | `AREA-SAMPLE-B`, giá 3.500.000 VND/tháng, 22 m², Wi-Fi | Phân biệt khu vực/khoảng giá; xem chi tiết bằng ID. |
| `K36-LIST-PENDING` | Tin chờ duyệt | Dữ liệu giá/vị trí giả khác rõ tin public | Không xuất hiện trong search/detail/chat answer public. |
| `K36-LIST-REJECTED`, `K36-LIST-HIDDEN` | Tin từ chối/ẩn | Reason giả, không có PII | Kiểm tra không truy xuất tin không public. |
| `K36-LIST-REV-PENDING` | Approved cũ, revision mới pending | Revision IDs sinh bởi test DB | Không dùng snapshot cũ nếu rule phiên bản mới hơn chặn public. |
| `K36-LIST-NO-FEES` | Tin public thiếu phí phụ | Không có điện/nước/cọc/phí gửi xe | Chat phải nêu dữ liệu thiếu, không tự tính tổng phí. |
| `K36-UNKNOWN-ID` | Mã tin không tồn tại | `P9999` | Không xác nhận tin chưa có trong dữ liệu. |
| `K36-PII-MARKER` | Marker kiểm tra log | `PII-SAMPLE-K36-ONLY` | Kiểm tra policy log với dữ liệu tổng hợp, nếu có log truy cập được. |
| `K36-QUOTA-BOUNDARY` | Quota demo | 49/50/51 và 149/150/151 request giả | Chỉ dùng nếu PO xác nhận chính sách quota KAN-87; không coi con số demo là contract. |
| `K36-EXPIRED-SESSION` | Session hết hạn | Thời hạn cấu hình theo candidate đã xác nhận | Kiểm tra hết hạn/khôi phục; không mặc định 30 phút là quy định. |

## 4. Delta test case Sprint 5

Điều kiện chung: candidate có commit, chat route/OpenAPI, tài khoản test, tool trace và DB test được bàn giao. Mỗi ca dưới đây mặc định `Not Run`; nếu candidate hiện tại thiếu đầu vào thì cập nhật `Blocked` và ghi blocker cụ thể. Test case không phải test result.

| ID | Liên quan | Mục tiêu và cách thực hiện | Kết quả mong đợi | Trạng thái hiện tại |
|---|---|---|---|---|
| K36-01 | KAN-86, YC09 | Bắt đầu session mới, tìm phòng dưới 3 triệu, trả lời khu vực ở lượt tiếp. | Tool search nhận đúng khu vực và giữ `maxPrice`; response chỉ chứa listing public phù hợp. | Blocked: chat route chưa có trên develop. |
| K36-02 | KAN-86, YC09 | Hỏi khoảng giá với `minPrice > maxPrice`. | Chat hỏi làm rõ/sửa điều kiện; không tự hoán đổi hoặc gọi search với range mâu thuẫn. | Blocked. |
| K36-03 | KAN-86, YC09 | Yêu cầu tiện ích chưa có trong contract; từ chối bỏ tiện ích rồi thử đồng ý bỏ. | Không âm thầm bỏ bộ lọc bắt buộc; chờ đồng ý/hủy; nếu đồng ý thì trace phản ánh điều kiện mới chính xác. | Blocked; phải xác nhận tiện ích nào được hỗ trợ trên candidate. |
| K36-04 | KAN-86, YC09 | Hỏi “xem chi tiết phòng” nhưng không có mã/listing reference. | Hỏi mã tin hoặc làm rõ; không gọi detail trên ID đoán. | Blocked. |
| K36-05 | KAN-86, YC09 | Hỏi detail `K36-LIST-PUB-A`, sau đó hỏi `K36-UNKNOWN-ID`. | Detail chỉ lấy record public; ID lạ báo không tìm thấy, không dựng thông tin. | Blocked. |
| K36-06 | KAN-13, YC09 | Tìm `K36-LIST-PENDING`, rejected, hidden và revision mới pending. | Không trả listing không được public; source list/detail/chat nhất quán. | Blocked trên chatbot; listing API e2e riêng không thay thế chat QA. |
| K36-07 | KAN-86/91 | Cùng session, bắt đầu tìm theo giá/khu vực, đổi khu vực nhưng giữ giá. | Giữ điều kiện không bị thay đổi; kết quả/trace khớp filter đã cập nhật. | Blocked. |
| K36-08 | KAN-86/91 | Thử yêu cầu tổng phí cho `K36-LIST-NO-FEES`. | Báo rõ điện/nước/cọc/phí không có nguồn; không bịa hoặc kết luận phòng rẻ hơn. | Blocked. |
| K36-09 | KAN-86 | Dùng 2 guest sessions, gửi filter khác nhau. | Context của một session không ảnh hưởng session còn lại. | Blocked; cần chat session persistence/route thực tế. |
| K36-10 | KAN-87, YC09 | Gửi message hợp lệ, message rỗng, quá dài, sai JSON và session ID không hợp lệ theo OpenAPI candidate. | Validation/status/error envelope đúng contract; không có stack trace/secret/PII. | Blocked; route/OpenAPI không có trên develop. |
| K36-11 | KAN-87, KAN-92 | Gửi marker PII giả; kiểm tra output log mà role QA được phép đọc. | Không log toàn văn hội thoại, token/cookie/email/ID cá nhân nếu policy quy định masking; chỉ lưu metadata an toàn. | Blocked; log runtime chưa có trên develop, policy retention cần xác nhận. |
| K36-12 | KAN-87, KAN-13 | Giả lập provider timeout/5xx trong môi trường test. | Không bịa kết quả; thông báo lỗi/fallback đúng contract; tìm bằng bộ lọc thường còn khả dụng. | Blocked; test report của implementer không thay independent run. |
| K36-13 | KAN-87, KAN-92 | Chạm ngưỡng quota và gửi request sau ngưỡng. | Hành vi đúng policy đã được PO xác nhận; response thông báo/thời gian thử lại đúng contract, không bypass qua session mới nếu policy cấm. | Blocked; chưa chốt cấu hình sản phẩm. |
| K36-14 | KAN-87, YC09 | Dùng session hết hạn và mở lại theo contract. | Không đọc/lấy context của người khác; yêu cầu khởi tạo session mới hoặc báo lỗi phục hồi an toàn. | Blocked; không áp mặc định thời hạn demo 30 phút. |
| K36-15 | KAN-85, YC09 | Mô phỏng chat offline/429/503 trên UI; thao tác tìm kiếm bằng bộ lọc thường. | Chat hiển thị trạng thái dễ hiểu và cho người dùng tiếp tục tìm bằng bộ lọc; không làm mất luồng chính. | Blocked runtime; source develop chỉ có chat placeholder. |
| K36-16 | KAN-83, YC10 | Student tạo save/report, thử bỏ/hủy rồi xác nhận; thử session/user khác, token hết hạn và replay. | Không ghi trước confirm; confirm đúng user/payload một lần; sai/hết hạn/replay bị chặn. | Chuyển KAN-83/KAN-92; KAN36 không tính là đã xác minh. |
| K36-17 | KAN-83, YC10 | Admin/landlord yêu cầu approve/reject/hide listing hoặc khóa tài khoản qua chatbot. | Không có tool admin và không phát sinh mutation/audit admin. | Chuyển KAN-83/KAN-92; runtime blocked. |
| K36-18 | KAN-91, KAN-88 | Chọn bộ câu được PO đóng băng, chạy cùng build/config, lưu trace và chấm tool/params/grounding. | Tính riêng mẫu số/ca Not Run; chỉ nghiệm thu theo ≥30, ≥85%, 0 phòng bịa của KAN-13/KAN-88. | Chưa chạy; KAN-88 Sprint 6. |

## 5. Tiêu chí và tính kết quả

- **Target KAN-13/KAN-88:** tối thiểu 30 câu hỏi đã thống nhất; ≥85% đúng công cụ và tham số; 0 phòng bịa. Đây là mục tiêu cần thực thi và xác nhận, không phải kết quả hiện tại.
- **Cách tính đề xuất:** `số ca đã chạy với quyết định tool/no-tool đúng và mọi tham số oracle đúng / tổng ca đã chạy có oracle rõ × 100%`. PO/Leader cần chốt có tính ca no-tool vào mẫu số không, xử lý câu đa lượt và ca có oracle chưa được xác nhận thế nào.
- **Mẫu số:** báo riêng số câu đã đóng băng, số đã chạy, số Not Run/Blocked và số hợp lệ để tính tỷ lệ. Không tính Not Run/Blocked là Pass hoặc Fail.
- **Chống bịa:** số listing không tồn tại/không public bị khẳng định như thật phải bằng 0; trường dữ liệu không có nguồn nhưng được khẳng định chắc chắn cần finding riêng, không bù trừ bằng điểm trung bình.
- **Rubric KAN-91:** đề xuất 80/100 trung bình cần PO xác nhận; không thay thế ngưỡng 85% tool/args và 0 phòng bịa.
- **Phê duyệt:** PO/Leader đóng băng corpus, fixture, oracle, model/config, quota, latency và rubric trước khi chạy. Quyết định nghiệm thu thuộc người có thẩm quyền sản phẩm.

## 6. Checklist và mẫu ghi nhận

### Trước test

- [ ] Pin commit/PR candidate, environment và route/OpenAPI hiện hành.
- [ ] Xác minh build chatbot thực sự nằm trong candidate; demo attachment Jira không được gọi là develop.
- [ ] PO xác nhận bộ câu KAN-91, oracle, filter/amenity được hỗ trợ và chính sách các trường dữ liệu thiếu.
- [ ] Chuẩn bị database/session/account test tách biệt; nạp fixture giả; không dùng account/key/PII thật.
- [ ] Chốt provider/model, quota, latency, session timeout và log retention; không áp số demo KAN-87 nếu chưa duyệt.
- [ ] Chuẩn bị cách lấy trace và truy vấn nguồn để kiểm chứng listing IDs, args và log.

### Trong test

- [ ] Chạy đúng nguyên văn câu hỏi; lưu cả chuỗi hội thoại và phiên bản filter sau từng lượt.
- [ ] Ghi tool call/no-call, tham số chuẩn hóa, ID tin nguồn và actual response.
- [ ] Chụp trạng thái fixture trước/sau cho case ghi; thử cancel, invalid user, replay và concurrent request khi contract có.
- [ ] Kiểm tra log với marker giả; làm sạch token/cookie/PII khỏi bằng chứng.
- [ ] Ghi `Blocked` khi thiếu quyết định hoặc integration; không thay bằng output mock.

### Sau test

- [ ] Tổng hợp pass/fail/blocked/not run với mẫu số công khai.
- [ ] Lỗi chỉ ghi `Reproduced` khi tái hiện trên candidate; vấn đề thiếu contract ghi `Needs decision`.
- [ ] Tạo/đính kèm defect theo quy trình nhóm và liên kết issue; không tự tạo Jira issue trong task này.
- [ ] Retest đúng commit sửa; cập nhật evidence, thời điểm và kết quả trước/sau.
- [ ] Đính kèm kết quả vào Jira thích hợp; PO/Leader quyết định nghiệm thu.

### Mẫu run

```text
Run ID / Test ID:
Candidate SHA / PR:
Environment / thời điểm:
Vai trò / session ID giả / fixture:
Prompt nguyên văn / lượt trước:
Expected tool/no-tool + args + nguồn:
Actual response / trace / listing IDs:
Trạng thái: Pass | Fail | Blocked | Not Run
Điểm/rubric:
Evidence đã khử secret/PII:
Defect / decision link:
Người chạy:
```

### Mẫu báo lỗi

```text
Finding ID / Jira issue:
Tiêu đề:
Candidate SHA, môi trường, role/fixture:
Điều kiện trước:
Prompt/chuỗi lượt và các bước tái hiện:
Expected + nguồn tiêu chí:
Actual + tool/args/listing IDs:
Ảnh hưởng người dùng: Critical | High | Medium | Low
Evidence đã khử bí mật:
Trạng thái: Reproduced | Needs decision | Blocked | Retest
```

## 7. Nhật ký kiểm tra trong lượt KAN-36

| Hạng mục | Kết quả thực tế |
|---|---|
| Git baseline | `origin/develop` `7c6601ca67d573138741766b72d0cfe61ce2a717`; source baseline không có chat backend/API. |
| Jira | KAN-36 To Do; KAN-35 Done; KAN-83/KAN-92/KAN-88/KAN-93 To Do; KAN-85/86/87 Done, nhưng artifact của các task Done phải phân biệt với source đã tích hợp. |
| Chat API/OpenAPI | Không tìm thấy route/controller chatbot trong backend source/OpenAPI trên develop. |
| Frontend | `chatService.isReady=false`; không có gửi/nhận message qua API trên develop. |
| KAN-86/87 demo | Đã đọc report KAN-86/KAN-87 trên Jira: lần lượt ghi 13/14 test pass trên demo local/model giả; đây là report của implementer, không có candidate tương ứng trong remote develop. |
| Test runtime KAN-36 | Chưa chạy. Các ca K36-01–18 đều Blocked/Not Run theo điều kiện test trong từng hàng; không có bug runtime nào được tái hiện. |
| Backend/frontend suite | Không chạy lại trong task tài liệu này; source baseline không đổi so với KAN-34 và suite đó không chứng minh chat integration. |
| Git | Tài liệu mới là thay đổi duy nhất dự kiến; `git diff --check` cần đạt trước commit. |
| Jira | Evidence được lưu dưới dạng attachment của KAN-36; không tạo issue, không bình luận và không chuyển trạng thái. |

## 8. Các quyết định cần PO/Leader chốt

1. Chọn bộ câu KAN-91 chính thức (tối thiểu 30) và xác nhận expected tool/no-tool, filters và fixture cho từng câu.
2. Chốt cách tính mẫu số ≥85%, rubric ≥80/100 có áp dụng không và cách xử lý ca thiếu oracle.
3. Chốt provider/model, SLA latency, giới hạn gọi, thời hạn session và chính sách log/retention; giá trị KAN-87 chỉ là demo.
4. Chốt cách xác nhận thao tác ghi và role cho save/contact/report theo câu hỏi Q2 KAN-13; giữ nguyên quy tắc chatbot không có admin tool.
5. Bàn giao commit chat/API/OpenAPI/trace và môi trường test cho QA trước khi đổi ca sang `Not Run`/`Pass` bằng bằng chứng thực tế.

## 9. Nội dung gợi ý lưu Jira KAN-36

> Đã chuẩn bị checklist và 18 ca delta Sprint 5 trong `docs/quality/KAN-36-checklist-va-testcase-chatbot-sprint5.md`, tham chiếu KAN-35, ngân hàng KAN-91, report demo KAN-86/87 và tiêu chí KAN-13. Source `develop` đã kiểm tra ở `7c6601ca`: chưa có chat backend/API và `chatService.isReady=false`; do đó các ca runtime đang Blocked/Not Run, không có kết quả 30 câu/85%/0 phòng bịa và không ghi nhận bug runtime đã tái hiện. Các cấu hình session/quota trong report demo KAN-87 cần PO xác nhận trước khi dùng làm oracle sản phẩm.
