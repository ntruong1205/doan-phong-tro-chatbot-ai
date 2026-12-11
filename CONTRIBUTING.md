# Quy trình làm việc GitHub & Review Pull Request (Nhóm dùng AI Agent)

Tài liệu hướng dẫn quy trình phối hợp trên GitHub cho nhóm 5 thành viên (chủ yếu dùng AI agent lập trình) nhằm bảo đảm mọi thay đổi vào `main` đều có kiểm soát, gắn với Jira và có **ít nhất 1 thành viên khác review** trước khi merge.

---

## 1. Thành viên và vai trò

| Thành viên | Vai trò chính |
| --- | --- |
| Sơn Nhật Trường | Project Manager / Scrum Master (OP / Backend) |
| Cao Đoàn Minh Trung | UI/UX Designer / Frontend |
| Bùi Đức Quang | Developer / Tech Lead (Backend, AI Chatbot, DevOps) |
| Hồ Trung Đạt | UI/UX / QA hỗ trợ |
| Trần Anh Quân | Product Owner / BA / QA-QC |

*(Quản trị viên repo mời đủ 4 thành viên còn lại và giảng viên hướng dẫn tại **Settings → Collaborators**, đồng thời cập nhật handle GitHub vào [.github/CODEOWNERS](.github/CODEOWNERS).)*

---

## 2. Quy ước nhánh và đặt tên

- Nhánh `main` luôn ở trạng thái ổn định và được bảo vệ bởi Branch Protection.
- Nhánh làm việc đặt tên theo dạng `<loại>/KAN-<id>-<slug>`:
  - `feat/KAN-10-listing-approval` — tính năng mới
  - `fix/KAN-11-pin-ownership` — sửa lỗi
  - `docs/KAN-21-spec-review` — tài liệu, đặc tả
  - `chore/KAN-16-ci-setup` — cấu hình, hạ tầng

---

## 3. Quy trình 6 bước từ giao việc cho Agent đến Merge PR

### Bước 1 — Tạo nhánh từ `main` mới nhất
```bash
git checkout main
git pull origin main
git checkout -b feat/KAN-10-dang-tin
```

### Bước 2 — Giao việc cho AI Agent & kiểm tra cục bộ
- Agent đọc [AGENTS.md](AGENTS.md), thực hiện thay đổi đúng phạm vi của `KAN-XX`, giữ nguyên code/tài liệu ngoài phạm vi.
- Agent chạy test/build/lint và báo lại các tệp đã sửa cùng kết quả chạy thử.
- **Tác giả bắt buộc tự xem lại `git diff`** trước khi commit/mở PR để bảo đảm hiểu rõ logic và có thể giải thích được (theo Definition of Done).

### Bước 3 — Commit đúng chuẩn có mã Jira
Mỗi commit bắt buộc chứa `KAN-<số>`:
```bash
git add <các-tệp-liên-quan>
git commit -m "KAN-10: Them kiem tra duyet lai khi sua 4 truong"
git push -u origin feat/KAN-10-dang-tin
```

### Bước 4 — Mở Pull Request (PR)
- Mở PR nhắm vào nhánh `main`, tiêu đề có dạng: `KAN-10: <Mô tả ngắn gọn>`
- Điền đầy đủ các mục trong [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md), tick xác nhận đã kiểm tra phần mã do AI agent hỗ trợ tạo.
- Chọn **ít nhất 1 thành viên khác** làm Reviewer (ví dụ: người code tạo PR cho Backend/Frontend review chéo hoặc QA review tiêu chí nghiệm thu).

### Bước 5 — Kiểm tra tự động & Peer Review (bắt buộc người khác duyệt)
Để nút Merge được mở khóa trên `main`, PR phải đạt đồng thời:
1. Check tự động `pr-policy-check` (GitHub Actions) trạng thái **Passed**:
   - Tiêu đề PR và toàn bộ commit đều có mã `KAN-<số>`.
   - Phần mô tả PR không bỏ trống.
   - Không chứa tệp nhạy cảm (`.env`, khóa bí mật, tệp tạm Office `~$*`) và không lộ API key/private key.
2. **Ít nhất 1 thành viên khác tác giả** review và chọn **Approve**:
   - Nếu tác giả push thêm commit sửa sau khi đã Approve, lượt Approve cũ tự động bị hủy (`dismiss_stale_reviews`) và phải được review lại cho lần push cuối (`require_last_push_approval`).

#### Checklist nhanh khi review PR do AI agent tạo
- [ ] Code/tài liệu khớp đúng phạm vi và tiêu chí chấp nhận của `KAN-XX` (không sửa lan file không liên quan).
- [ ] Các điểm phân quyền quan trọng (`401`/`403` phía máy chủ, chủ trọ chỉ chỉnh ghim tin mình, chatbot không duyệt tin/khóa tài khoản) được kiểm tra ở backend chứ không chỉ ẩn trên UI.
- [ ] Có bằng chứng chạy test/lệnh kiểm chứng sau lần sửa cuối; không bịa dữ liệu hoặc bỏ qua lỗi.
- [ ] Không có API key, mật khẩu, hoặc dữ liệu cá nhân thật.

### Bước 6 — Merge và dọn nhánh
- Sau khi đủ 1 Approve + `pr-policy-check` xanh, tác giả hoặc reviewer thực hiện **Squash and merge** (hoặc **Merge pull request**).
- Nhánh nguồn tự động được xóa sau khi merge (`delete-branch-on-merge`), cập nhật trạng thái issue tương ứng trên Jira.

---

## 4. Gắn thẻ mốc phát hành (Release Tags)

Theo SOW v0.2 và Tôn chỉ dự án, khi chốt mốc trên `main` cần gắn tag:
- `v0.1` — cuối Sprint 1 (MVP tài khoản, đăng/duyệt tin)
- `v0.2` — cuối Sprint 2 (tìm kiếm, bản đồ, lưu tin, liên hệ)
- `v1.0` — Tuần 8 bàn giao chính thức
