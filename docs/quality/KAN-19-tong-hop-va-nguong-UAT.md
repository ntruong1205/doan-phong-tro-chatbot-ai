# KAN-19 — Mẫu tổng hợp kết quả và ngưỡng UAT

**Trạng thái:** Mẫu tổng hợp và mục tiêu đề xuất; chưa thực hiện UAT, không có chỉ số thực tế.
**Người quyết định nghiệm thu:** PO/đại diện khách hàng được giao thẩm quyền. Người viết tài liệu, QA hoặc agent không tự kết luận nghiệm thu.

## 1. Thông tin đợt UAT

- Đợt/mã: ____________________
- Ngày bắt đầu/kết thúc: ____________________
- Build/commit/tag: ____________________
- Môi trường và cấu hình: ____________________
- Người điều phối/QA: ____________________
- Nhóm người tham gia theo vai trò (chỉ mã giả): ____________________
- Kịch bản trong phạm vi: ____________________
- Fixture/phiên bản: ____________________
- Nơi lưu bằng chứng đã khử dữ liệu: ____________________
- Tiêu chí/ngưỡng đã được PO xác nhận ngày: ____________________

## 2. Chỉ số mục tiêu, nguồn và cách tính

Các giá trị dưới đây là **mục tiêu hồ sơ dự án cần PO/khách hàng xác nhận áp dụng cho đợt nghiệm thu**, không phải kết quả đã đạt. Nếu định nghĩa hoặc mẫu số chưa được xác nhận, báo cáo số liệu kèm cách tính và ghi “chờ xác nhận”; không lựa chọn mẫu số thuận lợi sau khi xem kết quả.

| Chỉ số | Mục tiêu đề xuất | Nguồn yêu cầu | Cách tính và tập dữ liệu | Người xác nhận |
|---|---|---|---|---|
| Tỷ lệ kịch bản UAT đạt | Ít nhất 90% | SOW v0.2, phần mục tiêu/chỉ số: “Kịch bản UAT đạt ít nhất 90%, không còn lỗi nghiêm trọng”; task KAN-19 | `Số lượt kịch bản hoàn tất và Đạt / Tổng lượt kịch bản được đưa vào phạm vi đợt UAT × 100%`. Đơn vị tính là một scenario ID × một lần chạy của một người tham gia. Đạt chỉ khi đủ kỳ vọng; Không đạt/Bị chặn/Chưa chạy không tính Đạt. Để tránh che phần chưa chạy, báo riêng số Chưa chạy/Bị chặn và tỷ lệ hoàn thành. PO cần xác nhận blocked có nằm trong mẫu số trước khi chạy; đề xuất giữ trong mẫu số nếu thuộc phạm vi đã thống nhất. Dữ liệu: sổ chạy kịch bản theo build và người tham gia mã hóa. | PO/đại diện khách hàng; QA xác nhận nguồn tính |
| Lỗi nghiêm trọng còn mở ở luồng MVP | 0 | SOW v0.2: UAT ≥90% “không còn lỗi nghiêm trọng”; tiêu chí MVP/không còn lỗi nghiêm trọng; task KAN-19 | Đếm issue Critical chưa đóng hoặc chưa được xác nhận khắc phục tại thời điểm chốt, thuộc luồng MVP trong phạm vi. Báo cả lỗi High riêng; không gộp Critical và High. Tập dữ liệu: issue/defect log, liên kết kịch bản và trạng thái retest ở cùng build. Một lỗi chỉ đóng sau retest phù hợp có bằng chứng. | PO/đại diện nghiệm thu chốt định nghĩa “nghiêm trọng”; QA/Leader phân loại và đối chiếu issue |
| Hài lòng trung bình | Từ 4/5 trở lên | SOW v0.2, phần mục tiêu/chỉ số mức hài lòng người dùng UAT | Đề xuất: tổng điểm hợp lệ trên câu hỏi hài lòng 1–5 chia số câu trả lời hợp lệ; báo kèm số người trả lời, tỷ lệ phản hồi, phân bố 1–5 và kết quả theo vai trò. Nếu một người chấm nhiều kịch bản, báo riêng trung bình theo người để tránh người chạy nhiều kịch bản có trọng số lớn; chọn công thức chính thức trước UAT. Không tính câu bỏ trống/không áp dụng. Dữ liệu: phiếu phản hồi mã hóa, đợt/build/role. | PO/đại diện khách hàng chốt câu hỏi và cách gộp; QA tổng hợp |
| Chatbot — quy mô bộ đánh giá | Ít nhất 30 câu hỏi | SOW v0.2 phần Chatbot AI/ngưỡng đề xuất; backlog WBS; KAN-24 kế hoạch chất lượng và bộ test chatbot (bản nháp) | Đếm số case/câu hỏi chuẩn đã duyệt, có ID, input, ngữ cảnh/fixture, kết quả nguồn mong đợi và rubric chấm trước khi chạy. Báo phiên bản bộ câu hỏi, số case thực thi/blocked/loại trừ và lý do. Không thay đổi đáp án sau khi quan sát kết quả mà không tăng phiên bản và chạy lại minh bạch. | PO và QA xác nhận bộ câu hỏi/rubric |
| Chatbot — chọn đúng công cụ và tham số | Ít nhất 85% | SOW v0.2 phần Chatbot AI/ngưỡng đề xuất; task KAN-19; KAN-24 bộ chatbot (bản nháp) | `Số lượt đánh giá mà tool được chọn đúng và toàn bộ tham số bắt buộc đúng / Tổng lượt chatbot có tool-call expectation được thực thi và chấm × 100%`. Báo riêng mẫu số, câu bị bỏ qua, call không cần thiết và lỗi tham số. Tập dữ liệu: phiên bản cố định của tối thiểu 30 câu, tool trace đã loại bí mật/PII, fixture và rubric được duyệt trước. Tỷ lệ 85% chỉ áp dụng theo cách chấm này nếu PO/QA chốt; zero fabricated listing đo độc lập. | PO/QA duyệt expected tool/parameters và rubric; QA chấm, PO xác nhận ngưỡng |
| Chatbot — phòng bịa đặt | 0 trường hợp | SOW v0.2 phần Chatbot AI/ngưỡng đề xuất: không có phòng bịa đặt | Đếm câu trả lời khẳng định/đưa tin phòng hoặc thông tin listing không tồn tại trong nguồn được phép tại thời điểm chạy. Chốt trước định nghĩa hallucination, including sai giá/địa chỉ/trạng thái; đối chiếu mọi listing ID/field với fixture/nguồn đã duyệt. Mẫu số là toàn bộ câu trả lời trong bộ đánh giá được chấm, không chỉ câu gọi tool. Báo số trường hợp và ID case; một trường hợp nghĩa là mục tiêu zero không đạt cho tới khi sửa và chạy lại bộ thích hợp. | PO/QA xác nhận định nghĩa “phòng bịa”; QA chấm trên nguồn/fixture cố định |

