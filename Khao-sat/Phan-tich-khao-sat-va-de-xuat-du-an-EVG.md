# Phân tích khảo sát và đề xuất dự án AWS cho EVG

Ngày lập 03 tháng 10 năm 2026

## Đề xuất chính

Nhóm nên xây dựng **Hệ thống kiểm soát hồ sơ và xác nhận trước thi công**, thử nghiệm tại một công trình với 2–4 người. Hệ thống tập trung vào việc đối chiếu tài liệu, xử lý điểm chưa thống nhất, duyệt một bộ hồ sơ xác định và ghi nhận người phụ trách thi công đã nhận đúng bộ hồ sơ đó. AI hỗ trợ tổng hợp kết quả và, nếu dữ liệu phù hợp, đề xuất thông tin trích xuất để người dùng xác nhận.

Phạm vi này đáp ứng trực tiếp ưu tiên quản lý hồ sơ thiết kế, bản vẽ và công việc công trường ở câu 15. Người dùng đã xác nhận dự án kéo dài **hơn hai tháng một chút** và phải dùng **ít nhất ba dịch vụ AWS**. Kế hoạch tạm tính **9–10 tuần**, sẽ điều chỉnh theo ngày nộp thực tế. Nhóm 4 người có thể làm phiên bản thử nghiệm có quy trình đầy đủ, AI hỗ trợ có đánh giá và dùng thử với công ty nếu đã biết lập trình web, dành khoảng 15–20 giờ mỗi người mỗi tuần, có hồ sơ mẫu và người xác nhận nghiệp vụ ngay giai đoạn đầu. Đây là ước lượng kế hoạch, chưa phải cam kết tiến độ hoặc độ chính xác.

Đề xuất dùng bảy dịch vụ chính: Amplify Hosting, Cognito, API Gateway, Lambda, S3, DynamoDB và Bedrock. SQS phục vụ tác vụ nền nếu cần; CloudWatch và Budgets hỗ trợ vận hành. Như vậy đáp ứng yêu cầu tối thiểu ba dịch vụ bằng các thành phần có nhiệm vụ thực tế.

Nguồn chính là [câu trả lời khảo sát](C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/Cau-tra-loi-khao-sat.txt), đối chiếu với [biểu mẫu đã điền](C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/Khao-sat-da-dien.html). Các câu trả lời văn bản có nội dung trong HTML đã được kiểm tra khớp với bản TXT. Báo cáo phản ánh một người trả lời; chưa có phỏng vấn độc lập người thiết kế và chỉ huy công trường, chưa xem bộ hồ sơ kỹ thuật gốc hoặc bằng chứng thiệt hại.

## 1 Những gì khảo sát đã xác nhận

| Bằng chứng trong khảo sát | Ý nghĩa đối với dự án |
|---|---|
| EVG làm nhà xưởng, kho và công trình công nghiệp; có 3–5 công trình, mỗi công trình 3–9 tháng — câu 2–3 | Thiết kế dữ liệu phân biệt các công trình, hạng mục; chọn một công trình để thử thực tế trong đồ án. |
| Có khoảng 5–10 người văn phòng, dòng trả lời tiếp theo là 50–60 và 15–20 nhà thầu — câu 3 | Cần xác nhận 50–60 là nhân sự công trường và các số là toàn công ty hay một công trình; chưa suy rộng thành số người dùng hệ thống. |
| Chất lượng/sai sót và hồ sơ/giấy phép được đánh giá nghiêm trọng; họp chỉ ít ảnh hưởng — câu 7 | Công cụ tóm tắt họp không phải đề tài ưu tiên theo khảo sát này. |
| Ưu tiên 1 là thay đổi bản vẽ/phạm vi/khối lượng; ưu tiên 2 là giao việc; ưu tiên 3 là chi phí/công nợ — câu 8 | Dự án đầu tiên nên xử lý hồ sơ và công việc phát sinh từ hồ sơ. Quản lý tài chính đầy đủ để sau. |
| Bản vẽ thi công và hồ sơ xin phép có sai lệch kích thước, vị trí; người trả lời nêu khoảng một tháng điều chỉnh và hai lần xảy ra tình huống tương tự — câu 9–11 | Đây là tình huống thực tế phù hợp để xây kịch bản kiểm tra. Chưa xác nhận một tháng áp dụng cho một lần hay tổng các lần; không cộng thành hai tháng hoặc tự quy đổi ra tiền. |
| Thiếu kiểm tra, đối chiếu và xác nhận; bản vẽ đã đến mọi người từ sớm — câu 12–14 | Điểm cần giải quyết là chất lượng và trách nhiệm kiểm tra. Chưa có bằng chứng lỗi bắt nguồn từ không tìm được file hoặc dùng phiên bản cũ. |
| Hồ sơ đã được lưu chủ yếu trên NAS Synology — câu 21 | EVG đã số hóa việc lưu trữ ở mức nhất định. Nên bổ sung quy trình kiểm soát, tận dụng dữ liệu sẵn có. |
| Cần phân quyền theo phòng ban, Vũ được xem toàn bộ, phải lưu lịch sử — câu 17, 21 | Kiểm soát truy cập và truy vết là yêu cầu cốt lõi, bao gồm cả đầu ra AI và báo cáo xuất. |
| Sẵn sàng thử với 2–4 người; thời điểm, ngân sách chưa rõ; xuất và lấy lại dữ liệu là bắt buộc — câu 22–23 | Có điều kiện làm pilot nhỏ, nhưng phải chốt người tham gia, lịch và trách nhiệm duy trì. Xuất dữ liệu phải nằm trong MVP. |

