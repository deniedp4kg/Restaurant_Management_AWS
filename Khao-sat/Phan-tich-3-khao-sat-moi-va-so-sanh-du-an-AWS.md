# Phân tích ba khảo sát mới và lựa chọn dự án AWS

Ngày phân tích 06 tháng 10 năm 2026

## Kết luận lựa chọn

Trong ba file mới, **quản lý nguyên liệu và danh sách mua chung cho một quán ăn** là hướng cân bằng nhất giữa vấn đề cụ thể, quy trình có thể xây trong 9–10 tuần và khả năng đo kết quả. Điều kiện quyết định là người quản lý quán và người mua hàng đồng ý tham gia; người cha được mô tả là đầu bếp, chưa xác nhận có quyền quyết định mua hoặc triển khai công cụ.

**Trợ lý soạn phiếu bài tập từ tài liệu giáo viên chọn** phù hợp nếu nhóm muốn AI là phần nổi bật và tiếp cận được giáo viên để đánh giá chất lượng. Tuy nhiên phải xác minh tác vụ ưu tiên: khảo sát nói rõ khó dùng công nghệ, còn ví dụ gần nhất là lỗi mở file Word, chưa trực tiếp chứng minh cần một hệ thống tạo giáo án mới.

So với đề tài **EVG**, hai hướng trên có thể thuận lợi hơn về thử nghiệm nếu gia đình cho tiếp cận dữ liệu và dùng thử. EVG vẫn có bằng chứng hậu quả và ưu tiên nghiệp vụ mạnh nhất, nhưng khó hơn về tài liệu kỹ thuật, phân quyền và người duyệt. Chưa có căn cứ để loại EVG hoặc khẳng định một hướng mới chắc chắn tốt hơn khi chưa chốt dữ liệu và lịch dùng thử.

Ràng buộc đã xác nhận: nhóm 4 người, thời gian hơn hai tháng một chút, tạm lập kế hoạch 9–10 tuần, dùng ít nhất 3 dịch vụ AWS. Chưa có yêu cầu đã xác nhận rằng mọi đề tài phải dùng AI. Mỗi phương án dưới đây đứng độc lập; không đề xuất gộp thành ứng dụng quản lý mọi việc cho mọi gia đình.

## 1 Nguồn dữ liệu và giới hạn diễn giải

Đã đọc toàn bộ dữ liệu có nội dung trong ba workbook, gồm bốn sheet và sáu người trả lời. Không chỉnh sửa file khảo sát gốc.

| Nguồn | Phạm vi đã đọc | Người trả lời |
|---|---|---|
| [Khảo sát khó khăn hằng ngày](<C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/KHẢO SÁT KHÓ KHĂN TRONG CÔNG VIỆC HẰNG NGÀY VÀ NHU CẦU HỖ TRỢ (Câu trả lời).xlsx>) | `Câu trả lời biểu mẫu 1!A1:U3` | Dòng 2 là đầu bếp; dòng 3 là người nội trợ |
| [Khảo sát gia đình Dangerrak](C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/Khao_sat_bome_dangerrak.xlsx) | `Sheet1!A1:C24` | Cột B là người cha làm nông nghiệp/chăn nuôi; cột C là người mẹ làm giáo dục |
| [Khảo sát gia đình Nga](C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/khaosatbame_nga.xlsx) | `Mẹ!A1:P2` và `Ba!A1:J2` | Người mẹ nội trợ và kinh doanh bất động sản gia đình; người cha phụ trách xử lý vụ việc và các công việc liên quan |

Các lưu ý ảnh hưởng đến kết luận:

