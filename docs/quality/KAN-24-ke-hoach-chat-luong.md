# KAN-24 — Kế hoạch chất lượng

**Trạng thái:** Dự thảo để PO, Leader, Backend, Frontend và QA thống nhất
**Ngày:** 12/12/2026
**Phạm vi:** Chuẩn bị chất lượng cho website phòng trọ và chatbot AI; không phải bằng chứng hệ thống đã được kiểm thử.

## 1. Mục tiêu, phạm vi và căn cứ

Kế hoạch này xác định cách kiểm tra YC01–YC10, cách ghi nhận lỗi, điều kiện bắt đầu/kết thúc kiểm thử và báo cáo chất lượng. Bộ test ban đầu nằm trong [KAN-24-bo-test-case-ban-dau.md](KAN-24-bo-test-case-ban-dau.md); checklist hoàn tất nằm trong [KAN-24-definition-of-done.md](KAN-24-definition-of-done.md); rủi ro ban đầu nằm trong [KAN-24-so-rui-ro.md](KAN-24-so-rui-ro.md).

**Yêu cầu có trong hồ sơ dự án:** kiểm thử chức năng cho YC01–YC10; kiểm tra tích hợp; kiểm thử chatbot với tối thiểu 30 câu hỏi, mục tiêu ít nhất 85% chọn đúng công cụ và tham số, không bịa tin phòng; UAT có mục tiêu ít nhất 90% tiêu chí đạt và hài lòng trung bình ít nhất 4/5; không còn lỗi nghiêm trọng khi nghiệm thu MVP. Đây là mục tiêu cần đo, không phải kết quả hiện có.