**Suy luận từ bằng chứng:** rủi ro lớn nhất trong trường hợp được kể là một quyết định thi công được thực hiện khi bước đối chiếu chưa đủ chặt. Một kho file hoặc chatbot đơn thuần khó giải quyết đầy đủ việc này. Hệ thống cần ghi được đã kiểm tra điều gì, đối chiếu với tài liệu nào, kết quả ra sao, ai xử lý và ai cho phép chuyển bước.

Không dùng khảo sát này để kết luận lỗi cá nhân. Quy trình thực tế có thể còn các bước và bên tham gia chưa được mô tả.

## 2 So sánh các hướng giải quyết

| Phương án | Vấn đề giải quyết | Khả thi trong 9–10 tuần | Quyết định đề xuất |
|---|---|---|---|
| Chuẩn hóa checklist, cách đặt tên và phân công trên NAS hiện có | Giảm bỏ sót, làm rõ trách nhiệm | Cao, có thể bắt đầu ngay | Là bước nghiệp vụ nền tảng và phương án dự phòng nếu chưa có điều kiện dùng cloud. Chưa đủ thành một đồ án ứng dụng AWS hoàn chỉnh. |
| Hệ thống kiểm tra, xử lý sai khác, duyệt hồ sơ và giao việc liên quan | Sát ưu tiên 1–2, có thể thử lại tình huống đã xảy ra | Khá đến cao nếu khóa phạm vi | Chọn làm dự án chính. |
| Hồ sơ nhà cung cấp, yêu cầu mua và so sánh báo giá | Giảm khó khăn tìm nhà cung cấp và mua chậm ở câu 6 | Khá nếu giới hạn dữ liệu nhập tay | Giai đoạn tiếp theo. Hiện chưa có quy trình mẫu hoặc thước đo thiệt hại rõ bằng bài toán hồ sơ. |
| Ghi nhận ảnh hưởng chi phí và tiến độ của thay đổi | Liên kết ưu tiên hồ sơ với ưu tiên tài chính | Cao cho biểu mẫu có cấu trúc và người xác nhận | Đưa vào bản thử dưới dạng phiếu thay đổi gắn công việc, số ngày và chi phí ước lượng. Chưa làm kế toán, thanh toán và công nợ. |
| AI tự đọc mọi bản CAD, so hình học và xác nhận đúng giấy phép | Kỳ vọng tự động kiểm tra toàn diện | Thấp | Không đưa thành cam kết MVP. Cần dữ liệu, quy tắc và người đánh giá chuyên môn sâu hơn. |

Việc chuẩn hóa checklist cần làm ngay cả khi chọn hệ thống AWS. Công nghệ có thể bắt buộc hoàn thành các bước trong ứng dụng và lưu bằng chứng; không tự bảo đảm người dùng kiểm tra kỹ hoặc ngăn mọi hành động ngoài công trường.

## 3 Phạm vi MVP đề xuất

### Giới hạn thử nghiệm

- Một công trình; 2–4 người nội bộ; một quy trình kiểm tra trước thi công do EVG xác nhận.
- Chọn một hạng mục hoặc loại bộ hồ sơ thường gặp. Dự kiến xin 10–20 bộ hồ sơ mẫu hoặc số lượng tương đương có thể chuẩn bị, tách một phần làm bộ đánh giá không dùng để chỉnh prompt. Con số này là mục tiêu xin dữ liệu, không phải dữ liệu đã có.
- Dùng PDF xuất từ CAD để xem và dẫn nguồn. Chỉ cam kết trích xuất AI đối với tài liệu có chất lượng được xác nhận qua thử nghiệm. Chưa xử lý trực tiếp DWG, mô hình BIM hoặc mọi loại scan.
- Chỉ chép bộ hồ sơ được phép dùng từ NAS lên ứng dụng. Lưu tên/đường dẫn nguồn để truy vết; chưa đồng bộ hai chiều hoặc đưa toàn bộ NAS lên AWS.

### Chức năng bắt buộc