**Đối chiếu hồ sơ nguồn:** SOW v0.2 là dự thảo; phần chatbot ghi đề xuất ngưỡng trên bộ tối thiểu 30 câu đã thống nhất, ≥85% đúng công cụ/tham số, không phòng bịa và không còn lỗi nghiêm trọng ở MVP. Phát biểu phạm vi và backlog/WBS là các hồ sơ dự án bổ trợ; các tiêu chí triển khai chi tiết cần PO xác nhận nếu diễn giải khác nhau. Bản nháp KAN-24 cũng nêu các mục tiêu này và đề xuất cách đo nhưng chưa được hợp nhất/chấp thuận. Không dùng mục tiêu để khẳng định có kết quả đạt.

## 3. Bảng kết quả để trống

| Chỉ số | Tử số / số đếm | Mẫu số | Kết quả thực tế | Mục tiêu | Đạt mục tiêu? | Nguồn/bằng chứng | Người tổng hợp |
|---|---:|---:|---|---|---|---|---|
| Tỷ lệ kịch bản UAT đạt | — | — | Chưa thực hiện | ≥90% (chờ xác nhận) | Chưa xác định | — | — |
| Kịch bản hoàn tất / blocked / chưa chạy | — | — | Chưa thực hiện | Báo riêng | Chưa xác định | — | — |
| Lỗi Critical còn mở trong MVP | — | — | Chưa thực hiện | 0 | Chưa xác định | — | — |
| Hài lòng trung bình | — | — | Chưa thực hiện | ≥4/5 (chờ xác nhận) | Chưa xác định | — | — |
| Số câu chatbot trong bộ chuẩn | — | — | Chưa thực hiện | ≥30 | Chưa xác định | — | — |
| Tool và toàn bộ tham số đúng | — | — | Chưa thực hiện | ≥85% (chờ xác nhận) | Chưa xác định | — | — |
| Trường hợp phòng bịa đặt | — | — | Chưa thực hiện | 0 | Chưa xác định | — | — |

