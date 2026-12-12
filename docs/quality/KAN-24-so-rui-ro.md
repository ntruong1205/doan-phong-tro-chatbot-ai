# KAN-24 — Sổ rủi ro ban đầu

**Trạng thái:** Bản nháp; xác suất/tác động là ước lượng ban đầu để review, chưa được PO/Leader chấp thuận.
**Ngày:** 12/12/2026
**Phạm vi:** Rủi ro chất lượng và delivery liên quan YC01–YC10, backend, tích hợp, UAT và chatbot.

## 1. Quy ước đánh giá

**Đề xuất:** chấm Xác suất (P) và Tác động (I) từ 1 đến 5; điểm `P × I`. Xếp loại ban đầu: `High` 15–25, `Medium` 8–14, `Low` 1–7. Điểm dùng để sắp thứ tự thảo luận, không phải xác suất thống kê hay cam kết mức rủi ro. Tác động 5 bao gồm lộ dữ liệu/vượt quyền, hậu quả nghiêm trọng tới người dùng hoặc chặn nghiệm thu; P5 là rất có khả năng trong phạm vi hiện biết. Chưa tính EMV/chi phí tổn thất vì chưa có dữ liệu đáng tin cậy.

**Yêu cầu/tình huống đã ghi nhận:** YC02 yêu cầu công khai sau duyệt, ownership và duyệt lại một số trường; YC06 có xử lý vi phạm/ẩn/khóa có truy vết; YC09–YC10 yêu cầu truy xuất dữ liệu tin được phép, giới hạn tool, xác thực và xác nhận ghi. SOW/WBS nêu bộ chatbot tối thiểu 30 câu, mục tiêu ≥85%, UAT và tích hợp. Đây là nguồn nhận diện rủi ro, không chứng minh biện pháp đã triển khai.

## 2. Danh sách rủi ro