| Chức năng | Nội dung cần làm | Giá trị kiểm chứng được |
|---|---|---|
| Hồ sơ theo công trình và phiên bản | Mã tài liệu, loại tài liệu, phiên bản nghiệp vụ, ngày, người tải, bộ phận, file nguồn | Biết bộ đang xét duyệt gồm chính xác những file nào. |
| Checklist đối chiếu có bằng chứng | Mỗi mục có hai nguồn cần đối chiếu, số trang/ghi chú vị trí, kết quả, người kiểm tra | Giảm việc đánh dấu đã kiểm tra mà không có căn cứ. |
| Phiếu sai khác hoặc yêu cầu làm rõ | Mô tả, mức ưu tiên do người dùng chọn, người xử lý, hạn, trả lời và bằng chứng đóng | Sai khác không bị bỏ lại trong tin nhắn. |
| Duyệt và phát hành nội bộ | Chỉ duyệt bộ hồ sơ đã đủ kiểm tra, hết vấn đề ngăn phát hành và đúng phiên bản | Backend chặn chuyển bước không hợp lệ; duyệt luôn gắn với bộ file cụ thể. |
| Công việc và xác nhận tiếp nhận | Giao việc liên quan hồ sơ, người phụ trách mở bộ đã phát hành và xác nhận tiếp nhận | Biết công việc nào đang theo bộ hồ sơ nào, ai chưa nhận cập nhật. |
| Phân quyền, lịch sử và xuất dữ liệu | Quyền theo công trình/bộ phận/cấp thêm; lịch sử thay đổi, duyệt; xuất bản gốc và dữ liệu nghiệp vụ | Phù hợp yêu cầu bảo mật và lấy lại dữ liệu ở câu 17, 23. |
| AI soạn báo cáo kiểm tra | Tổng hợp checklist, điểm chưa xử lý, người phụ trách và nguồn từ dữ liệu được phép xem | Có chức năng AI hữu ích, dễ đánh giá, không phụ thuộc nhận diện hình học bản vẽ. |
| Đối chiếu PDF và ghi nhận thay đổi | Xem hai tài liệu cạnh nhau trên máy tính; chọn nguồn và số trang cho mỗi mục kiểm tra; phiếu thay đổi ghi công việc ảnh hưởng, số ngày và chi phí ước lượng có người xác nhận | Tập trung đúng ưu tiên bản vẽ, giao việc và một phần ảnh hưởng tài chính. |

Trên điện thoại, ưu tiên xem một tài liệu và chuyển giữa hai nguồn, xác nhận tiếp nhận và cập nhật trạng thái. Rà soát kỹ bản vẽ khổ lớn nên được thử trên máy tính; không ép mọi thao tác chuyên môn vào màn hình nhỏ.

Checklist phải được người có chuyên môn phía EVG xác nhận. Mã công trình, tên hạng mục, mã bản vẽ, lần sửa đổi và các thông số thể hiện rõ là ví dụ để thảo luận, không phải checklist kỹ thuật/pháp lý đầy đủ do nhóm tự đặt ra.

### Chức năng có điều kiện sau khi thử dữ liệu

1. AI đề xuất 5–10 trường thông tin cụ thể từ PDF, có nguồn để người dùng xác nhận trước khi đưa vào checklist. Chọn số trường sau khi xem mẫu; bắt đầu ít rồi mở rộng trên kết quả đo được.
2. Đánh dấu vùng trên trang PDF để lưu vị trí bằng chứng nếu thời gian cho phép; chưa xây trình chỉnh sửa CAD hoặc tự suy luận hình học.
3. Nhắc hạn qua email sau khi luồng thông báo trong ứng dụng hoạt động ổn định.
4. Màn hình tổng hợp việc chờ duyệt, sai khác còn mở và tác động dự kiến đã được xác nhận. Chưa tính tiến độ toàn công trình từ vài đầu việc hồ sơ.

Hoãn chatbot toàn công ty, OCR mọi định dạng, điều khiển giọng nói, tự tìm nhà cung cấp trên thị trường, dự báo giá, tài chính đầy đủ, chấm công, đồng bộ NAS, ứng dụng di động riêng và tối ưu toàn bộ tiến độ dự án.

## 4 Quy trình cụ thể và quy tắc khi thay đổi hồ sơ

Luồng nghiệp vụ đề xuất:

**Tạo bộ hồ sơ → Chỉ định người kiểm tra → Đối chiếu checklist → Ghi và xử lý sai khác → Duyệt đúng bộ phiên bản → Phát hành nội bộ → Người thi công xác nhận tiếp nhận.**

