# Website đăng tin cho thuê phòng trọ cho sinh viên tích hợp chatbot AI

Repository lưu trữ hồ sơ dự án, quy trình phát triển và mã nguồn của nhóm thực hiện đồ án **Website phòng trọ sinh viên tích hợp chatbot AI**.

## Liên kết quản lý dự án
- **Jira Board (ID 2):** https://thptpvh.atlassian.net/jira/software/projects/KAN/boards/2
- **Issue thiết lập quy trình (`KAN-21`):** https://thptpvh.atlassian.net/browse/KAN-21

## Hồ sơ hiện có trong repository
- `Ton_chi_du_an_Website_phong_tro_chatbot_AI.docx` — Tôn chỉ dự án (v0.1, dự thảo)
- `Phat_bieu_pham_vi_Website_phong_tro_chatbot_AI.docx` — Phát biểu phạm vi & 5 lớp quyết định AI (v0.1, dự thảo)
- `SOW_Website_PhongTro_ChatbotAI_v0.2.docx` — Statement of Work (v0.2, dự thảo)
- `WBS_Nhom_intern_PhongTro_ChatbotAI.xlsx` — WBS, Gantt, Nhân lực, Backlog Scrum, Jira CSV (lịch 40 ngày `18/11/2026 – 14/01/2027`, đã khóa `Baseline Start` và `Baseline Finish`)

## Quy trình làm việc với AI Agent & Review PR
Nhóm làm việc chủ yếu cùng AI coding agent trên nhánh riêng và **bắt buộc review chéo giữa các thành viên** trước khi merge vào `main`:
1. Mọi AI agent phải tuân thủ [AGENTS.md](AGENTS.md).
2. Thành viên thực hiện theo hướng dẫn 6 bước trong [CONTRIBUTING.md](CONTRIBUTING.md).
3. Mọi Pull Request nhắm vào `main` sử dụng mẫu [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md), vượt qua check tự động `pr-policy-check` ([.github/workflows/pr-check.yml](.github/workflows/pr-check.yml)) và được ít nhất **1 người khác tác giả** phê duyệt (`Approve`).