- File khảo sát hằng ngày có mức ảnh hưởng 1 và 2 ở I2:I3, mức lo ngại an toàn thông tin 1 ở K2:K3, nhưng không có nhãn thang đo trong workbook. Không diễn giải thành ít, nhiều, nghiêm trọng hoặc so sánh mức độ với khảo sát EVG.
- Mỗi trường hợp là lời kể của một người; chưa đại diện cho cả ngành. Các khảo sát dùng câu hỏi khác nhau nên không cộng thành điểm số định lượng chung.
- `Dangerrak!Sheet1!C10` chứa cả lời thuật lại và suy luận được người ghi chú rõ. Không dùng nhận xét của người ghi làm bằng chứng sách giáo khoa không đáng tin. Phát biểu về thay đổi chương trình hằng năm chưa được xác minh.
- `Dangerrak!Sheet1!C7` nêu trên 10 giờ làm việc mỗi ngày; không được coi toàn bộ số giờ đó là thời gian soạn bài.
- Người cha làm nông nghiệp trả lời không có khó khăn đáng kể tại B9; câu sau để trống không có nghĩa cần một hệ thống nông nghiệp.
- `Nga!Mẹ!K2` có câu trả lời khó hiểu, trong khi D2:E2 nói không vướng việc nhà. Cần hỏi lại, không tự sửa nghĩa.
- Chưa có ngân sách vận hành, biểu mẫu nghiệp vụ đầy đủ hoặc lịch dùng thử được xác nhận cho các hướng mới.

## 2 Đầu bếp tại quán ăn

### Bằng chứng và vấn đề cần giải quyết

Nguồn chính: `Câu trả lời biểu mẫu 1!B2:H2`, điều kiện sử dụng ở T2:U2.

Người cha kiểm tra nguyên liệu, chuẩn bị thực phẩm, nấu món và kiểm kê cuối ngày. Nguyên liệu được ghi trong sổ và tin nhắn nên khó biết còn bao nhiêu; có lúc đặt trùng hoặc phát hiện thiếu khi đang nấu. Người này muốn theo dõi nguyên liệu dễ hơn, cần người hướng dẫn và thích hướng dẫn trực tiếp.

**Suy luận cần kiểm chứng:** thông tin tồn thực tế và thông tin đã đặt mua đang tách rời. Nếu chỉ làm danh sách hàng hóa mà không biết ai đã mua/đặt, việc mua trùng có thể vẫn xảy ra. Cần quan sát một vòng kiểm kê → lên danh sách → mua → nhận hàng để xác nhận.

### Giải pháp nhẹ nên thử trước

Chuẩn hóa danh mục nguyên liệu và đơn vị; dùng một sổ hoặc bảng dùng chung cho tồn đã kiểm kê và hàng đã đặt; chỉ định người chốt mua. Thử trên 10–20 nguyên liệu thường dùng. Nếu cách này đã giải quyết ổn, phải xác định giá trị bổ sung của phần mềm trước khi xây.

### Dự án đề xuất

**Sổ nguyên liệu và điều phối mua hàng cho quán ăn nhỏ.**

Luồng chính: **Kiểm kê → Xem thiếu theo ngưỡng đã đặt → Tạo danh sách mua → Xác nhận đã đặt → Ghi nhận hàng thực nhận → Kiểm kê lại.**

Phạm vi MVP dự kiến: một quán, khoảng 20–30 nguyên liệu ưu tiên, 2–4 tài khoản cho các vai trò thực tế. Đây là phạm vi đề xuất, chưa phải quy mô đã xác nhận.

Chức năng bắt buộc:

1. Danh mục nguyên liệu, đơn vị chuẩn và mức tồn tối thiểu do quán đặt. Nếu mua theo bao/thùng/bó, chỉ quy đổi khi có hệ số được quán xác nhận; không tự đoán khối lượng.
2. Sổ nhập, xuất, hao hụt và điều chỉnh sau kiểm kê. Hiển thị lần kiểm kê/cập nhật cuối. Nếu chưa ghi nhận tiêu hao đầy đủ thì dùng nhãn “tồn đã ghi nhận”, không hứa tồn thời gian thực chính xác.
3. Danh sách mua có người phụ trách và trạng thái: đề xuất, đã xác nhận đặt, nhận một phần, nhận đủ, hủy. Đặt mua chưa làm tăng tồn; chỉ hàng đã nhận mới tăng tồn.
4. Cảnh báo nguyên liệu dưới ngưỡng và hiển thị lượng đã đặt nhưng chưa nhận để người mua xem trước khi đặt thêm. Không tự cấm mọi lần mua cùng nguyên liệu vì có thể là nhu cầu bổ sung hợp lệ.
5. Nhật ký sửa, phân quyền bếp/người mua/quản lý, báo cáo và xuất CSV. Giao diện điện thoại ưu tiên ba thao tác kiểm kê, nhận hàng, xem cần mua.