| ID | Rủi ro / nguyên nhân | Tác động có thể có | P | I | Điểm / mức | Mitigation đề xuất | Owner đề xuất | Trạng thái |
|---|---|---|---:|---:|---|---|---|---|
| R-01 | Tin giả, lừa đảo hoặc thông tin gây hiểu nhầm lọt qua kiểm duyệt do bằng chứng không đủ, tài khoản giả hoặc quy trình xử lý report chưa rõ. | Sinh viên bị thiệt hại; mất niềm tin; tăng gánh nặng khiếu nại. | 3 | 5 | 15 / High | Quy định trường dữ liệu/bằng chứng; hàng đợi review; report và audit; quy trình escalation; dùng fixture abuse để QA kiểm tra; PO xác nhận tiêu chí duyệt. | PO / vận hành nội dung | Open |
| R-02 | RBAC/ownership chỉ dựa vào UI hoặc ID client gửi, thiếu kiểm tra server cho từng resource/action. | Truy cập/sửa tin, liên hệ, báo cáo hoặc dữ liệu admin trái phép. | 3 | 5 | 15 / High | Mặc định deny; policy server-side cho mỗi endpoint/tool; kiểm thử guest/role sai/ID chủ khác; audit action nhạy cảm; review độc lập. | Backend Lead / Security reviewer | Open |
| R-03 | Sai lọc trạng thái khiến tin pending/hidden/rejected xuất hiện ở list, detail, map, cache hoặc chatbot. | Rò thông tin, nội dung chưa được duyệt bị phát tán, vi phạm yêu cầu nghiệp vụ. | 3 | 5 | 15 / High | Một policy truy vấn public dùng chung; kiểm thử âm trên mọi kênh đọc; cache invalidation; chỉ đưa snapshot được phép vào retrieval; rà soát fields response. | Backend Lead / QA | Open |
| R-04 | Liên hệ, log, hội thoại, ảnh hoặc dữ liệu tài khoản được lưu/trả quá mức; retention/access chưa chốt. | Rò PII, khiếu nại quyền riêng tư, tăng ảnh hưởng khi sự cố. | 3 | 5 | 15 / High | Chốt data inventory, purpose, quyền truy cập, retention/xóa; log mặc định tối thiểu; masking; test response/log; dùng dữ liệu giả. | PO / Privacy contact / Backend | Open |
| R-05 | LLM bịa listing, giá, địa chỉ hoặc khẳng định không có trong nguồn; retrieval trả dữ liệu stale/sai quyền. | Người dùng quyết định dựa trên thông tin sai; rủi ro an toàn và uy tín. | 3 | 5 | 15 / High | Backend retrieval là nguồn chuẩn; buộc gắn kết quả với listing ID; kiểm tra mọi field sau generation; trả lời “không có dữ liệu”; bộ ≥30 ca và tiêu chí zero fabricated listing; fallback an toàn. | AI/Backend Lead / QA / PO | Open |
| R-06 | Prompt injection trong listing hoặc câu hỏi dẫn đến lộ dữ liệu, đổi hành vi tool hoặc vượt phạm vi. | Rò dữ liệu, hành động trái phép, chatbot mất kiểm soát. | 3 | 5 | 15 / High | Coi listing/user text là input không tin cậy; allowlist tool; schema validation; quyền kiểm tra tại server; không cấp SQL/raw access; test injection và review trace. | AI/Backend Lead / Security reviewer | Open |
| R-07 | Xác nhận thao tác chatbot không gắn user/session/payload, hết hạn không rõ hoặc retry tạo trùng. | Tạo hành động sai người/sai mục tiêu, duplicate report/favorite/contact. | 3 | 4 | 12 / Medium | Confirmation token ngắn hạn, bind user/session/payload, một lần, idempotency; re-check permission/state khi commit; test token giả/hết hạn/dùng lại. | Backend Lead / QA | Open |
| R-08 | Maps/LLM/object storage hoặc mạng bên ngoài không sẵn sàng; fallback và timeout chưa thiết kế. | Search/map/chat/upload hỏng dây chuyền hoặc trải nghiệm không dự đoán. | 3 | 4 | 12 / Medium | Adapter và timeout; mock để test; fallback bản đồ/search thường; retry có giới hạn; theo dõi lỗi; chốt behavior degrade trước tích hợp thật. | Integration Lead | Open |
| R-09 | Chi phí hoặc quota Maps/LLM/storage vượt giới hạn dự án do usage chưa đo, giá/điều khoản provider chưa chọn. | Tích hợp bị dừng hoặc không thể vận hành theo ngân sách. | 3 | 4 | 12 / Medium | PO chọn vendor sau khi so sánh nguồn hiện hành; đặt quota/alert và giới hạn request; đo usage bằng dữ liệu giả; xác định fallback và ngưỡng tắt tính năng. KAN-24 không đưa giá/giới hạn cụ thể. | PO / Leader | Open |
| R-10 | Ảnh tải lên chứa nội dung không phù hợp, malware, file sai định dạng hoặc object chưa public vẫn truy cập được. | Rủi ro an toàn, malware, lộ nội dung riêng tư, storage abuse. | 3 | 4 | 12 / Medium | Chốt allowlist định dạng/kích thước; xác minh nội dung server-side; giới hạn upload; object private trước duyệt; URL có thời hạn; quy trình scan/xóa; test quyền truy cập. | Backend Lead / Ops | Open |
| R-11 | Không thống nhất cách hiển thị snapshot cũ trong lúc bản sửa địa chỉ/giá/ảnh/liên hệ chờ duyệt. | Kỳ vọng public, kiểm duyệt và QA khác nhau; có thể lộ dữ liệu thay đổi chưa duyệt hoặc ẩn tin hợp lệ. | 4 | 4 | 16 / High | PO chọn giữ snapshot approved hay ẩn ngay; lưu revision và trạng thái riêng; ghi rõ ngoại lệ do report/account ban; đưa quyết định vào contract/ERD và test. | PO / Leader | Open |
| R-12 | Quy trình xử lý report và khóa tài khoản chưa xác định SLA, trạng thái hợp lệ, lý do và ảnh hưởng listing. | Report tồn đọng; xử lý không nhất quán; listing của account suspended vẫn public ngoài ý muốn. | 3 | 4 | 12 / Medium | PO định nghĩa state transitions, owner, escalation và policy tin của tài khoản khóa; audit nguyên tử; QA test phân quyền và transition sai. | PO / vận hành | Open |
| R-13 | Yêu cầu/contract/ERD chưa được khóa; Frontend, Backend, QA triển khai enum, contact, auth hoặc moderation khác nhau. | Rework, defect tích hợp, trễ Sprint/UAT. | 4 | 4 | 16 / High | Review KAN-23/KAN-27; chốt các decision blocker trước schema/code; version OpenAPI; contract tests; ghi owner và due date cho quyết định. | Leader / PO / Backend Lead | Open |
| R-14 | Fixture chatbot/API thiếu trường hợp biên, nhiều lượt, quyền sai và nội dung injection. | Kết quả test đẹp nhưng không đại diện; lỗi quan trọng bị phát hiện muộn. | 3 | 4 | 12 / Medium | Bao phủ 30 ca theo rubric nhiều chiều; review test set với PO/QA độc lập; version hóa fixtures; bổ sung từ defect thật sau khi khử dữ liệu. | QA Lead / PO | Open |
| R-15 | Tích hợp dịch vụ, Frontend hoặc môi trường QA bị trễ/không sẵn sàng. | Test E2E/UAT bị dồn cuối sprint, phụ thuộc mock không đại diện, acceptance trễ. | 4 | 4 | 16 / High | Lập dependency matrix; mock contract sớm; smoke test môi trường; ghi blocker và owner; duy trì thời gian cho independent retest/hồi quy. | Leader / Integration Lead | Open |
| R-16 | Khác biệt dữ liệu, timezone, metric hoặc quyền trong analytics YC08. | Báo cáo admin sai, không tái lập được kết quả, lộ dữ liệu chi tiết. | 3 | 3 | 9 / Medium | PO định nghĩa metric/timezone/biên ngày; QA đối chiếu fixture tính tay; chỉ trả tổng hợp; test truy cập non-admin và trường dữ liệu. | PO / Backend / QA | Open |
| R-17 | Unique constraint review, idempotency hoặc giao dịch audit thiếu ở CSDL/API. | Đánh giá trùng, yêu cầu ghi trùng hoặc thay đổi không truy vết. | 3 | 4 | 12 / Medium | Đưa unique `(account, room/listing)` vào ERD/schema; enforce ở DB và API; giao dịch trạng thái+audit; test retry và race condition trong task triển khai. | Backend Lead / DB owner | Open |
| R-18 | Tài liệu ưu tiên YC07/YC10 và lịch sprint không đồng nhất giữa SOW, scope, WBS. | Nhóm lập kế hoạch sai thứ tự hoặc nghiệm thu không thống nhất. | 3 | 3 | 9 / Medium | PO/Leader xác nhận baseline có hiệu lực; cập nhật backlog/tài liệu qua quy trình được phép; QA đánh dấu tiêu chí phụ thuộc quyết định. | PO / Leader | Open |

