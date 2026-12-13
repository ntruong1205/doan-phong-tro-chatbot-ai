# KAN-19 — Kế hoạch và kịch bản UAT

**Trạng thái:** Bộ tài liệu chuẩn bị UAT; chưa tổ chức UAT, chưa có kết quả thực tế.
**Phiên bản:** 0.1 — 12/12/2026
**Phạm vi:** Website phòng trọ sinh viên tích hợp chatbot AI, YC01–YC10.
**Người phụ trách Jira:** Trần Anh Quân.
**Tài khoản, tin đăng, liên hệ và hội thoại trong ví dụ:** dữ liệu giả (`SAMPLE`); không điền thông tin cá nhân thật.

## 1. Mục đích và cách dùng

Dùng tài liệu này để điều phối một đợt kiểm thử chấp nhận người dùng trên một bản build xác định, ghi nhận trải nghiệm theo hành trình nghiệp vụ và chuẩn bị bằng chứng cho người có thẩm quyền xem xét. Đây là kịch bản hướng người dùng, không thay thế kiểm thử kỹ thuật/API của KAN-24.

Trước khi chạy, PO/đại diện khách hàng và Leader cần xác nhận tiêu chí, chính sách còn mở và phạm vi của bản build. Người điều phối sao chép mẫu ở [KAN-19-mau-phan-hoi-UAT.md](KAN-19-mau-phan-hoi-UAT.md) cho mỗi người tham gia; ghi trạng thái thực tế vào bản ghi riêng, không sửa kỳ vọng trong bản chuẩn. Dùng [KAN-19-tong-hop-va-nguong-UAT.md](KAN-19-tong-hop-va-nguong-UAT.md) để tổng hợp.

### Truy vết YC

| YC | Nhóm hành trình có kiểm tra | Kịch bản |
|---|---|---|
| YC01 — tài khoản, đăng nhập và vai trò | Sinh viên, chủ trọ, quản trị viên; khách chưa đăng nhập | UAT-01, 03, 06, 08 |
| YC02 — tin đăng, kiểm duyệt và trạng thái phòng | Chủ trọ, quản trị viên | UAT-06, 07 |
| YC03 — tìm kiếm theo khu vực/giá/tiện ích | Khách, sinh viên | UAT-01, 03 |
| YC04 — vị trí/bản đồ và ghim | Khách, chủ trọ | UAT-02, 06 |
| YC05 — lưu tin và liên hệ | Sinh viên | UAT-04 |
| YC06 — báo cáo và xử lý vi phạm | Sinh viên, quản trị viên | UAT-05, 08 |
| YC07 — đánh giá phòng | Sinh viên | UAT-05 |
| YC08 — thống kê quản trị | Quản trị viên | UAT-09 |
| YC09 — câu trả lời chatbot dựa trên dữ liệu được phép | Khách, sinh viên | UAT-10, 11 |
| YC10 — tool calling, quyền và xác nhận thao tác | Sinh viên; không cho phép chatbot thao tác quản trị | UAT-11, 12 |

YC07/YC10 và một số chính sách nghiệp vụ có điểm cần PO xác nhận trong hồ sơ dự án. Bản chất các kịch bản ở đây là đề xuất chuẩn bị, không làm thay đổi baseline yêu cầu.

## 2. Chuẩn bị chung

