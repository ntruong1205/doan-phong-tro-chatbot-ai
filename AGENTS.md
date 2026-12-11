# AGENTS.md — Quy tắc bắt buộc cho AI Coding Agents

Tài liệu này áp dụng cho mọi AI agent (Antigravity, Codex, Claude Code, Cursor, GitHub Copilot, ...) làm việc trong repository `doan-phong-tro-chatbot-ai`.

## 1. Tuyệt đối không sửa hoặc đẩy thẳng lên `main`
- Luôn đồng bộ `main` trước khi bắt đầu việc mới (`git checkout main && git pull origin main`).
- Tạo nhánh riêng theo quy ước: `<loại>/KAN-<số>-<mô-tả-ngắn>`
  - `feat/KAN-10-auth-listing`
  - `fix/KAN-11-map-pin-permission`
  - `docs/KAN-21-review-workflow`
  - `chore/KAN-16-project-setup`
- **Cấm** commit trực tiếp trên `main`, **cấm** `git push origin main`, **cấm** `git push --force`.

## 2. Gắn mã Jira vào mọi commit và Pull Request
- Mọi commit message phải bắt đầu bằng mã issue Jira:
  - Ví dụ: `KAN-10: Bo sung kiem tra quyen sua tin dang`
- Mọi tiêu đề Pull Request (PR) phải có mã issue Jira:
  - Ví dụ: `KAN-10: Dang tin, sua tin va duyet lai khi doi 4 truong`
- Workflow CI `.github/workflows/pr-check.yml` sẽ tự động đánh lỗi nếu tiêu đề PR hoặc commit thiếu `KAN-<số>`.

## 3. Quy trình bắt buộc: Agent làm, người khác review trước khi merge
- AI agent được phép viết mã, chạy kiểm thử, tạo commit trên nhánh làm việc và mở Pull Request (điền đầy đủ `.github/PULL_REQUEST_TEMPLATE.md`).
- **AI agent KHÔNG ĐƯỢC tự phê duyệt (approve), bỏ qua quy tắc bảo vệ nhánh hoặc tự merge PR vào `main`.**
- Nhánh `main` yêu cầu tối thiểu **1 thành viên khác người mở PR** review và bấm **Approve** sau lần push cuối cùng (`require_last_push_approval`).

## 4. Bảo mật bí mật và dữ liệu cá nhân (PII)
- **Không** đưa khóa API (LLM, Google Maps, JWT secret), mật khẩu, chuỗi kết nối CSDL thật hoặc dữ liệu cá nhân thật (SĐT, email, CCCD sinh viên/chủ trọ) vào code, commit hay mô tả PR.
- Chỉ dùng `.env.example` với giá trị giả lập; dữ liệu thử nghiệm phải ghi rõ là dữ liệu mẫu.
- Nếu cần gọi LLM miễn phí trong quá trình phát triển, chỉ dùng dữ liệu giả (theo quy định trong SOW v0.2).

## 5. Kiểm chứng và trách nhiệm theo Definition of Done (DoD)
- Trước khi báo xong hoặc mở PR, agent phải chạy các lệnh build/lint/test phù hợp và ghi rõ kết quả thực tế vào phần `Bằng chứng kiểm thử / xác minh` của PR.
- Tác giả (thành viên giao việc cho agent) phải **tự đọc lại diff, hiểu và giải thích được phần mã do agent tạo**, đồng thời chịu trách nhiệm trước nhóm và giảng viên.

## 6. Giữ PR gọn theo từng đầu việc
- Mỗi PR chỉ giải quyết 1 story/task/subtask trên Jira (`KAN-XX`), không gộp nhiều tính năng rời rạc hoặc sửa lan các tệp không liên quan.