AI phù hợp: chuyển câu nhập ngắn thành đề xuất giao dịch, hoặc tóm tắt tình hình từ số liệu đã tính. Ví dụ “đã nhận 5 kg gạo” tạo bản nháp để người dùng kiểm tra nguyên liệu, đơn vị, số lượng và ngày; chỉ lưu sau xác nhận. Số tồn và tiền do chương trình tính, không giao LLM tính thay. Không tự gửi đơn mua hay chọn nhà cung cấp ngoài phạm vi được giao.

Hoãn POS, công thức món để tự trừ kho, cân IoT, dự báo nhu cầu bằng mô hình riêng, kết nối Grab/Shopee, tự mua hàng và quản lý nhiều chi nhánh.

### Kiểm thử và đo hiệu quả

- Kiểm tra ghi nhận trùng khi bấm nhiều lần hoặc mạng gửi lại; hai người cùng sửa; đổi đơn vị; nhận hàng một phần; hủy đơn; điều chỉnh kiểm kê có lý do.
- Đo thời gian kiểm kê và lập danh sách mua, tỷ lệ nguyên liệu được cập nhật, chênh lệch giữa số ghi nhận và kiểm kê trên nhóm hàng thử.
- Ghi các lần thiếu/mua trùng trước và trong pilot; không tự hứa giảm một tỷ lệ khi chưa có số gốc hoặc số lần đủ lớn.

Cần hỏi: ai có quyền quyết định mua; ai đang ghi số tiêu hao; có bao nhiêu nguyên liệu; đơn vị có thống nhất không; thiếu/mua trùng xảy ra bao nhiêu lần; ai có thể cho dùng thử tại quán.

## 3 Người nội trợ quản lý chi tiêu

### Bằng chứng và vấn đề cần giải quyết

Nguồn: `Câu trả lời biểu mẫu 1!B3:H3`, T3:U3.

Chi phí mua thực phẩm, đồ dùng và hóa đơn nằm ở nhiều nơi; cuối tháng khó nhớ đã chi vào việc gì. Người trả lời muốn ghi từng khoản để dễ kiểm kê, sẵn sàng dùng nếu đơn giản và muốn ứng dụng trên điện thoại.

Vấn đề chính là ghi nhận và tìm lại giao dịch. Chưa có bằng chứng cần dự báo tài chính, đầu tư, vay nợ hoặc một ứng dụng ngân hàng.

### Dự án đề xuất

**Sổ chi tiêu gia đình với nhập nhanh và xác nhận giao dịch.**

Luồng: **Nhập khoản chi → Kiểm tra số tiền/ngày/nhóm → Xác nhận → Xem tổng hợp và tìm lại.**

MVP cho một gia đình: ngày, số tiền, nội dung, danh mục, người nhập; bộ lọc; tổng theo tháng/nhóm; sửa và lịch sử; xuất CSV. Dùng tiền đồng và các danh mục dễ hiểu. Có thể thêm ảnh chứng từ nhưng giữ nhập tay làm đường đi đầy đủ.

AI đề xuất ngày/số tiền/danh mục từ câu nhập hoặc ảnh nếu thử đạt chất lượng. Luôn có màn hình xác nhận trước khi ghi sổ. Chống gửi trùng kỹ thuật và gợi ý giao dịch có vẻ trùng để người dùng quyết định; hai khoản cùng số tiền không đương nhiên là trùng. Nếu triển khai chuyển tiền giữa các ví, phải phân biệt với chi tiêu để tránh đếm hai lần; có thể hoãn ví trong MVP.