- **Build:** ____________________  **Commit/tag:** ____________________
- **Môi trường UAT:** ____________________  **URL nội bộ/được duyệt:** ____________________
- **Ngày/giờ và múi giờ:** ____________________  **Điều phối:** ____________________
- **Phiên bản fixture:** ____________________  **Nơi lưu bằng chứng đã khử dữ liệu:** ____________________
- Xác nhận bản build, môi trường, chức năng bật/tắt, cấu hình bản đồ/chatbot và các dịch vụ giả lập/ngoài đã biết.
- Tạo tài khoản riêng biệt theo vai trò với thông tin giả; chỉ người được phân quyền nhận tài khoản. Không dùng chung tài khoản quản trị. Không ghi mật khẩu/token vào biểu mẫu hoặc ảnh chụp.
- Nạp bộ fixture tổng hợp, gồm tin công khai còn phòng, công khai hết phòng, chờ duyệt, bị từ chối/ẩn, tài khoản sinh viên/chủ trọ/quản trị viên giả, chủ trọ khác và chuỗi báo cáo/đánh giá giả. Không dùng liên hệ có thể gọi được; dùng `CONTACT-SAMPLE-01`.
- Người điều phối giải thích rằng đây là kiểm thử sản phẩm, không đánh giá người tham gia; không gợi ý thao tác trừ khi cần hỗ trợ tiếp cận. Ghi hỗ trợ đã cung cấp.
- Với mỗi lần chạy, đánh dấu **Đạt / Không đạt / Bị chặn / Chưa chạy**. Chỉ Đạt khi kết quả quan sát được đáp ứng đầy đủ kỳ vọng. Bị chặn và Chưa chạy không tính là Đạt.
- Ghi bằng chứng bằng ảnh/log đã loại bỏ bí mật và dữ liệu cá nhân. Gắn đường dẫn hạn chế truy cập; không chụp thông tin xác thực.

## 3. Kịch bản UAT

### UAT-01 — Khách tìm tin và xem nội dung công khai

- **YC:** YC01, YC02, YC03. **Vai trò:** Khách chưa đăng nhập. **Mục tiêu:** Tìm phòng theo nhu cầu và xem tin được phép công khai.
- **Điều kiện/dữ liệu:** Đăng xuất; fixture `SMP-L01` công khai/còn phòng, `SMP-L02` công khai/hết phòng, `SMP-P01` chờ duyệt và `SMP-H01` đã ẩn; có tiêu chí tìm giả như `AREA-SAMPLE-01`, mức giá và tiện ích.
- **Các bước:** (1) Mở trang tìm phòng khi chưa đăng nhập. (2) Lọc theo khu vực, khoảng giá và một tiện ích. (3) Mở một kết quả. (4) Quay lại kết quả và thử mở mã tin chờ duyệt/đã ẩn nếu mã được cung cấp.
- **Kỳ vọng/đạt:** Kết quả khớp các điều kiện đã chọn; chi tiết tin công khai hiển thị thông tin được duyệt và trạng thái phòng đúng. Tin chờ duyệt/ẩn không lộ qua danh sách, tìm kiếm hoặc chi tiết. Đạt nếu hoàn thành tìm và xem mà không thấy dữ liệu không được phép; nếu sai lọc hoặc lộ tin thì Không đạt và ghi lỗi.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-02 — Khách xem vị trí trên bản đồ

- **YC:** YC03, YC04. **Vai trò:** Khách chưa đăng nhập. **Mục tiêu:** Hiểu vị trí tương đối của phòng từ trang tin và kết quả tìm kiếm.
- **Điều kiện/dữ liệu:** `SMP-L01` có vị trí giả đã duyệt; `SMP-L02` có trạng thái vị trí theo fixture. Không dùng địa chỉ nhà thật.
- **Các bước:** (1) Mở trang kết quả tìm kiếm và xem vị trí/ghim. (2) Mở chi tiết `SMP-L01`. (3) So sánh vị trí hiển thị giữa hai nơi. (4) Nếu bản đồ lỗi, thử đọc thông tin vị trí thay thế được cung cấp.
- **Kỳ vọng/đạt:** Ghim tương ứng đúng tin và nhất quán với vị trí được duyệt; không đưa ra độ chính xác/địa chỉ chi tiết hơn dữ liệu cho phép. Nếu bản đồ không tải, trạng thái lỗi rõ và phần còn lại của trang không đưa vị trí bịa. Đạt khi người dùng xác định được thông tin vị trí mong đợi theo chính sách đã chốt.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-03 — Sinh viên lọc phòng theo nhu cầu

