# BÁO CÁO ĐẶC TẢ KỸ THUẬT DEVSECOPS, AN TOÀN THÔNG TIN & HỢP ĐỒNG GIAO TIẾP
# PROJECT SECURETABLE — THÀNH VIÊN SỐ 3 (CLOUD ARCHITECTURE & DEVSECOPS LEAD)

> **Mã tài liệu:** `SPEC-DEVSECOPS-SECURETABLE-M3-V1.0`  
> **Dự án:** SecureTable – Restaurant Management System with AWS Security  
> **Chương trình:** AWS Vietnam Internship (Chương trình thực tập 8 tuần)  
> **Tác giả:** Specification Miner Survey 1 (`spec_miner_survey_1`)  
> **Đối tượng thụ hưởng:** Member 3 (Cloud Architecture & DevSecOps Lead)  
> **Hợp tác liên chức năng:** Member 1 (Backend), Member 2 (Frontend), Member 4 (AppSec / Project Lead)  
> **Trạng thái:** Hoàn tất khảo sát & Đặc tả kỹ thuật toàn diện (Specification Ready)

---

## MỤC LỤC TỔNG QUAN

1. [TỔNG QUAN & PHẠM VI KHẢO SÁT](#1-tổng-quan--phạm-vi-khảo-sát)
2. [DANH MỤC TÍNH NĂNG ĐÃ PHÁT HIỆN (FEATURES DISCOVERED)](#2-danh-mục-tính-năng-đã-phát-hiện-features-discovered)
3. [DANH MỤC TRƯỜNG HỢP BIÊN & DỊ THƯỜNG (EDGE CASES)](#3-danh-mục-trường-hợp-biên--dị-thường-edge-cases)
4. [ĐẶC TẢ TUÂN THỦ CIS AWS FOUNDATIONS BENCHMARK CHO SERVERLESS](#4-đặc-tả-tuân-thủ-cis-aws-foundations-benchmark-cho-serverless)
5. [ĐẶC TẢ ĐỐI CHIẾU AWS WELL-ARCHITECTED FRAMEWORK](#5-đặc-tả-đối-chiếu-aws-well-architected-framework)
6. [MÔ HÌNH HÓA MỐI ĐE DỌA (STRIDE) & KỊCH BẢN PENTEST TRƯỚC/SAU WAF](#6-mô-hình-hóa-mối-đe-dọa-stride--kịch-bản-pentest-trước-sau-waf)
7. [ĐẶC TẢ GIÁM SÁT, TELEMETRY & NGÂN SÁCH LỖI (OBSERVABILITY & ERROR BUDGET)](#7-đặc-tả-giám-sát-telemetry--ngân-sách-lỗi-observability--error-budget)
8. [ĐẶC TẢ HỆ THỐNG PHÂN QUYỀN 6 VAI TRÒ (RBAC 6 ROLES SPECIFICATION)](#8-đặc-tả-hệ-thống-phân-quyền-6-vai-trò-rbac-6-roles-specification)
9. [HỢP ĐỒNG BÀN GIAO KỸ THUẬT & TEMPLATES LIÊN THÀNH VIÊN](#9-hợp-đồng-bàn-giao-kỹ-thuật--templates-liên-thành-viên)
10. [SỔ TAY VẬN HÀNH & HÀNG RÀO KIỂM SOÁT NGÂN SÁCH $10/THÁNG](#10-sổ-tay-vận-hành--hàng-rào-kiểm-soát-ngân-sách-10tháng)

---

## 1. TỔNG QUAN & PHẠM VI KHẢO SÁT

### 1.1. Bối cảnh dự án
Dự án **SecureTable** là nền tảng quản lý nhà hàng chạy trên đám mây Amazon Web Services (AWS) được phát triển bởi nhóm 4 sinh viên chuyên ngành An toàn Thông tin trong khuôn khổ chương trình thực tập 8 tuần tại AWS Vietnam. Dự án giải quyết các vấn đề vận hành thực tế tại các hàng quán gia đình (như quán phở Chú Ba):
- Quản lý đặt bàn, tạo đơn gọi món tức thì qua thiết bị di động/tablet.
- Hiển thị đơn nấu ăn theo thời gian thực tại màn hình bếp (Kitchen Display System).
- Quản lý định lượng kho nguyên liệu và cảnh báo thiếu hàng tự động.
- Ghi nhận thu chi, xuất báo cáo tài chính minh bạch, ngăn chặn thất thoát và gian lận.
- **Trọng tâm An toàn Thông tin:** Xác thực người dùng qua Amazon Cognito có MFA TOTP, kiểm soát quyền truy cập RBAC 6 vai trò, mã hóa toàn bộ dữ liệu lưu trữ (SSE-KMS) và dữ liệu truyền tải (TLS 1.2+), lọc tấn công vùng biên bằng AWS WAF v2, và hệ thống nhật ký kiểm toán không thể chối bỏ (Audit Logs) trên DynamoDB & CloudTrail.

### 1.2. Nhiệm vụ của Thành viên số 3 (Cloud Architecture & DevSecOps Lead)
Member 3 giữ vai trò kiến trúc sư trưởng nền tảng hạ tầng và an ninh, chịu trách nhiệm thiết lập:
1. Toàn bộ hạ tầng đám mây 100% Serverless bằng Terraform (IaC) có khả năng rollback.
2. Kiểm soát chi phí nghiêm ngặt không vượt quá **\$10.00 USD/tháng**, bảo toàn ngân sách thực tập.
3. Cổng kiểm soát DevSecOps tự động hóa (SAST, Secrets Scanning, IaC Validation) qua GitHub Actions.
4. Cung cấp các hợp đồng tích hợp chuẩn hóa (API contract, environment variables, DynamoDB schemas) cho Member 1 (Backend) và Member 2 (Frontend).
5. Phối hợp với Member 4 (AppSec) thực hiện kiểm thử xâm nhập (Penetration Testing) so sánh trước/sau khi kích hoạt WAF (`deploy_and_test.ps1 -EnableWaf`).
6. Thiết lập quy trình vận hành 1-click deploy và nuke sạch về 0đ (`nuke_and_teardown.ps1`).

---

## 2. DANH MỤC TÍNH NĂNG ĐÃ PHÁT HIỆN (FEATURES DISCOVERED)

Dưới đây là bảng tổng hợp các tính năng và thành phần kỹ thuật đã được phát hiện và trích xuất từ mã nguồn Terraform, kịch bản PowerShell, mã nguồn Python và các tài liệu khảo sát yêu cầu:

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | **IAM & Auth** | Cognito User Pool | Quản lý người dùng, mật khẩu mạnh theo chuẩn CIS, MFA TOTP, bảo vệ phát hiện tài khoản | Email, mật khẩu, TOTP seed | User Pool ID, User Pool ARN, Endpoint | Reject password yếu, UserNotFoundException | `infra/terraform/modules/cognito/main.tf` |
| 2 | **IAM & Auth** | Cognito User Groups | Nhóm định danh phân quyền người dùng tương ứng với các vai trò nghiệp vụ | User Pool ID, tên Group | Group Precedence, Group ARN | Tên trùng lặp, vượt giới hạn | `infra/terraform/modules/cognito/main.tf` |
| 3 | **IAM & Auth** | Cognito Web Client | App Client không có client secret dành riêng cho ứng dụng React SPA | User Pool ID, Refresh Token Validity (30 ngày) | Client ID | NotAuthorizedException | `infra/terraform/modules/cognito/main.tf` |
| 4 | **Access Control** | RBAC Decorator (`@require_roles`) | Decorator Python trên Lambda kiểm tra claim `cognito:groups` trong requestContext | `allowed_roles` (List[str]), API Gateway event | HTTP 200 (tiếp tục hàm) hoặc HTTP 401/403 | Trả về 401 nếu thiếu claim; 403 nếu sai group | `backend-config/rbac_decorator.py` |
| 5 | **Database** | DynamoDB Orders Table | Bảng lưu đơn hàng (PAY_PER_REQUEST, SSE-KMS, PITR enabled) | PK: `restaurant_id`, SK: `order_id` | Table Name, Table ARN | ResourceNotFoundException, ConditionalCheckFailed | `infra/terraform/modules/dynamodb/main.tf` |
| 6 | **Database** | DynamoDB Orders GSI | Global Secondary Index truy vấn đơn theo trạng thái và thời gian không cần Scan | PK: `restaurant_id`, SK: `status_created_at` | Index Name: `status_created_at_idx` | ProvisionedThroughputExceeded (nếu có) | `infra/terraform/modules/dynamodb/main.tf` |
| 7 | **Database** | DynamoDB Menu Table | Bảng lưu danh mục món ăn nhà hàng | PK: `restaurant_id`, SK: `item_id` | Table Name, Table ARN | ValidationException | `infra/terraform/modules/dynamodb/main.tf` |
| 8 | **Database** | DynamoDB Inventory Table | Bảng quản lý kho nguyên liệu và định lượng | PK: `restaurant_id`, SK: `ingredient_id` | Table Name, Table ARN | ValidationException | `infra/terraform/modules/dynamodb/main.tf` |
| 9 | **Database** | DynamoDB Finance Table | Bảng ghi nhận doanh thu và chi phí hoạt động | PK: `restaurant_id`, SK: `date_txn_id` | Table Name, Table ARN | ValidationException | `infra/terraform/modules/dynamodb/main.tf` |
| 10 | **Database** | DynamoDB Audit Logs Table | Bảng lưu trữ nhật ký kiểm toán bất biến các sự kiện an ninh | PK: `restaurant_id`, SK: `timestamp_event_id` | Table Name, Table ARN | AccessDeniedException | `infra/terraform/modules/dynamodb/main.tf` |
| 11 | **API & Edge** | API Gateway REST API | Cổng kết nối REST API regional, tích hợp Cognito Authorizer | Swagger/OpenAPI, Resource definitions | Invoke URL, Rest API ID | 404 Not Found, 401 Unauthorized | `infra/terraform/modules/apigateway/main.tf` |
| 12 | **API & Edge** | Cognito Authorizer | Xác thực JWT Token tại tầng Gateway trước khi chuyển vào Lambda | Bearer JWT Token ở Header Authorization | Injected Claims trong `requestContext` | 401 Unauthorized khi token hết hạn/sai chữ ký | `infra/terraform/modules/apigateway/main.tf` |
| 13 | **API & Edge** | Healthcheck Mock Endpoint | Endpoint `/health` công khai trả về trạng thái hoạt động của hệ thống | HTTP GET `/health` | JSON `{"status": "healthy", ...}` (HTTP 200) | 500 nếu Gateway lỗi | `infra/terraform/modules/apigateway/main.tf` |
| 14 | **API & Edge** | API Gateway Throttling | Giới hạn tốc độ yêu cầu steady-state 50 RPS, burst 100 RPS | Request stream | Request pass hoặc 429 Too Many Requests | HTTP 429 khi vượt ngưỡng RPS | `infra/terraform/modules/apigateway/main.tf` |
| 15 | **API & Edge** | Gateway Responses CORS | Cấu hình Header CORS mặc định cho các mã lỗi 4XX và 5XX | Error triggers | Headers: Access-Control-Allow-Origin: * | Tránh lỗi CORS mù phía trình duyệt | `infra/terraform/modules/apigateway/main.tf` |
| 16 | **API & Edge** | CloudFront OAC CDN | Phân phối tĩnh Frontend từ S3 qua CDN bảo mật với Origin Access Control | HTTPS Request từ Client | Cached/Fetched Assets qua TLS 1.2+ | 403/404 định tuyến về index.html | `infra/terraform/modules/s3_cloudfront/main.tf` |
| 17 | **Security** | CloudFront Security Headers | Áp dụng chính sách bảo mật HSTS, X-Frame-Options: DENY, XSS Protection | CDN Response | Injected Security Headers | N/A (chính sách đính kèm phản hồi) | `infra/terraform/modules/s3_cloudfront/main.tf` |
| 18 | **Security** | S3 Block Public Access | Chặn tuyệt đối 100% mọi quyền truy cập công khai vào S3 Frontend & Assets | S3 API Calls | Private bucket access only | HTTP 403 Access Denied | `infra/terraform/modules/s3_cloudfront/main.tf` |
| 19 | **Security** | S3 Bucket Versioning | Lưu trữ các phiên bản của tài sản nghiệp vụ (hóa đơn, ảnh thực đơn) | PUT/DELETE object | Phiên bản hóa dữ liệu | Báo lỗi khi xoá nhầm nếu không có version id | `infra/terraform/modules/s3_cloudfront/main.tf` |
| 20 | **Security** | AWS KMS CMK | Khóa quản lý bởi khách hàng (CMK) với cơ chế tự động xoay vòng hàng năm | Plaintext data key request | Ciphertext + Encrypted Data Key | KMS InvalidKeyId, KMS AccessDenied | `infra/terraform/modules/kms/main.tf` |
| 21 | **Security** | AWS WAF v2 WebACL | Tường lửa lọc SQLi, CRS, và giới hạn tần suất 100 req/5min theo IP | Incoming HTTP/HTTPS requests | Allow / Block (HTTP 403) | HTTP 403 Forbidden kèm header WAF block | `infra/terraform/modules/waf_v2/main.tf` |
| 22 | **Cost Control** | WAF Enable Flag | Biến cờ `enable_waf` trong Terraform kiểm soát chi phí $9/tháng | Boolean flag (`true`/`false`) | WAF WebACL được tạo hoặc hủy | Tránh phát sinh phí $9 khi đang phát triển | `infra/terraform/variables.tf` |
| 23 | **Cost Control** | AWS Budgets Alert | Ngân sách giới hạn $10/tháng với 3 mốc cảnh báo (50% forecast, 80% actual, 100% actual) | Chi phí tiêu thụ tài khoản hàng tháng | Email thông báo tự động | Kích hoạt cảnh báo khẩn cấp khi chạm ngưỡng | `infra/terraform/modules/budgets/main.tf` |
| 24 | **DevSecOps** | GitHub Actions Pipeline | Tự động quét SAST (Gitleaks, tfsec, Trivy, Bandit, Flake8) và Validate IaC | Git Push / Pull Request | Báo cáo kiểm định an ninh & Build status | Pipeline fail và chặn merge nếu có lỗ hổng | `.github/workflows/devsecops.yml` |
| 25 | **Automation** | Deploy & Live Audit Script | Kịch bản PowerShell triển khai hạ tầng, kiểm tra trực tiếp AWS API và Smoke Test | Tham số `-EnableWaf`, `-OpenBrowser` | deployed_env.json, deployed_env.env | Báo lỗi chi tiết nếu thiếu quyền IAM hoặc sai cấu hình | `scripts/deploy_and_test.ps1` |
| 26 | **Automation** | Nuke & Zero-Cost Script | Kịch bản PowerShell dọn sạch S3, xóa sạch hạ tầng Terraform và hậu kiểm 360 độ | Xác nhận chuỗi 'DESTROY' hoặc `-Force` | Chứng nhận Zero-Cost: 100% sạch tài nguyên, $0.00 | Báo lỗi nếu tài nguyên bị lock hoặc kẹt | `scripts/nuke_and_teardown.ps1` |

---

## 3. DANH MỤC TRƯỜNG HỢP BIÊN & DỊ THƯỜNG (EDGE CASES)

| # | Feature | Input / Tình huống | Hành vi quan sát được & Cơ chế xử lý |
|---|---------|-------------------|--------------------------------------|
| 1 | RBAC Decorator | Request không mang Header `Authorization` hoặc Token không hợp lệ | API Gateway chặn từ Authorizer (401) hoặc Decorator nhận `claims = {}` -> Trả về HTTP 401 Unauthorized kèm thông điệp tiếng Việt tiêu chuẩn. |
| 2 | RBAC Decorator | Nhân viên `WAITER` cố gắng truy cập endpoint `/finance/report` (chỉ dành cho `ADMIN`/`OWNER`) | Decorator trích xuất `cognito:groups = ['WAITER']`. So sánh với `allowed_roles = ['OWNER', 'ADMIN']` không khớp -> Chặn ngay lập tức với HTTP 403 Forbidden kèm tên tài khoản và nhóm hiện tại. |
| 3 | RBAC Decorator | Token chứa danh sách nhóm dưới dạng chuỗi phân cách dấu phẩy (`"STAFF,KITCHEN"`) thay vì mảng | Mã xử lý tự động phân nhánh kiểu dữ liệu: Nếu là `str`, gọi `.split(',')` và strip khoảng trắng; nếu là `list`, chuẩn hóa thành mảng chuỗi -> Phê duyệt thành công nếu có vai trò hợp lệ. |
| 4 | AWS WAF v2 | Kẻ tấn công gửi tham số SQL Injection: `/orders?id=' OR '1'='1` | Nếu `enable_waf = true`: Rule `AWSManagedRulesSQLiRuleSet` chặn tại tầng biên với HTTP 403 Forbidden trước khi request chạm vào API Gateway. Nếu `enable_waf = false`: Request đi vào Lambda, phụ thuộc vào cơ chế lọc dữ liệu Backend. |
| 5 | AWS WAF v2 | Địa chỉ IP gửi 120 yêu cầu liên tục trong vòng 3 phút | Nếu `enable_waf = true`: Rule `RateLimitPerIP` (ngưỡng 100 req/5min) kích hoạt, chặn toàn bộ các request tiếp theo từ IP đó trong chu kỳ đánh giá (HTTP 403). |
| 6 | S3 Bucket Teardown | Bucket chứa nhiều đối tượng có phiên bản (Versions) và Delete Markers khi chạy lệnh Destroy | `terraform destroy` thông thường sẽ báo lỗi `BucketNotEmpty`. Script `nuke_and_teardown.ps1` đã giải quyết bằng vòng lặp gọi `aws s3api list-object-versions` và xóa triệt để toàn bộ Versions, Delete Markers và hủy Multipart Uploads trước khi gọi Terraform. |
| 7 | DynamoDB Query | Bếp cần lấy tất cả đơn có trạng thái `COOKING` | Nếu dùng Scan: Tốn RCU, đọc toàn bộ bảng, gây nghẽn khi dữ liệu lớn. Giải pháp: Truy vấn qua GSI `status_created_at_idx` với Partition Key `restaurant_id` và Range Key bắt đầu bằng `COOKING#` -> Thời gian phản hồi < 10ms, tốn 1 RCU. |
| 8 | CloudFront SPA Routing | Người dùng nhấn F5 trực tiếp tại đường dẫn `/dashboard/finance` trên trình duyệt | S3 trả về mã 404 (do file tĩnh chỉ có `/index.html`). CloudFront Custom Error Response chặn mã 404/403 và chuyển hướng về `/index.html` với mã HTTP 200, cho phép React Router xử lý định tuyến phía client mà không bị lỗi giao diện. |
| 9 | Quản trị ngân sách | Chi phí dự báo trong tháng chạm mốc \$5.01 USD | AWS Budgets kích hoạt Notification 1 (`FORECASTED > 50%`), tự động gửi email khẩn cấp đến danh sách `alert_emails` để cảnh báo nhóm điều chỉnh tài nguyên trước khi phát sinh chi phí thực tế. |
| 10 | API Gateway Throttling | Client gửi burst 150 request trong 1 giây | Stage Throttling (steady 50 RPS, burst 100 RPS) tiếp nhận tối đa 100 request đầu tiên, 50 request vượt ngưỡng bị từ chối với HTTP 429 Too Many Requests kèm phản hồi JSON có CORS header chuẩn. |

---

## 4. ĐẶC TẢ TUÂN THỦ CIS AWS FOUNDATIONS BENCHMARK CHO SERVERLESS

Dự án SecureTable được thiết kế tuân thủ nghiêm ngặt chuẩn an ninh **CIS AWS Foundations Benchmark v1.4 / v2.0** áp dụng riêng cho kiến trúc Serverless:

```
                            CIS AWS BENCHMARK COMPLIANCE MATRIX
┌─────────────────────────┬─────────────────────────────────────────────────┬───────────────────────┐
│ Nhóm Kiểm soát (CIS)    │ Yêu cầu kỹ thuật                                │ Thực thi tại Dự án    │
├─────────────────────────┼─────────────────────────────────────────────────┼───────────────────────┤
│ 1. IAM & Identity       │ 1.4: Đảm bảo MFA được bật cho tài khoản quản trị │ Cognito TOTP MFA     │
│                         │ 1.8: Chính sách mật khẩu mạnh (8+ ký tự, mix)    │ Cognito PasswordPolicy│
│                         │ 1.16: Không dùng quyền Admin wildcard cho Lambda│ IAM Least-Privilege   │
├─────────────────────────┼─────────────────────────────────────────────────┼───────────────────────┤
│ 2. Storage & Encryption │ 2.1.1: Bật S3 Block Public Access 100%          │ 4 cờ chặn toàn diện   │
│                         │ 2.1.2: Bắt buộc mã hóa dữ liệu tại chỗ (SSE)    │ SSE-KMS & AES256      │
│                         │ 2.1.3: Bắt buộc HTTPS khi truyền tải dữ liệu     │ aws:SecureTransport   │
├─────────────────────────┼─────────────────────────────────────────────────┼───────────────────────┤
│ 3. Logging & Monitoring │ 3.1: Bật CloudTrail cho toàn bộ khu vực        │ CloudTrail Trail      │
│                         │ 3.4: Ghi log truy cập API Gateway               │ Access Logging Stage  │
│                         │ 3.7: Thời hạn lưu trữ Log hợp lý (Retention)    │ 30-90 ngày (No leak)  │
├─────────────────────────┼─────────────────────────────────────────────────┼───────────────────────┤
│ 4. Monitoring & Alarms  │ 4.1: Cảnh báo khi có truy cập trái phép         │ CloudWatch Metric/Alm │
│                         │ 4.3: Cảnh báo khi có lỗi xác thực đăng nhập     │ Cognito Auth Failure  │
│                         │ 4.15: Cảnh báo khi chạm ngưỡng chi phí          │ AWS Budgets ($10 cap) │
├─────────────────────────┼─────────────────────────────────────────────────┼───────────────────────┤
│ 5. Networking & Edge    │ 5.1: Giới hạn lưu lượng và chống DDoS           │ CloudFront + WAF v2   │
│                         │ 5.3: Giới hạn tần suất gọi API (Rate Limiting)  │ API Throttling & WAF  │
└─────────────────────────┴─────────────────────────────────────────────────┴───────────────────────┘
```

### 4.1. Chi tiết kiểm soát IAM & Xác thực (CIS Section 1)
1. **Kiểm soát mật khẩu (CIS 1.8):** Cấu hình Cognito User Pool bắt buộc:
   - Độ dài tối thiểu: 8 ký tự.
   - Bắt buộc chứa chữ hoa (`require_uppercase = true`).
   - Bắt buộc chứa chữ thường (`require_lowercase = true`).
   - Bắt buộc chứa số (`require_numbers = true`).
   - Bắt buộc chứa ký tự đặc biệt (`require_symbols = true`).
   - Hạn dùng mật khẩu tạm thời: 7 ngày.
2. **Xác thực đa yếu tố (CIS 1.4):**
   - Bật Software Token TOTP MFA tương thích với Google Authenticator, Microsoft Authenticator, Authy.
   - Áp dụng bắt buộc đối với nhóm người dùng có đặc quyền cao (`ADMIN`, `MANAGER`).
3. **Nguyên tắc đặc quyền tối thiểu cho Lambda (Least Privilege - CIS 1.16):**
   - Lambda Execution Role tuyệt đối không được gán policy `AdministratorAccess` hoặc wildcard `Resource: "*"`.
   - Quyền hạn DynamoDB phải chỉ định chính xác danh sách ARN của 5 bảng (`orders`, `menu_items`, `inventory`, `daily_finance`, `audit_logs`) và index đi kèm (`/index/*`).
   - Quyền hạn KMS chỉ cho phép `kms:Decrypt`, `kms:GenerateDataKey` trên ARN của khóa `securetable-kms-key`.
   - Quyền hạn S3 chỉ giới hạn trên bucket `securetable-assets-*`.

### 4.2. Chi tiết bảo vệ lưu trữ S3 & DynamoDB (CIS Section 2)
1. **S3 Public Access Block (CIS 2.1.1):** Cả hai bucket `frontend` và `assets` đều kích hoạt cả 4 thuộc tính:
   ```hcl
   block_public_acls       = true
   block_public_policy     = true
   ignore_public_acls      = true
   restrict_public_buckets = true
   ```
2. **Mã hóa dữ liệu tại chỗ (Encryption at Rest - CIS 2.1.2):**
   - Bucket `frontend`: Sử dụng thuật toán chuẩn `AES256` (SSE-S3) phù hợp với CDN caching.
   - Bucket `assets`: Sử dụng Customer Managed Key `aws:kms` với ARN của khóa SecureTable CMK.
   - Toàn bộ 5 bảng DynamoDB: Bật `server_side_encryption` gắn trực tiếp với `kms_key_arn`.
3. **Mã hóa dữ liệu khi truyền tải (Encryption in Transit - CIS 2.1.3):**
   - CloudFront Viewer Certificate áp dụng giao thức `TLSv1.2_2021` làm tiêu chuẩn tối thiểu.
   - Chính sách `redirect-to-https` buộc toàn bộ lưu lượng HTTP chuyển hướng sang cổng an toàn 443.
   - Response Headers Policy gắn cờ `Strict-Transport-Security` (HSTS) với `max-age = 31536000` (1 năm), `includeSubDomains = true`, `preload = true`.

### 4.3. Quản lý khóa mật mã KMS (CIS Section 2.8)
- Sử dụng Customer Managed Key (CMK) chuyên biệt thay vì khóa mặc định của AWS (`aws/dynamodb` hoặc `aws/s3`) để nhóm nắm toàn quyền kiểm soát chính sách truy cập.
- Kích hoạt tính năng tự động xoay vòng khóa hàng năm (`enable_key_rotation = true`).
- Cửa sổ chờ xóa khóa được cấu hình ở mức an toàn 7 ngày (`deletion_window_in_days = 7`), tránh tình trạng mất dữ liệu vĩnh viễn do thao tác nhầm.

---

## 5. ĐẶC TẢ ĐỐI CHIẾU AWS WELL-ARCHITECTED FRAMEWORK

Dự án SecureTable bám sát 4 trụ cột cốt lõi của AWS Well-Architected Framework:

```
                            AWS WELL-ARCHITECTED FRAMEWORK ALIGNMENT
┌───────────────────────────┬────────────────────────────────────────────────────────────────────────┐
│ Trụ Cột (Pillar)          │ Thiết Kế Thực Hiện Tại Dự Án SecureTable                               │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 1. Bảo Mật                │ • Mô hình Phòng thủ theo chiều sâu (Defense-in-Depth): 5 lớp độc lập.   │
│    (Security)             │ • Kiến trúc Không tin cậy (Zero Trust): Xác thực tại mọi điểm chạm.     │
│                           │ • Phân tách trách nhiệm rõ ràng thông qua RBAC và Claims Token.        │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 2. Tối Ưu Chi Phí         │ • 100% Serverless Pay-per-use, tận dụng AWS Free Tier tối đa.          │
│    (Cost Optimization)    │ • Công tắc cờ `enable_waf` giúp tiết kiệm $9/tháng trong quá trình dev.│
│                           │ • Kịch bản `nuke_and_teardown.ps1` trả tài nguyên về đúng 0.00 USD.   │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 3. Vận Hành Xuất Sắc      │ • 100% Infrastructure as Code (Terraform v5) có phiên bản hóa Git.     │
│    (Operational           │ • Tự động hóa Pipeline CI/CD DevSecOps với cổng kiểm soát đa tầng.     │
│     Excellence)           │ • Kịch bản 1-click `deploy_and_test.ps1` tự động kiểm tra thực tế.     │
├───────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 4. Độ Tin Cậy             │ • Khả năng phục hồi theo thời gian (Point-In-Time Recovery) trên DB.  │
│    (Reliability)          │ • Khả năng dự phòng Multi-AZ tự nhiên của hệ sinh thái Serverless AWS. │
│                           │ • Thiết kế GSI chống nghẽn và hạn chế tối đa Full Table Scan.          │
└───────────────────────────┴────────────────────────────────────────────────────────────────────────┘
```

### 5.1. Mô hình phòng thủ chiều sâu 5 lớp (Defense-in-Depth)
1. **Lớp 1 (Edge Protection):** Amazon CloudFront kết hợp AWS WAF v2 lọc lưu lượng độc hại, chống tấn công DDoS, SQL Injection, Cross-Site Scripting (XSS) và ngăn chặn quét vét dữ liệu bằng IP Rate Limiting.
2. **Lớp 2 (API Gateway Protection):** Kiểm soát lưu lượng gọi API bằng cơ chế Throttling (50 RPS steady, 100 RPS burst) và thẩm định chữ ký JWT Token qua Amazon Cognito Authorizer.
3. **Lớp 3 (Application RBAC):** Module `rbac_decorator.py` chạy bên trong từng hàm Lambda, kiểm tra chéo quyền hạn nhóm của người dùng (`cognito:groups`) trước khi cho phép mã nguồn nghiệp vụ thực thi.
4. **Lớp 4 (Data Store Isolation):** DynamoDB và S3 được đóng kín hoàn toàn, chỉ cho phép các IAM Role được định danh của Lambda và CloudFront OAC truy xuất; dữ liệu mã hóa tĩnh bằng KMS CMK.
5. **Lớp 5 (Audit & Telemetry):** Bảng `audit_logs` kết hợp AWS CloudTrail và CloudWatch Logs ghi lại toàn bộ dấu vết hành động của người dùng và các API call hệ thống để phục vụ điều tra truy vết.

---

## 6. MÔ HÌNH HÓA MỐI ĐE DỌA (STRIDE) & KỊCH BẢN PENTEST TRƯỚC/SAU WAF

### 6.1. Ma trận mô hình hóa mối đe dọa (STRIDE Threat Matrix)

| Ký hiệu | Mối đe dọa (STRIDE) | Tác nhân & Kịch bản tấn công | Thành phần bị ảnh hưởng | Giải pháp phòng thủ & Giảm thiểu (Mitigation) | Phương thức xác minh |
|:---:|---|---|---|---|---|
| **S** | **Spoofing**<br>(Giả mạo danh tính) | Kẻ xấu đánh cắp token hoặc giả mạo người dùng để đặt bàn hoặc xem hóa đơn. | Cognito, API Gateway | Xác thực Cognito qua SRP protocol, Token thời hạn ngắn (1 giờ), bắt buộc MFA TOTP cho tài khoản quản trị. | Thử gửi request với token giả mạo -> Nhận HTTP 401. |
| **T** | **Tampering**<br>(Thay đổi dữ liệu) | Can thiệp tham số trên đường truyền để sửa giá món ăn, hoặc chèn mã SQLi/NoSQLi vào đơn hàng. | API Gateway, Lambda, DynamoDB | Toàn bộ giao tiếp bắt buộc HTTPS TLS 1.2+; AWS WAF SQLi Ruleset; DynamoDB Parameterized Queries qua Boto3. | Bắn payload `' OR 1=1 --` -> Bị WAF chặn mã 403. |
| **R** | **Repudiation**<br>(Chối bỏ hành vi) | Thu ngân gian lận xóa đơn hàng rồi phủ nhận không thực hiện thao tác. | Lambda, DynamoDB Audit Table | Ghi log bất biến vào bảng `audit_logs` (lưu actor, action, timestamp, old/new value, IP) kết hợp CloudTrail Trail. | Kiểm tra bảng `audit_logs` xác nhận có bản ghi xóa đơn. |
| **I** | **Information Disclosure**<br>(Lộ lọt thông tin) | Truy cập trái phép vào bucket S3 chứa ảnh hóa đơn, hoặc lộ báo cáo doanh thu tài chính. | S3 Assets, DynamoDB Finance | S3 Block Public Access 100%, mã hóa SSE-KMS, RBAC Decorator chặn người không phải `OWNER`/`ADMIN`. | Thu ngân gọi `/finance/report` -> Nhận HTTP 403. |
| **D** | **Denial of Service**<br>(Từ chối dịch vụ) | Bắn hàng nghìn request liên tục gây tê liệt API hoặc làm tăng vọt chi phí Lambda/DynamoDB. | API Gateway, Lambda | AWS Shield Standard tại CloudFront, WAF IP Rate-Limit (100 req/5min), API Gateway Throttling (50 RPS). | Dùng script bắn 150 req/giây -> Nhận HTTP 429 và 403. |
| **E** | **Elevation of Privilege**<br>(Leo thang đặc quyền) | Bồi bàn lợi dụng token hợp lệ để gọi API thêm bớt nhân viên hoặc đổi cấu hình hệ thống. | Lambda Business Logic | `@require_roles` decorator kiểm tra claim `cognito:groups` độc lập ở từng hàm Lambda, không tin tưởng gateway. | Đăng nhập tài khoản `WAITER` gọi API `/users` -> Nhận HTTP 403. |

### 6.2. Kịch bản kiểm thử xâm nhập thực chiến: So sánh TRƯỚC vs SAU WAF
Đây là phần thực nghiệm quan trọng nhất giúp nhóm đạt điểm xuất sắc ("Proud Project") trước hội đồng Mentor AWS Vietnam:

```
                     QUY TRÌNH PENTEST TRƯỚC VÀ SAU KHI BẬT WAF
                     
     [BƯỚC 1: TẮT WAF]                                      [BƯỚC 2: BẬT WAF]
.\scripts\deploy_and_test.ps1                         .\scripts\deploy_and_test.ps1 -EnableWaf
         │                                                      │
         ▼                                                      ▼
  WAF = DISABLED (0đ)                                    WAF = ACTIVE (~$9/tháng)
         │                                                      │
         ├─────────────────────── THỰC HIỆN 4 BÀI TEST ─────────┤
         ▼                                                      ▼
1. SQLi: /menu?search=' OR 1=1                        1. SQLi: /menu?search=' OR 1=1
   -> Trả về HTTP 200 / Query leak                       -> Trả về HTTP 403 Forbidden (WAF Block)
2. XSS: POST /menu (body: <script>)                   2. XSS: POST /menu (body: <script>)
   -> Trả về HTTP 200 / Lưu vào DB                       -> Trả về HTTP 403 Forbidden (CRS Block)
3. Brute-Force: 120 req / 2 phút                      3. Brute-Force: 120 req / 2 phút
   -> API Gateway xử lý toàn bộ                          -> Bị chặn sau 100 req (RateLimit Block)
4. Privilege Escalation: STAFF -> Owner API           4. Privilege Escalation: STAFF -> Owner API
   -> Bị chặn bởi Decorator (HTTP 403)                   -> Bị chặn bởi Decorator (HTTP 403)
         │                                                      │
         └───────────── CHỤP ẢNH BẰNG CHỨNG ĐỐI CHIẾU ──────────┘
```

#### Chi tiết 4 kịch bản kiểm thử:

1. **Test Case 1: Tấn công chèn mã độc hại (SQL/NoSQL Injection)**
   - *Lệnh thực thi:*
     ```bash
     curl -i -X GET "$API_URL/menu?category=' OR '1'='1"
     ```
   - *Kết quả TRƯỚC WAF (`enable_waf = false`):* Yêu cầu vượt qua Gateway, chạm vào Lambda. Nếu Backend không filter chặt, câu lệnh có thể gây rò rỉ dữ liệu hoặc lỗi 500 Unhandled Exception.
   - *Kết quả SAU WAF (`enable_waf = true`):* Nhận ngay phản hồi `HTTP/1.1 403 Forbidden` từ AWS WAF. Header chứa `x-amzn-waf-action: block`, metric `SQLiRuleSetMetric` trên CloudWatch tăng thêm 1 đơn vị.

2. **Test Case 2: Tấn công mã độc Cross-Site Scripting (XSS)**
   - *Lệnh thực thi:*
     ```bash
     curl -i -X POST "$API_URL/menu" \
       -H "Authorization: Bearer $MANAGER_TOKEN" \
       -H "Content-Type: application/json" \
       -d '{"name": "<script>alert(document.cookie)</script>", "price": 50000}'
     ```
   - *Kết quả TRƯỚC WAF:* Request được xử lý lưu vào DynamoDB, tiềm ẩn nguy cơ thực thi mã độc trên trình duyệt của Thu ngân/Quản lý khi xem thực đơn.
   - *Kết quả SAU WAF:* Nhận phản hồi `HTTP/1.1 403 Forbidden` do vi phạm luật `AWSManagedRulesCommonRuleSet` (phát hiện chuỗi HTML script injection).

3. **Test Case 3: Tấn công từ chối dịch vụ tần suất cao (Rate Limiting Flood)**
   - *Lệnh thực thi (chạy vòng lặp 120 request trong 60 giây):*
     ```powershell
     1..120 | ForEach-Object { Invoke-RestMethod -Uri "$API_URL/health" -Method GET }
     ```
   - *Kết quả TRƯỚC WAF:* Toàn bộ 120 request thành công (hoặc chạm ngưỡng burst của API Gateway), tiêu tốn tài nguyên xử lý.
   - *Kết quả SAU WAF:* Từ request thứ 101 trở đi, AWS WAF chặn đứng toàn bộ các request từ địa chỉ IP kiểm thử với mã `HTTP 403 Forbidden` trong 5 phút. Metric `RateLimitMetric` ghi nhận 20 blocked requests.

4. **Test Case 4: Kiểm tra leo thang đặc quyền (RBAC Boundary Verification)**
   - *Lệnh thực thi:*
     ```bash
     curl -i -X GET "$API_URL/finance/report?period=monthly" \
       -H "Authorization: Bearer $WAITER_TOKEN"
     ```
   - *Kết quả (Cả trước và sau WAF):* Nhận phản hồi chuẩn từ `rbac_decorator.py`:
     ```json
     {
       "error": "Forbidden",
       "message": "Truy cập bị từ chối: Tài khoản waiter_user (vai trò: ['WAITER']) không có thẩm quyền thực hiện thao tác này.",
       "required_roles": ["ADMIN", "OWNER", "MANAGER"]
     }
     ```

---

## 7. ĐẶC TẢ GIÁM SÁT, TELEMETRY & NGÂN SÁCH LỖI (OBSERVABILITY & ERROR BUDGET)

### 7.1. CloudWatch Custom Metrics Specification
Hệ thống sử dụng Custom Namespace `SecureTable/Monitoring` để ghi nhận các chỉ số đo lường hiệu năng và an ninh:

| Metric Name | Namespace | Dimensions | Unit | Mô tả & Ý nghĩa an ninh |
|---|---|---|---|---|
| `ApiLatencyP95` | `SecureTable/API` | `ApiName`, `Stage` | Milliseconds | Độ trễ xử lý API ở phân vị 95th (mục tiêu < 500ms). |
| `Http4xxCount` | `SecureTable/API` | `ApiName`, `Stage` | Count | Số lượng lỗi client (401 Unauthorized, 403 Forbidden, 404). |
| `Http5xxCount` | `SecureTable/API` | `ApiName`, `Stage` | Count | Số lượng lỗi server nội bộ Lambda/DynamoDB (mục tiêu = 0). |
| `WafBlockedRequests` | `SecureTable/Security` | `RuleName`, `WebACL` | Count | Số lượng request bị chặn bởi WAF (phát hiện tấn công). |
| `RbacDeniedAttempts` | `SecureTable/Security` | `AttemptedRole`, `Endpoint` | Count | Số lần cố tình truy cập vượt quyền phát hiện bởi decorator. |
| `OrdersCreatedTotal` | `SecureTable/Business` | `RestaurantId` | Count | Tổng số đơn hàng được tạo thành công trong ca làm việc. |
| `LowInventoryAlerts` | `SecureTable/Business` | `RestaurantId`, `Ingredient` | Count | Số lượng nguyên liệu giảm xuống dưới ngưỡng an toàn (`min_threshold`). |

### 7.2. Đặc tả cảnh báo & Ngân sách lỗi (Latency Alarms & Error Budget)
1. **P95 Latency Alarm:**
   - Ngưỡng: `ApiLatencyP95 > 1000 ms` trong 3 chu kỳ liên tiếp (mỗi chu kỳ 1 phút).
   - Mức độ nghiêm trọng: `HIGH`.
   - Hành động: Gửi cảnh báo SNS tới nhóm DevSecOps để điều tra hiện tượng Cold Start của Lambda hoặc nghẽn đọc DynamoDB.
2. **5XX Error Budget (Ngân sách lỗi hệ thống):**
   - Cam kết độ sẵn sàng (SLA): `99.9%` (cho phép tối đa 0.1% lỗi 5xx trên tổng số request trong tháng).
   - Ngân sách lỗi cho phép: Tối đa 5 lỗi 5xx trong khung thời gian 15 phút.
   - Alarm: Kích hoạt P1 Incident nếu `Http5xxCount >= 5` trong 5 phút.
3. **4XX Anomaly Alarm:**
   - Ngưỡng: `Http4xxCount > 50` trong 5 phút từ một dải IP.
   - Mục đích: Phát hiện các hành vi rà quét endpoint (Fuzzing/Brute-force) của kẻ tấn công hoặc sự cố Token hết hạn hàng loạt phía Frontend.

### 7.3. Thiết kế bảng điều khiển CloudWatch Dashboards
Hệ thống thiết lập 2 Dashboard chính:
1. **`SecureTable-Operational-Dashboard` (Bảng điều khiển vận hành):**
   - Biểu đồ lưu lượng gọi API Gateway theo thời gian thực (Requests / Minute).
   - Biểu đồ thời gian thực thi của Lambda (p50, p90, p99 Duration).
   - Biểu đồ tỷ lệ lỗi 4XX vs 5XX.
   - Thống kê RCU / WCU tiêu thụ trên 5 bảng DynamoDB.
2. **`SecureTable-Security-Dashboard` (Bảng điều khiển an toàn thông tin):**
   - Biểu đồ số lượng request bị chặn bởi WAF phân loại theo từng Rule (CommonRuleSet vs SQLi vs RateLimit).
   - Biểu đồ số lần đăng nhập thất bại trên Cognito (Brute-force detection).
   - Danh sách các nỗ lực vi phạm phân quyền RBAC bị chặn (Top IP & Top Endpoint bị vi phạm).
   - Nhật ký kiểm toán an ninh mới nhất từ bảng `audit_logs`.

---

## 8. ĐẶC TẢ HỆ THỐNG PHÂN QUYỀN 6 VAI TRÒ (RBAC 6 ROLES SPECIFICATION)

Để đáp ứng đầy đủ yêu cầu nghiệp vụ thực tế của một nhà hàng quy chuẩn, hệ thống định nghĩa chính xác **6 vai trò người dùng (6 Business Roles)**:

```
                                  MA TRẬN 6 VAI TRÒ NGƯỜI DÙNG
                                  
      [ADMIN / OWNER] ─── Quản trị toàn hệ thống, cấu hình an ninh, xem báo cáo doanh thu & audit log.
            │
      [MANAGER] ───────── Quản lý thực đơn, duyệt nhập/xuất kho, xem doanh thu ca, giám sát nhân viên.
            │
      [WAITER] ────────── Xem sơ đồ bàn, tạo đơn gọi món, thêm/sửa món theo bàn, cập nhật trạng thái bàn.
            │
      [KITCHEN] ───────── Xem màn hình bếp, cập nhật trạng thái chế biến (COOKING -> SERVED), báo hết món.
            │
      [CASHIER] ───────── Xem đơn cần thanh toán, lập hóa đơn, xác nhận thanh toán (PAID), chốt ca tiền mặt.
            │
      [CUSTOMER] ──────── Quét QR tại bàn, xem thực đơn số, xem trạng thái chế biến đơn hàng của bàn mình.
```

### 8.1. Ma trận phân quyền chi tiết (RBAC Permission Matrix)

| Endpoint | HTTP Method | Chức năng nghiệp vụ | ADMIN / OWNER | MANAGER | WAITER | KITCHEN | CASHIER | CUSTOMER | Ghi chú & Kiểm soát bổ sung |
|---|:---:|---|:---:|:---:|:---:|:---:|:---:|:---:|---|
| `/auth/login` | `POST` | Đăng nhập tài khoản | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | Cognito SRP Auth; MFA cho Admin/Manager |
| `/auth/refresh` | `POST` | Làm mới Token | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | Cognito Refresh Token |
| `/menu` | `GET` | Xem danh mục thực đơn | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | Cache CloudFront; Công khai hoặc có Token |
| `/menu` | `POST` | Thêm món ăn mới | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Manager & Admin; Ghi audit log |
| `/menu/{id}` | `PUT` | Cập nhật giá, mô tả món | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Manager & Admin; Ghi audit log |
| `/menu/{id}` | `DELETE` | Xóa món ăn khỏi thực đơn | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Chỉ Admin/Owner duy nhất được xóa |
| `/menu/{id}/status`| `PATCH` | Báo hết món (Out of stock) | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | Bếp & Quản lý được phép đổi trạng thái |
| `/tables` | `GET` | Xem sơ đồ bàn ăn | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | Trạng thái: Trống, Đang dùng, Chờ TT |
| `/orders` | `GET` | Xem danh sách đơn hàng | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | Lọc theo trạng thái và thời gian |
| `/orders` | `POST` | Tạo đơn gọi món mới | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | Bồi bàn tạo đơn gắn theo bàn |
| `/orders/{id}` | `GET` | Xem chi tiết 1 đơn hàng | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | Khách hàng chỉ xem được đơn bàn mình |
| `/orders/{id}` | `PUT` | Thêm/bớt món vào đơn | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | Chỉ sửa khi đơn chưa thanh toán |
| `/orders/{id}/cook`| `PATCH` | Bếp nhận nấu / Nấu xong | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | Đổi trạng thái `COOKING` -> `SERVED` |
| `/orders/{id}/pay` | `PATCH` | Thu tiền & chốt đơn | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | Thu ngân & Quản lý; Sinh mã REVENUE |
| `/inventory` | `GET` | Xem tồn kho nguyên liệu | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | Bếp xem để biết nguyên liệu còn/hết |
| `/inventory/in` | `POST` | Nhập kho nguyên liệu | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Quản lý nhập hàng; Ghi audit log |
| `/inventory/out` | `POST` | Xuất kho tiêu hao | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | Bếp xuất kho hoặc tự động trừ |
| `/finance/daily` | `GET` | Xem thu chi trong ngày | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | Thu ngân xem tổng ca; Quản lý xem ngày |
| `/finance/report` | `GET` | Báo cáo tài chính, lãi lỗ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Dữ liệu nhạy cảm nhất; Chỉ Owner xem |
| `/finance/expense`| `POST` | Ghi nhận chi phí phát sinh | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Chi tiền điện, nước, nguyên liệu |
| `/audit-logs` | `GET` | Truy vết nhật ký an ninh | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Bất biến; Chỉ Admin/Owner kiểm tra |
| `/users` | `GET/POST`| Quản lý tài khoản nhân viên | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Tạo tài khoản, phân group, reset mật khẩu |

### 8.2. Cấu trúc JWT Claims & Trích xuất `cognito:groups`
Khi người dùng xác thực thành công qua Cognito, Access Token và ID Token sẽ chứa payload JWT có cấu trúc chuẩn hóa:

```json
{
  "sub": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "cognito:groups": ["WAITER"],
  "token_use": "id",
  "auth_time": 1730558400,
  "iss": "https://cognito-idp.ap-southeast-1.amazonaws.com/ap-southeast-1_xxxxxxxxx",
  "exp": 1730562000,
  "iat": 1730558400,
  "email": "waiter01@securetable.vn",
  "email_verified": true,
  "cognito:username": "waiter_lan",
  "custom:restaurant_id": "REST_PHO_CHU_BA_01"
}
```

### 8.3. Cơ chế thực thi phân quyền 3 tầng (3-Tier Enforcement Architecture)
1. **Tầng 1 (API Gateway Level - Authentication Boundary):**
   - API Gateway Cognito Authorizer kiểm tra chữ ký số (Signature), hạn dùng (Expiry), và bên phát hành (Issuer) của Token.
   - Nếu không có Token hoặc Token hết hạn: Chặn ngay lập tức với mã `401 Unauthorized` mà không tiêu tốn bất kỳ chu kỳ thực thi nào của Lambda.
2. **Tầng 2 (Lambda Level - Authorization Boundary):**
   - Áp dụng decorator chuẩn `@require_roles(['ADMIN', 'OWNER', 'MANAGER'])`.
   - Decorator trích xuất mảng `cognito:groups` từ `event['requestContext']['authorizer']['claims']`.
   - Kiểm tra phép giao tập hợp (Set Intersection). Nếu không có vai trò hợp lệ: Ngay lập tức trả về `HTTP 403 Forbidden` kèm thông điệp giải thích rõ ràng và ghi nhận sự kiện vi phạm vào `audit_logs`.
3. **Tầng 3 (Frontend Level - Presentation Guard):**
   - Giao diện React SPA giải mã JWT Token (qua thư viện `jwt-decode`).
   - Ẩn/hiện các menu và nút bấm tương ứng với quyền hạn của người dùng (ví dụ: bồi bàn sẽ không thấy tab "Báo Cáo Tài Chính" và "Audit Logs").
   - *Lưu ý an ninh:* Tầng Frontend chỉ phục vụ trải nghiệm người dùng (UX), ranh giới bảo mật bất khả xâm phạm nằm tuyệt đối tại Tầng 2 (Lambda).

---

## 9. HỢP ĐỒNG BÀN GIAO KỸ THUẬT & TEMPLATES LIÊN THÀNH VIÊN

Để loại bỏ hoàn toàn các điểm nghẽn phụ thuộc (blockers) và đảm bảo các thành viên có thể lập trình song song, Member 3 ban hành các hợp đồng giao tiếp kỹ thuật chuẩn hóa sau:

### 9.1. Hợp đồng bàn giao cho Member 2 (Frontend Developer)

#### Template file môi trường `.env` (`frontend/.env`):
```ini
# =================================================================================================
# SECURETABLE FRONTEND ENVIRONMENT CONTRACT
# Handover from Member 3 (DevSecOps) to Member 2 (Frontend Developer)
# =================================================================================================

# AWS Region deployed
VITE_AWS_REGION=ap-southeast-1

# REST API Endpoint (API Gateway Invoke URL)
VITE_API_GATEWAY_URL=https://abcdef1234.execute-api.ap-southeast-1.amazonaws.com/dev

# Amazon Cognito Authentication Identifiers
VITE_COGNITO_USER_POOL_ID=ap-southeast-1_aBCdEf123
VITE_COGNITO_CLIENT_ID=1a2b3c4d5e6f7g8h9i0jklmnop
VITE_COGNITO_DOMAIN=securetable-auth.auth.ap-southeast-1.amazoncognito.com

# CloudFront CDN Distribution
VITE_CLOUDFRONT_DOMAIN=https://d111111abcdef8.cloudfront.net

# Application Feature Toggles
VITE_ENABLE_MFA=true
VITE_STAGE=dev
```

#### Quy chuẩn xử lý lỗi HTTP tại Frontend:
- `HTTP 401 Unauthorized`: Xóa session lưu trong LocalStorage, điều hướng người dùng về trang `/login` kèm thông báo "Phiên đăng nhập đã hết hạn".
- `HTTP 403 Forbidden`: Giữ nguyên trang, hiển thị toast thông báo màu đỏ: "Bạn không có quyền thực hiện chức năng này".
- `HTTP 429 Too Many Requests`: Hiển thị cảnh báo "Hệ thống đang quá tải hoặc bạn đang thao tác quá nhanh, vui lòng chờ trong giây lát".

---

### 9.2. Hợp đồng bàn giao cho Member 1 (Backend Developer)

#### Template file môi trường Lambda (`backend-config/lambda_env.env`):
```ini
# =================================================================================================
# SECURETABLE BACKEND LAMBDA ENVIRONMENT CONTRACT
# Handover from Member 3 (DevSecOps) to Member 1 (Backend Developer)
# =================================================================================================

AWS_REGION=ap-southeast-1
STAGE=dev

# DynamoDB Table Names (Provisioned by Terraform)
DYNAMODB_TABLE_ORDERS=securetable-orders-dev
DYNAMODB_TABLE_MENU_ITEMS=securetable-menu-items-dev
DYNAMODB_TABLE_INVENTORY=securetable-inventory-dev
DYNAMODB_TABLE_DAILY_FINANCE=securetable-daily-finance-dev
DYNAMODB_TABLE_AUDIT_LOGS=securetable-audit-logs-dev

# DynamoDB Secondary Indexes
ORDERS_STATUS_GSI_NAME=status_created_at_idx

# Security & Encryption Resources
KMS_KEY_ARN=arn:aws:kms:ap-southeast-1:123456789012:key/12345678-1234-1234-1234-123456789012
S3_ASSETS_BUCKET=securetable-assets-dev-a1b2c3d4

# Token & Auth Settings
COGNITO_USER_POOL_ID=ap-southeast-1_aBCdEf123
```

#### Đặc tả chi tiết lược đồ 5 bảng DynamoDB (Schemas & GSIs):

1. **Bảng `orders`:**
   - Hash Key (PK): `restaurant_id` (String) — Định danh nhà hàng.
   - Range Key (SK): `order_id` (String) — Định dạng: `ORD#YYYY-MM-DD#XXXX`.
   - GSI `status_created_at_idx`:
     - Index PK: `restaurant_id` (String)
     - Index SK: `status_created_at` (String) — Định dạng: `<STATUS>#<ISO_TIMESTAMP>` (Ví dụ: `COOKING#2026-11-02T14:30:00Z`).
     - Projection: `ALL` (Cho phép bếp đọc toàn bộ đơn mà không cần truy vấn bảng gốc).
   - Attributes chính: `table_number` (Number), `status` (String: `OPEN`, `COOKING`, `SERVED`, `PAID`, `CANCELLED`), `items` (List of Maps), `total_amount` (Number), `created_by` (String).

2. **Bảng `menu_items`:**
   - Hash Key (PK): `restaurant_id` (String)
   - Range Key (SK): `item_id` (String) — Định dạng: `MENU#<ITEM_SLUG>` (Ví dụ: `MENU#pho-bo-tai`).
   - Attributes chính: `name` (String), `category` (String: `MAIN`, `APPETIZER`, `DESSERT`, `DRINK`), `price` (Number), `image_url` (String), `available` (Boolean), `recipe` (List of ingredient IDs and quantities).

3. **Bảng `inventory`:**
   - Hash Key (PK): `restaurant_id` (String)
   - Range Key (SK): `ingredient_id` (String) — Định dạng: `INV#<INGREDIENT_SLUG>` (Ví dụ: `INV#thit-bo-phi-le`).
   - Attributes chính: `name` (String), `unit` (String: `kg`, `lit`, `goi`), `current_stock` (Number), `min_threshold` (Number), `last_updated` (String).

4. **Bảng `daily_finance`:**
   - Hash Key (PK): `restaurant_id` (String)
   - Range Key (SK): `date_txn_id` (String) — Định dạng: `YYYY-MM-DD#TXN<NUMBER>`.
   - Attributes chính: `type` (String: `REVENUE`, `EXPENSE`), `category` (String), `amount` (Number), `order_id` (String, optional), `recorded_by` (String), `note` (String).

5. **Bảng `audit_logs`:**
   - Hash Key (PK): `restaurant_id` (String)
   - Range Key (SK): `timestamp_event_id` (String) — Định dạng: `<ISO_TIMESTAMP>#<UUID>`.
   - Attributes chính: `actor` (Map: `user_id`, `username`, `role`, `ip_address`), `action` (String: `LOGIN`, `CREATE_ORDER`, `UPDATE_MENU`, `DELETE_ITEM`, `VIEW_FINANCE`), `resource` (String), `status` (String: `SUCCESS`, `DENIED`), `diff` (Map: `old_val`, `new_val`).

#### Hướng dẫn tích hợp Decorator chuẩn hóa (`rbac_decorator.py`):
```python
# File: functions/orders/handler.py
import json
from rbac_decorator import require_roles

# Endpoint dành cho Thu ngân và Quản lý chốt đơn
@require_roles(['ADMIN', 'OWNER', 'MANAGER', 'CASHIER'])
def pay_order_handler(event, context):
    order_id = event['pathParameters']['id']
    # Thực hiện nghiệp vụ thanh toán...
    return {
        'statusCode': 200,
        'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
        'body': json.dumps({'message': f'Đơn hàng {order_id} đã thanh toán thành công.'})
    }
```

---

### 9.3. Hợp đồng bàn giao cho Member 4 (AppSec & Project Lead)
1. **Công tắc kiểm thử WAF:**
   - Triển khai chế độ thường (tiết kiệm chi phí): `.\scripts\deploy_and_test.ps1`
   - Kích hoạt chế độ kiểm thử an ninh WAF: `.\scripts\deploy_and_test.ps1 -EnableWaf`
2. **File nhật ký dữ liệu triển khai:**
   - Tự động xuất thông số tại `backend-config/deployed_env.json`.
3. **Danh mục kịch bản demo đối chiếu phục vụ bài thuyết trình:**
   - Slide 1: Bảng so sánh tấn công SQLi bị chặn tại biên (chụp màn hình cURL + CloudWatch Metric).
   - Slide 2: Bảng so sánh tấn công brute-force bị rate limit chặn đứng ở request thứ 101.
   - Slide 3: Chứng minh phân quyền RBAC đa vai trò (thử nghiệm lấy token Waiter gọi API doanh thu).
   - Slide 4: Bằng chứng hạ tầng 0đ (Zero-Cost post teardown audit).

---

## 10. SỔ TAY VẬN HÀNH & HÀNG RÀO KIỂM SOÁT NGÂN SÁCH $10/THÁNG

### 10.1. Chiến lược ngân sách tiết kiệm (Frugal Architecture)
Hệ thống SecureTable được thiết kế để duy trì chi phí thực tế ở mức xấp xỉ **0.00 USD - 0.50 USD/tháng** trong giai đoạn phát triển thường nhật, bảo đảm an toàn tuyệt đối cho hạn mức \$10.00 USD của học bổng thực tập:

```
                            CHI PHÍ ƯỚC TÍNH VÀ CHIẾN LƯỢC TIẾT KIỆM
┌──────────────────────┬──────────────────────┬────────────────────────────────────────────────────────┐
│ Dịch vụ AWS          │ Chi phí tiêu chuẩn   │ Chiến lược tối ưu hóa tại Dự án SecureTable           │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ AWS WAF v2           │ $5/ACL + $1/rule/mo  │ TẮT mặc định (`enable_waf = false`). Chỉ bật khi       │
│                      │ (~$9.00/tháng)       │ Member 4 cần pentest hoặc khi thuyết trình demo.       │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ Amazon DynamoDB      │ $0.25 / GB / tháng   │ Sử dụng chế độ PAY_PER_REQUEST (On-Demand). Nằm trọn   │
│                      │                      │ trong hạn mức miễn phí Free Tier (25 GB miễn phí).     │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ AWS Lambda           │ $0.20 / 1M requests  │ Nằm hoàn toàn trong Free Tier vĩnh viễn (1M calls/mo). │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ Amazon API Gateway   │ $3.50 / 1M calls     │ Free Tier 12 tháng đầu (1M calls/tháng).               │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ Amazon Cognito       │ $0.0055 / MAU        │ Miễn phí 50,000 người dùng hoạt động hàng tháng (MAU). │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ Amazon S3            │ $0.023 / GB          │ Dung lượng dữ liệu web < 100 MB -> Miễn phí Free Tier. │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ Amazon CloudFront    │ $0.085 / GB          │ Miễn phí 1 TB dữ liệu truyền tải mỗi tháng.            │
├──────────────────────┼──────────────────────┼────────────────────────────────────────────────────────┤
│ AWS KMS              │ $1.00 / key / tháng  │ 1 Khóa CMK duy nhất (~$1.00/tháng nếu duy trì). Khuyến │
│                      │                      │ khích nuke sau mỗi buổi học để đạt 0đ tuyệt đối.       │
└──────────────────────┴──────────────────────┴────────────────────────────────────────────────────────┘
```

### 10.2. Quy trình Vận hành Triển khai (Runbook: Deploy)
Khi bắt đầu buổi làm việc hoặc chuẩn bị buổi thuyết trình:
```powershell
# Bước 1: Mở PowerShell tại thư mục gốc của dự án
cd "c:\Users\Acer\OneDrive\Desktop\AWS"

# Bước 2: Chạy triển khai kiểm thử tự động (WAF tắt để tiết kiệm ngân sách)
.\scripts\deploy_and_test.ps1

# Hoặc: Triển khai có WAF khi thực hiện Pentest hoặc Demo
.\scripts\deploy_and_test.ps1 -EnableWaf -OpenBrowser
```
*Thời gian triển khai trung bình:* 90 - 120 giây. Toàn bộ thông số được tự động đồng bộ sang file cấu hình Backend và Frontend.

### 10.3. Quy trình Vận hành Tiêu hủy Triệt để về 0đ (Runbook: Teardown & Nuke)
Khi kết thúc buổi làm việc, trước khi tắt máy hoặc đi ngủ, **BẮT BUỘC** thực hiện lệnh tiêu hủy:
```powershell
# Cách 1: Tiêu hủy có xác nhận an toàn (gõ DESTROY)
.\scripts\nuke_and_teardown.ps1

# Cách 2: Tiêu hủy tức thì không cần hỏi xác nhận
.\scripts\nuke_and_teardown.ps1 -Force
```
*Cơ chế tự động của kịch bản:*
1. Dọn sạch toàn bộ các đối tượng, phiên bản và delete markers trong S3 buckets.
2. Hủy toàn bộ tài nguyên thông qua `terraform destroy -auto-approve`.
3. Quét sạch các CloudWatch Log Groups tự phát sinh để tránh rò rỉ phí lưu trữ dữ liệu.
4. Chạy kiểm tra 360 độ trên toàn vùng `ap-southeast-1` xác nhận **100% tài nguyên đã bị xóa, trả chi phí về đúng 0.00 USD**.

---

> 🎯 **KẾT LUẬN & ĐÁNH GIÁ CHUYÊN MÔN:**  
> Bản đặc tả kỹ thuật này cung cấp nền tảng toàn diện và vững chắc nhất để Thành viên số 3 tự tin dẫn dắt phần DevSecOps của dự án SecureTable, thiết lập mối liên kết chặt chẽ với cả 3 thành viên còn lại và sẵn sàng đáp ứng xuất sắc mọi tiêu chí đánh giá khắt khe nhất của AWS Vietnam Internship!