## 3. Theo dõi và rà soát

- Owner vai trò cần được thay bằng người phụ trách do Leader/PO phân công; không suy ra owner cá nhân từ tài liệu này.
- Rà soát rủi ro khi có quyết định kiến trúc/API/ERD, trước tích hợp, trước UAT và sau incident/defect mức Critical/High.
- Khi thay đổi điểm P/I, ghi ngày, lý do, bằng chứng và người duyệt. Đóng rủi ro chỉ khi mitigation có bằng chứng hoặc PO/Leader chấp nhận tồn dư có thời hạn/điều kiện.
- R-09 cần kiểm tra nguồn giá, quota, điều khoản Maps/LLM/storage tại thời điểm PO chọn provider; tài liệu này không khuyến nghị vendor và không coi việc nêu chi phí là quyết định mua.
- Không đưa log, báo cáo hay bằng chứng có dữ liệu cá nhân thật vào sổ rủi ro.

## 4. Các quyết định cần nhóm xác nhận

1. Thang điểm, ngưỡng High/Medium/Low, người chấp nhận tồn dư và tần suất rà soát.
2. Owner thực tế cho moderation, security/privacy, tích hợp, QA chatbot và môi trường.
3. Chính sách revision đang chờ duyệt, liên hệ, tài khoản bị khóa và ảnh.
4. Data retention, quyền truy cập log/chatbot và cách xóa/ẩn danh.
5. Provider Maps/LLM/storage, giới hạn usage, fallback và ngân sách sau khi xác minh nguồn hiện hành.
6. Tiêu chí chính thức đo chatbot và điều kiện dùng mock so với dịch vụ thật cho UAT.