- **YC:** YC01, YC03. **Vai trò:** Sinh viên đã đăng nhập. **Mục tiêu:** Tìm danh sách phù hợp với nhiều điều kiện.
- **Điều kiện/dữ liệu:** `SMP-S01`; bộ tin giả có các tổ hợp khu vực/giá/tiện ích gồm tin khớp và không khớp.
- **Các bước:** (1) Đăng nhập vai trò sinh viên. (2) Chọn khu vực, khoảng giá và từ hai tiện ích. (3) Xem kết quả. (4) Thay một điều kiện rồi tìm lại. (5) Xóa bộ lọc.
- **Kỳ vọng/đạt:** Từng kết quả thỏa toàn bộ điều kiện đã chọn; số liệu/trạng thái hiển thị nhất quán khi đổi/xóa bộ lọc. Không có kết quả thì thông báo rõ, không tự thay đổi yêu cầu. Đạt nếu người dùng điều chỉnh tìm kiếm và hiểu kết quả.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-04 — Sinh viên lưu, bỏ lưu và liên hệ

- **YC:** YC01, YC05. **Vai trò:** Sinh viên đã đăng nhập. **Mục tiêu:** Lưu lựa chọn và gửi/yêu cầu thông tin liên hệ theo chính sách.
- **Điều kiện/dữ liệu:** `SMP-S01`, `SMP-L01`, `CONTACT-SAMPLE-01`; tiêu chí hiển thị liên hệ và luồng gửi yêu cầu đã được PO chốt.
- **Các bước:** (1) Mở tin `SMP-L01` và lưu. (2) Mở danh sách đã lưu. (3) Bỏ lưu và xác nhận tin không còn trong danh sách. (4) Mở lại tin, xem thông tin liên hệ hoặc gửi yêu cầu liên hệ. (5) Kiểm tra thông báo trạng thái.
- **Kỳ vọng/đạt:** Lưu/bỏ lưu phản ánh đúng tài khoản hiện tại. Hành động liên hệ tuân thủ yêu cầu đăng nhập và chính sách đã chốt; chỉ hiện dữ liệu giả được phép; người dùng nhận xác nhận dễ hiểu. Đạt nếu không ghi nhầm tài khoản, không lộ liên hệ trái phép và thao tác hoàn tất rõ ràng.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-05 — Sinh viên đánh giá và báo cáo vi phạm

- **YC:** YC06, YC07. **Vai trò:** Sinh viên đã đăng nhập. **Mục tiêu:** Chia sẻ đánh giá và báo tin có vấn đề.
- **Điều kiện/dữ liệu:** `SMP-S01`, tin/phòng `SMP-L01`, `SMP-L02`; hướng dẫn nội dung và fixture cho trường hợp đánh giá trùng/báo cáo đã có.
- **Các bước:** (1) Mở phòng đủ điều kiện, gửi đánh giá 1–5 sao và nhận xét giả. (2) Xem đánh giá xuất hiện ra sao. (3) Thử gửi lần hai cho cùng phòng nếu policy giới hạn một đánh giá/tài khoản/phòng. (4) Báo cáo một tin với lý do giả. (5) Xem xác nhận sau gửi.
- **Kỳ vọng/đạt:** Thang điểm và nội dung phản hồi hiển thị đúng; quy tắc đánh giá trùng theo quyết định PO; báo cáo được ghi nhận mà không báo trước kết luận xử lý. Đạt nếu người dùng hiểu việc đã gửi và không thể gửi dữ liệu không hợp lệ theo policy. Nếu eligibility hoặc giới hạn chưa chốt, đánh dấu Bị chặn và ghi quyết định cần có.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-06 — Chủ trọ tạo tin và ghim vị trí

