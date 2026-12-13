# Roomie trên Windows và Laragon

## Máy đã cấu hình

Nhấp đúp `Roomie.cmd` ở thư mục gốc hoặc chạy `.\Roomie.cmd` trong Laragon Terminal tại thư mục đó. Giữ cửa sổ mở. Truy cập [Roomie](http://127.0.0.1:5173/) và [danh mục khu vực](http://127.0.0.1:5173/api/v1/areas).

Script ưu tiên Node.js 24 tại `%LOCALAPPDATA%\RoomieDev\runtime` và PostgreSQL 17 tại `%LOCALAPPDATA%\RoomieDev` cổng 55432. Không cần bật Apache hay MySQL. NestJS nghe trên 127.0.0.1 cổng 3000. Vite chuyển tiếp /api/v1 từ cổng 5173. Nếu cổng bận, script bỏ qua tiến trình tương ứng. Kiểm tra đúng ứng dụng trước khi đăng nhập.

Ctrl+C dừng các dịch vụ Node trong cửa sổ đó. PostgreSQL chạy riêng. Khi đã dừng các ứng dụng sử dụng cụm này, có thể dừng PostgreSQL bằng PowerShell.

```powershell
$root = "$env:LOCALAPPDATA\RoomieDev"
& "$root\native\bin\pg_ctl.exe" -D "$root\data" stop -m fast
```

Seed chỉ thêm danh mục mẫu và tài khoản admin cục bộ. Xem thông tin đăng nhập trong `backend/.env.admin`. Không chia sẻ tệp này. Tin phòng cần có vị trí, được duyệt, không bị ẩn, thuộc tài khoản hoạt động và còn trống mới xuất hiện.

## Máy mới

Cài Node.js 24 kèm npm và PostgreSQL. Tạo hai database riêng cho phát triển và kiểm thử. Từ thư mục gốc chạy các lệnh sau.

```powershell
Set-Location frontend
npm ci
Set-Location ../backend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Điền DATABASE_URL và TEST_DATABASE_URL trong .env. Tạo JWT_SECRET và CONTACT_ENCRYPTION_KEY độc lập bằng hai lần chạy lệnh sau trên máy riêng.

```powershell
node -p "require('node:crypto').randomBytes(32).toString('base64')"
```

Giữ khóa mã hóa khi chuyển máy hoặc phục hồi database. Khóa này bảo vệ liên hệ và nội dung hội thoại. Sao lưu database, khóa và thư mục ảnh trước khi triển khai. Không ghi đè khóa đang dùng.

```powershell
npm run db:generate
npm run db:deploy
npm run db:deploy:test
npm run build
npm run db:seed
npm run lint
npm run openapi:validate
npm test
Set-Location ..
.\Roomie.cmd
```

Chỉ seed trên localhost ở môi trường phát triển. Seed không đặt lại mật khẩu đã có. Các lần cập nhật sau dùng migrate deploy và generate. Script khởi động không tự thay đổi schema. Với PostgreSQL tự cài, khởi động dịch vụ trước.

## Dữ liệu minh họa

Sau khi seed và khởi động API cục bộ, chạy `npm run db:demo` từ backend. Lệnh tạo tài khoản mẫu trong `.env.demo`, đăng bảy tin có sơ đồ minh họa, duyệt riêng các tin vừa tạo bằng admin mẫu. Tọa độ và liên hệ là giả lập. Không đưa các tệp môi trường vào Git.

## Tích hợp

Xem [OpenAPI](openapi.yaml). Gửi JWT bằng header Authorization với tiền tố Bearer. Đổi mật khẩu và khóa tài khoản thu hồi phiên cũ.

- Upload ảnh multipart trường file tối đa 5 MiB. Gửi objectKey vào imageKeys của tin. URL hiển thị là đường dẫn tương đối. MEDIA_DIR mặc định là backend/uploads. Ảnh có URL công khai ngay sau upload. Không tải giấy tờ hay dữ liệu cá nhân.
- Tìm phòng bằng `GET /api/v1/listings?q=studio&minSize=18&bounds=105,20,107,22&page=1&pageSize=20`. Mỗi trang mặc định 25, tối đa 100.
- Admin duyệt bằng versionId trong hàng đợi. Các danh sách quản trị cũ listings, reports và reviews giữ cấu trúc phân trang với items, page, pageSize và total. Trạng thái processing ở API sinh viên tương ứng in_progress trong luồng quản trị cũ.
- Thống kê nhận from và to theo ISO 8601 có múi giờ, bao gồm from và loại trừ to. contactViews đếm lần xem liên hệ, contactCount đếm yêu cầu liên hệ. chatUsage đếm tin nhắn sinh viên, kể cả khi xử lý cục bộ.
- Chat yêu cầu tài khoản student. Gửi `{"message":"Studio dưới 3,5 triệu ở Cầu Giấy"}` đến POST /api/v1/chat/messages. Dùng conversationId trả về cho tin tiếp theo. Gửi “lưu #ID” hoặc “báo cáo #ID: lý do” rồi “xác nhận” trong cùng hội thoại trong 5 phút. Thay ID bằng mã tin công khai. Chỉ tin ngay sau yêu cầu mới xác nhận được.
- Ưu tiên GEMINI_API_KEY và GEMINI_MODEL (mặc định gemini-3.1-flash-lite). Nếu không dùng Gemini, cấu hình GROQ_API_KEY và GROQ_MODEL trong backend/.env rồi khởi động lại API. Khi thiếu khóa, gặp lỗi hoặc quá 5 giây, backend dùng bộ lọc cục bộ. Nhà cung cấp chỉ nhận từ khóa thuộc danh sách cho phép và chỉ đề xuất loại phòng hoặc cách sắp xếp. Phòng lấy từ database. Giới hạn 15 tin/phút/tài khoản trên mỗi tiến trình. Chỉ dùng dữ liệu giả để thử LLM miễn phí.
- Để triển khai nhiều máy cần lưu trữ ảnh và giới hạn tần suất dùng chung. Giao diện hiện tại có thể chưa gọi hết API mới.