- Mỗi bộ gửi kiểm tra lưu danh sách tài liệu và phiên bản cố định. Khi thay một tài liệu trong bộ đang xét duyệt, các kết quả bị ảnh hưởng phải được xác nhận lại; không sao chép chữ ký duyệt cũ sang nội dung mới.
- Một bản nháp mới chưa tự trở thành bản thi công, cũng chưa tự vô hiệu toàn bộ công trường. Nếu bản đã phát hành bị thay thế hoặc bị người có thẩm quyền yêu cầu giữ lại, hệ thống đánh dấu các công việc liên quan cần đánh giá và xác nhận lại.
- Người kiểm tra không được chốt khi còn mục bắt buộc chưa kiểm tra, thiếu dẫn nguồn hoặc còn vấn đề được đánh dấu ngăn phát hành. Ngoại lệ thực tế phải có quy trình được EVG chấp thuận; MVP mặc định yêu cầu xử lý xong.
- Nếu thay đổi xảy ra đúng lúc duyệt, backend phải kiểm tra lại số phiên bản của bộ hồ sơ. Thao tác cũ bị từ chối, yêu cầu người dùng tải bản mới để kiểm tra.
- Hệ thống hiển thị riêng “Chưa kiểm tra”, “Đã đối chiếu”, “Có sai khác” và “Không đọc được/thiếu dữ liệu”. Không tìm thấy lỗi bằng AI không được đổi thành “Đã kiểm tra đạt”.
- Người dùng có quyền xem bản cũ vẫn có thể truy vết lịch sử, nhưng bản cũ phải được nhận diện rõ. File đã tải xuống hoặc in ra không thể bị ứng dụng thu hồi; cần thói quen kiểm tra mã phiên bản/bản phát hành trước thi công.

Các trạng thái này là quy trình kiểm soát nội bộ, không tự xác lập quyền pháp lý được thi công hoặc thay thế phê duyệt của chủ đầu tư/cơ quan có thẩm quyền.

## 5 Cách dùng AI có thể đánh giá trong thời gian đồ án

Ưu tiên AI tóm tắt các kết quả đã có: bộ hồ sơ nào chờ kiểm tra, sai khác nào chưa xử lý, ai chịu trách nhiệm, tài liệu nào là nguồn. Đầu ra phải có mã hồ sơ/phiếu và liên kết tới nguồn; người dùng kiểm tra trước khi sử dụng. Đây là chức năng AI tối thiểu ngay cả khi PDF thực tế không thuận lợi cho trích xuất.

Nếu mẫu hồ sơ phù hợp, mở rộng thành ba bước:

1. AI đề xuất trường thông tin cùng tên file, phiên bản, trang và trích đoạn bằng chứng. Những trường không rõ phải để trống hoặc yêu cầu xem lại.
2. Người có chuyên môn xác nhận trường nào đang so sánh cùng một đối tượng, cùng đơn vị và đúng ngữ cảnh. Quy tắc số học/so sánh chạy bằng mã chương trình sau xác nhận. Dung sai phải do EVG cung cấp.
3. AI soạn bản tổng hợp các chênh lệch đã ghi nhận; con người quyết định chấp nhận, sửa đổi hoặc yêu cầu làm rõ.

Ví dụ minh họa, không phải dữ liệu EVG: một thông số có nhãn và ngữ cảnh tương ứng ghi 24.000 mm ở tài liệu A và 25.000 mm ở tài liệu B. Hệ thống giúp đưa hai nguồn ra để người dùng xác nhận và tạo phiếu xử lý. Không suy ra kích thước chỉ từ tỷ lệ ảnh hay tự kết luận tính hợp pháp của công trình.

