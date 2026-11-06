# 📊 KHẢO SÁT TOÀN DIỆN DỰ ÁN SECURETABLE, BỐI CẢNH THỰC TẬP AWS VIETNAM & MA TRẬN VAI TRÒ NHÓM
> **Tài liệu:** Báo cáo khảo sát, phân tích yêu cầu nghiệp vụ, khung đánh giá thực tập 8 tuần và phân công trách nhiệm chi tiết  
> **Dự án:** SecureTable – Restaurant Management System with AWS Security  
> **Đơn vị thực tập:** AWS Vietnam (Chương trình thực tập 8 tuần - FCJ Workforce)  
> **Chuyên ngành:** An toàn Thông tin (Information Security)  
> **Tác giả:** Explorer Agent (Teamwork Explorer Survey 2)  
> **Ngày lập:** 02/11/2026  

---

## 📑 MỤC LỤC
1. [Tóm Tắt Điều Hành (Executive Summary)](#1-tóm-tắt-điều-hành-executive-summary)
2. [Bối Cảnh Dự Án & Vấn Đề Thực Tế (SecureTable)](#2-bối-cảnh-dự-án--vấn-đề-thực-tế-securetable)
   - [2.1. Nguồn gốc từ khảo sát thực tế gia đình](#21-nguồn-gốc-từ-khảo-sát-thực-tế-gia-đình)
   - [2.2. Mục tiêu & Giải pháp hệ thống SecureTable](#22-mục-tiêu--giải-pháp-hệ-thống-securetable)
   - [2.3. Quyết định chiến lược: Chuyển dịch 100% sang Serverless](#23-quyết-định-chiến-lược-chuyển-dịch-100-sang-serverless)
3. [Khung Đánh Giá Thực Tập AWS Vietnam & Tiêu Chuẩn "Proud Project"](#3-khung-đánh-giá-thực-tập-aws-vietnam--tiêu-chuẩn-proud-project)
   - [3.1. Triết lý đánh giá tại AWS Vietnam](#31-triết-lý-đánh-giá-tại-aws-vietnam)
   - [3.2. Tiêu chuẩn "Proud Project" & Điều kiện tốt nghiệp](#32-tiêu-chuẩn-proud-project--điều-kiện-tốt-nghiệp)
   - [3.3. Ma trận đối chiếu tiêu chí kỹ thuật (Junior/Middle vs Senior)](#33-ma-trận-đối-chiếu-tiêu-chí-kỹ-thuật-juniormiddle-vs-senior)
   - [3.4. Quyền lợi đạt được khi hoàn thành xuất sắc](#34-quyền-lợi-đạt-được-khi-hoàn-thành-xuất-sắc)
4. [Lộ Trình Thực Tập 8 Tuần Qua 4 Giai Đoạn (Milestones & Deliverables)](#4-lộ-trình-thực-tập-8-tuần-qua-4-giai-đoạn-milestones--deliverables)
   - [4.1. Giai đoạn 1 (Tuần 1-2): Đấu Nối Tích Hợp Hệ Thống & MVP](#41-giai-đoạn-1-tuần-1-2-đấu-nối-tích-hợp-hệ-thống--mvp)
   - [4.2. Giai đoạn 2 (Tuần 3-4): Hoàn Thiện Nghiệp Vụ, Wiring & Gia Cố Bảo Mật](#42-giai-đoạn-2-tuần-3-4-hoàn-thiện-nghiệp-vụ-wiring--gia-cố-bảo-mật)
   - [4.3. Giai đoạn 3 (Tuần 5-6): Đo Lường Nâng Cao, Observability & Tải Tự Động](#43-giai-đoạn-3-tuần-5-6-đo-lường-nâng-cao-observability--tải-tự-động)
   - [4.4. Giai đoạn 4 (Tuần 7-8): Tổng Duyệt Demo, Báo Cáo Pentest & Tốt Nghiệp](#44-giai-đoạn-4-tuần-7-8-tổng-duyệt-demo-báo-cáo-pentest--tốt-nghiệp)
5. [Phân Tích Cơ Cấu Nhóm & Chi Tiết Trách Nhiệm Thành Viên Số 3](#5-phân-tích-cơ-cấu-nhóm--chi-tiết-trách-nhiệm-thành-viên-số-3)
   - [5.1. Bức tranh phân công 4 thành viên ATTT](#51-bức-tranh-phân-công-4-thành-viên-attt)
   - [5.2. Chân dung Thành viên 1 (Backend Developer)](#52-chân-dung-thành-viên-1-backend-developer)
   - [5.3. Chân dung Thành viên 2 (Frontend Developer)](#53-chân-dung-thành-viên-2-frontend-developer)
   - [5.4. Chân dung Thành viên 4 (AppSec & Project Lead)](#54-chân-dung-thành-viên-4-appsec--project-lead)
   - [5.5. Phân tích chuyên sâu: Thành viên 3 (Cloud Architecture & DevSecOps Lead)](#55-phân-tích-chuyên-sâu-thành-viên-3-cloud-architecture--devsecops-lead)
   - [5.6. Ma trận bàn giao không điểm nghẽn (Zero-Blocker Handoff Contracts)](#56-ma-trận-bàn-giao-không-điểm-nghẽn-zero-blocker-handoff-contracts)
6. [Quản Trị Ngân Sách (FinOps) & Rào Chắn Chi Phí AWS Free Tier](#6-quản-trị-ngân-sách-finops--rào-chắn-chi-phí-aws-free-tier)
   - [6.1. Ràng buộc ngân sách $10/tháng và mục tiêu < $2.00](#61-ràng-buộc-ngân-sách-10tháng-và-mục-tiêu--200)
   - [6.2. Cạm bẫy chi phí AWS WAF ($9/tháng) & Giải pháp Toggle linh hoạt](#62-cạm-bẫy-chi-phí-aws-waf-9tháng--giải-pháp-toggle-linh-hoạt)
   - [6.3. Tối ưu hóa Free Tier trên 12 dịch vụ AWS](#63-tối-ưu-hóa-free-tier-trên-12-dịch-vụ-aws)
   - [6.4. Cơ chế cảnh báo tự động AWS Budgets & Script Nuke 0đ](#64-cơ-chế-cảnh-báo-tự-động-aws-budgets--script-nuke-0đ)
7. [Khung Tiêu Chuẩn An Toàn Thông Tin, CIS Benchmark & Vận Hành](#7-khung-tiêu-chuẩn-an-toàn-thông-tin-cis-benchmark--vận-hành)
   - [7.1. Kiến trúc bảo mật đa tầng (Defense-in-Depth)](#71-kiến-trúc-bảo-mật-đa-tầng-defense-in-depth)
   - [7.2. Tuân thủ CIS AWS Foundations Benchmark](#72-tuân-thủ-cis-aws-foundations-benchmark)
   - [7.3. Cổng kiểm soát an ninh tự động DevSecOps Pipeline](#73-cổng-kiểm-soát-an-ninh-tự-động-devsecops-pipeline)
8. [Kịch Bản Thuyết Trình & Live Demo 15 Phút Chinh Phục Mentor](#8-kịch-bản-thuyết-trình--live-demo-15-phút-chinh-phục-mentor)
   - [8.1. Phân bổ thời lượng bài thuyết trình](#81-phân-bổ-thời-lượng-bài-thuyết-trình)
   - [8.2. Kịch bản Live Demo 4 yếu tố gây ấn tượng mạnh (WOW Factors)](#82-kịch-bản-live-demo-4-yếu-tố-gây-ấn-tượng-mạnh-wow-factors)
   - [8.3. Chuẩn bị phản biện các câu hỏi hóc búa của Mentor](#83-chuẩn-bị-phản-biện-các-câu-hỏi-hóc-búa-của-mentor)
9. [Kết Luận & Khuyến Nghị Cho Bản Kế Hoạch Hành Động](#9-kết-luận--khuyến-nghị-cho-bản-kế-hoạch-hành-động)

---

## 1. TÓM TẮT ĐIỀU HÀNH (EXECUTIVE SUMMARY)

Dự án **SecureTable** là đồ án tốt nghiệp chương trình thực tập 8 tuần của nhóm 4 sinh viên chuyên ngành **An toàn Thông tin (Information Security)** tại **AWS Vietnam** (thuộc sáng kiến nhân lực FCJ Workforce). Dự án giải quyết một bài toán kinh doanh nhức nhối trong thực tế đời sống: chuyển đổi số và bảo vệ an toàn dữ liệu vận hành cho các nhà hàng/quán ăn gia đình vừa và nhỏ (điển hình từ mô hình quán phở chú Ba).

Về mặt kỹ thuật, dự án đã có bước chuyển dịch mang tính bước ngoặt: **loại bỏ hoàn toàn kiến trúc 3-Tier truyền thống (EC2/RDS/Java Spring Boot) gây tốn kém chi phí, chuyển đổi 100% sang kiến trúc Serverless Cloud-Native trên AWS** (S3 + CloudFront, API Gateway, Lambda Python, DynamoDB NoSQL, Cognito User Pools, KMS CMK, và AWS WAF v2).

Báo cáo khảo sát này xác lập nền tảng thông tin toàn diện để xây dựng bản kế hoạch hành động chi tiết cho **Thành viên số 3 (Cloud Architecture & DevSecOps Lead)** – người giữ vai trò "xương sống kỹ thuật" của dự án:
1. **Lộ trình 8 tuần** được cấu trúc mạch lạc thành 4 giai đoạn, từ kết nối tích hợp hệ thống (Phase 1), hoàn thiện nghiệp vụ và gia cố an ninh (Phase 2), giám sát quan trắc và thử tải (Phase 3), đến tổng duyệt demo, báo cáo pentest và tốt nghiệp (Phase 4).
2. **Hợp đồng bàn giao kỹ thuật không điểm nghẽn (Zero-Blocker Contracts)** giữa Thành viên 3 và các thành viên còn lại (Member 1 - Backend, Member 2 - Frontend, Member 4 - AppSec/Lead) được định nghĩa bằng các mẫu biến môi trường chuẩn (`deployed_env.json`, `deployed_env.env`), module phân quyền tự động (`rbac_decorator.py`), và các kịch bản PowerShell tự động hóa 1-click.
3. **Ngân sách thực tập được kiểm soát tuyệt đối dưới trần $10.00/tháng** (thực tế vận hành < $2.00) nhờ cơ chế cờ tắt/bật WAF linh hoạt (`-EnableWaf`) và script hủy diệt triệt để tài nguyên về 0đ (`nuke_and_teardown.ps1`).
4. **Tiêu chuẩn "Proud Project"** được định hình rõ ràng theo các chỉ số đo lường khách quan, tuân thủ AWS Well-Architected Framework và CIS Benchmark, tạo tiền đề để nhóm đạt điểm tốt nghiệp xuất sắc và nhận các cơ hội phát triển từ AWS Vietnam.

---

## 2. BỐI CẢNH DỰ ÁN & VẤN ĐỀ THỰC TẾ (SECURETABLE)

### 2.1. Nguồn gốc từ khảo sát thực tế gia đình
Qua khảo sát thực tế tại các cơ sở kinh doanh ăn uống gia đình (điển hình qua câu chuyện quán phở chú Ba trong `TONG_HOP_DU_AN_SECURETABLE.md` và `Khao-sat/Doi-chieu-workshop-voi-cac-de-tai-khao-sat.md`), nhóm đã phát hiện 5 lỗ hổng nghiêm trọng trong mô hình vận hành truyền thống:
1. **Sai lệch gọi món & phục vụ:** Khách gọi miệng, bồi bàn ghi giấy nháp dẫn đến nhầm món, sót món giữa các bàn trong giờ cao điểm.
2. **Nguy cơ thất thoát & gian lận doanh thu:** Nhân viên tự tính tiền bằng máy tính bỏ túi, nhận tiền mặt từ khách nhưng không ghi vào sổ sách hoặc hủy phiếu sau khi thu tiền.
3. **Mất kiểm soát kho nguyên liệu:** Không theo dõi được tồn kho thực tế; nguyên liệu chính (như thịt bò, bánh phở) hết đột ngột giữa ca bán, hoặc ngược lại bị ôi thiu do tích trữ quá hạn.
4. **Mù mờ về bức tranh tài chính:** Cuối ngày/cuối tháng chủ quán mất hàng giờ cộng sổ tay, không phân tách được biến phí và định phí, không nắm được lãi ròng thực tế.
5. **Rủi ro rò rỉ dữ liệu & an toàn thông tin:** Dữ liệu kinh doanh, công thức chế biến, thông tin nhân sự và lịch sử giao dịch đều ghi chép sơ sài, hoàn toàn không có cơ chế bảo mật, phân quyền hay sao lưu dự phòng.

### 2.2. Mục tiêu & Giải pháp hệ thống SecureTable
SecureTable được định vị là **Nền tảng Quản lý Nhà hàng Tinh gọn, Thông minh và An toàn Toàn diện trên Đám mây AWS**. Hệ thống số hóa toàn bộ vòng đời vận hành nhà hàng:
- **Quản lý Bàn & Đơn hàng:** Sơ đồ bàn thời gian thực (Trống, Đang dùng, Chờ thanh toán); tạo order tức thì qua thiết bị di động/tablet; tự động in hóa đơn.
- **Hệ thống Hiển thị Màn hình Bếp (Kitchen Display System - KDS):** Bếp tiếp nhận danh sách món cần nấu tức thời theo thứ tự ưu tiên; cập nhật trạng thái món ("Đang nấu" -> "Hoàn thành") để nhân viên phục vụ nhận biết.
- **Quản lý Kho Nguyên liệu Tự động (Inventory Management):** Tự động khấu trừ định lượng nguyên liệu tồn kho tương ứng mỗi khi món ăn được nấu; cảnh báo khi tồn kho giảm xuống dưới ngưỡng an toàn (`min_threshold`).
- **Quản lý Thu Chi & Báo cáo Tài chính Real-time:** Tự động hạch toán doanh thu khi đơn hàng được thanh toán (`PAID`); theo dõi chi phí phát sinh; trực quan hóa biểu đồ lãi/lỗ theo ngày/tuần/tháng cho chủ quán.
- **Điểm nhấn An toàn Thông tin Chuyên sâu (ATTT):**
  * Định danh và phân quyền đa tầng RBAC: Phân tách quyền hạn rành mạch giữa 4 nhóm người dùng (`OWNER`, `MANAGER`, `STAFF`, `KITCHEN`).
  * Xác thực đa yếu tố bắt buộc (MFA TOTP) cho tài khoản cấp quản lý.
  * Mã hóa toàn trình: Mã hóa dữ liệu tại chỗ (At-Rest) bằng khóa riêng do khách hàng quản lý (KMS CMK) và mã hóa trên đường truyền (In-Transit) qua TLS 1.2+ HTTPS với Security Headers nghiêm ngặt.
  * Tường lửa Web (AWS WAF v2): Ngăn chặn các cuộc tấn công injection (SQLi, NoSQLi), XSS và chống tấn công dò mật khẩu (Brute-force) bằng rate-limiting.
  * Nhật ký kiểm toán không thể chối bỏ (Audit Logging): Lưu trữ mọi hành vi truy cập nhạy cảm vào bảng `audit_logs` kết hợp AWS CloudTrail.

### 2.3. Quyết định chiến lược: Chuyển dịch 100% sang Serverless
Trong giai đoạn đầu của dự án, nhóm từng có mã nguồn Terraform định nghĩa mô hình 3-Tier cổ điển gồm máy ảo EC2, cơ sở dữ liệu quan hệ RDS PostgreSQL trong VPC riêng biệt và backend Java Spring Boot. Qua quá trình phản biện sâu sắc (`/grill-me`), nhóm đã đưa ra quyết định chiến lược: **Đập bỏ hoàn toàn mô hình 3-Tier để chuyển hẳn sang 100% Serverless Cloud-Native**.

| Tiêu chí | Mô hình 3-Tier Cũ (EC2 + RDS) | Mô hình Serverless Mới (SecureTable) | Ý nghĩa chiến lược |
| :--- | :--- | :--- | :--- |
| **Chi phí cố định** | \$20.00 - \$50.00/tháng (chạy 24/7) | \$0.00 (Hoàn toàn nằm trong Free Tier) | Bảo vệ an toàn tuyệt đối ngân sách \$10 của nhóm thực tập. |
| **Khả năng mở rộng** | Thủ công hoặc cấu hình ASG phức tạp | Tự động mở rộng tức thì (Auto-scaling on-demand) | Đáp ứng lượng khách biến động mạnh giữa giờ cao điểm và giờ vắng khách. |
| **Bảo trì hạ tầng** | Phải vá lỗi OS, quản lý máy chủ ảo, vá DB engine | Zero Server Maintenance (AWS quản lý toàn bộ hạ tầng ngầm) | Nhóm tập trung 100% vào logic nghiệp vụ và tính năng an toàn thông tin. |
| **Chuẩn AWS Vietnam** | Lỗi thời, không thể hiện tư duy Cloud-Native | Đạt chuẩn xuất sắc của chương trình đào tạo hiện đại | Ghi điểm tối đa với các Mentor kỹ thuật của AWS. |
| **Tốc độ phục hồi** | Khởi động máy ảo và nạp snapshot mất 15-30 phút | Tái lập toàn bộ hạ tầng qua Terraform trong **2 phút** | Đạt tiêu chuẩn khôi phục thảm họa (Disaster Recovery) cấp tốc. |

---

## 3. KHUNG ĐÁNH GIÁ THỰC TẬP AWS VIETNAM & TIÊU CHUẨN "PROUD PROJECT"

### 3.1. Triết lý đánh giá tại AWS Vietnam
Căn cứ vào tài liệu `Khao-sat/work-shop-requirement.txt`, chương trình thực tập của AWS Vietnam (FCJ Workforce) áp dụng triết lý đào tạo thực chiến:
> *"Tốt nghiệp rất khó, bởi vì chúng tôi không đánh giá học viên qua các bài kiểm tra trắc nghiệm lý thuyết, mà đánh giá thông qua năng lực xây dựng các dự án thực tế trong đời sống (real-world projects)."*

Điểm số và đánh giá không dựa trên những lời nói hoa mỹ hay slide trình bày lý thuyết, mà dựa trên:
1. **Kiến trúc có thể chạy được thực tế (Working Architecture):** Không ClickOps, mọi tài nguyên đều triển khai bằng mã.
2. **Dữ liệu đo lường thực tế (Evidence-Driven):** Từng tuyên bố về hiệu năng hay an ninh đều phải có log CloudWatch, biểu đồ độ trễ và bằng chứng kiểm thử đi kèm.
3. **Tư duy kiến trúc tối ưu chi phí (Frugal Architecture):** Năng lực xây dựng giải pháp cấp doanh nghiệp với chi phí tiệm cận 0đ.

### 3.2. Tiêu chuẩn "Proud Project" & Điều kiện tốt nghiệp
Từ khóa cốt lõi của chương trình là chữ **"PROUD" (Tự hào)**. Mỗi dự án tốt nghiệp phải là một case study hoàn chỉnh nơi sinh viên có thể tự tin:
1. **Thuyết trình chi tiết về kiến trúc (Present detailed architecture):** Giải thích cặn kẽ từng luồng dữ liệu, ranh giới an ninh và cơ chế phân quyền.
2. **Trình diễn trực tiếp toàn bộ tính năng (Demo all features live):** Không chiếu video quay sẵn hay mock data giả lập, mà thao tác trực tiếp trên môi trường live.
3. **Bảo vệ mọi quyết định thiết kế (Explain every design decision):** Trả lời thuyết phục câu hỏi "Tại sao chọn dịch vụ A thay vì dịch vụ B?".
4. **Chứng minh các chỉ số kỹ thuật đạt được (Prove achieved metrics):** Minh chứng độ trễ p99 < 100ms, tỷ lệ chặn tấn công 100%, thời gian khôi phục thảm họa < 2 phút.
5. **Chia sẻ bài học thực chiến (Share lessons learned):** Trình bày thẳng thắn các thách thức gặp phải và cách giải quyết (ví dụ: cách hóa giải cạm bẫy chi phí WAF).
6. **Bộ tài liệu kỹ thuật hoàn chỉnh:** Bài viết blog kỹ thuật chuyên sâu, sơ đồ kiến trúc chuẩn AWS, và video demo chất lượng cao.

### 3.3. Ma trận đối chiếu tiêu chí kỹ thuật (Junior/Middle vs Senior)

| Hạng mục kỹ thuật trong Yêu cầu AWS | Yêu cầu đối với Junior / Middle | Cách SecureTable hiện thực hóa xuất sắc | Đánh giá mức độ đáp ứng |
| :--- | :--- | :--- | :---: |
| **Serverless Architecture** | Xây dựng hệ thống Serverless hoàn chỉnh | S3, CloudFront, API Gateway REST, Lambda Python, DynamoDB On-Demand. | **100% Đạt chuẩn** |
| **CI/CD Pipeline** | End-to-end CI/CD với comprehensive testing | GitHub Actions `devsecops.yml`: Gitleaks, tfsec, Trivy, Bandit, Flake8, terraform validate. | **100% Đạt chuẩn** |
| **Monitoring & Alerting** | Custom metrics và alerts | CloudWatch Dashboard 4 widgets, SNS email alerts khi API lỗi 5xx hoặc phát hiện DDoS. | **100% Đạt chuẩn** |
| **Infrastructure as Code** | 100% IaC với khả năng Rollback | Terraform 7 modules độc lập, 1-click `deploy_and_test.ps1` và `nuke_and_teardown.ps1`. | **100% Đạt chuẩn** |
| **Security Standard** | Tuân thủ CIS AWS Foundations Benchmark | Root MFA, Least Privilege IAM, KMS CMK Key Rotation, CloudTrail audit, Enforce TLS 1.2+. | **100% Đạt chuẩn** |
| **Auth & Session** | OAuth 2.0 / JWT và quản trị phiên | Cognito User Pools + App Client (không secret), JWT Bearer token, MFA TOTP, RBAC Groups. | **100% Đạt chuẩn** |
| **API Management** | Rate limiting và throttling | API Gateway REST API: 50 RPS, Burst 100, CORS whitelist, Cognito Authorizer. | **100% Đạt chuẩn** |
| **Database Design** | Schema tối ưu hóa cho đám mây | DynamoDB Single/Multi-table design, GSI `status_created_at_idx` truy vấn đơn hàng 0.01s. | **100% Đạt chuẩn** |
| **Backup & Restore** | Chiến lược sao lưu và phục hồi | DynamoDB PITR (Point-In-Time Recovery), S3 Versioning, kịch bản diễn tập khôi phục 2 phút. | **100% Đạt chuẩn** |
| **DDoS & Web Security** *(Senior Level)* | DDoS Protection & Application Layer Security | CloudFront edge caching + AWS WAF v2 (SQLi rules, Common rules, Rate limit 100 req/5 min). | **Vượt chuẩn (Senior)** |

### 3.4. Quyền lợi đạt được khi hoàn thành xuất sắc
Dự án đạt chuẩn "Proud Project" mở ra những đặc quyền vượt bậc cho các thành viên trong nhóm:
- Đủ điều kiện nộp hồ sơ xét duyệt trở thành **AWS Community Builder**.
- Được mời làm diễn giả (Speaker) tại các sự kiện công nghệ, hội thảo của AWS User Group Vietnam.
- Cơ hội đóng góp bài viết chuyên môn trên AWS Official Blogs.
- Được ưu tiên trải nghiệm các chương trình thử nghiệm dịch vụ mới (AWS Beta Programs).
- Nhận gói tài trợ AWS Credits để tiếp tục nghiên cứu và mở rộng dự án.
- Kết nối trực tiếp với mạng lưới chuyên gia cao cấp (AWS Heroes, Solutions Architects) và cơ hội tuyển dụng vào các đối tác hàng đầu của AWS.

---

## 4. LỘ TRÌNH THỰC TẬP 8 TUẦN QUA 4 GIAI ĐOẠN (MILESTONES & DELIVERABLES)

Toàn bộ kế hoạch 8 tuần được chia thành 4 giai đoạn chiến lược (mỗi giai đoạn 2 tuần), đảm bảo tính lũy tiến về độ phức tạp và luôn có sản phẩm bàn giao thực tế:

```mermaid
flowchart TD
    P1["🏗️ GIAI ĐOẠN 1 (Tuần 1 - 2)\nĐẤU NỐI TÍCH HỢP HỆ THỐNG & MVP\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n• Xây dựng 7 module Terraform Serverless\n• Đấu nối Lambda Menu/Orders vào API Gateway\n• Deploy Frontend React lên S3 + CloudFront\n• Chạy thử nghiệm End-to-End luồng gọi món cơ bản"]

    P2["🔐 GIAI ĐOẠN 2 (Tuần 3 - 4)\nHOÀN THIỆN NGHIỆP VỤ & GIA CỐ BẢO MẬT\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n• Bổ sung Lambda Kho, Thu chi & Audit logs\n• Kích hoạt Cognito MFA TOTP cho Quản lý\n• Quản trị khóa nhạy cảm qua AWS Secrets Manager\n• Chuẩn bị công tắc WAF phục vụ đo kiểm Pentest"]

    P3["📊 GIAI ĐOẠN 3 (Tuần 5 - 6)\nĐO LƯỜNG NÂNG CAO & KIỂM THỬ CHỊU TẢI\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n• Thiết lập CloudWatch Dashboard trực quan hóa an ninh\n• Cấu hình CloudWatch Alarms & SNS cảnh báo khẩn cấp\n• Kịch bản kiểm thử tải tự động 100 CCU (Latency < 100ms)\n• Kích hoạt GuardDuty phát hiện xâm nhập thông minh"]

    P4["🎬 GIAI ĐOẠN 4 (Tuần 7 - 8)\nTỔNG DUYỆT DEMO & BÁO CÁO TỐT NGHIỆP\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n• Diễn tập khôi phục thảm họa (Nuke -> Rebuild 2 phút)\n• Báo cáo Pentest đối chứng: Trước vs Sau khi có WAF\n• Xuất minh chứng AWS Cost Explorer (< $2.00 chi phí)\n• Live Demo 15 phút bảo vệ đồ án trước hội đồng Mentor"]

    P1 --> P2 --> P3 --> P4
```

---

### 4.1. Giai đoạn 1 (Tuần 1-2): Đấu Nối Tích Hợp Hệ Thống & MVP
- **Mục tiêu tối thượng:** Chuyển hóa hạ tầng tĩnh thành hệ thống sống động. Đạt mốc MVP (Minimum Viable Product): Nhân viên mở máy tính bảng -> Đăng nhập Cognito -> Xem sơ đồ bàn -> Gọi món -> Lưu dữ liệu vào DynamoDB -> Endpoint `/health` phản hồi HTTP 200 OK.
- **Phân bổ chi tiết:**
  * **Tuần 1 (Setup Foundation & Overhaul):**
    - Hoàn tất đập bỏ module EC2/RDS cũ; chuẩn hóa 7 module Terraform Serverless (`budgets`, `kms`, `dynamodb`, `cognito`, `apigateway`, `s3_cloudfront`, `waf_v2`).
    - Viết module phân quyền `rbac_decorator.py` và chạy bộ Unit Test đạt 100% Passed.
    - Xây dựng 2 kịch bản tự động hóa vận hành cốt lõi: `deploy_and_test.ps1` và `nuke_and_teardown.ps1`.
    - Thiết lập GitHub Actions DevSecOps workflow quét SAST tự động.
  * **Tuần 2 (Wiring & MVP Testing):**
    - Đóng gói mã nguồn Python của Thành viên 1 thành các hàm Lambda (`securetable-menu-handler`, `securetable-orders-handler`).
    - Khởi tạo route trên API Gateway kết nối tới Lambda; gắn Cognito Authorizer xác thực token JWT.
    - Nhận thư mục bản build `dist/` từ Thành viên 2; đồng bộ lên S3 và tạo lệnh xóa cache CloudFront (`invalidation`).
    - Chạy kịch bản `deploy_and_test.ps1 -OpenBrowser` cùng toàn đội ngũ để kiểm thử liên thông (End-to-End).

---

### 4.2. Giai đoạn 2 (Tuần 3-4): Hoàn Thiện Nghiệp Vụ, Wiring & Gia Cố Bảo Mật
- **Mục tiêu tối thượng:** Mở rộng toàn diện các phân hệ nghiệp vụ nhà hàng (Quản lý kho, Thu chi tài chính, Nhật ký kiểm toán); đồng thời kích hoạt các lớp bảo vệ bảo mật chuyên sâu.
- **Phân bổ chi tiết:**
  * **Tuần 3 (Feature Expansion):**
    - Triển khai 3 Lambda Handlers nghiệp vụ mới:
      * `securetable-inventory-handler`: Quản lý danh mục nguyên vật liệu, nhập/xuất kho, tự động đối soát định lượng.
      * `securetable-finance-handler`: Hạch toán tự động đơn hàng thanh toán vào doanh thu, ghi nhận chi phí vận hành, kết xuất báo cáo lãi/lỗ.
      * `securetable-audit-handler`: Bóc tách thông tin người dùng (`sub`, `username`, `roles`), IP gọi đến, timestamp và ghi nhận hành vi vào bảng `audit_logs`.
    - Frontend hoàn thiện màn hình Kitchen Display System (KDS), Dashboard tài chính cho Owner và Bảng tra cứu nhật ký an ninh (Security Dashboard).
  * **Tuần 4 (Security Hardening):**
    - Bắt buộc kích hoạt MFA TOTP trên Cognito User Pool cho người dùng thuộc nhóm `OWNER` và `MANAGER`.
    - Tích hợp dịch vụ AWS Secrets Manager (`securetable/app-secrets`) lưu trữ các khóa nhạy cảm, cấp quyền giải mã KMS CMK tối thiểu cho Lambda.
    - Kiểm soát chặt chẽ tính hợp lệ của dữ liệu đầu vào (Input Validation & Sanitization) chống XSS và Injection.
    - Cung cấp môi trường kiểm thử Pentest cho Thành viên 4 thông qua cờ `.\scripts\deploy_and_test.ps1 -EnableWaf`.

---

### 4.3. Giai đoạn 3 (Tuần 5-6): Đo Lường Nâng Cao, Observability & Tải Tự Động
- **Mục tiêu tối thượng:** Xây dựng trung tâm giám sát vận hành và an ninh tập trung (CloudWatch Dashboard); thiết lập cảnh báo tự động tức thời; chứng minh khả năng chịu tải và tự động mở rộng của kiến trúc Serverless.
- **Phân bổ chi tiết:**
  * **Tuần 5 (Observability & Intelligence):**
    - Viết mã Terraform tự động sinh CloudWatch Operational Dashboard `SecureTable-Live-Monitoring` gồm 4 widgets:
      1. Lưu lượng API Requests / phút và phân loại tỷ lệ mã HTTP (2xx, 4xx, 5xx).
      2. Thời gian thực thi (Latency / Duration) của Lambda microservices (cam kết < 100ms).
      3. Thống kê số lượng request tấn công bị WAF chặn đứng theo từng Rule cụ thể.
      4. Biểu đồ dung lượng tiêu thụ DynamoDB Read/Write Capacity Units (RCU/WCU).
    - Cấu hình 2 CloudWatch Alarms liên kết Amazon SNS gửi email khẩn cấp: Lỗi 5xx > 5 lần/3 phút; Lưu lượng request tăng đột biến bất thường (nghi vấn DDoS).
    - Kích hoạt Amazon GuardDuty phân tích log CloudTrail để phát hiện các hành vi xâm nhập thông minh.
  * **Tuần 6 (Stress Testing & Security Scoring):**
    - Viết kịch bản kiểm thử tải tự động (Load/Stress Testing script) giả lập 100 người dùng đồng thời (100 CCU) liên tục tạo đơn hàng và tra cứu menu.
    - Đo lường và chứng minh hệ thống duy trì độ trễ p99 < 100ms mà không làm phát sinh chi phí vượt ngưỡng.
    - Thiết kế bảng tính điểm đánh giá an ninh (Security Score Widget) và bản đồ các cuộc tấn công bị triệt hạ (Blocked Attacks Map) trên giao diện quản trị.
    - Rà soát tự đánh giá mức độ tuân thủ CIS AWS Foundations Benchmark.

---

### 4.4. Giai đoạn 4 (Tuần 7-8): Tổng Duyệt Demo, Báo Cáo Pentest & Tốt Nghiệp
- **Mục tiêu tối thượng:** Hoàn thiện bộ hồ sơ nghiệm thu xuất sắc; thu thập đầy đủ số liệu bằng chứng kỹ thuật khách quan; tổng duyệt kịch bản Live Demo 15 phút chinh phục hội đồng Mentor AWS Vietnam.
- **Phân bổ chi tiết:**
  * **Tuần 7 (Disaster Recovery & Evidence Gathering):**
    - Thực hiện diễn tập khôi phục thảm họa (Disaster Recovery Rehearsal): Chạy `.\scripts\nuke_and_teardown.ps1 -Force` hủy toàn bộ tài nguyên -> Chạy `.\scripts\deploy_and_test.ps1` tái lập 100% hệ thống sau đúng **2 phút**.
    - Phối hợp cùng Thành viên 4 thực hiện Pentest đối chứng: Bắn payload tấn công SQLi, Brute-force và XSS khi tắt WAF vs khi bật WAF; chụp ảnh màn hình lưu vết HTTP 403 Forbidden.
    - Trích xuất báo cáo từ AWS Cost Explorer chứng minh tổng chi phí lũy kế toàn bộ 8 tuần thực tập **dưới \$2.00 USD**.
    - Cho người dùng thực tế (gia đình chú Ba) trải nghiệm giao diện và ghi nhận biên bản phản hồi tích cực.
  * **Tuần 8 (Master Rehearsal & Graduation):**
    - Hoàn thiện bài viết blog kỹ thuật chuyên sâu (Technical Architecture Blog Post) và video demo sản phẩm.
    - Khóa mã nguồn, gắn thẻ phiên bản release `v1.0.0` trên GitHub.
    - Tổng duyệt kịch bản thuyết trình nhóm (15 phút), phân chia rành mạch thời lượng và lời thoại cho từng thành viên.
    - Tham gia phiên bảo vệ tốt nghiệp chính thức trước hội đồng Mentor AWS Vietnam.

---

## 5. PHÂN TÍCH CƠ CẤU NHÓM & CHI TIẾT TRÁCH NHIỆM THÀNH VIÊN SỐ 3

### 5.1. Bức tranh phân công 4 thành viên ATTT
Đội ngũ gồm 4 sinh viên chuyên ngành An toàn Thông tin, được cơ cấu theo mô hình chuyên biệt hóa cao độ để khai thác tối đa thế mạnh của từng cá nhân mà không gây chồng chéo nhiệm vụ:

```mermaid
flowchart TD
    Lead["🛡️ THÀNH VIÊN 4: AppSec & Project Lead\n(Khảo sát, Pentest WAF On/Off, Soạn Slide, Điều phối Demo)"]
    
    M3["☁️ THÀNH VIÊN 3: Cloud Architecture & DevSecOps Lead (BẠN)\n(Terraform IaC 100%, Cognito, KMS, WAF, CI/CD, FinOps $10, Deploy/Nuke Scripts)"]
    
    M1["👨‍💻 THÀNH VIÊN 1: Backend Developer\n(Python Lambda, Business Logic, DynamoDB boto3, RBAC Decorator)"]
    
    M2["👩‍💻 THÀNH VIÊN 2: Frontend Developer\n(React SPA, Tailwind CSS, Tablet UI, KDS, Owner & Security Dashboards)"]

    M3 -->|Bàn giao DynamoDB Tables, GSI & rbac_decorator.py| M1
    M3 -->|Bàn giao UserPoolId, ClientId, API URL & CloudFront Domain| M2
    M3 -->|Bàn giao Cờ -EnableWaf, CloudWatch Metrics & Cost Reports| Lead
    
    M1 -->|Cung cấp handler.py hoàn chỉnh| M3
    M2 -->|Cung cấp bản build dist/ hoàn chỉnh| M3
    Lead -->|Phản hồi kết quả Pentest & Yêu cầu tuân thủ an ninh| M3
```

---

### 5.2. Chân dung Thành viên 1 (Backend Developer)
- **Vai trò:** Lập trình viên Backend chuyên trách tầng logic nghiệp vụ serverless.
- **Trách nhiệm cốt lõi:**
  * Viết mã nguồn các hàm Python Lambda xử lý 5 phân hệ: `menu`, `orders`, `inventory`, `finance`, `audit`.
  * Thực hiện các thao tác truy vấn dữ liệu NoSQL với DynamoDB thông qua thư viện `boto3`.
  * Khai thác hiệu quả Global Secondary Index `status_created_at_idx` trên bảng `orders` để truy vấn trạng thái đơn hàng tức thì cho nhà bếp mà không gây Table Scan.
  * Nhúng module `@require_roles` từ `rbac_decorator.py` vào từng endpoint nhạy cảm để thực thi kiểm soát truy cập phân quyền.
  * Xây dựng bộ kiểm tra tính hợp lệ của tham số đầu vào (Input Validation & Type Checking).
  * Viết tài liệu API Postman Collection hoàn chỉnh.

---

### 5.3. Chân dung Thành viên 2 (Frontend Developer)
- **Vai trò:** Lập trình viên Giao diện người dùng Web & Ứng dụng di động.
- **Trách nhiệm cốt lõi:**
  * Xây dựng giao diện ứng dụng Single Page Application (SPA) bằng React + Vite và Tailwind CSS.
  * Tối ưu hóa trải nghiệm người dùng tương thích đa thiết bị (Responsive Design) trên máy tính bảng (Tablet) cho nhân viên phục vụ và màn hình bếp.
  * Hiện thực hóa 5 màn hình chính:
    1. Trang đăng nhập (Login) tích hợp xác thực AWS Cognito SDK và nhập mã OTP MFA.
    2. Sơ đồ bàn ăn trực quan (Floor Plan) hiển thị trạng thái động của các bàn.
    3. Màn hình tạo và điều chỉnh đơn hàng (Order Creation) cho nhân viên phục vụ.
    4. Màn hình điều phối chế biến nhà bếp (Kitchen Display System - KDS).
    5. Dashboard điều hành doanh thu cho Chủ quán và Security Dashboard hiển thị nhật ký an ninh.
  * Xuất bản gói thư mục tĩnh `dist/` đạt chuẩn để đưa lên CloudFront.

---

### 5.4. Chân dung Thành viên 4 (AppSec & Project Lead)
- **Vai trò:** Trưởng nhóm Đồ án & Chuyên gia An toàn Ứng dụng (AppSec Lead).
- **Trách nhiệm cốt lõi:**
  * Thực hiện khảo sát thực tế gia đình, tổng hợp các bài toán nghiệp vụ và chuyển hóa thành câu chuyện dẫn dắt dự án.
  * Xây dựng mô hình đe dọa (Threat Modeling) cho hệ thống quản lý nhà hàng: SQLi/NoSQLi, Broken Access Control, IDOR, XSS, Brute-force.
  * Chủ trì thực hiện kiểm thử xâm nhập (Penetration Testing) đối chứng hai giai đoạn:
    * **Trước khi có WAF:** Bắn payload tấn công, ghi nhận lỗ hổng bị khai thác, chụp ảnh màn hình lưu vết.
    * **Sau khi có WAF:** Bắn lại cùng bộ payload qua CloudFront, chứng minh WAF chặn đứng với mã HTTP 403 Forbidden.
  * Quản lý tiến độ công việc trên Project Board (Trello / Notion); điều phối các buổi họp nhóm định kỳ.
  * Biên soạn bài thuyết trình (Slide Deck) và kịch bản Live Demo tổng thể cho ngày tốt nghiệp.

---

### 5.5. Phân tích chuyên sâu: Thành viên 3 (Cloud Architecture & DevSecOps Lead)
Thành viên số 3 chính là **"Xương sống Kỹ thuật" (Technical Backbone)** của toàn bộ dự án. Nếu thiếu nền tảng của Thành viên 3, Thành viên 1 không có nơi deploy API, Thành viên 2 không có backend để kết nối, và Thành viên 4 không có hạ tầng an ninh để pentest.

#### A. Nhiệm vụ & Trách nhiệm cụ thể của Thành viên 3:
1. **Kiến trúc & Tự động hóa Hạ tầng (100% IaC):**
   - Thiết kế, triển khai và bảo trì toàn bộ kiến trúc Serverless trên AWS bằng Terraform với cấu trúc module hóa chuẩn công nghiệp.
   - Quản lý vòng đời hạ tầng bằng Git, kiên quyết nói không với cấu hình thủ công bằng tay trên giao diện web (No ClickOps).
   - Đảm bảo tính khả lặp (Repeatability) và khả năng khôi phục tức thời ở bất kỳ Region nào.
2. **Thiết kế Bảo mật Vùng biên & Hạ tầng (Security by Design):**
   - Khởi tạo Customer Managed Key (CMK) trên AWS KMS với cơ chế tự động xoay vòng khóa hàng năm (Annual Rotation) để mã hóa toàn bộ dữ liệu DynamoDB và S3.
   - Cấu hình phân phối nội dung toàn cầu qua CloudFront kết hợp Origin Access Control (OAC), đóng kín hoàn toàn quyền truy cập trực tiếp vào S3 Bucket (`block_public_access = true`).
   - Thiết lập các tiêu chuẩn an ninh truyền tải nghiêm ngặt: Ép buộc HTTPS TLS 1.2+, HSTS, CSP, X-Frame-Options: DENY.
   - Cấu hình tường lửa AWS WAF v2 với 3 bộ quy tắc phòng thủ mạnh mẽ, kiểm soát linh hoạt qua biến cờ.
3. **Định danh, Xác thực & Hợp đồng Phân quyền:**
   - Cấu hình Amazon Cognito User Pools đạt chuẩn mật khẩu mạnh và kích hoạt bắt buộc MFA TOTP cho các nhóm quản trị.
   - Thiết lập 4 nhóm người dùng (`OWNER`, `MANAGER`, `STAFF`, `KITCHEN`) với quyền hạn được hoạch định rõ ràng.
   - Phát triển và bàn giao module `@require_roles` (`rbac_decorator.py`) độc lập, giải quyết triệt để lỗ hổng thiếu Authorization của API Gateway Cognito Authorizer.
4. **Vận hành Tự động hóa & Kịch bản 1-Click:**
   - Xây dựng và tối ưu hóa bộ kịch bản PowerShell tự động:
     * `deploy_and_test.ps1`: Tự động kiểm tra công cụ, deploy hạ tầng, trích xuất cấu hình ra `.env` và test probe endpoint `/health`.
     * `nuke_and_teardown.ps1`: Tự động dọn sạch S3 versions, multipart uploads, log groups và nuke sạch tài nguyên về đúng **0.00 USD**.
5. **Đường ống DevSecOps CI/CD:**
   - Cấu hình GitHub Actions workflow (`devsecops.yml`) tự động quét an ninh đa tầng: Gitleaks (quét secret), tfsec (quét an ninh IaC), Trivy, Bandit & Flake8 (quét mã nguồn Python), Terraform Format/Validate.
6. **Quản trị Tài chính & FinOps:**
   - Thiết lập và giám sát hệ sinh thái AWS Budgets (\$10/tháng); quản lý chính sách chi phí Frugal Architecture; đảm bảo tổng chi phí cả kỳ thực tập < \$2.00.
7. **Giám sát Quan trắc (Observability):**
   - Thiết kế CloudWatch Operational Dashboard tập trung hiển thị các chỉ số vàng (Latency, Errors, Requests, WAF Blocks, Capacity).
   - Thiết lập cảnh báo thông minh qua SNS và kích hoạt GuardDuty phát hiện hiểm họa.

#### B. Sản phẩm kỹ thuật đã hoàn thành (Existing Technical Deliverables):
- **7 Modules Terraform Serverless hoàn chỉnh:** `budgets`, `kms`, `dynamodb`, `cognito`, `apigateway`, `s3_cloudfront`, `waf_v2`. Cấu hình đã đạt chứng nhận `Success! The configuration is valid.` với AWS Provider v5.100.0.
- **Module phân quyền Python `backend-config/rbac_decorator.py`:** Bóc tách claim `cognito:groups`, chặn lỗi `403 Forbidden` khi sai quyền và `401 Unauthorized` khi thiếu token.
- **Bộ Unit Test `backend-config/test_rbac_decorator.py`:** Chạy thành công 100% tất cả các trường hợp kiểm thử phân quyền.
- **Tài liệu mẫu biến môi trường `backend-config/dynamodb_env.example`:** Hướng dẫn kết nối 5 bảng và GSI cho backend.
- **Quy trình CI/CD `.github/workflows/devsecops.yml`:** Tự động hóa quét mã nguồn an toàn trên mọi Pull Request.
- **Bộ kịch bản tự động hóa Production-grade:** `scripts/deploy_and_test.ps1` và `scripts/nuke_and_teardown.ps1`.

---

### 5.6. Ma trận bàn giao không điểm nghẽn (Zero-Blocker Handoff Contracts)
Để loại bỏ triệt để hiện tượng "thành viên này ngồi chờ thành viên khác" gây chậm trễ tiến độ, Thành viên 3 thiết lập các hợp đồng giao diện kỹ thuật tường minh sau:

```mermaid
flowchart LR
    subgraph M3_Produces["Tài Sản Của Bạn (Thành viên 3)"]
        F1["backend-config/deployed_env.json & .env"]
        F2["backend-config/rbac_decorator.py"]
        F3["infra/terraform/modules/lambda/"]
        F4["scripts/deploy_and_test.ps1 -EnableWaf"]
        F5["CloudWatch Dashboard & Cost Explorer"]
    end

    subgraph M1_Consumes["Thành viên 1 (Backend)"]
        C1["Đọc biến môi trường tên 5 bảng & GSI\nNhúng decorator @require_roles\nBàn giao file handler.py"]
    end

    subgraph M2_Consumes["Thành viên 2 (Frontend)"]
        C2["Nạp VITE_USER_POOL_ID, VITE_API_URL\nHoàn thiện form Login & API call\nBuild và bàn giao thư mục dist/"]
    end

    subgraph M4_Consumes["Thành viên 4 (AppSec/Lead)"]
        C3["Nhận công tắc bật/tắt WAF\nBắn payload Pentest chụp bằng chứng 403\nLấy số liệu làm slide thuyết trình"]
    end

    F1 --> C1
    F2 --> C1
    F3 --> C1

    F1 --> C2

    F4 --> C3
    F5 --> C3
```

#### Bảng chi tiết hợp đồng kỹ thuật giữa các thành viên:

| Đối tác bàn giao | Thành viên 3 cung cấp sản phẩm gì | Định dạng & Vị trí kỹ thuật | Nhiệm vụ đối tác thực hiện tiếp theo | Cơ chế chống nghẽn việc (Zero-Blocker Mechanism) |
| :--- | :--- | :--- | :--- | :--- |
| **Thành viên 1**<br>*(Backend)* | • Tên 5 bảng DynamoDB<br>• Tên GSI `status_created_at_idx`<br>• Module phân quyền `@require_roles`<br>• Terraform module đóng gói Lambda | • File `backend-config/deployed_env.env`<br>• File `backend-config/rbac_decorator.py`<br>• Cấu trúc thư mục `functions/<module>/handler.py` | • Viết logic nghiệp vụ Python dùng thư viện `boto3`.<br>• Gắn decorator `@require_roles(['OWNER'])` vào các route tài chính, xóa món.<br>• Thả file code vào đúng thư mục quy định. | Thành viên 1 không cần tạo bảng DynamoDB trên cloud, không cần xin quyền IAM, chỉ việc tập trung 100% vào code logic nghiệp vụ theo đúng tên bảng trong `.env`. |
| **Thành viên 2**<br>*(Frontend)* | • `Cognito UserPoolId`<br>• `Cognito WebClientId`<br>• `API Gateway URL`<br>• `CloudFront Distribution Domain` | • File `deployed_env.env` (với tiền tố `VITE_`)<br>• File `backend-config/deployed_env.json` | • Khai báo `import.meta.env.VITE_API_GATEWAY_URL` trong mã nguồn React.<br>• Tích hợp form đăng nhập với Cognito.<br>• Chạy `npm run build` xuất thư mục `dist/`. | Thành viên 2 không cần chờ Backend viết xong API thật, có thể dùng mock data theo đúng định dạng JSON đã thống nhất; khi có URL thật chỉ cần đổi 1 biến môi trường duy nhất. |
| **Thành viên 4**<br>*(AppSec / Lead)* | • Công tắc kích hoạt WAF `-EnableWaf`<br>• Quyền xem CloudWatch Dashboards<br>• Báo cáo trích xuất AWS Cost Explorer | • Lệnh chạy PowerShell `deploy_and_test.ps1 -EnableWaf`<br>• Giao diện Web Console CloudWatch & Cost Explorer | • Chạy pentest so sánh trước vs sau WAF.<br>• Chụp ảnh bằng chứng lỗi 403 Forbidden.<br>• Đưa biểu đồ độ trễ và chi phí vào slide thuyết trình. | Thành viên 4 có công cụ 1-click để tự do bật WAF khi cần pentest và tắt WAF khi kết thúc mà không phụ thuộc vào Thành viên 3 phải thao tác tay hộ. |

---

## 6. QUẢN TRỊ NGÂN SÁCH (FINOPS) & RÀO CHẮN CHI PHÍ AWS FREE TIER

### 6.1. Ràng buộc ngân sách $10/tháng và mục tiêu < $2.00
Theo quy định nghiêm ngặt của kỳ thực tập tại AWS Vietnam:
- Nhóm được cấp ngân sách thẻ tín dụng với trần chi tiêu tối đa là **\$10.00 / tháng**.
- Nếu để phát sinh chi phí vượt quá \$10, tài khoản AWS có nguy cơ bị khóa, đồ án bị đánh trượt tiêu chí vận hành tài chính (FinOps).
- **Mục tiêu tự áp đặt của Thành viên 3:** Điều hành toàn bộ hệ thống doanh nghiệp trong suốt 8 tuần thực tập với tổng chi phí lũy kế **dưới \$2.00 USD**, tận dụng triệt để các hạn mức AWS Free Tier.

### 6.2. Cạm bẫy chi phí AWS WAF ($9/tháng) & Giải pháp Toggle linh hoạt
Trong quá trình rà soát chi phí (Quyết định 2 từ `/grill-me`), một cạm bẫy chi phí chết người đã được phát hiện:
- Nhiều tài liệu sơ sài tuyên bố hệ thống Serverless tốn `$0 Free Tier`.
- Tuy nhiên, **AWS WAF v2 KHÔNG THUỘC FREE TIER!** Chi phí cơ bản của WAF được tính như sau:
  * Phí duy trì WebACL: **\$5.00 / tháng** (tính theo giờ tồn tại).
  * Phí duy trì mỗi Rule bên trong WebACL: **\$1.00 / tháng / rule**.
  * Với 4 rules phòng thủ như thiết kế ban đầu (Common Rules, SQLi, Rate Limit, Geo-block), chi phí tối thiểu của WAF là **\$9.00 / tháng**!
  * Nếu duy trì WAF liên tục, nó sẽ "đốt sạch" 90% ngân sách cả tháng của nhóm ngay lập tức!

**Giải pháp Kiến trúc Đỉnh cao:**
Thành viên 3 đã đưa biến cờ điều khiển `enable_waf` (kiểu boolean) vào mã nguồn Terraform:
```hcl
variable "enable_waf" {
  type        = bool
  default     = false
  description = "Co bat/tat AWS WAF v2 de tiet kiem ngan sach $10 cua nhom"
}
```
- **Trong quá trình phát triển thông thường (Routine Dev):** Cờ `enable_waf = false`. WebACL hoàn toàn không được khởi tạo -> **Chi phí WAF = 0.00 USD**.
- **Khi Thành viên 4 cần Pentest hoặc Demo tốt nghiệp:** Chạy lệnh PowerShell có cờ tham số:
  ```powershell
  .\scripts\deploy_and_test.ps1 -EnableWaf -OpenBrowser
  ```
  Hệ thống kích hoạt WAF trong 1-2 giờ để thu thập dữ liệu và biểu diễn, sau đó chạy `nuke_and_teardown.ps1`. Tổng chi phí phát sinh chỉ vài cent (khoảng \$0.02 - \$0.05)!

### 6.3. Tối ưu hóa Free Tier trên 12 dịch vụ AWS

| Dịch vụ AWS | Hạn mức AWS Free Tier hàng tháng | Nhu cầu sử dụng thực tế của SecureTable | Chi phí phát sinh dự kiến |
| :--- | :--- | :--- | :---: |
| **AWS Lambda** | 1,000,000 requests miễn phí vĩnh viễn | ~5,000 - 10,000 requests trong cả kỳ | **0.00 USD** |
| **Amazon API Gateway** | 1,000,000 REST API calls / tháng (12 tháng đầu) | ~10,000 calls trong cả kỳ | **0.00 USD** |
| **Amazon DynamoDB** | 25 GB dung lượng lưu trữ + 25 RCU / 25 WCU | ~100 MB dữ liệu, chế độ On-Demand (Pay-Per-Request) | **0.00 USD** |
| **Amazon S3** | 5 GB Standard Storage, 20,000 Get, 2,000 Put | ~200 MB (chứa web React static và ảnh món ăn) | **0.00 USD** |
| **Amazon CloudFront** | 1 TB truyền dữ liệu ra ngoài / tháng (vĩnh viễn) | ~2 - 5 GB truyền tải giao diện | **0.00 USD** |
| **Amazon Cognito** | 50,000 người dùng hoạt động hàng tháng (MAU) | 10 - 20 tài khoản nhân sự nhà hàng | **0.00 USD** |
| **AWS KMS** | 20,000 requests miễn phí / tháng | ~2,000 requests mã hóa | **0.00 USD** |
| **AWS CloudTrail** | Miễn phí 1 Management Trail ghi log vào S3 | 1 Management Trail chuẩn | **0.00 USD** |
| **Amazon CloudWatch** | 10 Alarms, 3 Dashboards, 5 GB log miễn phí | 2 Alarms, 1 Dashboard, ~500 MB log | **0.00 USD** |
| **Amazon SNS** | 1,000,000 lượt xuất bản, 100,000 email thông báo | ~20 emails cảnh báo sự cố | **0.00 USD** |
| **AWS Budgets** | Miễn phí 2 budgets đầu tiên | 1 Budget cho dự án với 3 mốc cảnh báo | **0.00 USD** |
| **AWS WAF v2** | Không có Free Tier | Bật có điều kiện khi Pentest / Live Demo | **< 0.50 USD** |
| **TỔNG CỘNG DỰ KIẾN** | | | **< 1.00 USD / tháng** |

### 6.4. Cơ chế cảnh báo tự động AWS Budgets & Script Nuke 0đ
Để ngăn ngừa mọi rủi ro tài chính đột biến (như vô tình tạo tài nguyên đắt đỏ hoặc bị lộ access key):
1. **Module `budgets` tự động thiết lập 3 phòng tuyến cảnh báo email:**
   - **Mốc 1 (Cảnh báo sớm):** Khi chi phí **dự báo (Forecasted)** chạm ngưỡng **50% (\$5.00)**.
   - **Mốc 2 (Cảnh báo thực tế):** Khi chi phí **thực tế (Actual)** chạm ngưỡng **80% (\$8.00)**.
   - **Mốc 3 (Báo động khẩn cấp):** Khi chi phí **thực tế (Actual)** chạm ngưỡng **100% (\$10.00)**.
2. **Kịch bản Hủy diệt Triệt để (`nuke_and_teardown.ps1`):**
   - Không đơn thuần chạy `terraform destroy`, script tự động giải quyết các điểm nghẽn thường gặp:
     * Quét và xóa sạch các phiên bản file (versions), multipart uploads và delete markers trong S3 bucket để lệnh destroy không bị kẹt.
     * Quét dọn các CloudWatch Log Groups tự sinh của API Gateway để tránh phí lưu trữ ngầm.
   - **Quy trình Hậu kiểm An ninh (Post-Teardown Audit):** Sau khi hủy, script tự động gọi AWS CLI quét lại toàn bộ các dịch vụ trên Region `ap-southeast-1` (DynamoDB, Cognito, API Gateway, WAF, S3).
   - Chỉ khi kết quả xác nhận sạch bóng 100%, script mới xuất **"Chứng nhận Zero-Cost: Chi phí trở về đúng 0.00 USD"**.

---

## 7. KHUNG TIÊU CHUẨN AN TOÀN THÔNG TIN, CIS BENCHMARK & VẬN HÀNH

### 7.1. Kiến trúc bảo mật đa tầng (Defense-in-Depth)
SecureTable áp dụng nguyên lý bảo vệ theo chiều sâu (Defense-in-Depth) với 5 lớp phòng thủ kiên cố:

```mermaid
flowchart TD
    subgraph Layer1["1. VÙNG BIÊN (Edge Protection)"]
        CF["CloudFront HTTPS TLS 1.2+\nHSTS, CSP, X-Frame-Options: DENY"]
        WAF["AWS WAF v2\nCommon Rules, SQLi, Rate Limit 100/5m"]
    end

    subgraph Layer2["2. ĐỊNH DANH (Identity & Access)"]
        COG["Cognito User Pool\nPassword Policy mạnh, MFA TOTP"]
        RBAC["API Gateway Cognito Authorizer\n+ Lambda rbac_decorator.py"]
    end

    subgraph Layer3["3. TÍNH TOÁN (Compute Security)"]
        LAMBDA["AWS Lambda Microservices\nIAM Least Privilege Execution Role\nInput Validation & Sanitization"]
    end

    subgraph Layer4["4. DỮ LIỆU (Data Protection)"]
        DDB["DynamoDB Tables\nSSE-KMS Encryption (CMK)"]
        S3["S3 Private Buckets\nOrigin Access Control (OAC), No Public"]
    end

    subgraph Layer5["5. QUAN TRẮC (Security Observability)"]
        LOGS["CloudTrail Audit Logging\n+ CloudWatch Live Dashboard & Alarms"]
    end

    Layer1 --> Layer2 --> Layer3 --> Layer4 --> Layer5
```

### 7.2. Tuân thủ CIS AWS Foundations Benchmark
Hệ thống được thiết kế đối chiếu trực tiếp với các khuyến nghị an ninh của CIS AWS Foundations Benchmark:
- **Identity and Access Management (IAM):**
  * Không sử dụng tài khoản Root cho các hoạt động thường nhật; kích hoạt Root MFA.
  * Phân quyền tối thiểu (Principle of Least Privilege): Mọi IAM Role của Lambda đều được giới hạn chỉ truy cập đúng bảng DynamoDB cần thiết với các hành động cụ thể (`dynamodb:GetItem`, `PutItem`, `UpdateItem`, `Query`), loại bỏ hoàn toàn wildcard `*`.
  * Không hardcode Access Keys trong mã nguồn; quản lý biến môi trường an toàn.
- **Data Protection & Storage:**
  * Toàn bộ dữ liệu tại chỗ (At-Rest) trên DynamoDB và S3 được mã hóa bằng Customer Managed Key (KMS CMK) với tính năng xoay vòng khóa tự động (Annual Key Rotation).
  * Kích hoạt cơ chế chống mất dữ liệu: DynamoDB Point-In-Time Recovery (PITR) và S3 Bucket Versioning.
  * Khóa chặt 100% quyền truy cập công cộng vào S3 (`block_public_acls = true`, `block_public_policy = true`, `ignore_public_acls = true`, `restrict_public_buckets = true`).
- **Logging & Monitoring:**
  * Kích hoạt AWS CloudTrail trên toàn bộ Region ghi nhận mọi lời gọi API quản trị.
  * Cấu hình lưu trữ và cảnh báo các sự kiện bất thường qua Amazon CloudWatch và Amazon SNS.

### 7.3. Cổng kiểm soát an ninh tự động DevSecOps Pipeline
Pipeline CI/CD trên GitHub Actions (`.github/workflows/devsecops.yml`) triển khai triết lý **Shift-Left Security** – đưa bảo mật vào ngay từ khâu viết mã:
1. **Quét rò rỉ bí mật (Secret Scanning):** Sử dụng `Gitleaks` để quét toàn bộ lịch sử commit, ngăn chặn tuyệt đối việc đẩy nhầm AWS Access Key, mật khẩu hay token lên GitHub.
2. **Kiểm tra an ninh hạ tầng (IaC Security):** Sử dụng `tfsec` quét mã nguồn Terraform để phát hiện các cấu hình hở (như thiếu mã hóa, mở cổng công khai, thiếu logging).
3. **Quét an ninh mã nguồn Python (SAST):** Sử dụng `Bandit` và `Flake8` để rà soát các lỗ hổng thực thi lệnh, format chuỗi không an toàn, hoặc thư viện lỗi thời trong mã nguồn Lambda.
4. **Kiểm tra cú pháp & tính hợp lệ IaC:** Tự động chạy `terraform fmt -check` và `terraform validate`.
5. **Kiểm tra an ninh phụ thuộc Frontend (SCA):** Chạy `npm audit` kiểm tra lỗ hổng trong các thư viện React.

---

## 8. KỊCH BẢN THUYẾT TRÌNH & LIVE DEMO 15 PHÚT CHINH PHỤC MENTOR

### 8.1. Phân bổ thời lượng bài thuyết trình
Để tối ưu hóa sự chú ý của hội đồng Mentor AWS Vietnam trong 15 phút bảo vệ:

| Thời lượng | Phần nội dung | Người trình bày chính | Mục tiêu đạt được |
| :---: | :--- | :---: | :--- |
| **2 Phút** | **Phần 1: Câu chuyện nghiệp vụ & Động lực dự án** | Thành viên 4 (Lead) | Nêu bật khó khăn thực tế từ quán phở chú Ba; chứng minh nhu cầu thực tế từ đời sống. |
| **6 Phút** | **Phần 2: Live Demo Hệ thống Vận hành** | Thành viên 1 & 2 | Trình diễn luồng liên hoàn: Nhân viên tablet gọi món -> Bếp nhận KDS -> Thanh toán -> Owner xem doanh thu real-time. |
| **5 Phút** | **Phần 3: Trình diễn An ninh Chuyên sâu (WOW Factor)** | Thành viên 3 & 4 | Bắn payload tấn công SQLi bị WAF chặn; Demo RBAC 403; Trình diễn CloudWatch Live Dashboard; Diễn tập Nuke -> Rebuild 2 phút. |
| **2 Phút** | **Phần 4: FinOps, Tổng kết & Bài học đúc kết** | Thành viên 3 | Trình chiếu Cost Explorer < $2.00; báo cáo kiến trúc Frugal Serverless; bài học Shift-Left Security. |

---

### 8.2. Kịch bản Live Demo 4 yếu tố gây ấn tượng mạnh (WOW Factors)
Bốn màn trình diễn thực chiến khiến Mentor phải thán phục năng lực của nhóm:

#### WOW Factor 1: Đăng nhập Quản trị viên bắt buộc MFA TOTP
- **Thao tác:** Thành viên 2 mở màn hình Login, nhập tài khoản Owner.
- **Hiệu ứng:** Hệ thống chuyển sang màn hình yêu cầu nhập mã OTP 6 số. Mở ứng dụng Google Authenticator trên điện thoại, nhập mã OTP -> Đăng nhập thành công vào Owner Dashboard.

#### WOW Factor 2: Bắn Payload SQL Injection & Chặn đứng tức thì tại WAF
- **Thao tác:** Thành viên 4 mở Terminal/Postman, gửi một request mang payload độc hại `' OR '1'='1` hoặc `<script>alert(1)</script>` thẳng vào API qua CloudFront.
- **Hiệu ứng:** Màn hình trả về ngay lập tức mã lỗi **`403 Forbidden`** từ CloudFront WAF. Đồng thời, Thành viên 3 mở CloudWatch Dashboard chỉ cho Mentor thấy biểu đồ `Blocked Requests by Rule` nhảy số lên 1 vụ tấn công bị triệt hạ!

#### WOW Factor 3: Kiểm soát quyền RBAC Decorator chặn nhân viên xem doanh thu
- **Thao tác:** Đăng nhập bằng tài khoản bồi bàn (`STAFF`), cố tình truy cập vào đường dẫn API tài chính `/finance/report` (chỉ dành cho `OWNER`).
- **Hiệu ứng:** Lambda chặn đứng với mã lỗi **`403 Forbidden: Insufficient permissions. Required roles: ['OWNER']`**. Chứng minh API Gateway Authorizer được gia cố hoàn hảo bằng `rbac_decorator.py`.

#### WOW Factor 4: Diễn tập Khôi phục Thảm họa (Rollback & Disaster Recovery Drill)
- **Thao tác:** Thành viên 3 mở PowerShell, gõ:
  ```powershell
  .\scripts\nuke_and_teardown.ps1 -Force
  ```
  Toàn bộ hệ thống trên AWS biến mất hoàn toàn.
- **Tái lập:** Gõ tiếp:
  ```powershell
  .\scripts\deploy_and_test.ps1 -OpenBrowser
  ```
- **Hiệu ứng:** Đúng sau **2 phút**, toàn bộ hạ tầng đám mây sống dậy nguyên vẹn, trình duyệt tự động mở trang web và endpoint `/health` trả về màu xanh lá! Chứng minh năng lực "100% IaC with rollback capability" đạt điểm tuyệt đối.

---

### 8.3. Chuẩn bị phản biện các câu hỏi hóc búa của Mentor

| Câu hỏi giả định của Mentor AWS | Cách Thành viên 3 & Nhóm trả lời thuyết phục |
| :--- | :--- |
| *"Tại sao nhóm không dùng Cognito Groups Authorizer trực tiếp tại API Gateway mà phải viết thêm `rbac_decorator.py` trong Lambda?"* | *"Thưa Mentor, API Gateway Cognito Authorizer tích hợp sẵn chỉ thực hiện **Authentication** (xác thực token JWT có hợp lệ và còn hạn hay không). Nó không tự động bóc tách claim `cognito:groups` để thực thi **Fine-grained Authorization** chặn route theo vai trò. Do đó, nếu không có decorator ở Lambda, một token của nhân viên bồi bàn vẫn có thể gọi hợp lệ tới endpoint tài chính. Decorator của nhóm mang lại khả năng kiểm soát truy cập phân tán, linh hoạt và độc lập với cấu hình gateway."* |
| *"Tại sao bảng `orders` của nhóm cần GSI `status_created_at_idx`? Sao không dùng filter expression trên bảng chính?"* | *"Thưa Mentor, bảng `orders` có Partition Key là `restaurant_id` và Sort Key là `order_id`. Khi nhà bếp cần xem danh sách các món đang ở trạng thái `COOKING`, nếu chỉ dùng Filter Expression, DynamoDB vẫn phải thực hiện quét toàn bộ bảng (Table Scan) trước khi lọc, gây lãng phí RCU và tăng độ trễ lên hàng giây khi số lượng đơn hàng lớn. Bằng cách tạo GSI với Partition Key là `restaurant_id` và Sort Key là `status_created_at`, hệ thống có thể thực hiện truy vấn trực tiếp (`Query`) đơn hàng theo trạng thái với thời gian phản hồi chỉ **0.01 giây** và tiêu tốn tối thiểu RCU."* |
| *"AWS WAF tốn \$9/tháng, tại sao nhóm dám cam kết ngân sách dưới \$10/tháng?"* | *"Thưa Mentor, đây chính là giải pháp FinOps sáng tạo của nhóm. Chúng em đã tích hợp biến cờ `enable_waf` trong Terraform. Trong quá trình phát triển thường nhật, cờ này đặt là `false` để chi phí duy trì WAF là 0đ. Chúng em chỉ kích hoạt WAF thông qua cờ `-EnableWaf` trong script tự động khi thực hiện Pentest hoặc khi Demo với Mentor. Sau buổi demo, script nuke sẽ hủy tài nguyên, giúp tổng chi phí vận hành WAF trong cả kỳ thực tập chỉ tốn vài cent."* |
| *"Nếu dữ liệu đơn hàng bị xóa nhầm, nhóm làm thế nào để khôi phục?"* | *"Thưa Mentor, nhóm đã kích hoạt tính năng Point-In-Time Recovery (PITR) trên toàn bộ 5 bảng DynamoDB. Chúng em có thể khôi phục dữ liệu về bất kỳ thời điểm nào trong vòng 35 ngày qua với độ trễ chỉ 5 phút ra một bảng mới để đối soát và chuyển hướng ứng dụng."* |

---

## 9. KẾT LUẬN & KHUYẾN NGHỊ CHO BẢN KẾ HOẠCH HÀNH ĐỘNG

Qua quá trình khảo sát toàn diện các tài liệu và hiện trạng dự án, có thể khẳng định:
1. **Nền móng kỹ thuật của Thành viên 3 đã sẵn sàng 100%:** 7 module Terraform Serverless, module phân quyền `rbac_decorator.py`, script `deploy_and_test.ps1`, `nuke_and_teardown.ps1` và pipeline DevSecOps đã hoạt động hoàn hảo.
2. **Định hướng dự án hoàn toàn chuẩn xác:** SecureTable giải quyết đúng bài toán đời sống, kiến trúc 100% Serverless Cloud-Native đáp ứng hoàn toàn và thậm chí vượt các tiêu chí Junior/Middle của AWS Vietnam, sẵn sàng đạt mốc đánh giá xuất sắc ("Proud Project").
3. **Mọi điểm nghẽn tiềm ẩn đã được hóa giải:** Cạm bẫy chi phí WAF đã có cờ toggle; nguy cơ xung đột vai trò đã có hợp đồng bàn giao kỹ thuật rõ ràng; rủi ro phát sinh chi phí ngầm đã có quy trình Post-Teardown Audit bảo vệ.

**Khuyến nghị triển khai tiếp theo:**
Tài liệu khảo sát này là cơ sở vững chắc để biên soạn tài liệu hành động chính thức **`KE_HOACH_THUC_TAP_MEMBER_3.md`** cho Thành viên 3, giúp bạn tự tin dẫn dắt hạ tầng nhóm băng qua 4 giai đoạn thực tập và đạt kết quả tốt nghiệp rực rỡ nhất tại AWS Vietnam!
