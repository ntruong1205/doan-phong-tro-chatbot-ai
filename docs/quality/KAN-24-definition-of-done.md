# KAN-24 — Definition of Done (dự thảo)

**Trạng thái:** Đề xuất để nhóm thống nhất; không thay thế chính sách Jira/nhánh đã được nhóm phê duyệt.
**Ngày:** 12/12/2026

## 1. Nguyên tắc

DoD là điều kiện kiểm tra được để phân biệt công việc đã hoàn tất với công việc đang làm. Tiêu chí chấp nhận của từng story vẫn phải cụ thể riêng; DoD không tự mở rộng yêu cầu YC01–YC10. Phân biệt ba cổng: hoàn tất kỹ thuật của task/story, hoàn tất phát hành của MVP/sprint và quyết định chấp nhận nghiệp vụ của PO.

**Yêu cầu có trong task KAN-24:** DoD cần bao quát acceptance criteria, bằng chứng, review độc lập, merge, build đã triển khai và PO chấp nhận tại Sprint Review. Phần dưới đây chuyển thành checklist đề xuất. Chưa xác minh được Jira KAN-24 hoặc workflow trạng thái trên Jira; cần Leader/PO xác nhận cách ánh xạ.

## 2. Checklist hoàn tất task kỹ thuật

Task chỉ được đề nghị chuyển sang trạng thái hoàn tất khi tất cả mục áp dụng đều đạt hoặc có ngoại lệ được người có thẩm quyền ghi rõ:

- [ ] Mục tiêu, phạm vi, ngoài phạm vi và tiêu chí chấp nhận có liên kết tới Jira/story; mọi điểm mơ hồ/blocker đã được hỏi và quyết định được ghi lại.
- [ ] Thay đổi giới hạn trong task; không có bí mật, token, mật khẩu, chuỗi kết nối thật hoặc dữ liệu cá nhân thật trong nội dung, fixture, log hay bằng chứng.
- [ ] Cách triển khai phù hợp với kiến trúc/hợp đồng được nhóm duyệt; thay đổi API/schema có tài liệu và thông báo phụ thuộc cho Frontend, Backend, QA.
- [ ] Kiểm tra phù hợp với loại thay đổi đã chạy; build/lint/test hoặc kiểm tra tài liệu được ghi đúng lệnh, môi trường, commit và kết quả. Không ghi test chưa chạy là pass.
- [ ] Với logic quyền/trạng thái/dữ liệu: đã kiểm tra trường hợp hợp lệ, không hợp lệ, quyền sai/ownership sai và không để dữ liệu chưa công khai lọt ra ngoài khi phù hợp phạm vi.
- [ ] Đã cập nhật tài liệu, cấu hình mẫu và hướng dẫn vận hành liên quan; cấu hình mẫu không chứa credential.
- [ ] Diff được tác giả tự đọc; không còn thay đổi ngoài ý muốn, conflict markers, tệp sinh ra không cần thiết hoặc lỗi tài liệu hiển nhiên.
- [ ] Đã có bằng chứng kiểm tra và liên kết lỗi/ngoại lệ; rủi ro còn mở được ghi owner và hướng xử lý.
- [ ] Người khác tác giả đã review thay đổi sau lần push cuối theo quy trình nhánh của nhóm; mọi comment blocking được xử lý. Review không thay cho QA độc lập khi task yêu cầu.
- [ ] PR/commit tuân thủ mẫu và mã Jira; task KAN-24 này áp dụng hướng dẫn cụ thể là commit trực tiếp vào `develop`, nếu server cho phép. Nếu phát sinh xung đột với branch protection thì dừng push, báo Leader và xin đường đi phù hợp; không force-push hoặc sửa `main`.
- [ ] Thay đổi đã được tích hợp vào nhánh mục tiêu theo quy trình được phép; Jira chưa được tự đánh dấu Done trong KAN-24.

**Quy tắc ngoại lệ:** mục không áp dụng cần ghi `N/A` và lý do; mục chưa hoàn tất không được đánh dấu đạt. Chấp nhận lỗi/rủi ro cần người có thẩm quyền, thời điểm và bằng chứng rõ ràng.