**Nguồn đã rà soát:** `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, `SOW_Website_PhongTro_ChatbotAI_v0.2.docx`, `Phat_bieu_pham_vi_Website_phong_tro_chatbot_AI.docx`, `WBS_Nhom_intern_PhongTro_ChatbotAI.xlsx`, tài liệu KAN-23 trong `docs/backend/` và nội dung task KAN-24 do người giao việc cung cấp. Hồ sơ dự án có điểm chưa thống nhất về mức ưu tiên YC07/YC10; cần PO xác nhận trước khi dùng làm tiêu chí loại trừ.

**Đề xuất thiết kế:** dùng các tài liệu này làm baseline kiểm thử ban đầu, quản lý test case bằng ID ổn định, gắn liên kết Jira khi truy cập được, và lưu bằng chứng trong hệ thống được nhóm chọn. KAN-24 không thay đổi yêu cầu hay Jira.

## 2. Phạm vi kiểm thử

- YC01: đăng ký, đăng nhập, vai trò và quyền truy cập.
- YC02: tạo/sửa/ẩn tin, trạng thái còn/hết phòng, duyệt/từ chối, lý do và nhật ký; kiểm tra quyền sở hữu và duyệt lại khi đổi địa chỉ, giá, ảnh hoặc liên hệ.
- YC03–YC04: tìm kiếm theo khu vực/giá/tiện ích; hiển thị và chỉnh ghim bản đồ.
- YC05: lưu/bỏ lưu tin và luồng liên hệ.
- YC06: báo cáo vi phạm, xử lý, ẩn tin/khóa tài khoản và truy vết.
- YC07: đánh giá 1–5 sao, nhận xét, ràng buộc một đánh giá mỗi tài khoản/phòng, báo cáo/ẩn đánh giá.
- YC08: thống kê quản trị theo khoảng thời gian và quyền riêng tư.
- YC09–YC10: trả lời chatbot từ dữ liệu được phép, hỏi lại/từ chối phù hợp, tool calling, kiểm tra quyền, xác nhận trước thao tác ghi và chặn hành động quản trị.
- Chất lượng chung: validation, lỗi API, phân trang, nhật ký không chứa bí mật/PII, xử lý lỗi phụ thuộc ngoài và hồi quy.

**Ngoài phạm vi KAN-24:** triển khai ứng dụng, chọn/mua nhà cung cấp, migration, kiểm thử tải/chứng nhận bảo mật, đánh giá pháp lý/chính sách riêng tư chính thức, hoặc khẳng định khả năng vận hành production.

## 3. Vai trò và trách nhiệm đề xuất

| Vai trò | Trách nhiệm chất lượng |
|---|---|
| PO | Xác nhận tiêu chí chấp nhận, ưu tiên, chính sách dữ liệu/liên hệ và quyết định nghiệp vụ; chấp nhận UAT tại Sprint Review. |
| Leader | Chốt quy trình nhánh/review/merge, môi trường, quyền release và người chịu trách nhiệm; xử lý phụ thuộc nhóm. |
| Backend/Frontend | Cung cấp build có thể kiểm tra, hợp đồng API, dữ liệu mẫu, log request ID và sửa lỗi được giao. |
| QA | Duy trì test case, thực thi độc lập theo phạm vi đã thống nhất, lưu bằng chứng, báo lỗi và retest/hồi quy. |
| Người review độc lập | Đọc thay đổi và bằng chứng sau lần push cuối; không đồng nhất review code với QA nghiệm thu. |

Đây là phân vai theo chức năng, chưa gán tên người. Nhóm cần chốt QA độc lập có thể là thành viên nào và quy tắc người tạo thay đổi không tự nghiệm thu thay đổi đó.

## 4. Mức kiểm thử và chiến lược

| Mức | Nội dung | Thời điểm / chủ trì |
|---|---|---|
| Kiểm tra đơn vị | Validation, quy tắc chuyển trạng thái, bộ lọc, chính sách quyền và xử lý kết quả tool. | Trong khi phát triển; tác giả tính năng. |
| Tích hợp | API với CSDL, lưu ảnh, Maps adapter, LLM adapter, audit/log và xác nhận giao dịch. Dùng mock/fake khi dịch vụ thật chưa được chọn. | Sau khi module liên kết; Backend/QA. |
| API và quyền | Contract, mã lỗi, xác thực/RBAC, ownership, lọc công khai, idempotency, phân trang. | Mỗi thay đổi API; QA và Frontend/Backend phối hợp. |
| Hệ thống/hồi quy | Luồng YC01–YC10 từ giao diện/API, trạng thái và dữ liệu xuyên module; trình duyệt và kích thước màn hình nhóm chốt. | Trên build tích hợp ổn định; QA. |
| Chất lượng chatbot | Bộ tối thiểu 30 ca có đáp án/nguồn mong đợi; chấm riêng tính đúng tool/đối số, độ đúng nguồn, không bịa tin, quyền và an toàn. | Mỗi thay đổi prompt/tool/model/retrieval; QA/PO. |
| UAT | Đối chiếu tiêu chí chấp nhận với kịch bản nghiệp vụ bằng tài khoản và dữ liệu giả; ghi ý kiến và quyết định PO. | Trước nghiệm thu MVP/Sprint Review. |

Kiểm thử bảo mật chuyên sâu, tải và khả năng truy cập cần task, công cụ và ngưỡng riêng; không được suy ra đã bao phủ chỉ từ bộ test chức năng này.

## 5. Môi trường, dữ liệu và bằng chứng

**Đề xuất môi trường:** local/dev để kiểm tra module; môi trường tích hợp/QA riêng để chạy API và luồng xuyên hệ thống; môi trường UAT tách biệt dùng bản build có phiên bản xác định. Không dùng tài khoản, thông tin liên hệ hay tin đăng người thật. Không chạy thử nghiệm có ghi dữ liệu trên production.

**Dữ liệu:** dùng hoàn toàn fixture tổng hợp, đánh dấu `SAMPLE`, với ID ổn định; ví dụ `SMP-L01` (tin công khai, còn phòng), `SMP-L02` (tin công khai, hết phòng), `SMP-P01` (chờ duyệt), `SMP-H01` (đã ẩn), `SMP-I01` (mô tả chứa chuỗi prompt injection giả), `SMP-A01` (tài khoản quản trị giả), `SMP-S01` (sinh viên giả), `SMP-O01` (chủ trọ giả), `SMP-O02` (chủ khác). Không đưa số điện thoại/email có thể liên hệ được; dùng mã liên hệ giả như `CONTACT-SAMPLE-01` hoặc miền `.invalid` nếu cần kiểm tra định dạng.

Mỗi lần chạy ghi tối thiểu: mã test, build/commit, môi trường, thời gian UTC, người chạy theo vai trò, dữ liệu/fixture và phiên bản, trạng thái (Pass/Fail/Blocked/Not Run), kết quả thực tế, request/correlation ID, ảnh/log đã loại bí mật và liên kết lỗi nếu có. Không đính kèm token, password, header xác thực, nội dung cá nhân thật hoặc prompt thô chứa dữ liệu nhận diện. Bản ghi chatbot phục vụ QA phải dùng dữ liệu tổng hợp và quy tắc lưu/xóa được PO chốt.

## 6. Quản lý lỗi

Mỗi lỗi cần có: ID; build/môi trường; test case; tiền điều kiện; bước tái hiện; kết quả mong đợi/thực tế; mức độ ảnh hưởng; ảnh/log đã khử dữ liệu; người phụ trách; trạng thái và kết quả retest. Dùng tracker nhóm đã chọn; chưa mặc định Jira hay workflow cụ thể vì KAN-24 chưa được cấp quyền cập nhật Jira.

| Mức độ đề xuất | Tiêu chí phân loại |
|---|---|
| Critical | Lộ dữ liệu/tài khoản, vượt quyền hoặc phá vỡ luồng cốt lõi không có cách né an toàn; lỗi chặn nghiệm thu MVP. |
| High | Tính năng cốt lõi sai đáng kể, sai trạng thái công khai/kiểm duyệt, ghi dữ liệu sai hoặc không thể hoàn thành nghiệp vụ chính. |
| Medium | Lỗi chức năng có đường vòng; ảnh hưởng một phần vai trò/luồng hoặc kết quả không nhất quán nhưng không làm lộ dữ liệu. |
| Low | Lỗi nhỏ về hiển thị/nội dung, không làm sai nghiệp vụ hay dữ liệu. |

Đề xuất trạng thái: `New → Triaged → In Progress → Ready for Retest → Closed`, hoặc `Reopened` nếu tái hiện; `Deferred` cần PO/Leader chấp nhận và ghi rủi ro. Mức độ và ưu tiên sửa là hai thuộc tính riêng. QA retest trên build mới, sau đó chạy hồi quy các luồng liên quan. Workflow Jira thực tế, SLA xử lý, nhãn và người chuyển trạng thái cần Leader/QA chốt.

## 7. Điều kiện bắt đầu và kết thúc

**Điều kiện bắt đầu (đề xuất):** tiêu chí chấp nhận và hợp đồng cho phạm vi đã thống nhất; build gắn commit/version; môi trường truy cập được; fixture tổng hợp được nạp; test case có bước/expected result; lỗi chặn đã biết được ghi rõ; phụ thuộc dịch vụ có mock hoặc trạng thái sẵn sàng được ghi nhận.

**Điều kiện kết thúc đợt test (đề xuất):** toàn bộ ca trong phạm vi có trạng thái; không còn lỗi Critical chưa xử lý; lỗi High có quyết định chấp nhận rủi ro rõ ràng của PO/Leader; ca hồi quy liên quan đã chạy; bằng chứng đủ truy nguyên; chatbot có ít nhất 30 ca, tỷ lệ đúng tool và tham số đạt mục tiêu ≥85% và không có tin/phòng bịa trong bộ đánh giá; UAT đối chiếu mục tiêu ≥90% tiêu chí và hài lòng trung bình ≥4/5 nếu tiêu chí này được xác nhận áp dụng cho đợt nghiệm thu. Một ca chưa chạy/blocked không được tính là pass.

**Giới hạn:** ngưỡng và định nghĩa “đúng”, cách lấy mẫu UAT, số người đánh giá, tiêu chí tính “không bịa”, mức lỗi High được chấp nhận cần PO/QA xác nhận. KAN-24 không báo rằng ngưỡng nào đã đạt.

## 8. Báo cáo chất lượng

Mỗi vòng báo cáo số ca Pass/Fail/Blocked/Not Run theo YC và mức ưu tiên; lỗi mở theo mức độ; độ bao phủ requirement; kết quả retest/hồi quy; chatbot score theo từng chiều; UAT score; build/environment; rủi ro hoặc phụ thuộc; quyết định chấp nhận còn thiếu. Báo cáo ghi thời điểm và nguồn bằng chứng, không dùng phần trăm hoàn thành nếu mẫu số chưa xác định. Chỉ người có thẩm quyền mới chấp nhận rủi ro hoặc kết luận nghiệm thu.

## 9. Các quyết định còn mở

1. PO xác nhận ưu tiên YC07/YC10 vì tài liệu phạm vi có dấu hiệu không đồng nhất.
2. Leader xác nhận vai trò QA độc lập, quy trình lỗi, tracker và trạng thái Jira.
3. PO/QA chốt cách đo 85% chatbot, bộ đáp án chuẩn, tiêu chí bịa, cách chấm đa lượt và cỡ mẫu UAT.
4. PO chốt chính sách hiển thị bản tin cũ trong lúc revision chờ duyệt; điều này quyết định kỳ vọng test YC02.
5. PO chốt quyền xem thông tin liên hệ; QA cần expected result cụ thể cho YC05.
6. PO/Leader chốt môi trường, cách giả lập Maps/LLM/storage và retention log; test tích hợp thật phụ thuộc các quyết định đó.
7. PO/Leader chốt tiêu chí kết thúc sprint, đặc biệt quan hệ giữa review/merge, triển khai build, Sprint Review và trạng thái Jira Done.