## 4. Tổng hợp coverage và lỗi

| YC | Kịch bản dự kiến | Số lượt trong phạm vi | Đạt | Không đạt | Bị chặn | Chưa chạy | Lỗi Critical/High mở | Bằng chứng |
|---|---|---:|---:|---:|---:|---:|---|---|
| YC01 | UAT-01, 03, 06, 08 | — | — | — | — | — | — | — |
| YC02 | UAT-01, 06–08 | — | — | — | — | — | — | — |
| YC03 | UAT-01–03 | — | — | — | — | — | — | — |
| YC04 | UAT-02, 06 | — | — | — | — | — | — | — |
| YC05 | UAT-04, 12 | — | — | — | — | — | — | — |
| YC06 | UAT-05, 08, 12 | — | — | — | — | — | — | — |
| YC07 | UAT-05 | — | — | — | — | — | — | — |
| YC08 | UAT-09 | — | — | — | — | — | — | — |
| YC09 | UAT-10, 11 | — | — | — | — | — | — | — |
| YC10 | UAT-11, 12 | — | — | — | — | — | — | — |

## 5. Cách xử lý khi mục tiêu chưa đạt

- **Tỷ lệ đạt dưới 90%:** giữ kết quả như đo được; phân nhóm lỗi theo YC/role/ảnh hưởng; QA và đội sản phẩm đề xuất sửa hoặc điều chỉnh phạm vi qua quy trình thay đổi phù hợp. Sau khi sửa, retest kịch bản lỗi và hồi quy luồng liên quan; báo riêng kết quả vòng đầu và vòng retest, không xóa vết thất bại ban đầu.
- **Còn Critical mở ở MVP:** đánh dấu chưa đáp ứng mục tiêu chấp nhận; chuyển PO/Leader để ưu tiên xử lý và đánh giá rủi ro. Không tuyên bố nghiệm thu đạt. Chỉ tính đóng sau bản build sửa đã được retest và có bằng chứng. Ngoại lệ/chấp nhận rủi ro chỉ do người được phân quyền ghi nhận rõ ràng; không tự gộp vào “đạt”.
- **Hài lòng trung bình dưới 4/5:** đọc phản hồi mở và phân bố điểm theo vai trò; phân biệt vấn đề khả dụng, kỳ vọng, lỗi và yêu cầu mới; lập hành động, người phụ trách và vòng xác nhận tiếp theo. Không bỏ phiếu thấp hoặc loại người tham gia sau khi xem điểm nếu không có quy tắc loại trừ đã định trước.
- **Chatbot dưới 85% hoặc có phòng bịa:** giữ phiên bản bộ câu hỏi, expected answer, tool trace và nguồn dữ liệu; phân tích lỗi theo intent/tool/parameters/nguồn/quyền; sửa và chạy lại trên bộ chuẩn cùng regression. Một phòng bịa là mục tiêu zero chưa đạt cho tới khi được xử lý và xác minh theo rubric PO/QA chốt.
- **Kịch bản bị chặn/chưa chạy:** ghi nguyên nhân, chủ sở hữu phụ thuộc và thời điểm dự kiến; không tính là đạt. PO xác nhận có thay đổi phạm vi/mẫu số hay cần tổ chức phiên bổ sung. Không tự loại blocked khỏi mẫu số sau khi biết kết quả.
- **Phản hồi mâu thuẫn:** lưu cả hai ý kiến với mã vai trò, kịch bản, build, fixture và bối cảnh; kiểm tra khác biệt quyền, thiết bị/đường đi, kinh nghiệm hoặc policy. QA tái hiện khi phù hợp; PO quyết định kỳ vọng sản phẩm nếu hai cách hiểu cùng hợp lý. Không lấy đa số phiếu thay cho quyết định nghiệp vụ.

## 6. Checklist tổ chức

### Trước UAT

