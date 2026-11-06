# Đối chiếu yêu cầu workshop với các đề tài từ khảo sát

Ngày phân tích: 07/10/2026.

**Kết luận:** Có thể kết hợp các vấn đề trong khảo sát với yêu cầu workshop. Cách phù hợp là chọn **một quy trình nghiệp vụ nhỏ có người dùng thực**, rồi xây dựng đầy đủ phần triển khai, kiểm thử, bảo mật, giám sát và khôi phục trên AWS. Với yêu cầu mới, quản lý nguyên liệu quán ăn là phương án dễ kiểm soát tiến độ nhất; kiểm soát hồ sơ trước thi công của EVG có bằng chứng nhu cầu mạnh hơn nhưng phạm vi cần chặt hơn.

Ước lượng bên dưới dành cho **nhóm 4 người, khoảng 9–10 tuần, một capstone**, tạm đối chiếu danh sách Junior/Middle ở đầu tài liệu. Chưa biết số giờ mỗi thành viên có thể làm mỗi tuần, ngân sách và cấp độ được chấm. Đây là đánh giá khả thi có điều kiện, chưa phải xác nhận đáp ứng toàn bộ chương trình.

## 1. Nguồn và cách hiểu

Nguồn chính: [work-shop-requirement.txt](C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/work-shop-requirement.txt). Đối chiếu với khảo sát EVG và ba bảng khảo sát mới đã phân tích trong:

- [Phân tích EVG](C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/Phan-tich-khao-sat-va-de-xuat-du-an-EVG.md).
- [Phân tích ba khảo sát mới](C:/Users/Acer/OneDrive/Desktop/AWS/Khao-sat/Phan-tich-3-khao-sat-moi-va-so-sanh-du-an-AWS.md).

File mới mô tả chương trình FCJ Workforce, nhiều cấp độ và nhiều track. Nó không ghi rõ cấp độ của nhóm, phiên bản rubric hay những phần nào được áp dụng cho đồ án hiện tại. Vì vậy, cần phân biệt yêu cầu được viết trong file với đề xuất áp dụng của bản phân tích này.

| Nội dung trong file | Ý nghĩa đối với nhóm |
|---|---|
| Junior/Middle: serverless, CI/CD, testing, metrics/alerts, IaC/rollback, CIS, OAuth 2.0/session, rate limiting/caching, schema, backup/restore | Dùng làm ma trận đối chiếu kỹ thuật tạm thời cho capstone |
| Senior/Principal: 1M CCU, chỉ tiêu độ trễ/khả dụng, active-active nhiều Region, chaos engineering… | Chỉ đưa vào phạm vi khi được xác nhận; chưa có cơ sở cam kết các chỉ tiêu này trong 9–10 tuần |
| Foundation bắt buộc và các track DevOps/Security/Data/Serverless/AI | Phân biệt nội dung học/lab với dịch vụ cần chạy trong sản phẩm; ví dụ học EC2/RDS không đồng nghĩa phải thêm chúng vào ứng dụng serverless |
| Mỗi track có 5 practical projects, 3 buổi chia sẻ, đóng góp tài liệu và mentoring | Đây là nghĩa vụ đáng kể, cần xác nhận cách tính theo người/nhóm/track và thời hạn |
| Mỗi project có kiến trúc, triển khai, tài liệu, video, technical blog và trình bày | Phải dành thời gian tạo minh chứng từ đầu |
| Danh sách Middle phía sau có containers, multi-region, realtime và ML pipeline | Cần xác nhận đó là ví dụ đề tài hay các đầu việc bắt buộc; không tự hợp nhất với toàn bộ danh sách ở đầu |

Điều kiện **ít nhất 3 dịch vụ AWS** đến từ yêu cầu của nhóm đã cung cấp trong cuộc trao đổi. File mới đặt thêm nhiều tiêu chí; chỉ đếm số dịch vụ sẽ không đủ.