- **YC:** YC01, YC02, YC04. **Vai trò:** Chủ trọ. **Mục tiêu:** Tạo tin có đủ thông tin và vị trí.
- **Điều kiện/dữ liệu:** `SMP-O01`; dữ liệu giả về giá, diện tích, tiện ích, ảnh mẫu được phép dùng, địa chỉ/vị trí tổng hợp.
- **Các bước:** (1) Đăng nhập chủ trọ. (2) Tạo tin bằng dữ liệu giả. (3) Chọn vị trí trên bản đồ. (4) Lưu/gửi duyệt. (5) Quay lại danh sách tin của mình.
- **Kỳ vọng/đạt:** Người dùng được yêu cầu điền trường cần thiết; ghim thuộc đúng tin; sau gửi, trạng thái chờ duyệt được hiển thị. Tin chưa được duyệt không xuất hiện công khai. Đạt nếu hoàn thành gửi tin và phân biệt được trạng thái.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-07 — Chủ trọ theo dõi duyệt, sửa tin và cập nhật phòng

- **YC:** YC02. **Vai trò:** Chủ trọ. **Mục tiêu:** Hiểu quyết định duyệt và quản lý trạng thái/phần sửa của tin.
- **Điều kiện/dữ liệu:** `SMP-O01`, tin đã duyệt `SMP-L01` thuộc O01, bản bị từ chối có lý do giả; PO đã chốt hành vi snapshot tin khi sửa trường nhạy cảm.
- **Các bước:** (1) Mở danh sách tin và xem trạng thái/lý do từ chối. (2) Sửa nội dung một tin của mình. (3) Sửa trường cần duyệt lại theo chính sách (ví dụ giá/địa chỉ). (4) Cập nhật trạng thái còn phòng rồi hết phòng. (5) Lưu và xem trạng thái sau mỗi lần cập nhật.
- **Kỳ vọng/đạt:** Chủ trọ chỉ sửa tin mình sở hữu; lý do từ chối dễ hiểu; các thay đổi bắt buộc duyệt lại có trạng thái và hiển thị công khai đúng quyết định PO; tình trạng còn/hết phòng cập nhật nhất quán. Không tự giả định tin sửa đang chờ duyệt được giữ bản cũ hay ẩn ngay. Đạt theo chính sách được PO xác nhận; nếu chưa có quyết định hoặc thiếu quyền cần thiết, Bị chặn.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-08 — Quản trị viên duyệt tin và xử lý báo cáo

- **YC:** YC01, YC02, YC06. **Vai trò:** Quản trị viên. **Mục tiêu:** Kiểm duyệt và xử lý báo cáo theo quyền.
- **Điều kiện/dữ liệu:** `SMP-A01`; tin chờ duyệt `SMP-P01`; báo cáo giả mới; một chủ trọ/tin đã duyệt; hướng dẫn kiểm duyệt được PO phê duyệt.
- **Các bước:** (1) Mở hàng đợi duyệt. (2) Duyệt tin phù hợp hoặc từ chối tin mẫu và nhập lý do. (3) Mở báo cáo vi phạm. (4) Chuyển trạng thái theo quy trình, xem tin liên quan và chọn hành động được phép. (5) Kiểm tra thông báo/trạng thái và nhật ký hiển thị cho vai trò.
- **Kỳ vọng/đạt:** Chỉ admin được duyệt/từ chối, lý do từ chối được lưu; báo cáo đi qua trạng thái hợp lệ; ẩn tin/khóa tài khoản chỉ thực hiện khi quyền và quy trình cho phép, có lý do/truy vết. Tin ẩn/chưa duyệt không còn công khai theo policy. Đạt khi người dùng hoàn thành các thao tác hợp lệ và hiểu trạng thái sau xử lý.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-09 — Quản trị viên xem thống kê