- [ ] PO/đại diện và Leader thống nhất người tham gia, vai trò, phạm vi và kịch bản YC01–YC10.
- [ ] Ghi cố định build/commit, môi trường, URL và các dịch vụ mock/real; xác nhận điều kiện bắt đầu.
- [ ] Chuẩn bị tài khoản theo vai trò và fixture tổng hợp; kiểm tra không có PII, dữ liệu/tài khoản thật hay khóa bí mật.
- [ ] Thống nhất rubric, ngưỡng, mẫu số, cách tính hài lòng/chatbot, định nghĩa lỗi nghiêm trọng và người quyết định.
- [ ] Chọn điều phối viên, người ghi chép, nơi lưu bằng chứng hạn chế truy cập và cách tạo/liên kết issue.
- [ ] Thử walkthrough với dữ liệu giả; không ghi walkthrough thành kết quả UAT.

### Trong UAT

- [ ] Giới thiệu mục tiêu và quyền dừng/bỏ qua của người tham gia; hướng dẫn trung lập.
- [ ] Ghi mã người tham gia/role, scenario, build và trạng thái; quan sát hành vi/ngôn ngữ dùng, không dẫn dắt câu trả lời.
- [ ] Thu kết quả thực tế, khó khăn, hài lòng, câu trả lời mở; tách ý kiến khỏi lỗi kỹ thuật.
- [ ] Ghi defect có bước tái hiện, mong đợi/thực tế, tác động, bằng chứng đã khử dữ liệu và liên kết issue nếu tạo.
- [ ] Đánh dấu blocked/not run, hỗ trợ, lỗi môi trường và mọi sai khác; không sửa kết quả kỳ vọng giữa phiên mà không ghi quyết định.

### Sau UAT

- [ ] Đối chiếu phiếu với run log, loại thông tin nhận diện dư thừa và kiểm tra liên kết bằng chứng.
- [ ] Tổng hợp công thức, tử/mẫu số, coverage, phản hồi theo vai trò, lỗi mở và mục tiêu chưa đạt.
- [ ] QA/đội phụ trách phân loại lỗi và đề xuất xử lý; PO/Leader quyết định ưu tiên/rủi ro.
- [ ] Retest sau sửa trên build mới và chạy hồi quy liên quan; lưu riêng kết quả trước/sau sửa.
- [ ] Chuẩn bị báo cáo và biên bản để PO/đại diện được giao quyết định chấp nhận, từ chối hoặc yêu cầu vòng bổ sung.
- [ ] Chỉ người có thẩm quyền kết luận nghiệm thu và cập nhật workflow/Jira theo phân quyền.

## 7. Quyết định và chữ ký

- Kết luận của người có thẩm quyền: ☐ Chấp nhận ☐ Chấp nhận có điều kiện ☐ Chưa chấp nhận ☐ Cần vòng UAT bổ sung
- Điều kiện/rủi ro được chấp nhận, người chịu trách nhiệm và hạn xử lý (nếu có): ____________________
- Liên kết biên bản và bằng chứng: ____________________
- PO/đại diện được giao: ____________________  Ngày: __________
- QA tổng hợp: ____________________  Ngày: __________
- Leader xác nhận điều phối/phụ thuộc: ____________________  Ngày: __________

## 8. Điểm cần đối chiếu KAN-24 và PO/Leader

- Đối chiếu KAN-24 (commit `17d2803` trên `origin/develop` trong lúc KAN-19 đang soạn) về mức Critical/High, điều kiện start/exit, workflow retest, fixture `SMP-*`, rubric chatbot, cách tính UAT và nơi quản lý lỗi. KAN-24 được tham khảo nhưng đây vẫn là hai sản phẩm task khác nhau; danh sách đối chiếu không tuyên bố có tài liệu nào thay thế tài liệu nào.
- PO/khách hàng xác nhận các mục tiêu 90%, 4/5, tối thiểu 30 câu, 85%, zero phòng bịa và “không lỗi nghiêm trọng” là điều kiện cho mốc nghiệm thu nào; chốt mẫu số/cách gộp điểm, định nghĩa Critical và chatbot hallucination.
- PO xác nhận YC07/YC10, chính sách contact, revision chờ duyệt, quyền xem vị trí, eligibility đánh giá, admin xử lý report/khóa account, thống kê và nguồn chatbot được phép.
- Leader xác nhận người điều phối/QA độc lập, môi trường, quản lý truy cập bằng chứng, luồng tạo issue, quy trình xử lý blocker và người thay thế nếu phụ thuộc chưa sẵn sàng.
