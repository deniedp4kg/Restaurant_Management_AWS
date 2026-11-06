# 🎯 KẾ HOẠCH HÀNH ĐỘNG CHI TIẾT & LỘ TRÌNH PHỐI HỢP THỰC TẬP (WEEKS 1 - 8)
> **Dự án:** SecureTable – Restaurant Management System with AWS Security  
> **Đơn vị thực tập:** AWS Vietnam (Chương trình thực tập 8 tuần)  
> **Chuyên ngành:** An toàn Thông tin (Information Security)  
> **Thành viên:** Số 3 – Cloud Architecture & DevSecOps Lead  
> **Trạng thái nền tảng:** Đã hoàn thành 100% bản vẽ Terraform Serverless, module phân quyền `rbac_decorator.py`, script `deploy_and_test.ps1` và `nuke_and_teardown.ps1`.

---

## 📑 MỤC LỤC
1. [Tổng Quan Vị Trí Của Bạn & Chiến Lược Về Đích](#1-tổng-quan-vị-trí-của-bạn--chiến-lược-về-đích)
2. [Lộ Trình Hành Động 4 Giai Đoạn (Chi Tiết Từng Tuần)](#2-lộ-trình-hành-động-4-giai-đoạn-chi-tiết-từng-tuần)
   - [Giai đoạn 1 (Tuần 1-2): Đấu Nối Tích Hợp Hệ Thống & MVP](#giai-đoạn-1-tuần-1-2-đấu-nối-tích-hợp-hệ-thống--mvp)
   - [Giai đoạn 2 (Tuần 3-4): Hoàn Thiện Nghiệp Vụ & Gia Cố Bảo Mật](#giai-đoạn-2-tuần-3-4-hoàn-thiện-nghiệp-vụ--gia-cố-bảo-mật)
   - [Giai đoạn 3 (Tuần 5-6): Đo Lường Nâng Cao, Observability & Tải Tự Động](#giai-đoạn-3-tuần-5-6-đo-lường-nâng-cao-observability--tải-tự-động)
   - [Giai đoạn 4 (Tuần 7-8): Tổng Duyệt Demo, Báo Cáo Pentest & Tốt Nghiệp](#giai-đoạn-4-tuần-7-8-tổng-duyệt-demo-báo-cáo-pentest--tốt-nghiệp)
3. [Ma Trận Phối Hợp & Hợp Đồng Bàn Giao Kỹ Thuật (Zero-Blocker Matrix)](#3-ma-trận-phối-hợp--hợp-đồng-bàn-giao-kỹ-thuật-zero-blocker-matrix)
4. [Khung Đánh Giá & Kiểm Thử Tính Khả Thi Của Từng Milestone](#4-khung-đánh-giá--kiểm-thử-tính-khả-thi-của-từng-milestone)
5. [Bộ Tiêu Chuẩn Để Đạt Đánh Giá Tốt Nghiệp Xuất Sắc ("Proud Project")](#5-bộ-tiêu-chuẩn-để-đạt-đánh-giá-tốt-nghiệp-xuất-sắc-proud-project)
6. [Yêu Cầu Năng Lực Ở Bạn Để Hoàn Thành Xuất Sắc Nhất](#6-yêu-cầu-năng-lực-ở-bạn-để-hoàn-thành-xuất-sắc-nhất)

---

## 1. TỔNG QUAN VỊ TRÍ CỦA BẠN & CHIẾN LƯỢC VỀ ĐÍCH

Với vai trò là **Cloud Architecture & DevSecOps Lead**, bạn chính là **"Xương sống Kỹ thuật" (Technical Backbone)** của toàn nhóm. Nếu không có hạ tầng Serverless, cơ sở dữ liệu DynamoDB, cổng API Gateway và cơ chế định danh Cognito của bạn, Thành viên 1 (Backend) không có nơi triển khai logic và Thành viên 2 (Frontend) không có API để hiển thị dữ liệu.

```mermaid
flowchart LR
    subgraph Foundation["Nền Tảng Đã Xong (Day 1-2)"]
        TF["Terraform Serverless 7 Modules"]
        RBAC["rbac_decorator.py (100% Passed)"]
        Scripts["deploy_and_test.ps1 & nuke_and_teardown.ps1"]
    end

    subgraph Phase1["Giai Đoạn 1 (Tuần 1-2)"]
        P1["Đấu nối Lambda CRUD\nvào API Gateway"]
        P1_UI["Deploy bản build React\nlên S3 + CloudFront"]
    end

    subgraph Phase2["Giai Đoạn 2 (Tuần 3-4)"]
        P2["Hoàn thiện Kho, Thu chi\n& Audit Logs"]
        P2_Sec["Tối ưu WAF Rules\n& Secrets Manager"]
    end

    subgraph Phase3["Giai Đoạn 3 (Tuần 5-6)"]
        P3["CloudWatch Dashboard,\nMetrics, Alarms"]
        P3_Test["Kịch bản kiểm thử tải\n& Giả lập tấn công"]
    end

    subgraph Phase4["Giai Đoạn 4 (Tuần 7-8)"]
        P4["Báo cáo Pentest So sánh\nTrước vs Sau WAF"]
        P4_Grad["Live Demo 15 phút\n& Tốt nghiệp Xuất sắc"]
    end

    Foundation --> Phase1 --> Phase2 --> Phase3 --> Phase4
```

---

## 2. LỘ TRÌNH HÀNH ĐỘNG 4 GIAI ĐOẠN (CHI TIẾT TỪNG TUẦN)

---

### GIAI ĐOẠN 1 (TUẦN 1-2): ĐẤU NỐI TÍCH HỢP HỆ THỐNG & MVP

> **Mục tiêu cốt lõi:** Biến hạ tầng tĩnh thành hệ thống sống động. Nhân viên mở được web trên tablet -> Đăng nhập Cognito -> Xem sơ đồ bàn -> Gọi món -> Dữ liệu vào DynamoDB -> Endpoint `/health` và các route nghiệp vụ cơ bản hoạt động trơn tru.

#### Các nhiệm vụ kỹ thuật ưu tiên của Bạn (Thành viên 3):
1. **Tạo Module Lambda trong Terraform (`infra/terraform/modules/lambda/`):**
   - Viết Terraform code để đóng gói và tự động triển khai mã nguồn Python của Thành viên 1 thành các AWS Lambda functions:
     * `securetable-menu-handler`
     * `securetable-orders-handler`
   - Thiết lập IAM Role Least-Privilege cho từng hàm: Chỉ cấp quyền `dynamodb:GetItem`, `PutItem`, `UpdateItem`, `Query` trên đúng bảng tương ứng, tuyệt đối không dùng `dynamodb:*`.
2. **Đấu nối Route trên API Gateway:**
   - Kết nối route `GET /menu`, `POST /menu` tới Lambda Menu.
   - Kết nối route `GET /orders`, `POST /orders`, `PATCH /orders/{id}/pay` tới Lambda Orders.
   - Bật Cognito Authorizer cho các route yêu cầu đăng nhập.
3. **Triển khai Bản Build Frontend đầu tiên lên CloudFront:**
   - Hướng dẫn Thành viên 2 chạy `npm run build` để xuất thư mục `dist/`.
   - Viết script đồng bộ `aws s3 sync dist/ s3://$s3Frontend` kèm lệnh `aws cloudfront create-invalidation` để cập nhật giao diện ngay lập tức.
4. **Phối hợp chạy thử nghiệm hệ thống (End-to-End Test):**
   - Chạy `.\scripts\deploy_and_test.ps1 -OpenBrowser` cùng cả nhóm để xác nhận mọi thành phần đều thông suốt.

---

### GIAI ĐOẠN 2 (TUẦN 3-4): HOÀN THIỆN NGHIỆP VỤ & GIA CỐ BẢO MẬT

> **Mục tiêu cốt lõi:** Mở rộng các tính năng quản lý kho (Inventory), thu chi (Finance), nhật ký an ninh (Audit Logs), đồng thời kích hoạt các lớp bảo vệ chuyên sâu.

#### Các nhiệm vụ kỹ thuật ưu tiên của Bạn (Thành viên 3):
1. **Triển khai thêm 3 Lambda Handlers:**
   - `securetable-inventory-handler`: Nhập/xuất kho, tự động cảnh báo tồn kho thấp.
   - `securetable-finance-handler`: Ghi nhận doanh thu từ đơn hàng đã thanh toán, tổng hợp thu chi hàng ngày.
   - `securetable-audit-handler`: Bóc tách actor, IP, timestamp và lưu vết vào bảng `audit_logs`.
2. **Kích hoạt MFA Bắt buộc cho Quản lý:**
   - Cấu hình chính sách Cognito User Pool: Bắt buộc tài khoản thuộc nhóm `OWNER` và `MANAGER` phải kích hoạt TOTP (Google Authenticator / Authy) khi đăng nhập lần đầu.
3. **Tích hợp AWS Secrets Manager:**
   - Tạo secret `securetable/app-secrets` chứa các cấu hình nhạy cảm (khóa mã hóa phụ, webhook thông báo).
   - Cấp quyền KMS Decrypt để Lambda đọc secret lúc khởi động.
4. **Chuẩn bị môi trường Pentest cho Thành viên 4:**
   - Kiểm tra hoạt động của công tắc WAF `.\scripts\deploy_and_test.ps1 -EnableWaf`.
   - Tạo kịch bản mẫu bắn payload thử nghiệm để Thành viên 4 đo lường.

---

### GIAI ĐOẠN 3 (TUẦN 5-6): ĐO LƯỜNG NÂNG CAO, OBSERVABILITY & TẢI TỰ ĐỘNG

> **Mục tiêu cốt lõi:** Xây dựng trung tâm giám sát an ninh (Security & Operational Dashboard), thiết lập hệ thống cảnh báo tự động, và thực hiện kiểm thử chịu tải để chứng minh hệ thống đạt chuẩn AWS.

#### Các nhiệm vụ kỹ thuật ưu tiên của Bạn (Thành viên 3):
1. **Thiết lập CloudWatch Operational Dashboard:**
   - Viết mã Terraform tạo Dashboard `SecureTable-Live-Monitoring`:
     * Widget 1: Số lượng API Requests / phút và tỷ lệ phản hồi 2xx vs 4xx vs 5xx.
     * Widget 2: Thời gian thực thi (Latency / Duration) của Lambda (Mục tiêu: < 100ms).
     * Widget 3: Số lượng request độc hại bị WAF chặn đứng (Blocked Requests by Rule).
     * Widget 4: Biểu đồ tiêu thụ dung lượng DynamoDB (RCU/WCU).
2. **Hệ thống Cảnh báo Bất thường (Alarms & Notifications):**
   - CloudWatch Alarm 1: Lỗi 5xx của API Gateway > 5 lỗi trong 3 phút -> Gửi email khẩn cấp qua Amazon SNS.
   - CloudWatch Alarm 2: Số lần gọi vượt ngưỡng (Potential DDoS) -> Cảnh báo cho Lead.
3. **Kịch bản Kiểm thử Chịu tải (Load Testing Automation):**
   - Viết kịch bản kiểm thử tự động (dùng Python `locust` hoặc PowerShell) giả lập 100 người dùng đồng thời gọi API gọi món.
   - Chứng minh kiến trúc Serverless tự động mở rộng (Auto-scaling) mượt mà mà không làm tăng chi phí.

---

### GIAI ĐOẠN 4 (TUẦN 7-8): TỔNG DUYỆT DEMO, BÁO CÁO PENTEST & TỐT NGHIỆP

> **Mục tiêu cốt lõi:** Chuẩn bị bài thuyết trình đỉnh cao 15 phút trước hội đồng Mentor AWS Vietnam, cung cấp đầy đủ số liệu chứng minh hệ thống đạt chuẩn "Proud Project", và diễn tập khôi phục thảm họa (Disaster Recovery).

#### Các nhiệm vụ kỹ thuật ưu tiên của Bạn (Thành viên 3):
1. **Diễn tập Khôi phục Hệ thống (Rollback & Disaster Recovery Drill):**
   - Trình diễn cho Mentor thấy: Chạy `.\scripts\nuke_and_teardown.ps1 -Force` để xóa sạch toàn bộ hệ thống -> Sau đó chạy `.\scripts\deploy_and_test.ps1` để khôi phục lại 100% chỉ sau đúng 2 phút.
   - *Đây là tiêu chí ăn điểm tuyệt đối về "100% Infrastructure as Code with rollback capability"!*
2. **Cung cấp Bằng chứng Kỹ thuật cho Slide Thuyết trình của Thành viên 4:**
   - Trích xuất biểu đồ WAF Metrics: Số cuộc tấn công SQLi/XSS bị chặn đứng tại CloudFront Edge.
   - Ảnh chụp màn hình AWS Cost Explorer: Lũy kế chi phí toàn bộ 8 tuần thực tập **< \$2.00 USD** (Bảo vệ tuyệt đối ngân sách \$10).
3. **Tổng duyệt Kịch bản Demo Trực tiếp (Live Demo Rehearsal):**
   - Đóng vai kỹ sư vận hành hạ tầng, giải thích từng quyết định kiến trúc khi Mentor đặt câu hỏi chuyên sâu.

---

## 3. MA TRẬN PHỐI HỢP & HỢP ĐỒNG BÀN GIAO KỸ THUẬT (ZERO-BLOCKER MATRIX)

Để loại bỏ hoàn toàn tình trạng "người này ngồi chờ người kia", dưới đây là hợp đồng giao tiếp kỹ thuật cụ thể giữa Bạn và 3 thành viên:

```mermaid
flowchart TD
    subgraph M3_Outputs["Sản Phẩm Của Bạn (Thành viên 3)"]
        ENV["backend-config/deployed_env.json & .env"]
        RBAC["backend-config/rbac_decorator.py"]
        TF_LAMBDA["infra/terraform/modules/lambda/"]
        WAF_TOGGLE["scripts/deploy_and_test.ps1 -EnableWaf"]
    end

    subgraph M1_Consumer["Thành viên 1 (Backend Dev)"]
        M1_Task["• Nhận tên bảng & GSI từ .env\n• Nhúng @require_roles vào hàm\n• Thả code handler.py vào module Lambda"]
    end

    subgraph M2_Consumer["Thành viên 2 (Frontend Dev)"]
        M2_Task["• Nhận UserPoolId & ClientId vào form Login\n• Nhận API URL để gọi Axios\n• Build React và gửi thư mục dist/"]
    end

    subgraph M4_Consumer["Thành viên 4 (AppSec / Lead)"]
        M4_Task["• Nhận công tắc bật/tắt WAF\n• Lấy biểu đồ CloudWatch Logs\n• Chụp ảnh bằng chứng 403 Forbidden"]
    end

    ENV --> M1_Consumer
    RBAC --> M1_Consumer
    TF_LAMBDA --> M1_Consumer

    ENV --> M2_Consumer

    WAF_TOGGLE --> M4_Consumer
```

### Bảng hợp đồng bàn giao chi tiết:
| Thành viên đối tác | Dữ liệu bạn cung cấp | Định dạng kỹ thuật | Điều kiện tiên quyết để họ hoàn thành |
| :--- | :--- | :--- | :--- |
| **Thành viên 1**<br>*(Backend)* | • Tên 5 bảng DynamoDB<br>• Tên GSI `status_created_at_idx`<br>• Module phân quyền | File `deployed_env.env` và file mã nguồn `rbac_decorator.py` | Bạn 1 chỉ cần code logic nghiệp vụ bằng Python `boto3`, không cần quan tâm đến cách tạo bảng hay cấu hình quyền IAM. |
| **Thành viên 2**<br>*(Frontend)* | • `Cognito UserPoolId`<br>• `Cognito WebClientId`<br>• `API Gateway URL`<br>• `CloudFront Domain` | File `deployed_env.env` có tiền tố `VITE_` | Bạn 2 chỉ cần import `import.meta.env.VITE_API_GATEWAY_URL` là ứng dụng tự động kết nối đúng đám mây. |
| **Thành viên 4**<br>*(AppSec / Lead)* | • Kịch bản bật WAF `-EnableWaf`<br>• Quyền xem CloudWatch Logs<br>• Báo cáo chi phí Cost Explorer | Lệnh chạy PowerShell và giao diện CloudWatch Dashboard | Bạn 4 có đầy đủ bằng chứng khoa học, số liệu thật để viết báo cáo và tự tin thuyết trình trước hội đồng. |

---

## 4. KHUNG ĐÁNH GIÁ & KIỂM THỬ TÍNH KHẢ THI CỦA TỪNG MILESTONE

Mỗi khi kết thúc một tuần, bạn hãy dùng bảng kiểm định khách quan này để tự chấm điểm trước khi báo cáo nhóm:

| Milestone | Tiêu chí Kiểm định Khách quan (Pass/Fail) | Công cụ & Lệnh kiểm tra | Kết quả đạt chuẩn |
| :---: | :--- | :--- | :---: |
| **Hạ tầng IaC** | Cú pháp Terraform 100% hợp lệ, không có lỗi cấu hình | `terraform validate` | `Success! The configuration is valid.` |
| **An ninh Mã nguồn** | Không có secret nào bị lộ, không có cấu hình hở cổng | `gitleaks detect` và `tfsec .` | 0 Critical/High issues |
| **Phân quyền RBAC** | Tài khoản STAFF gọi route của OWNER phải bị chặn đứng | `python test_rbac_decorator.py` | Trả về đúng mã **`403 Forbidden`** |
| **Cổng API & Tải** | Endpoint `/health` phản hồi tức thì với độ trễ thấp | `.\scripts\deploy_and_test.ps1` | HTTP 200 `{"status": "healthy"}` (< 100ms) |
| **Tường lửa WAF** | Chặn đứng payload `' OR '1'='1` khi bật WAF | Bắn curl / Postman có chứa SQLi payload | HTTP **`403 Forbidden`** từ CloudFront |
| **Kiểm soát Ngân sách** | Tổng chi phí phát sinh thực tế trên AWS | Kiểm tra trên AWS Budgets / Cost Explorer | Lũy kế chi phí **< \$2.00 / tháng** |
| **Khả năng Hủy diệt** | Xóa sạch 100% không còn bất kỳ dịch vụ nào chạy ngầm | `.\scripts\nuke_and_teardown.ps1 -Force` | Chứng nhận **Zero-Cost: 0.00 USD** |

---

## 5. BỘ TIÊU CHUẨN ĐỂ ĐẠT ĐÁNH GIÁ TỐT NGHIỆP XUẤT SẮC ("PROUD PROJECT")

Đối chiếu trực tiếp với tài liệu đánh giá của AWS Vietnam (`work-shop-requirement.txt`), để đạt được mức điểm tối đa ("Proud Project"):

1. **100% Serverless Cloud-Native:** Hệ thống không dùng bất kỳ máy ảo EC2 nào, hoàn toàn dựa trên API Gateway, Lambda, DynamoDB, S3 và CloudFront.
2. **100% Infrastructure as Code:** Toàn bộ hệ thống được định nghĩa bằng Terraform có module hóa chuyên nghiệp, có thể tái lập ở bất kỳ AWS Region nào sau 2 phút.
3. **Zero-Trust Security Architecture:**
   - Mã hóa tại chỗ (At-Rest) bằng khóa riêng Customer Managed Key (KMS CMK).
   - Mã hóa trên đường truyền (In-Transit) bằng HTTPS TLS 1.2+ với Strict Security Headers (HSTS, CSP).
   - Bảo mật danh tính: MFA cho cấp quản lý, phân quyền RBAC đa tầng (Cognito Groups + Lambda Decorator).
   - Bảo vệ tầng biên: AWS WAF v2 chống SQLi, XSS, và Brute-force rate limiting.
4. **DevSecOps Automation:** Pipeline CI/CD trên GitHub Actions tự động kiểm tra an ninh tĩnh (SAST), kiểm tra phụ thuộc (SCA) và kiểm tra lint trước khi hợp nhất mã.
5. **FinOps & Frugal Architecture (Kiến trúc tiết kiệm đỉnh cao):** Chứng minh khả năng vận hành hệ thống cấp doanh nghiệp với tổng chi phí thực tế **dưới \$2.00**, hoàn toàn nằm gọn trong Free Tier.

---

## 6. YÊU CẦU NĂNG LỰC Ở BẠN ĐỂ HOÀN THÀNH XUẤT SẮC NHẤT

Để bạn thực hiện công việc với phong thái đĩnh đạc của một **Lead Kỹ sư**:

### 6.1. Về mặt Thao tác Kỹ thuật:
- **Cài đặt AWS CLI và cấu hình Access Key ngay:** Đây là bước mở khóa cuối cùng để máy tính của bạn trực tiếp điều khiển đám mây AWS.
- **Tạo thói quen Nuke về 0đ:** Cứ sau mỗi buổi thực hành, hãy chạy `.\scripts\nuke_and_teardown.ps1 -Force`. Việc này vừa giúp bạn rèn luyện phản xạ vận hành, vừa bảo đảm tài khoản luôn ở mức **0.00 USD**.

### 6.2. Về mặt Giao tiếp & Dẫn dắt Nhóm:
- **Chủ động bàn giao trước hạn:** Đừng đợi các bạn hỏi mới gửi thông số. Hãy gửi ngay file `deployed_env.env` và `rbac_decorator.py` cho Bạn 1 và Bạn 2 kèm theo một lời nhắn hướng dẫn ngắn gọn.
- **Tập trung vào Bằng chứng (Evidence):** Khi họp nhóm hay báo cáo với Mentor, hãy mở thẳng CloudWatch Dashboard, kết quả chạy script màu xanh lá và ảnh chụp màn hình bị chặn 403. Số liệu thực tế sẽ nói thay cho năng lực của bạn!

### 6.3. Tâm thế Tự tin:
Bạn không chỉ là một sinh viên thực tập làm theo yêu cầu. Bạn đã tự tay tái cấu trúc một dự án từ mô hình lỗi thời sang kiến trúc Serverless chuẩn AWS, viết các kịch bản tự động hóa cấp độ production và thiết lập các chốt chặn an toàn thông tin chuyên nghiệp. Hãy tự tin bước vào các tuần tiếp theo và hoàn thành dự án một cách rực rỡ nhất!