Một số chỉ tiêu Senior bị thiếu dấu so sánh/định dạng trong file. Ngoài ra, 1 triệu người dùng và 1 triệu người dùng đồng thời (CCU) là hai quy mô khác nhau. Không tự sửa câu chữ rồi biến chúng thành cam kết.

**Tài liệu cũng có mục đã lỗi thời:** AWS thông báo kết thúc hỗ trợ App Mesh ngày 30/09/2026; ngày phân tích đã sau mốc đó. Không chọn App Mesh cho dự án mới. Với capstone serverless đang đề xuất, chưa có nhu cầu thêm service mesh. [Thông báo AWS App Mesh](https://docs.aws.amazon.com/app-mesh/latest/userguide/what-is-app-mesh.html).

## 2. Đề tài nào hòa hợp tốt nhất?

Đây là xếp hạng phục vụ quyết định của nhóm, không phải điểm chấm của AWS.

| Đề tài | Bằng chứng từ khảo sát | Cách gắn với workshop | Đánh giá trong 9–10 tuần |
|---|---|---|---|
| **Quản lý nguyên liệu và phối hợp mua hàng cho một quán ăn** | Ghi chép phân tán, khó biết tồn, có đặt trùng hoặc thiếu khi nấu; chưa biết tần suất/thiệt hại và quyền quyết định của người trả lời | Giao dịch nhập/xuất, phân quyền, chống ghi trùng, metrics, pipeline và restore đều có tình huống kiểm chứng rõ | **Ưu tiên về khả năng hoàn thành** nếu có quán đồng ý thử và người nhập dữ liệu |
| **EVG: kiểm soát hồ sơ và xác nhận trước thi công** | Có sự cố lệch giữa bản vẽ/hồ sơ liên quan, mất khoảng một tháng điều chỉnh; đã xác định nhu cầu kiểm tra, người duyệt và quyền truy cập | Quản lý phiên bản, checklist, sai khác, phê duyệt, audit, backup và kiểm thử quyền | **Ưu tiên về giá trị nghiệp vụ**; rủi ro tăng mạnh nếu thêm CAD/BIM, AI đối chiếu toàn bộ hoặc ERP |
| **Trợ lý tạo phiếu học tập cho giáo viên** | Muốn công cụ dễ dùng, giảm thao tác; đã dùng AI và cho biết công cụ hiện tại đáp ứng phần lớn | Serverless và AI track; có thể đánh giá chất lượng đầu ra, quyền tài liệu và xuất Word | Phù hợp khi chọn AI track và giáo viên xác nhận một tác vụ chưa được giải quyết tốt |
| **Sổ chi tiêu gia đình** | Khoản chi phân tán, muốn ghi và tìm lại dễ | Nhập liệu, tổng hợp, kiểm thử số tiền, phân quyền, restore | Dự phòng dễ làm; cần chứng minh lợi ích so với công cụ/quy trình hiện có |
| **Lịch gia đình và xác nhận người nhận việc** | Một sự cố đón muộn trong tháng, mất thêm 5–15 phút; nhu cầu phối hợp lịch | Serverless, nhắc lịch, trạng thái nhận việc | Kỹ thuật dễ nhưng bằng chứng cần xây ứng dụng riêng còn yếu; thử lịch chung trước |
| **Theo dõi đầu việc hành chính của người cha làm công an** | Có nhu cầu theo dõi hạn, chỉ đạo và báo cáo; ví dụ chưa chỉ rõ lỗi quản lý | Workflow, vai trò, deadline được người phụ trách nhập, tổng hợp báo cáo | Khó kiểm chứng thực tế hơn; phát triển/demo bằng dữ liệu giả khi chưa có quyền dùng dữ liệu thật |
| **Nông nghiệp trong khảo sát Dangerrak** | Người trả lời chưa nêu khó khăn đáng kể | Chưa xác định được quy trình cần giải quyết | Chưa đủ cơ sở chọn đề tài |

Các mẫu khảo sát phản ánh những trường hợp cụ thể, chưa chứng minh quy mô nhu cầu của cả ngành. Không nên ghép quán ăn, xây dựng, giáo dục và gia đình vào cùng một ứng dụng. Nhóm có thể dùng chung cách thiết kế hạ tầng khi so sánh phương án, nhưng sản phẩm cuối nên phục vụ một nhóm người dùng rõ ràng.

## 3. Phương án A — Quản lý nguyên liệu và phối hợp mua hàng

**Tên đề tài đề xuất:** “Hệ thống serverless quản lý nguyên liệu và phối hợp mua hàng cho quán ăn nhỏ trên AWS”.

Mục tiêu là giúp người nấu và người mua nhìn thấy cùng dữ liệu tồn đã ghi nhận, biết nguyên liệu nào đang được đặt, ai chịu trách nhiệm và đã nhận bao nhiêu. Chưa có dữ liệu để hứa giảm một tỷ lệ chi phí cụ thể.

### Phạm vi nghiệp vụ

Giới hạn một quán, khoảng 20–30 nguyên liệu chính, một đơn vị chuẩn cho mỗi nguyên liệu, ba vai trò: quản lý, bếp/kho và người mua. Quy đổi đơn vị chỉ dùng khi đã được người vận hành xác nhận.

Luồng chính:

1. Kiểm kê số đầu kỳ và ghi thời điểm kiểm kê.
2. Ghi nhập, sử dụng, hủy hao hụt hoặc điều chỉnh có lý do.
3. Xem tồn đã ghi nhận, lần cập nhật cuối và lượng đang đặt.
4. Tạo yêu cầu mua, chỉ định người xử lý và xác nhận đã đặt.
5. Xác nhận nhận hàng toàn bộ hoặc từng phần; chỉ phần thực nhận mới tăng tồn.
6. Đối chiếu kiểm kê, xem lịch sử và xuất dữ liệu.

Không có dữ liệu nhập/xuất đầy đủ thì không gọi số tồn là tồn thực tế tức thời. Trạng thái “đã đặt” phải tách khỏi “đã nhận”. Khi người dùng bấm hai lần hoặc gửi lại sau lỗi mạng, cùng một giao dịch chỉ được ghi nhận một lần.

### Giá trị nghiệp vụ gắn trực tiếp với kỹ thuật

| Khó khăn | Chức năng | Phần AWS có thể chứng minh |
|---|---|---|
| Có đặt mua trùng; nguyên nhân phối hợp cần xác minh | Hiển thị yêu cầu đang xử lý, người phụ trách và số lượng đã đặt | Phân quyền, cập nhật có điều kiện; kiểm thử hai thao tác đồng thời như một rủi ro dự kiến |
| Tồn không khớp | Nhật ký biến động và kiểm kê có lý do điều chỉnh | Schema theo truy vấn, giao dịch dữ liệu, kiểm thử đối soát |
| Người dùng tưởng lưu thất bại rồi bấm lại | Mã giao dịch chống ghi nhận lặp | Kiểm thử gửi lại request mà số tồn không tăng hai lần |
| Không biết hệ thống đang hỏng | Thông báo lỗi dễ hiểu; theo dõi lỗi lưu phiếu | Custom metrics và cảnh báo lỗi trên CloudWatch |
| Ghi nhầm/mất dữ liệu | Lịch sử, xuất dữ liệu và quy trình phục hồi | Backup/restore có diễn tập và số đo |

Chưa đưa POS, kế toán, tự động đặt hàng với nhà cung cấp, dự báo bằng ML hoặc nhiều chi nhánh vào bản đầu. AI chỉ là tùy chọn nhập câu tự nhiên thành phiếu nháp có người xác nhận; tính tồn và số tiền do logic xác định thực hiện.

### Các kiểm thử và số đo đáng làm

- Bộ tình huống có số tồn kỳ vọng: nhập hàng, dùng hàng, nhận từng phần, điều chỉnh, gửi lặp và thao tác đồng thời.
- Người không có quyền không sửa/xem được dữ liệu bị hạn chế khi gọi API trực tiếp.
- Thời gian ghi một giao dịch và tìm một yêu cầu mua; so sánh cùng tác vụ trước và sau dùng thử.
- Tỷ lệ giao dịch được ghi đủ trong tuần; chênh lệch giữa số tồn ghi nhận và kiểm kê. Đây là phép đo pilot, không tự coi giảm chênh lệch là kết quả chắc chắn.
- Khôi phục bộ dữ liệu thử, đối chiếu phiếu, số dư và lịch sử; ghi thời gian thực tế.

Điều kiện xác minh sớm: người làm bếp có được phép thử công cụ tại quán không, ai ghi nhận dữ liệu, người mua có tham gia không, và có thể theo dõi một tuần vận hành hiện tại không. Nếu không tiếp cận được cả người bếp và người mua, lợi ích phối hợp khó được chứng minh.

## 4. Phương án B — EVG kiểm soát hồ sơ trước thi công

**Tên đề tài đề xuất:** “Hệ thống serverless kiểm soát phiên bản hồ sơ và xác nhận điều kiện trước thi công trên AWS”.

Điểm quan trọng từ khảo sát: hồ sơ đã được chia sẻ sớm nhưng vẫn thiếu đối chiếu và xác nhận chặt chẽ. Vì vậy, chỉ làm kho lưu tệp sẽ chưa giải quyết nguyên nhân đã nêu.

Luồng chính:

1. Tạo bộ hồ sơ cho một công trình/hạng mục và gắn phiên bản cụ thể.
2. Người được giao kiểm tra checklist, dẫn trang/tệp làm bằng chứng.
3. Ghi sai khác, người xử lý và hạn xử lý.
4. Người có quyền xác nhận trên đúng phiên bản đã kiểm tra.
5. Phát hành bộ hồ sơ được chấp thuận và gắn việc thi công với bộ hồ sơ đó.
6. Khi có bản thay thế, hiển thị ảnh hưởng và yêu cầu xác nhận lại theo quy tắc đã thống nhất.

Bản nháp mới không tự thay thế bản đã được duyệt. Checklist hỗ trợ người có trách nhiệm xác nhận; hệ thống không tự kết luận công trình đã đủ điều kiện pháp lý. Việc xác định bộ hồ sơ nào phải kiểm tra là nghiệp vụ cần xác nhận với EVG.

| Nhu cầu EVG | Kỹ thuật và bằng chứng workshop |
|---|---|
| Tránh dùng nhầm bộ hồ sơ | S3 giữ phiên bản tệp; DynamoDB giữ phiên bản nghiệp vụ, trạng thái và liên kết phê duyệt |
| Biết ai đã kiểm tra điều gì | Checklist, bằng chứng, người xác nhận và audit ứng dụng; CloudTrail phục vụ audit hạ tầng, không thay thế nhật ký nghiệp vụ |
| Giới hạn quyền theo vai trò/phòng ban/công trình | Cognito xác thực; backend kiểm tra quyền đối tượng; test truy cập chéo |
| Biết việc nào chờ xử lý | Danh sách sai khác và người chịu trách nhiệm; metrics số việc chờ/tuổi của việc chờ |
| Tránh mất tệp và trạng thái phê duyệt | Khôi phục đồng bộ dữ liệu, phiên bản tệp và manifest tham chiếu |

Giới hạn ban đầu: một công trình mẫu, 2–4 người quản lý thử, một checklist, một quy trình duyệt đã được thống nhất. Tệp PDF/ảnh được xem và kiểm tra thủ công; phần đối chiếu nội dung bằng AI chỉ mở rộng sau khi luồng chính và yêu cầu hạ tầng đã đạt.

Hoãn mua hàng, công nợ, quản lý nhân công, đồng bộ NAS tự động, phân tích hình học CAD/BIM và tự đánh giá tuân thủ pháp luật. EVG đã có NAS và các công cụ trao đổi; cần tập trung vào quy trình còn thiếu thay vì giả định công ty chưa có công nghệ nào.

Minh chứng nghiệp vụ tốt nhất là cho người dùng xử lý một tình huống hồ sơ sai khác đã được ẩn thông tin, ghi nhận ở bước nào checklist bắt được sai khác, ai xử lý, và hệ thống có chặn việc dùng bản chưa được chấp thuận đúng quy tắc không. Pilot ngắn không đủ để khẳng định đã giảm sự cố chậm tiến độ dài hạn.

## 5. Kiến trúc chung phù hợp với danh sách Junior/Middle

Đề xuất một Region, hai môi trường tách dữ liệu cho kiểm thử và pilot, ứng dụng web dùng được trên điện thoại. Ngân sách và thời gian duy trì từng môi trường cần được xác nhận.

```mermaid
flowchart LR
    U[Người dùng] --> CF[CloudFront]
    CF --> WEB[S3 riêng tư: giao diện web]
    U --> COG[Cognito: đăng nhập]
    U --> API[API Gateway REST API]
    COG -. Xác thực token .-> API
    API --> FN[Lambda: nghiệp vụ và kiểm tra quyền]
    FN --> DB[DynamoDB]
    FN --> DOC[S3 riêng tư: tệp và bản xuất nếu có]
    PIPE[CodePipeline + CodeBuild] --> IAC[SAM / CloudFormation]
    IAC --> DEP[CodeDeploy: triển khai Lambda]
    FN --> CW[CloudWatch: logs, metrics, alarms]
    CW --> SNS[SNS: cảnh báo vận hành]
```

Sơ đồ thể hiện luồng logic. Frontend nhận token từ Cognito rồi gửi đến API; đăng nhập không thay thế kiểm tra quyền đối với từng dữ liệu. CloudFront đọc S3 riêng tư theo cấu hình được cấp quyền, không công khai toàn bộ bucket. Giám sát cũng áp dụng cho API/database và pipeline, không chỉ Lambda.

Chỉ phần ứng dụng đã dùng hơn ba dịch vụ: **S3, CloudFront, Cognito, API Gateway, Lambda, DynamoDB**. Những dịch vụ CI/CD và giám sát đáp ứng yêu cầu vận hành; không cần thêm dịch vụ chỉ để đạt số lượng. Bedrock chỉ thêm nếu tính năng AI được chọn và chứng minh được ích lợi.

### Ma trận yêu cầu → triển khai → minh chứng

| Yêu cầu trong file | Triển khai đề xuất | Đầu ra để nghiệm thu |
|---|---|---|
| Hệ thống serverless hoàn chỉnh | Frontend trên S3/CloudFront, REST API, Lambda, DynamoDB; S3 cho tệp nếu nghiệp vụ có tệp | Một luồng thực hiện xuyên suốt trên AWS bằng tài khoản thử |
| CI/CD và testing | CodePipeline, CodeBuild; unit, integration, E2E, kiểm tra quyền, quét dependency/IaC; deploy staging trước pilot | Báo cáo gắn commit; cố ý làm test thất bại để chứng minh chặn phát hành |
| Custom metrics và alerts | CloudWatch: chỉ số kỹ thuật và 2–3 chỉ số nghiệp vụ; SNS cho cảnh báo vận hành | Dashboard và tình huống gây lỗi có kiểm soát để kiểm tra cảnh báo |
| 100% IaC, có rollback | SAM/CloudFormation quản lý tài nguyên/cấu hình dự án; CodeDeploy dùng phiên bản/alias Lambda | Tạo lại môi trường thử từ mã, change set và biên bản rollback |
| CIS AWS Foundations | Chọn phiên bản benchmark; đối chiếu control; IAM, logging, cấu hình tài khoản và các biện pháp tương ứng; có thể dùng Config/Security Hub hỗ trợ | Ma trận control, bằng chứng, phần kiểm tra thủ công và ngoại lệ được xác nhận |
| OAuth 2.0 và session | Cognito, Authorization Code + PKCE; kiểm tra quyền backend và vòng đời phiên | Test đăng nhập, refresh, hết hạn, logout và hành vi token cũ |
| Rate limiting và caching | API Gateway REST, giới hạn rate/burst; cache GET phù hợp, ít thay đổi | Kết quả test 429, cache hit/miss, làm mới cache và kiểm tra không lộ dữ liệu |
| Schema phù hợp cloud | DynamoDB thiết kế từ truy vấn chính, index/phân trang; cập nhật có điều kiện và chống ghi trùng | Danh sách access patterns, schema, test hai người thao tác đồng thời |
| Backup và restore | DynamoDB PITR, bản xuất; S3 versioning và tham chiếu phiên bản khi có tệp | Diễn tập phục hồi, đối chiếu dữ liệu và ghi RTO/RPO quan sát được |

“Testing toàn diện” nên thể hiện qua rủi ro nghiệp vụ được kiểm chứng, không chỉ phần trăm coverage. CIS cũng bao gồm cấu hình cấp tài khoản; cần chủ tài khoản phối hợp cho các bước bootstrap như root MFA. Không tuyên bố đã IaC hóa mọi thao tác cấp tài khoản nếu thực tế cần làm thủ công.

### Những điều phải sửa hoặc làm rõ so với phương án hạ tầng gọn trước đây

**API Gateway:** nếu cần caching tích hợp tại API Gateway như file ghi, dùng **REST API**. HTTP API không có response caching này. Cache một danh mục dùng chung, ít thay đổi và không nhạy cảm, chẳng hạn danh mục đơn vị đo; tránh cache số tồn tức thời, trạng thái phê duyệt hoặc tài liệu riêng tư trong bản đầu. [So sánh chính thức](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html).

Cache có phí theo giờ và không thuộc Free Tier. Cần tính giờ bật cache trong ngân sách; không mặc định mọi thành phần serverless đều chỉ tính tiền khi có request. Throttling là best effort, không phải trần chi phí cứng. [AWS API caching](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html), [AWS throttling](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html).

**Rollback:** rollback mã ứng dụng không hoàn tác những giao dịch dữ liệu đã phát sinh. Dùng thay đổi dữ liệu tương thích với phiên bản trước và kế hoạch restore riêng. SAM/CodeDeploy có thể triển khai theo tỷ lệ traffic và rollback khi alarm; pilot ít người cần traffic kiểm thử để kiểm chứng hành vi. [AWS SAM safe deployments](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html).

**Session:** thu hồi token Cognito không bảo đảm token cũ bị từ chối bởi mọi bộ kiểm JWT chỉ kiểm chữ ký và hạn. Phải thống nhất có cần thu hồi tức thời không; nếu cần, bổ sung kiểm tra trạng thái phiên/revocation và tính cả cache của authorizer. Nếu chấp nhận cửa sổ hiệu lực ngắn, ghi rõ và kiểm thử. [AWS token revocation](https://docs.aws.amazon.com/cognito/latest/developerguide/token-revocation.html).

**CIS:** Security Hub CSPM hỗ trợ kiểm tra nhiều control nhưng không bao phủ toàn bộ yêu cầu CIS; bật dịch vụ không đồng nghĩa đạt đầy đủ benchmark. Chốt phiên bản với mentor, giữ bằng chứng thủ công và tính chi phí Config/Security Hub nếu dùng. [AWS CIS support](https://docs.aws.amazon.com/securityhub/latest/userguide/cis-aws-foundations-benchmark.html).

**Phục hồi:** DynamoDB PITR thường có điểm khôi phục mới nhất chậm khoảng năm phút và phục hồi ra bảng mới. Vì vậy, riêng PITR không chứng minh đạt chỉ tiêu RPO một phút ở mục Senior. Cần đo cả thời gian phục hồi, chuyển ứng dụng sang dữ liệu đã phục hồi và kiểm tra cấu hình/quyền. [AWS PITR](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery_Howitworks.html).

Chưa có cơ sở đưa ra chi phí tháng chính xác: còn thiếu Region, số môi trường, số giờ cache, lượng log, thời gian giữ dữ liệu và việc bật AI/Config/Security Hub. Lập dự toán sau khi chốt phạm vi; không dựa vào lời hứa credits/hỗ trợ trong tài liệu như nguồn ngân sách chắc chắn.

## 6. Nếu nhóm muốn theo AI track

Hướng giáo viên hợp AI tự nhiên hơn: chọn một môn, một lớp và một mẫu phiếu học tập; lấy nguồn được phép dùng → giáo viên chọn mục tiêu → AI tạo bản nháp câu hỏi/đáp án → giáo viên kiểm tra → xuất Word và tái sử dụng. Bedrock là thành phần tùy chọn của kiến trúc; dữ liệu nguồn, phiên bản đầu ra và đánh giá chất lượng vẫn phải được quản lý.

Cần xác nhận trước rằng đây là khoảng trống thực tế so với ChatGPT/Gemini hoặc mẫu có sẵn. Khảo sát đã cho biết công cụ hiện tại đáp ứng phần lớn nhu cầu; không đủ cơ sở tự kết luận giáo viên cần một nền tảng AI lớn.

Nếu chọn hướng này, dùng mẫu phiếu thật được giáo viên chấp nhận và bộ câu hỏi đánh giá riêng; đo tính đúng, phù hợp lớp học, thời gian sửa và khả năng mở/sửa file Word. Không đồng thời làm slide, video, TTS, chấm bài, quản lý lớp và chatbot mọi môn. Cũng không giả định một tính năng gọi Bedrock đã đáp ứng toàn bộ yêu cầu AI track hoặc đủ năm project.

Với EVG và quán ăn, AI chỉ nên thêm sau khi sản phẩm chính hoạt động. Đề tài vẫn có giá trị và đáp ứng nhiều tiêu chí workshop khi chưa có AI.

## 7. Kế hoạch 9–10 tuần cho một capstone

Lịch này dành cho phương án A hoặc B. Nếu chọn trợ lý phiếu học tập theo AI track, cần thử chất lượng AI, nguồn dữ liệu và khả năng xuất Word ngay từ tuần 1–2, rồi tích hợp và đánh giá trong các tuần phát triển; AI là phần cốt lõi của phương án đó, không chờ đến tuần 7 mới bổ sung.

Nên dự trù khoảng một nửa công sức cho nền tảng, kiểm thử, vận hành và hồ sơ nghiệm thu. Đây là khuyến nghị phân bổ, không phải số liệu năng suất đã đo của nhóm.

| Tuần | Công việc chính | Điều kiện kết thúc |
|---|---|---|
| 1 | Xác nhận rubric, track, ngân sách; quan sát quy trình; chọn một đề tài; thống nhất dữ liệu và tiêu chí chấp nhận | Một luồng rõ ràng, người phản hồi cụ thể, backlog có giới hạn |
| 2 | IaC, quyền cơ bản, Cognito, pipeline, giao diện/API/database tối thiểu | Một thao tác nghiệp vụ chạy xuyên suốt trên AWS qua pipeline |
| 3–4 | Hoàn thành nghiệp vụ cốt lõi; kiểm thử quyền, trạng thái, cập nhật đồng thời và dữ liệu | Có sản phẩm dùng thử nội bộ; test chạy mỗi commit |
| 5 | Metrics, alerts, rate limiting/caching; ghi log và kiểm tra lỗi | Có bằng chứng từng hành vi, không chỉ cấu hình trên console |
| 6 | Rà soát CIS, session, backup/restore và rollback; sửa các lỗ hổng phát hiện | Diễn tập lần đầu; ghi thiếu sót và thời gian phục hồi |
| 7 | Kiểm thử E2E, tải ở quy mô đã thống nhất, sửa lỗi; chỉ thêm AI nếu phần bắt buộc đã đạt | Bản ứng viên pilot, kết quả test gắn phiên bản |
| 8 | Pilot có hướng dẫn; đo thao tác/dữ liệu; diễn tập lại phần đã sửa | Phản hồi người dùng và số đo có giới hạn rõ |
| 9 | Hoàn thiện tài liệu, video, blog, slide, dự toán và demo có thể lặp lại | Bộ hồ sơ nghiệm thu đầy đủ |
| 10 nếu có | Dự phòng lỗi tích hợp, thử lại và bảo vệ | Không dùng tuần dự phòng để mở thêm phân hệ lớn |

Bảo mật, logging, tài liệu và testing bắt đầu từ tuần 2; tuần 6 là mốc rà soát/diễn tập, không phải lúc mới bắt đầu làm. Nếu chỉ có chín tuần, phải bảo vệ thời gian dự phòng bằng cách giảm tính năng tùy chọn.

Phân công gợi ý cho bốn người:

- Người 1: trao đổi người dùng, luồng thao tác, frontend, E2E và pilot.
- Người 2: API, mô hình dữ liệu, kiểm thử nghiệp vụ và phục hồi dữ liệu.
- Người 3: IaC, pipeline, triển khai, rollback, quan sát hệ thống và dự toán.
- Người 4: xác thực/phân quyền, đối chiếu CIS, tích hợp kiểm thử và hồ sơ minh chứng.

Mỗi phần có người sở hữu nhưng phải được người khác review; mọi người đều cần giải thích được luồng chính. Nếu thành viên chọn track khác nhau, có thể phân đóng góp theo chuyên môn, nhưng ban tổ chức phải xác nhận việc dùng chung capstone được tính như thế nào.

Các buổi chia sẻ có thể chuẩn bị theo tiến độ: kiến trúc và nhu cầu; pipeline/kiểm thử; pilot/restore và bài học. Đây chỉ là lịch gợi ý, không xác nhận đã đủ nghĩa vụ ba buổi theo người hoặc theo track.

## 8. Những điểm cần xác nhận trước khi cam kết hoàn thành chương trình

1. Nhóm được chấm Junior, Middle hay cấp khác? Danh sách Middle ở phần sau là ví dụ hay bắt buộc?
2. Năm practical projects tính theo cá nhân, nhóm hay track; trong 9–10 tuần hay toàn chương trình? Thế nào là một project độc lập?
3. Ba buổi sharing tính theo ai? Phần trình bày của mỗi project có được tính vào đó không? Yêu cầu đóng góp tài liệu/mentoring được nghiệm thu thế nào?
4. Bốn thành viên có thể dùng cùng capstone với đóng góp khác nhau không?
5. CIS phiên bản nào, phạm vi tài khoản nào; tiêu chí cụ thể của testing, IaC, cache, rollback và restore là gì?
6. Tài khoản, quyền cấp tài khoản, ngân sách/credits và số giờ làm mỗi tuần thực tế ra sao?

Không tự coi năm module hoặc năm mốc triển khai của một ứng dụng là năm project. Nếu cần năm project độc lập trong cùng thời hạn, phải lập lại kế hoạch cho toàn chương trình; bản kế hoạch một capstone ở trên chưa chứng minh đáp ứng yêu cầu đó.

## 9. Khuyến nghị lựa chọn

**Chọn quản lý nguyên liệu quán ăn** nếu nhóm ưu tiên khả năng hoàn thành một sản phẩm có dữ liệu rõ, kiểm thử được và dành đủ thời gian cho yêu cầu AWS. Điều kiện là xác nhận được quán và người vận hành tham gia thử.

**Chọn EVG** nếu nhóm có thể nhận phản hồi đều đặn và tiếp cận bộ hồ sơ mẫu được phép dùng. Đây là lựa chọn có câu chuyện nghiệp vụ thuyết phục hơn; giữ trọng tâm ở checklist, sai khác, phiên bản và xác nhận trước thi công.

**Chọn trợ lý phiếu học tập** khi nhóm chủ động chọn AI track và giáo viên xác nhận được khoảng trống cụ thể. Các hướng chi tiêu/lịch/đầu việc vẫn có thể chạy trên AWS, nhưng dữ liệu khảo sát hiện tại chưa đủ để ưu tiên hơn hai hướng đầu.

Điều cần cập nhật so với kế hoạch cũ là tiêu chuẩn hoàn thiện hệ thống và khối lượng minh chứng. Không cần mở rộng số phân hệ nghiệp vụ chỉ vì thời gian đã tăng lên hơn hai tháng.