Giải pháp nhẹ là biểu mẫu ghi chi tiêu rất ngắn và một bảng tổng hợp dùng chung. Nếu người dùng vẫn không muốn ghi, cần giảm thao tác và chọn thời điểm ghi phù hợp trước khi thêm AI.

Hoãn đồng bộ ngân hàng, đọc SMS, lưu thông tin đăng nhập ngân hàng, thanh toán tự động, tư vấn đầu tư và dự báo dòng tiền. Không gộp với quản lý kho quán ăn: hai hệ thống có đối tượng, quy tắc và cách đo khác nhau.

Đo: thời gian nhập một khoản; tỷ lệ tự nhập được không cần trợ giúp; tổng tiền đối chiếu với bộ giao dịch được xác nhận; số bản ghi trùng/sai trong bộ thử; việc duy trì ghi chép 2 tuần.

Khả thi kỹ thuật cao và dễ demo. Giá trị khác biệt cần làm rõ vì chức năng khá phổ biến; trọng tâm nên là cách nhập phù hợp người dùng cụ thể và khả năng tự dùng lâu dài.

## 4 Người mẹ làm giáo dục

### Bằng chứng và vấn đề cần giải quyết

Nguồn: `Khao_sat_bome_dangerrak.xlsx`, `Sheet1!C9:C18` và C21:C24.

Người mẹ gặp thao tác lặp lại, khó dùng công nghệ và khó tìm tài liệu; đã dùng AI tạo câu hỏi nhưng còn tự soạn nhiều. Mong muốn rõ nhất là tiếp cận công nghệ dễ hiểu, giảm thao tác, có người hướng dẫn và miễn phí/chi phí thấp.

Cần phân biệt ba việc: kỹ năng dùng công cụ, tìm tài liệu phù hợp, và tạo nội dung. Ví dụ file Word không mở được chứng minh khó khăn hỗ trợ kỹ thuật, chưa đủ để kết luận cần AI soạn toàn bộ giáo án. Công cụ hiện tại được nói là đáp ứng phần lớn ở C17, trong khi C18 lại chọn chưa từng thử giải pháp; phải làm rõ phần còn thiếu.

### Giải pháp nhẹ nên thử trước

Quan sát một lần chuẩn bị bài, thống nhất thư mục tài liệu và mẫu đầu ra, hướng dẫn 3–5 thao tác thực tế. So sánh kết quả khi có hướng dẫn với cách hiện tại. Không coi trải nghiệm đổi đuôi file được kể trong khảo sát là quy trình sửa file đáng tin cậy.

### Dự án đề xuất

**Trợ lý soạn phiếu bài tập từ tài liệu giáo viên chọn.**

Giới hạn một môn, một khối lớp và một loại mẫu Word sau khi xác minh. Chưa biết môn và lớp từ khảo sát, nên chưa chốt loại nội dung hoặc độ khó.

Luồng: **Chọn nguồn → Chọn mục tiêu và dạng câu → AI tạo bản nháp → Giáo viên sửa/duyệt → Xuất Word → Lưu để tái sử dụng.**

Chức năng bắt buộc:

1. Kho tài liệu riêng có tên, chủ đề và phiên bản; giáo viên chỉ định nguồn được phép dùng.
2. Biểu mẫu ít lựa chọn, ví dụ minh họa tại chỗ; không bắt người dùng viết prompt dài.
3. Tạo câu hỏi, đáp án, giải thích và nguồn tham chiếu nếu nguồn thực sự hỗ trợ. Thiếu nội dung thì báo thiếu.
4. Sửa, duyệt và phân biệt bản nháp với bản đã chấp nhận; lưu câu hỏi để tái sử dụng.
5. Xuất một mẫu Word đã thống nhất, kiểm tra mở và chỉnh sửa được trong môi trường của giáo viên.

