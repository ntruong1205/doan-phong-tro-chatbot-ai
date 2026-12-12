# KAN-19 — Mẫu phiếu phản hồi UAT

**Trạng thái:** Mẫu trống, dùng cho phiên UAT trong tương lai. Chưa thu thập phản hồi thực tế.
**Lưu ý:** Chỉ ghi mã người tham gia/vai trò; không ghi họ tên, số điện thoại, email, giấy tờ, tài khoản cá nhân hoặc dữ liệu nhạy cảm nếu không thật sự cần thiết. Dùng mã `SAMPLE` cho minh họa.

## A. Thông tin phiên (điều phối viên điền)

- Mã phiên: ____________________
- Build/commit: ____________________
- Môi trường: ____________________
- Ngày/giờ (kèm múi giờ): ____________________
- Người điều phối (vai trò): ____________________
- Mã người tham gia: ____________________ (ví dụ giả: `P-SAMPLE-01`)
- Vai trò dùng trong phiên: ☐ Khách ☐ Sinh viên ☐ Chủ trọ ☐ Quản trị viên ☐ Khác: ______
- Kinh nghiệm dùng website tương tự (tùy chọn, không nhận diện): ____________________
- Hỗ trợ tiếp cận/hướng dẫn đã cung cấp (nếu có): ____________________

## B. Phiếu cho từng kịch bản

Sao chép phần B cho mỗi kịch bản đã chạy.

- Mã kịch bản: ____________________
- Mục tiêu người tham gia: ____________________
- Trạng thái: ☐ Đạt ☐ Không đạt ☐ Bị chặn ☐ Chưa chạy
- Kết quả thực tế / điều người tham gia quan sát được:
  ____________________________________________________________________
- Khó khăn, bước gây nhầm lẫn hoặc điều bất ngờ:
  ____________________________________________________________________
- Người tham gia hoàn thành mục tiêu? ☐ Có ☐ Một phần ☐ Không ☐ Chưa thử
- Nếu cần hỗ trợ, nội dung hỗ trợ: ____________________
- Mức hài lòng với hành trình này: **1  2  3  4  5** / ☐ Không áp dụng
  1 = rất không hài lòng; 2 = không hài lòng; 3 = bình thường; 4 = hài lòng; 5 = rất hài lòng.
- Đề xuất cải thiện:
  ____________________________________________________________________
- Đường dẫn bằng chứng đã khử dữ liệu: ____________________
- Mã issue nếu đã được tạo: ____________________
- Ghi chú điều phối viên: ____________________

## C. Ghi nhận lỗi (mỗi lỗi một bản ghi)

- Mã lỗi tạm/issue: ____________________
- Kịch bản liên quan: ____________________
- Tóm tắt trung tính: ____________________
- Các bước người dùng đã làm: ____________________
- Kết quả mong đợi: ____________________
- Kết quả quan sát được: ____________________
- Mức ảnh hưởng với người dùng:
  ☐ Critical — có thể lộ dữ liệu/vượt quyền hoặc chặn luồng cốt lõi, không có đường vòng an toàn
  ☐ High — luồng chính sai đáng kể/không thể hoàn tất
  ☐ Medium — gây khó khăn nhưng có đường vòng
  ☐ Low — ảnh hưởng nhỏ, không sai dữ liệu/nghiệp vụ
  ☐ Chưa phân loại — cần QA/Leader xem xét
- Tác động cụ thể (người dùng bị chặn, nhầm trạng thái, mất thông tin, v.v.): ____________________
- Có đường vòng an toàn không? ☐ Có ☐ Không ☐ Chưa rõ; mô tả: ____________________
- Có dữ liệu/bằng chứng đã khử nhận diện? ☐ Có ☐ Không; liên kết: ____________________
- Issue đã tạo? ☐ Chưa ☐ Có, mã/liên kết: ____________________
- Người cần xem xét: ☐ QA ☐ PO ☐ Leader ☐ Backend ☐ Frontend ☐ AI/Chatbot ☐ Khác: ______

Không ghi token, mật khẩu, header xác thực, prompt/log có thông tin thật, liên hệ thật hoặc ảnh chụp màn hình lộ tài khoản. Nếu bằng chứng có dữ liệu nhạy cảm, không tải lên; báo điều phối viên để xử lý an toàn.

## D. Câu hỏi mở cuối phiên

1. Phần nào giúp bạn hoàn thành mục tiêu dễ nhất?
   ____________________________________________________________________
2. Phần nào khó hiểu, chậm hoặc khiến bạn không chắc phải làm gì?
   ____________________________________________________________________
3. Có thông tin nào bạn cần nhưng không tìm thấy?
   ____________________________________________________________________
4. Nếu sửa một điều trước tiên, bạn sẽ sửa điều gì và vì sao?
   ____________________________________________________________________
5. Còn ý kiến nào khác?
   ____________________________________________________________________

## E. Minh họa dữ liệu giả — không phải phản hồi thật

> **MINH HỌA — KHÔNG PHẢI KẾT QUẢ UAT:** `P-SAMPLE-01`, vai trò Sinh viên, kịch bản `UAT-03`, trạng thái Chưa chạy, hài lòng: chưa chấm. Ý kiến minh họa: “Tôi muốn biết có thể chọn nhiều tiện ích cùng lúc không.” Không có issue hay bằng chứng thật.

## F. Hướng dẫn tổng hợp và phân loại

1. Điều phối viên kiểm tra mỗi lần chạy có mã người tham gia/role, scenario ID, trạng thái, build/môi trường, ngày, phản hồi và liên kết bằng chứng phù hợp; xóa/che dữ liệu nhận diện nếu lỡ ghi.
2. QA gom lỗi trùng theo hành vi và luồng, nhưng giữ lại số lần/ngữ cảnh gặp; xác nhận mức ảnh hưởng trước khi gán mức Critical/High/Medium/Low. Không nâng hạ mức chỉ theo số phiếu.
3. Phân loại ý kiến: lỗi tái hiện được; vấn đề khả dụng; yêu cầu/đề xuất mới; câu hỏi/chưa rõ; phản hồi tích cực. Đề xuất mới không tự động thành phạm vi đã duyệt.
4. Liên kết defect issue nếu đã tạo; ghi trạng thái, người xử lý và build retest. Phản hồi mâu thuẫn giữ nguyên cả hai quan sát và đưa PO/QA xem xét theo nhóm người dùng, phiên bản, dữ liệu và policy.
5. QA lập tổng hợp bằng mẫu KAN-19, kèm mẫu số/cách tính, điểm chưa chạy/blocked, lỗi mở và bằng chứng. PO/đại diện được giao quyết định cách xử lý và nghiệm thu; QA/agent không tự chấp nhận thay họ.