AWS hiện không liệt kê tiếng Việt trong các ngôn ngữ nhận dạng văn bản của Textract. Không nên thiết kế dự án với giả định Textract giải quyết sẵn OCR hồ sơ tiếng Việt. Xác minh chất lượng trên mẫu, ưu tiên PDF có lớp văn bản; nếu cần mô hình đa phương thức trên Bedrock, phải thử và xác nhận model/region có quyền sử dụng trước. [Giới hạn Textract](https://docs.aws.amazon.com/textract/latest/dg/limits-document.html)

Trong hai tuần đầu, dùng bộ mẫu do EVG kiểm tra để đánh giá khả năng trích thông tin và dẫn nguồn. Chốt quyết định cuối tuần 2: nếu trích xuất không đạt mức chấp nhận do EVG thống nhất, giữ AI tóm tắt dữ liệu đã xác nhận làm chức năng chính; phần trích xuất còn lại là thử nghiệm có giới hạn. Dành tuần 5–6 cải thiện và đánh giá trên bộ mẫu tách riêng, không để thử nghiệm AI làm trễ quy trình cốt lõi.

Đánh giá riêng: số trường trích đúng, trường thiếu/sai, cảnh báo đúng, cảnh báo sai và sai khác bị bỏ sót trên bộ mẫu. Nếu thêm lỗi có chủ đích để kiểm thử, phải ghi rõ đó là dữ liệu mô phỏng; không dùng kết quả trên bộ mẫu nhỏ để quảng bá bảo đảm không còn sai sót.

## 6 Kiến trúc AWS tối giản

```mermaid
flowchart TD
    U[Người dùng trên điện thoại hoặc máy tính] --> WEB[Web trên Amplify Hosting]
    WEB --> AUTH[Cognito đăng nhập]
    WEB --> API[API Gateway và Lambda]
    AUTH -. Xác thực .-> API
    API --> DB[DynamoDB dữ liệu nghiệp vụ và phân quyền]
    API --> FILE[S3 riêng tư và bật Versioning]
    API --> Q[SQS và hàng đợi lỗi]
    Q --> JOB[Lambda xử lý tác vụ AI]
    JOB --> AI[Amazon Bedrock]
    JOB --> DB
    FILE -. File được chọn và được phép .-> JOB
```

| Thành phần | Cách dùng trong MVP |
|---|---|
| Web responsive trên Amplify Hosting | Giao diện tiếng Việt; trang hồ sơ, kiểm tra, phiếu xử lý và việc cần làm. Dùng frontend framework mà nhóm đã biết. |
| Cognito | Tài khoản và đăng nhập. Quyền xem/sửa/duyệt từng hồ sơ vẫn phải được backend kiểm tra; đăng nhập thành công chưa có nghĩa được xem mọi tài liệu. |
| API Gateway và Lambda | API nghiệp vụ, kiểm tra quyền, kiểm tra chuyển trạng thái, cấp đường dẫn file có hạn. |
| S3 riêng tư, bật Versioning | File gốc, từng phiên bản, báo cáo xuất. Phân biệt phiên bản đối tượng S3 và phiên bản nghiệp vụ của bản vẽ. |
| DynamoDB on demand | Công trình, hồ sơ, checklist, phiếu sai khác, công việc, quyết định duyệt, quyền truy cập và sự kiện nghiệp vụ. Dùng thao tác có điều kiện/transaction ở bước chuyển trạng thái quan trọng. |
| SQS và Lambda worker | Bổ sung khi xử lý PDF/AI mất thời gian: tách tác vụ khỏi lần bấm của người dùng; trạng thái chờ/đang xử lý/thành công/thất bại, thử lại có giới hạn và mã tác vụ chống tạo kết quả trùng. |
| Bedrock | Tóm tắt hoặc trích thông tin từ nội dung được phép dùng. Chưa cần kho vector hoặc chatbot tìm kiếm toàn bộ hồ sơ công ty. |
| CloudWatch, IAM, Budgets | Theo dõi lỗi và tác vụ, quyền dịch vụ tối thiểu, theo dõi chi phí. IaC bằng SAM/CDK hoặc công cụ nhóm đã biết; chỉ chọn một bộ công cụ. |

S3 Versioning hỗ trợ giữ và khôi phục các bản đối tượng khi bị ghi đè hoặc xóa thông thường; không phải quy trình duyệt, không thay thế nhật ký nghiệp vụ hay chính sách sao lưu. Mỗi phiên bản vẫn làm tăng dung lượng tính phí. [Tài liệu S3 Versioning](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)

DynamoDB hỗ trợ transaction cập nhật nhiều bản ghi theo cách toàn bộ thành công hoặc toàn bộ thất bại. Dùng tính năng này để gắn quyết định duyệt với đúng trạng thái bộ hồ sơ và sự kiện nghiệp vụ tương ứng. [Tài liệu transaction](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transactions.html)

Kiến trúc có bảy dịch vụ chính đã nêu, đáp ứng yêu cầu ít nhất ba dịch vụ. Chưa cần EKS, cụm microservices, NAT Gateway, kho vector luôn chạy hoặc fine-tuning model cho pilot này. Nếu có thêm tiêu chí chấm điểm về dịch vụ cụ thể, xem xét điều chỉnh sau khi đối chiếu nhiệm vụ thực tế của dịch vụ đó.

## 7 Phân quyền và tích hợp với cách làm hiện tại

Thiết kế quyền dựa trên vai trò, công trình, bộ phận và cấp quyền bổ sung; không viết cứng tên cá nhân trong mã nguồn.

| Vai trò dự kiến | Quyền và điểm cần xác nhận |
|---|---|
| Người quản lý dữ liệu, hiện được mô tả là Vũ | Quản lý quyền truy cập và xem toàn bộ theo khảo sát. Quyền duyệt kỹ thuật cần xác nhận riêng; không tự suy ra từ quyền quản trị dữ liệu. |
| Người chuẩn bị hồ sơ | Tải tài liệu và tạo yêu cầu kiểm tra trong phạm vi được giao. Xác nhận Nguyên có thuộc nhóm này ở pilot hay không. |
| Người kiểm tra/duyệt | Được phân công theo bộ hồ sơ; ghi kết quả và quyết định trong thẩm quyền. Ưu tiên người chuẩn bị và người duyệt khác nhau nếu nhân sự cho phép. |
| Người phụ trách thi công/người xem | Chỉ xem bộ được chia sẻ, nhận công việc và xác nhận tiếp nhận. Chưa mặc định toàn công ty được xem tất cả. |

- Xác nhận lại câu 17: “người còn lại chỉ xem” là một loại vai trò, không đồng nghĩa cấp quyền xem chéo mọi phòng ban.
- API phải kiểm tra quyền cho danh sách, chi tiết, tải file, kết quả AI, lịch sử và xuất dữ liệu. Không chỉ ẩn nút trên giao diện.
- Worker AI phải kiểm tra lại quyền khi xử lý; kết quả kế thừa giới hạn truy cập của các nguồn. Khi nguồn hoặc quyền đổi, kiểm tra lại trước khi cho xem/tải kết quả. Không đưa tài liệu ngoài quyền vào prompt rồi trông chờ model giữ bí mật.
- Presigned URL của S3 là đường dẫn cấp quyền theo thời hạn; người có đường dẫn có thể sử dụng nó trong khoảng hiệu lực. Dùng thời hạn ngắn sau khi kiểm tra quyền; thu hồi quyền ứng dụng không tự thu hồi file đã tải hoặc mọi đường dẫn đã cấp. [Tài liệu presigned URL](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)
- File trong NAS tiếp tục là nguồn hiện có. Với bộ đã nhập để kiểm tra trên ứng dụng, thay đổi liên quan phải được đưa vào phiên bản mới trong ứng dụng; không sửa âm thầm trên NAS rồi vẫn dùng quyết định duyệt cũ.
- Chốt ai cho phép chép tài liệu mẫu lên AWS và tài liệu nào được đưa qua AI. Việc đã lưu trên NAS không tự là sự cho phép chuyển dữ liệu lên cloud.
- Log ứng dụng ghi người thao tác, thời điểm, đối tượng, trạng thái trước/sau, phiên bản và lý do. CloudWatch log hoặc CloudTrail không tự thay thế lịch sử kiểm tra và phê duyệt nghiệp vụ.
- Giữ file gốc và các bản phát hành, có backup dữ liệu nghiệp vụ, thử phục hồi một lần. Gói xuất gồm file, danh mục phiên bản, checklist, phiếu xử lý, duyệt và lịch sử dưới dạng phổ thông như JSON/CSV; người xuất chỉ được nhận dữ liệu trong quyền.

AWS bảo vệ hạ tầng, còn nhóm vẫn phải cấu hình và kiểm soát dữ liệu, quyền và cách sử dụng dịch vụ. Không hứa “bảo mật tuyệt đối”. [Bảo vệ dữ liệu trong Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html)

## 8 Kế hoạch chín đến mười tuần

| Tuần | Công việc chính | Điều kiện kết thúc giai đoạn |
|---|---|---|
| 1–2 | Phỏng vấn người thực hiện, xem hồ sơ; chốt checklist và quyền; dựng bản khung AWS; thử AI và mẫu màn hình đối chiếu | Đăng nhập và tải/xem một file có phân quyền; quy trình được xác nhận; cuối tuần 2 quyết định phạm vi trích xuất AI. |
| 3–4 | Phiên bản, bộ hồ sơ, checklist, phiếu sai khác, xem PDF và duyệt | Chạy xuyên suốt hồ sơ sai → xử lý → duyệt trên AWS; API chặn thiếu bước và dữ liệu đã thay đổi. |
| 5–6 | Trích xuất có điều kiện và tóm tắt AI; công việc/tiếp nhận; phiếu thay đổi và ảnh hưởng; màn hình tổng hợp nhỏ | Hoàn chỉnh luồng demo; có kết quả AI trên bộ mẫu tách riêng; không thêm phân hệ lớn sau tuần 6. |
| 7 | Hoàn thiện quyền truy cập, lịch sử, xuất/backup và lỗi tác vụ nền; kiểm thử chấp nhận, chuẩn bị dữ liệu pilot | Có phiên bản đủ điều kiện dùng thử, hướng dẫn ngắn và thử phục hồi thành công. Các kiểm soát đã xây từ đầu, tuần này là kiểm tra tổng thể. |
| 8–9 | Thử với 2–4 người; ghi thời gian thao tác/chờ, lỗi và mức sử dụng; sửa vấn đề chính; hoàn thiện hồ sơ đồ án | Có kết quả thử nghiệm và giới hạn được ghi rõ; chạy được demo lặp lại, có hướng dẫn triển khai và bàn giao. |
| 10 nếu lịch cho phép | Dự phòng sửa lỗi, diễn tập bảo vệ và bàn giao | Dự án phải có thể trình bày từ cuối tuần 9; tuần 10 không dùng để thêm tính năng lớn. |

Ước lượng năng lực thời gian: khoảng 540–800 giờ của cả nhóm nếu mỗi người dành 15–20 giờ/tuần trong 9–10 tuần. Đây là quỹ thời gian giả định, không phải ước tính công việc đã đo. Dành ít nhất khoảng 20% quỹ thời gian cho tích hợp, kiểm thử và sửa lỗi; lên lịch riêng 1–2 tuần dùng thử. Phạm vi chỉ chắc hơn sau khi kiểm tra mức sẵn sàng của nhóm và hồ sơ mẫu.

| Thành viên | Trách nhiệm chính | Phần cùng kiểm thử |
|---|---|---|
| Frontend | Giao diện điện thoại, xem hồ sơ và dẫn trang, checklist, phiếu xử lý | Luồng người dùng và thời gian thao tác |
| Backend | Dữ liệu, trạng thái, duyệt đúng phiên bản, công việc, xuất | Quy tắc nghiệp vụ, thay đổi đồng thời, quyền truy cập |
| Security và DevOps | IaC, đăng nhập, IAM/S3, CI/CD, log, chi phí, backup | Truy cập trái quyền, phục hồi và triển khai lại |
| AI và Data | Chuẩn hóa dữ liệu mẫu, Bedrock, dẫn nguồn, đánh giá AI, tác vụ bất đồng bộ | Sai thông tin, thiếu nguồn, thất bại AI và phương án nhập tay |

Tích hợp hằng ngày; không chờ đến tuần cuối mới ghép bốn phần. Nếu chậm, cắt đánh dấu vùng PDF, email và màn hình thống kê mở rộng trước; giảm số trường AI trích xuất hoặc quay về tóm tắt nếu chất lượng không đạt. Giữ quy trình duyệt, quyền truy cập, xuất dữ liệu và thời gian thử nghiệm.

## 9 Tiêu chí nghiệm thu đề xuất

Các tiêu chí dưới đây cần thống nhất với EVG trước khi dùng thử. Chưa có kết quả thử nghiệm để khẳng định đã đạt.

1. Trong bộ kiểm thử, 100% trường hợp thiếu mục kiểm tra bắt buộc hoặc còn vấn đề ngăn phát hành bị API từ chối duyệt. Chỉ tiêu này nói về các tình huống đã kiểm thử, không bảo đảm mọi sai sót thi công đều được phát hiện.
2. Từng quyết định duyệt truy ra đúng phiên bản các file, người duyệt, thời điểm và bằng chứng đối chiếu. Sửa hồ sơ sau khi kiểm tra không được tái sử dụng kết quả duyệt cũ một cách âm thầm.
3. Các ca người dùng sai công trình/bộ phận không lấy được file, nội dung AI hoặc dữ liệu xuất ngoài quyền; có ca kiểm tra quyền đổi sau khi gửi tác vụ AI.
4. Người thi công thấy đúng bộ phát hành, biết bản nào bị thay thế và xác nhận tiếp nhận; các công việc liên quan hiện rõ khi cần đánh giá lại.
5. AI thất bại hoặc không đọc được tài liệu không làm mất hồ sơ và không đánh dấu đã kiểm tra đạt. Mọi thông tin trích xuất cần có nguồn hoặc trạng thái chưa xác minh.
6. Xuất được một bộ hồ sơ đầy đủ và phục hồi được dữ liệu thử nghiệm từ backup, có biên bản kiểm tra.
7. Đo thời gian thao tác và thời gian chờ riêng trên 5–10 bộ tương đương trước/sau nếu có đủ mẫu. Có thể đặt mục tiêu thăm dò giảm khoảng 20–30% thời gian thao tác mà không làm tăng lỗi bỏ sót; EVG quyết định mục tiêu sau khi có số gốc.

“Hiện mất một ngày” ở câu 16 chưa cho biết đó là một ngày công hay một ngày lịch, cho một file hay một bộ. “Không còn sai sót nào” là mong muốn chất lượng, chưa phải một chỉ tiêu có thể cam kết cho AI hoặc hệ thống trong thời gian đồ án. Không cắt bớt bước kiểm tra cần thiết chỉ để đạt tốc độ.

Khoảng hai tháng phát triển cũng không đủ chứng minh đã loại bỏ toàn bộ rủi ro trong công trình dài 3–9 tháng. Đo hiệu quả quy trình và kết quả kiểm thử trước, theo dõi tác động dài hạn sau pilot.

## 10 Chi phí và kiểm soát sử dụng

Chưa có ngân sách, dung lượng file, số trang hoặc model/region, vì vậy chưa thể đưa một mức hóa đơn AWS đáng tin cậy. Không mặc định Free Tier hoặc credit sẽ bao phủ các dịch vụ.

Để ước tính, nhóm có thể dùng cấu hình tải thử: một công trình, 4 tài khoản, 100 PDF trung bình 10 MB và 3 phiên bản/file, tương đương khoảng 3 GB file gốc có phiên bản; 200 lần gọi AI/tháng. Đây là giả định tính toán, không phải số liệu EVG. Log, bản xuất, backup, truyền dữ liệu và số trang/ảnh đưa vào AI cần cộng riêng.

Chi phí AI phụ thuộc model, loại đầu vào và lượng sử dụng. Đo token/lần xử lý trên tài liệu mẫu rồi tính theo đơn giá hiện hành; tài liệu ảnh không thể suy chi phí chỉ từ số trang. [Giá Bedrock](https://aws.amazon.com/bedrock/pricing/)

Biện pháp: dùng dịch vụ theo nhu cầu; giới hạn kích thước file, số trang và số lần gọi AI; không xử lý lại cùng phiên bản khi không cần; quy định thời gian giữ log; thiết lập ngân sách được nhóm chấp thuận. AWS Budgets có độ trễ, nên là cảnh báo và theo dõi, không phải công tắc bảo đảm hóa đơn không vượt trần. [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)

Với môi trường học tập, phải có hướng dẫn dừng tài nguyên khi kết thúc nhưng xuất và bảo toàn dữ liệu cần giữ trước. Không đưa dữ liệu thật vào tài khoản cá nhân thiếu người chịu trách nhiệm bàn giao.

## 11 Những câu hỏi cần chốt trước khi viết phần cốt lõi

1. Xin một bộ hồ sơ đã có sai khác và một bộ đã duyệt đúng, kèm tài liệu dùng làm chuẩn đối chiếu. “Giấy xin phép” trong câu 9 là đơn đề nghị, giấy phép đã cấp hay bộ hồ sơ được chấp thuận?
2. File thực tế là DWG, PDF có văn bản, scan hay ảnh? Ai có thể xuất PDF và đánh dấu trang/vị trí quan trọng?
3. Một checklist tối thiểu gồm những mục gì? Mỗi mục đối chiếu với nguồn nào; ai xác nhận dung sai và những trường hợp không được tiếp tục?
4. Ai chuẩn bị, ai kiểm tra và ai có thẩm quyền duyệt? Khi một người kiêm nhiều vai trò hoặc người duyệt vắng mặt thì xử lý thế nào?
5. Quyền xem của giám đốc, người công trường và phòng ban khác cụ thể ra sao? Vũ có thể phê duyệt dữ liệu nào được đưa lên AWS và qua AI?
6. “Một ngày kiểm tra” tính như thế nào? Chọn công trình, 2–4 người thử và lịch góp ý nào? IT support có thể nhận bàn giao không?
7. Ngoài yêu cầu đã xác nhận là ít nhất ba dịch vụ AWS, nhóm còn tiêu chí bắt buộc nào về AI hoặc cách triển khai? Ngày nộp chính xác, số giờ mỗi tuần, tài khoản/credit và giới hạn chi phí là gì?

Chưa có các câu trả lời này vẫn có thể dựng bản mẫu giao diện và demo bằng dữ liệu giả; chưa nên tuyên bố hệ thống đủ điều kiện dùng để quyết định thi công thật.

## 12 Kịch bản demo phù hợp đồ án

1. Người chuẩn bị tải một bộ PDF mẫu cho hạng mục A; bộ hồ sơ tham chiếu được chỉ định rõ.
2. Người kiểm tra đối chiếu một mục có chênh lệch được cài vào dữ liệu mô phỏng; nguồn và trang được lưu.
3. Hệ thống tạo phiếu xử lý và chặn phát hành khi phiếu còn mở.
4. Người có trách nhiệm sửa hoặc giải trình, nộp phiên bản mới. Người kiểm tra đánh giá lại; người duyệt phát hành đúng bộ mới.
5. Người phụ trách thi công đăng nhập trên điện thoại, mở bộ mới và xác nhận tiếp nhận. Bản cũ hiển thị trạng thái lịch sử/thay thế phù hợp.
6. AI soạn tóm tắt các kiểm tra và vấn đề còn lại, có dẫn nguồn. Thử một tài khoản thiếu quyền để chứng minh không lộ tài liệu.
7. Xuất gói hồ sơ, trình bày lịch sử và kết quả phục hồi đã kiểm thử.

Sản phẩm demo như vậy thể hiện được Frontend, Backend, AI, Security/DevOps và giá trị sử dụng rõ ràng. Giai đoạn tiếp theo chỉ mở rộng sang nhà cung cấp, giá và chi phí khi quy trình hồ sơ đã được người dùng chấp nhận.