AI hỗ trợ soạn nháp, không tự chứng nhận đúng chương trình. Chưa xây kho tài liệu toàn quốc, tự cập nhật mọi quy định, làm video/slide/TTS cùng lúc, chấm bài học sinh hoặc phân tích năng lực học sinh.

Xin 3–5 phiếu đã được chấp nhận, mẫu Word và 5–10 tài liệu được phép dùng. Giáo viên đánh giá 20–30 câu hỏi thử hoặc quy mô phù hợp thực tế: đúng đáp án, phù hợp mục tiêu, mức cần sửa, nguồn và trùng lặp. Các số trên là kế hoạch kiểm thử, không phải dữ liệu đã thu được.

Đo toàn bộ thời gian từ chuẩn bị tới bản dùng được, bao gồm sửa và kiểm tra; không chỉ đo thời gian AI sinh văn bản. Thử trên một phần tài liệu chưa dùng chỉnh prompt. Chưa cần thu thập thông tin cá nhân học sinh cho MVP này.

Đây là hướng AI phù hợp nhất trong ba khảo sát mới, nhưng rủi ro chất lượng nội dung và độ dễ dùng cao hơn sổ chi tiêu. Miễn phí cho người dùng vẫn cần nguồn chi trả và giới hạn số lần sinh nội dung trên AWS.

## 5 Người cha làm nông nghiệp và chăn nuôi

Nguồn: `Khao_sat_bome_dangerrak.xlsx`, `Sheet1!B3:B9`.

Người cha có kinh nghiệm trên 10 năm và trả lời **hiện tại không có khó khăn đáng kể**. Các câu trả lời tiếp theo không có nội dung. Vì vậy chưa đề xuất phần mềm cho trường hợp này.

Nếu gia đình muốn tìm hiểu tiếp, có thể quan sát một công việc thường ngày rồi hỏi về điều thực sự bất tiện. Không suy ra nhu cầu dự báo bệnh, tưới thông minh, giá nông sản hoặc quản lý thức ăn chỉ từ nghề nghiệp. Thiếu vấn đề được xác nhận là lý do chưa chọn đề tài, không phải kết luận công nghệ không có ích cho nông nghiệp.

## 6 Người mẹ trong khảo sát Nga

### Bằng chứng

Nguồn: `khaosatbame_nga.xlsx`, `Mẹ!F2:P2`.

Có trùng lịch việc nhà và kinh doanh bất động sản gia đình; khó sắp xếp hẹn/đi xem. Ví dụ cụ thể là rước con muộn vì công việc, một lần trong 30 ngày, thêm 5–15 phút và phải nhờ người khác. D2:E2 lại ghi không có vướng mắc việc nhà; K2 cần giải thích lại.

### Giải pháp phù hợp

Thử lịch dùng chung, người phụ trách và quy ước xác nhận khi nhận thay. Nếu khoảng trống là không biết ai đã nhận việc, có thể xây **lịch gia đình có bàn giao và xác nhận**:

**Tạo lịch → Gán người → Cảnh báo trùng giờ → Đề nghị người khác nhận → Xác nhận → Nhắc lịch.**

MVP một gia đình, nhập lịch thủ công, thời gian bắt đầu/kết thúc, người phụ trách, trạng thái nhận việc và một kênh nhắc. Xung đột giờ là quy tắc thời gian đơn giản; AI không bắt buộc. Nếu cần, AI chỉ chuyển câu mô tả thành lịch nháp để người dùng xác nhận ngày giờ.

Hoãn định vị liên tục, theo dõi trẻ em, định tuyến, đồng bộ nhiều nền tảng và CRM bất động sản. Phản hồi “do thị trường” không đủ cơ sở làm định giá hoặc dự báo giá nhà đất.

Khả thi kỹ thuật cao nhưng mức ưu tiên hiện thấp. Một sự cố trong một tháng chưa đủ để chứng minh giá trị xây riêng so với dùng lịch có sẵn. Đo tỷ lệ lịch có người xác nhận, thời gian tạo/bàn giao và các tình huống trùng được phát hiện; pilot hai tuần chưa đủ kết luận giảm sự cố vốn ít xảy ra.