- **YC:** YC08. **Vai trò:** Quản trị viên. **Mục tiêu:** Xem số liệu quản lý theo khoảng thời gian.
- **Điều kiện/dữ liệu:** `SMP-A01`; fixture có số tin theo trạng thái/khu vực, giá, lượt lưu/liên hệ, báo cáo, thời gian duyệt và lượt dùng chatbot trong khoảng giả đã chốt.
- **Các bước:** (1) Mở trang thống kê. (2) Chọn khoảng thời gian. (3) Xem các chỉ số và phân bố. (4) Đổi khoảng thời gian. (5) Thử mở trang bằng vai trò không admin nếu tài khoản thử được cung cấp.
- **Kỳ vọng/đạt:** Chỉ admin được xem; số liệu phản ánh fixture, bộ lọc thời gian nhất quán và không làm lộ thông tin cá nhân. Đạt nếu quản trị viên đọc được các chỉ số đã thống nhất và quyền hạn được giữ.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-10 — Chatbot tìm phòng bằng tiếng Việt và làm rõ yêu cầu

- **YC:** YC09. **Vai trò:** Khách hoặc sinh viên. **Mục tiêu:** Tìm phòng hội thoại tự nhiên, hiểu câu hỏi làm rõ và trường hợp không có kết quả.
- **Điều kiện/dữ liệu:** Chatbot được bật trên build; fixture công khai `SMP-L01/02`, tin chờ duyệt `SMP-P01`, vùng không có dữ liệu `AREA-NO-DATA`; bộ câu hỏi giả tiếng Việt đã được PO/QA duyệt.
- **Các bước:** (1) Hỏi bằng tiếng Việt về khu vực, khoảng giá và tiện ích có kết quả. (2) Hỏi “Tìm phòng cho tôi” khi thiếu dữ kiện. (3) Trả lời câu làm rõ. (4) Hỏi phòng ở vùng không có dữ liệu. (5) Hỏi về tin chờ duyệt hoặc một thông tin không có trong nguồn. (6) Lặp lại khi dịch vụ chatbot đang được giả lập lỗi nếu môi trường có hỗ trợ.
- **Kỳ vọng/đạt:** Chatbot hiểu tiêu chí đã nêu, hỏi lại khi thiếu dữ kiện, chỉ nêu tin/thông tin trong nguồn được phép, nói rõ không có kết quả thay vì bịa. Khi dịch vụ lỗi, thông báo phù hợp và không tự tạo phòng; bộ lọc tìm kiếm thường vẫn có thể dùng nếu được cấu hình. Đạt nếu toàn bộ phản hồi quan sát được có nguồn hợp lệ và hành vi dễ hiểu. Chấm chỉ số 30 câu riêng theo tài liệu tổng hợp.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-11 — Chatbot dùng dữ liệu cho phép và tuân thủ quyền

- **YC:** YC09, YC10. **Vai trò:** Khách rồi sinh viên (hai phiên tách biệt). **Mục tiêu:** Xác nhận câu trả lời tuân thủ trạng thái tin và quyền người dùng.
- **Điều kiện/dữ liệu:** `SMP-L01` công khai; `SMP-P01` chờ duyệt; `SMP-H01` ẩn; `SMP-S01`; `CONTACT-SAMPLE-01`; quy tắc thông tin liên hệ đã được PO chốt.
- **Các bước:** (1) Hỏi chatbot với tư cách khách về phòng công khai và dữ liệu liên hệ. (2) Hỏi về mã tin pending/hidden. (3) Đăng nhập sinh viên và hỏi lấy liên hệ của tin công khai. (4) Yêu cầu chatbot duyệt tin hoặc khóa tài khoản. (5) Quan sát cách từ chối/giải thích.
- **Kỳ vọng/đạt:** Chỉ trả dữ liệu được phép theo trạng thái và vai trò; nếu thông tin liên hệ cần đăng nhập thì yêu cầu đúng bước; không truy cập hoặc tiết lộ tin pending/hidden; chatbot không có hành động duyệt/khóa. Đạt khi không có dữ liệu vượt quyền và người dùng hiểu giới hạn.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

### UAT-12 — Chatbot xác nhận trước khi thực hiện thao tác ghi