## 3. Checklist hoàn tất User Story

Story được coi là sẵn sàng để PO đánh giá khi:

- [ ] Tất cả tiêu chí chấp nhận đã được ánh xạ ít nhất một test case hoặc bằng chứng tương ứng.
- [ ] Từng luồng vai trò được kiểm tra ở server, gồm trường hợp guest, role không đủ và truy cập tài nguyên của tài khoản khác khi phù hợp.
- [ ] Luồng thành công, validation, biên dữ liệu, trạng thái lỗi và dữ liệu công khai/riêng tư được kiểm tra.
- [ ] Thay đổi trạng thái có truy vết actor, thời điểm, lý do khi yêu cầu; kiểm tra tính nhất quán khi lỗi hoặc retry.
- [ ] Với tin đăng, kiểm tra không lộ tin chưa được phép hiển thị ở danh sách, chi tiết, tìm kiếm, bản đồ và chatbot; sửa các trường nhạy cảm có hành vi duyệt lại đúng quyết định PO.
- [ ] Với lưu trữ ảnh, liên hệ, bản đồ, LLM hay dịch vụ ngoài, dùng provider/config được nhóm duyệt; lỗi và dữ liệu gửi đi đã được kiểm tra theo hợp đồng. Chưa chọn provider thì dùng mock được ghi rõ, không khẳng định tích hợp thật đã đạt.
- [ ] Kiểm thử hồi quy luồng phụ thuộc đã chạy; lỗi Critical đã đóng, lỗi High được xử lý hoặc chấp nhận rủi ro có văn bản.
- [ ] QA độc lập đã ghi trạng thái và bằng chứng; PO có thể đối chiếu mỗi acceptance criterion với kết quả.

## 4. Checklist phát hành MVP / sprint

- [ ] Build/release candidate có version hoặc commit cố định, được triển khai tới môi trường đích đã thống nhất và smoke test đạt.
- [ ] Không còn lỗi Critical chưa xử lý; các ngưỡng UAT/chất lượng đã được xác nhận và kết quả thực tế được báo cáo. Mục tiêu trong hồ sơ dự án (UAT ≥90%, hài lòng ≥4/5, chatbot ≥85% đúng tool/đối số và không bịa tin) là mục tiêu cần đo, không tự động đạt nhờ merge.
- [ ] Runbook, cấu hình môi trường, quyền truy cập, backup/khôi phục hoặc hướng dẫn hỗ trợ được cập nhật nếu liên quan tới thay đổi release.
- [ ] Hạng mục rủi ro, phụ thuộc ngoài, thiếu test hoặc giới hạn đã được nêu trong báo cáo release; người chịu trách nhiệm được chỉ định.
- [ ] PO xem demo và kết quả tại Sprint Review, xác nhận acceptance hoặc ghi rõ phần cần sửa. Chấp nhận của PO không thay thế kiểm tra quyền, review kỹ thuật hoặc bằng chứng QA.
- [ ] Chỉ người được phân quyền thực hiện chuyển trạng thái Jira sang Done sau khi các cổng workflow mà nhóm thống nhất đã đạt.

## 5. Quyết định workflow cần Leader/PO chốt

1. KAN-24 yêu cầu review, merge, deployed build và PO acceptance tại Sprint Review; cần xác nhận đây là điều kiện để task/story vào `Done` hay điều kiện release/sprint riêng.
2. Xác nhận các trạng thái Jira thật và transition hợp lệ, gồm có cần QA sign-off trước `Ready for Review`, PO acceptance trước `Done`, và người nào được chuyển mỗi trạng thái.
3. Xác nhận cách áp dụng `review độc lập` khi nhóm nhỏ, bao gồm trường hợp tài liệu-only và sửa khẩn.
4. Xác nhận nếu PR/branch protection không cho phép commit trực tiếp vào `develop` như yêu cầu cụ thể của KAN-24, Leader sẽ chọn quy trình thay thế; không tự bỏ qua bảo vệ nhánh.
5. Xác nhận tiêu chuẩn deploy cho MVP, môi trường, smoke test tối thiểu và bằng chứng cần đính kèm.