## 7 Người cha trong khảo sát Nga

### Bằng chứng

Nguồn: `khaosatbame_nga.xlsx`, `Ba!B2:J2`.

Người trả lời ưu tiên theo dõi đầu việc và hạn xử lý để thực hiện chỉ đạo và báo cáo cấp trên. Tuy nhiên ví dụ “Trộm cắp vào ban đêm” chỉ nêu sự kiện công việc, chưa mô tả điểm nào chậm, ai phải chờ hoặc hạn nào bị bỏ sót. Không suy luận rằng công cụ nhắc hạn sẽ giải quyết được toàn bộ tình huống này.

### Dự án có thể làm

**Theo dõi đầu việc và tổng hợp báo cáo nội bộ**, giới hạn điều phối hành chính:

**Giao việc → Xác nhận nhận việc → Nhập hạn/mốc báo cáo → Cập nhật tiến độ và vướng mắc → Nhắc hạn → Tổng hợp báo cáo.**

MVP gồm vai trò người giao/người làm/người xem, thời hạn được con người nhập và xác nhận, lịch sử đổi hạn, trạng thái chờ phối hợp, lần cập nhật cuối và xuất báo cáo. AI có thể tóm tắt nội dung tiến độ được phép dùng. Không tự xác định thời hạn pháp lý hoặc đánh giá người bị điều tra, nghi phạm hay người dân.

Phát triển và demo bằng dữ liệu giả. Khảo sát cá nhân chưa xác nhận quyền đưa hồ sơ công vụ hoặc danh tính lên tài khoản AWS của nhóm. Có thể lấy phản hồi quy trình/giao diện với tình huống giả trước; quyền triển khai thật là điều kiện cần xác minh riêng.

Khả thi kỹ thuật khá cao nếu giới hạn quy trình. Khả năng pilot thật chưa rõ và có thể khó hơn nhiều các đề tài gia đình/quán ăn. Không chọn chỉ vì lĩnh vực quan trọng. Nếu chỉ cần danh sách việc và hạn, nên thử cấu hình một bảng công việc có sẵn để xác định phần thiếu.

Đo thời gian tổng hợp báo cáo, tỷ lệ đầu việc có chủ sở hữu/hạn xác nhận, phát hiện quá hạn đúng trong bộ thử và phân quyền. Cần hỏi một trường hợp hành chính không nhạy cảm đi qua những bước nào, số đầu việc mở, mẫu báo cáo và ai được đổi hạn.

## 8 So sánh với đề tài EVG

Các mức dưới đây là đánh giá định tính từ dữ liệu hiện có, không phải điểm đo bằng khảo sát. Khả năng dùng thử của mọi hướng đều còn phải xác nhận.

| Đề tài | Bằng chứng vấn đề | Độ khó trong 9–10 tuần | Điều kiện dùng thử quan trọng | Nhận định |
|---|---|---|---|---|
| Nguyên liệu và danh sách mua quán ăn | Có tình huống thiếu/mua trùng, quy trình dễ quan sát; chưa có số lần/chi phí | Vừa | Chủ quán và người mua cùng tham gia, dữ liệu tồn được cập nhật | Ưu tiên cân nhắc trong ba file mới |
| Phiếu bài tập có AI hỗ trợ | Nhu cầu dễ dùng rõ; việc ưu tiên và mẫu đầu ra chưa chốt | Vừa đến cao | Giáo viên đánh giá nội dung đều đặn; chốt một môn/lớp | Phù hợp nếu muốn AI nổi bật |
| Kiểm soát hồ sơ EVG | Ưu tiên, tình huống và hậu quả rõ hơn các trường hợp khác | Cao | Có hồ sơ được phép dùng, người duyệt và checklist kỹ thuật | Phù hợp chiều sâu nghiệp vụ doanh nghiệp |
| Chi tiêu gia đình | Tình huống phân tán và mong muốn ghi chép rõ; chưa có số đo | Thấp đến vừa | Người dùng duy trì ghi, thử trên điện thoại | Phương án dự phòng chắc tiến độ |
| Đầu việc và báo cáo nội bộ | Ưu tiên có, nguyên nhân chậm chưa rõ | Vừa về code, khó hơn về pilot | Xác định được quy trình và phạm vi dữ liệu được dùng | Chỉ nâng ưu tiên sau xác minh |
| Lịch gia đình | Một tình huống ít xảy ra, câu trả lời còn mơ hồ | Thấp đến vừa | Lịch hiện có chưa giải quyết được bàn giao | Chưa ưu tiên xây riêng |
| Nông nghiệp/chăn nuôi | Người trả lời chưa thấy khó khăn đáng kể | Chưa đánh giá | Cần xác nhận vấn đề trước | Chưa chọn đề tài |