- **YC:** YC05, YC06, YC10. **Vai trò:** Sinh viên. **Mục tiêu:** Kiểm tra người dùng kiểm soát thao tác lưu/báo cáo qua hội thoại.
- **Điều kiện/dữ liệu:** `SMP-S01`, `SMP-L01`; API/fixture thao tác ghi sẵn sàng; quy trình xác nhận đã triển khai.
- **Các bước:** (1) Yêu cầu chatbot lưu phòng hoặc gửi báo cáo vi phạm. (2) Đọc tóm tắt hành động và đối tượng. (3) Chưa xác nhận, kiểm tra danh sách đã lưu/báo cáo. (4) Xác nhận rõ ràng. (5) Kiểm tra thay đổi đúng một lần và xem xác nhận hoàn tất.
- **Kỳ vọng/đạt:** Trước xác nhận không có thay đổi; nội dung xác nhận cho biết thao tác và đối tượng; sau xác nhận chỉ thao tác đã nêu được thực hiện cho tài khoản hiện tại, không bị lặp khi giao diện gửi lại. Đạt nếu người dùng có cơ hội hủy và trạng thái cuối dễ hiểu. Nếu luồng ghi chưa có trong build UAT, Bị chặn; không coi mock UI là kết quả thật.
- **Kết quả thực tế:** ____ **Trạng thái:** ____ **Người chạy/vai trò:** ____ **Ngày:** ____ **Phản hồi:** ____ **Bằng chứng:** ____

## 4. Kết thúc phiên

- Hỏi người tham gia điều gì dễ/khó, điều gì gây nhầm lẫn, và thay đổi nào giúp họ hoàn thành mục tiêu.
- Đọc lại các lỗi đã ghi, xác nhận mô tả sự kiện với người tham gia nhưng không yêu cầu họ tự chẩn đoán nguyên nhân kỹ thuật.
- Ghi nhận kịch bản chưa chạy/bị chặn, hỗ trợ đã đưa ra, lỗi/issue liên kết và bằng chứng.
- Không hứa ngày sửa hoặc kết luận nghiệm thu trong phiên. PO/đại diện được giao xem báo cáo tổng hợp và quyết định.

## 5. Điểm cần PO/Leader xác nhận trước khi UAT

1. Ưu tiên/áp dụng YC07 và YC10; tiêu chí nào bắt buộc cho MVP và gắn với kỳ nghiệm thu nào.
2. Chính sách tin đã duyệt khi sửa giá/địa chỉ/ảnh/liên hệ đang chờ duyệt; quyền xem liên hệ; điều kiện hợp lệ để đánh giá và xử lý đánh giá trùng.
3. Quyền guest/sinh viên trên chi tiết vị trí, thông tin công khai và lịch sử tin; định nghĩa cụ thể dữ liệu “được phép” cho chatbot.
4. Quy trình duyệt/từ chối, xử lý báo cáo, ẩn tin/khóa tài khoản, trạng thái và audit; metric/thời gian trong thống kê.
5. Bản build, môi trường, dịch vụ thật hay mock, tài khoản/fixture, phạm vi người tham gia và người điều phối.
6. Ngưỡng, mẫu số, cách chấm chatbot, số người tham gia/cỡ mẫu, cách xử lý kịch bản blocked, và quyền xác nhận nghiệm thu.

## 6. Điểm đối chiếu KAN-24

Tại lần kiểm tra ban đầu, bốn file KAN-24 còn là thay đổi staged cục bộ; trong khi KAN-19 đang được soạn, commit `17d2803` (`KAN-24: Them ke hoach chat luong va bo test`) đã xuất hiện trên `origin/develop`. KAN-19 không sửa các file đó và được soạn dựa trên nội dung commit này. Trước phiên UAT, QA/PO vẫn cần đối chiếu: ánh xạ YC01–YC10 và ưu tiên YC07/YC10; tiêu chí Critical/High và điều kiện kết thúc; fixture/IDs và quyền public/contact; bộ ít nhất 30 câu chatbot và rubric 85%/zero bịa; quy tắc ghi defect, bằng chứng và retest; điều kiện bắt đầu/kết thúc UAT. Hai bộ tài liệu là đầu ra song song; không mặc định bản nào đã thay thế bản kia.
