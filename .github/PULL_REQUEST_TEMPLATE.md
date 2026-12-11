## Mã Jira liên quan
- Issue Jira: `KAN-XX` (dán link: `https://thptpvh.atlassian.net/browse/KAN-XX`)
- Yêu cầu liên quan (`YC01–YC10` / `PF01–PF07`):

## Tóm tắt thay đổi
- (Mô tả ngắn gọn những gì đã thêm/sửa/xóa và phạm vi file bị ảnh hưởng.)

## Bằng chứng kiểm thử / xác minh
- Lệnh / kịch bản đã chạy sau lần sửa cuối:
  - `...` → Kết quả: `...`
- Ảnh chụp / Swagger / test case (nếu có):

## Xác nhận của người mở PR (DoD & AI Agent)
- [ ] Tiêu đề PR và toàn bộ commit đều có mã issue Jira (`KAN-XX`).
- [ ] Tôi đã tự đọc lại diff, hiểu, chạy kiểm chứng và chịu trách nhiệm cho toàn bộ phần mã/tài liệu do AI agent hỗ trợ tạo.
- [ ] Không chứa `.env`, khóa API (LLM/Maps), mật khẩu, hoặc dữ liệu cá nhân thật.
- [ ] Không push trực tiếp hoặc force-push lên `main`.

## Checklist dành cho Reviewer (bắt buộc thành viên khác tác giả duyệt)
- [ ] Thay đổi khớp phạm vi và tiêu chí chấp nhận của `KAN-XX`, không sửa lan ngoài phạm vi.
- [ ] Nếu có API/UI: đã kiểm tra phân quyền phía máy chủ (`401`/`403`) và các trường hợp biên.
- [ ] Check tự động `pr-policy-check` đã đạt (`Passed`).