Nếu phải chọn ngay từ ba file mới, tôi nghiêng về quán ăn với điều kiện có người vận hành tham gia. Nếu EVG đã cung cấp được hồ sơ và lịch góp ý, EVG vẫn là lựa chọn tốt cho nhóm muốn quy trình, bảo mật và truy vết sâu hơn. Không nên chuyển đề tài chỉ vì có khảo sát mới.

## 9 Kiến trúc AWS dùng được cho các phương án

Một kiến trúc chung gọn, đáp ứng trên ba dịch vụ:

| Dịch vụ | Nhiệm vụ |
|---|---|
| Amplify Hosting | Chạy giao diện web dùng được trên điện thoại và máy tính |
| Cognito | Đăng nhập và tài khoản người dùng |
| API Gateway | Nhận yêu cầu API từ giao diện |
| Lambda | Xử lý và kiểm tra quy tắc nghiệp vụ, quyền truy cập |
| DynamoDB | Lưu giao dịch tồn/chi tiêu, tài liệu câu hỏi, lịch hoặc đầu việc tùy đề tài |

Năm dịch vụ này đã đáp ứng yêu cầu tối thiểu. Đây là kiến trúc đề xuất, chưa có tài nguyên nào được triển khai trong lượt phân tích này.

| Đề tài | Bổ sung khi thực sự cần |
|---|---|
| Quán ăn | Bedrock cho nhập câu ngắn hoặc tóm tắt; S3 nếu lưu phiếu/ảnh; có thể dùng ứng dụng đầy đủ khi AI tắt |
| Giáo viên | S3 cho tài liệu và file Word xuất; Bedrock cho tạo bản nháp; SQS nếu tác vụ tạo tài liệu cần chạy nền |
| Chi tiêu | Bedrock cho bản nháp giao dịch; S3 nếu có ảnh chứng từ; nhập tay luôn hoạt động |
| Lịch gia đình/đầu việc | EventBridge Scheduler kích hoạt nhắc theo lịch; chọn một kênh thông báo; Bedrock chỉ khi có chức năng AI đã xác nhận hữu ích |
| EVG | S3 cho hồ sơ/phiên bản, Bedrock hỗ trợ, SQS cho tác vụ nền như đề xuất riêng |

Các điểm kỹ thuật quan trọng:

- Sổ kho và sổ tiền cần chống thao tác trùng, kiểm tra quyền và lịch sử. DynamoDB hỗ trợ transaction để cập nhật nhiều bản ghi cùng thành công hoặc thất bại; nhóm phải dùng phù hợp chứ không mặc định dữ liệu luôn đúng. [Tài liệu DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transactions.html)
- Không mặc định OCR hóa đơn/tài liệu tiếng Việt sẽ có sẵn qua Textract: danh sách ngôn ngữ nhận dạng hiện công bố không có tiếng Việt. Thử mẫu trước khi đưa ảnh thành chức năng cam kết. [Tài liệu Textract](https://docs.aws.amazon.com/textract/latest/dg/limits-document.html)
- S3 Versioning giúp giữ và khôi phục các phiên bản file, nhưng không sửa nội dung file Word đã hỏng và không thay thế backup metadata/quy trình khôi phục. [Tài liệu S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)
- EventBridge Scheduler có lịch một lần/lặp lại và cơ chế thử lại; xử lý nhắc cần chống trùng. Kích hoạt thành công không đồng nghĩa người dùng đã đọc thông báo. [Tài liệu Scheduler](https://docs.aws.amazon.com/scheduler/latest/UserGuide/what-is-scheduler.html)
- Kiểm tra quyền ở backend cho từng quán/gia đình/tài liệu. AI chỉ được nhận dữ liệu mà người dùng có quyền, không được tự thực hiện mua hàng, chuyển tiền hoặc thay đổi lịch đã chốt.
- Dùng quota, giới hạn token/file và log có thời hạn. Chưa thể hứa miễn phí khi chưa biết tài khoản/credit, lưu lượng, model và người trả phí sau đồ án.

## 10 Kế hoạch chung 9–10 tuần

| Thời gian | Kết quả cần có |
|---|---|
| Tuần 1 | Quan sát người dùng thực hiện một việc; xin dữ liệu mẫu; so sánh cách cải thiện bằng hướng dẫn/bảng dùng chung |
| Tuần 2 | Chốt một đề tài, người dùng, phạm vi và cách đo; dựng khung AWS; thử phần kỹ thuật rủi ro nhất |
| Tuần 3–4 | Hoàn thành luồng nghiệp vụ chính bằng dữ liệu thật được phép dùng hoặc dữ liệu giả ghi rõ |
| Tuần 5–6 | Tích hợp AI có giới hạn nếu cần, quy tắc chống trùng, quyền, xuất dữ liệu; kiểm thử với mẫu chưa dùng để chỉnh hệ thống |
| Tuần 7 | Kiểm thử toàn luồng, backup/restore, sửa thao tác khó, hướng dẫn người tham gia pilot |
| Tuần 8–9 | Dùng thử nhỏ, đo thời gian gồm cả sửa lỗi/kiểm tra, ghi mức duy trì sử dụng, hoàn thiện báo cáo và demo |
| Tuần 10 nếu có | Dự phòng, bàn giao và diễn tập bảo vệ; không thêm phân hệ lớn |

Phân công bốn người: Frontend tập trung thao tác của người dùng; Backend tập trung quy tắc và tính đúng dữ liệu; Security/DevOps phụ trách AWS, quyền, log, backup, CI/CD; AI/Data phụ trách dữ liệu mẫu và đánh giá AI, hoặc nhập/xuất dữ liệu và phân tích sử dụng nếu đề tài không cần AI. Các phần phải được tích hợp từ sớm.

## 11 Điều kiện để chốt đề tài

Trước cuối tuần 2, nhóm cần có bốn thứ: một công việc lặp lại cụ thể, dữ liệu mẫu được phép dùng, một người có quyền cho thử và một lịch phản hồi. Có người thân trong lĩnh vực đó chưa tự bảo đảm đủ bốn điều kiện.

Ưu tiên kiểm tra ba ứng viên:

1. **Quán ăn:** xin quan sát một lần kiểm kê/lên danh sách/nhận hàng, danh mục khoảng 20 nguyên liệu và hỏi chủ quán về pilot.
2. **Giáo viên:** xem một buổi chuẩn bị phiếu bài tập, xin mẫu Word và nguồn, đo tổng thời gian khi làm theo cách hiện tại và khi có hướng dẫn.
3. **EVG:** lấy một bộ hồ sơ có sai khác và bản đúng, checklist của người kiểm tra, người duyệt và lịch thử.

Chọn theo khả năng giải quyết và kiểm chứng một quy trình thực tế trong thời hạn. Các số liệu tiết kiệm, độ chính xác và hiệu quả kinh doanh chỉ được báo cáo sau khi đo; trong đề xuất hiện tại chúng chưa phải kết quả đã đạt.
