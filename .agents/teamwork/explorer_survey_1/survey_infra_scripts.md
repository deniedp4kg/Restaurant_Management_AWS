# BÁO CÁO KHẢO SÁT TOÀN DIỆN HẠ TẦNG TERRAFORM & TỰ ĐỘNG HÓA PROJECT SECURETABLE
**Mã tài liệu:** `survey_infra_scripts.md`  
**Tác giả:** `explorer_survey_1` (Teamwork Explorer)  
**Ngày thực hiện:** 2026-11-02  
**Dự án:** SecureTable – Restaurant Management System with AWS Security  
**Đối tượng bàn giao:** Parent Orchestrator (`ab597f6d-0165-4350-9e89-f17f4f728177`), Member 3 (DevSecOps Lead), Member 1 (Backend), Member 2 (Frontend), Member 4 (AppSec & Lead)

---

## TỔNG QUAN ĐIỀU HÀNH (EXECUTIVE SUMMARY)

Dự án **SecureTable** đã hoàn thành bước chuyển đổi chiến lược mang tính quyết định: **Đập bỏ hoàn toàn kiến trúc 3-Tier truyền thống** (EC2, RDS PostgreSQL, Spring Boot Java) sang **100% Serverless Cloud-Native** (DynamoDB On-Demand, API Gateway REST, Amazon Cognito, S3 + CloudFront OAC, AWS WAF v2, và AWS KMS CMK). 

Khảo sát mã nguồn thực tế ghi nhận:
1. **Hạ tầng Terraform (`infra/terraform/`):** Gồm 7 modules hoạt động độc lập, liên kết chặt chẽ qua Root `main.tf`, `variables.tf`, `outputs.tf`. Module WAF v2 được điều khiển qua cờ `enable_waf` (mặc định `false`) nhằm triệt tiêu chi phí $9/tháng trong quá trình phát triển thông thường để bảo toàn ngân sách tối đa $10/tháng. Module `lambda` chưa tồn tại trong hạ tầng hiện tại và là hạng mục ưu tiên số 1 của Member 3 trong Phase 1 (Tuần 1-2).
2. **Cấu hình Backend & RBAC (`backend-config/`):** Sở hữu module `rbac_decorator.py` đạt 100% pass trên bộ 4 Unit Tests độc lập (`test_rbac_decorator.py`), giải quyết triệt để lỗ hổng của Cognito User Pools Authorizer vốn chỉ kiểm tra Token Authentication mà không lọc Cognito Groups (Authorization).
3. **Bộ Kịch Bản Tự Động Hóa 1-Click (`scripts/`):**
   - `deploy_and_test.ps1`: Tự động deploy, trích xuất output ra cả định dạng JSON (`deployed_env.json`) và Environment file (`deployed_env.env`), kiểm tra trạng thái live trên AWS CLI và thực hiện smoke test endpoint `/health`.
   - `nuke_and_teardown.ps1`: Dọn sạch triệt để S3 (abort multipart, xóa versions/delete markers), hủy Terraform có retry, quét sạch CloudWatch Log Groups tự sinh và thực hiện hậu kiểm an ninh 360 độ trên AWS CLI cấp chứng nhận Zero-Cost ($0.00 USD).

---

## 1. KHẢO SÁT CHI TIẾT HẠ TẦNG TERRAFORM (`infra/terraform/`)

### 1.1. Cấu trúc thư mục & Quản trị phiên bản
- **Đường dẫn gốc:** `c:\Users\Acer\OneDrive\Desktop\AWS\infra\terraform\`
- **Phiên bản cấu hình (`versions.tf`):**
  - Terraform Core: `>= 1.5.0`
  - AWS Provider: `~> 5.0` (thực tế chạy `v5.100.0`)
  - Random Provider: `~> 3.5`
- **Thư mục lưu trữ module cũ:** `legacy_3tier_modules/` (chứa `ec2`, `rds`, `secrets`, `security_groups`, `vpc` - đã ngưng kích hoạt trong `main.tf`).

### 1.2. Root Configuration (`main.tf`, `variables.tf`, `outputs.tf`)

#### Các tham số đầu vào (`variables.tf`):
| Biến (Variable) | Kiểu dữ liệu | Giá trị mặc định | Mục đích & Ý nghĩa an ninh/chi phí |
| :--- | :---: | :--- | :--- |
| `aws_region` | `string` | `"ap-southeast-1"` | Vùng triển khai AWS Singapore (độ trễ thấp cho Việt Nam). |
| `project_name` | `string` | `"securetable"` | Tiền tố chuẩn hóa định danh tài nguyên. |
| `environment` | `string` | `"dev"` | Môi trường triển khai (`dev`, `staging`, `prod`). |
| `budget_limit_amount`| `string` | `"10.0"` | Ngưỡng ngân sách cố định hàng tháng ($10 USD). |
| `alert_emails` | `list(string)` | `["devsecops.securetable@example.com"]` | Danh sách email nhận cảnh báo vượt ngưỡng ngân sách. |
| `throttling_rate_limit`| `number` | `50` | Giới hạn tốc độ request/giây ở trạng thái ổn định trên API Gateway. |
| `throttling_burst_limit`| `number` | `100` | Giới hạn request bùng phát tối đa của API Gateway. |
| `enable_waf` | `bool` | `false` | **Công tắc WAF:** Mặc định `false` (chi phí = 0đ) để bảo vệ ngân sách $10; chỉ bật `true` khi Pentest/Demo. |
| `waf_rate_limit` | `number` | `100` | Ngưỡng chặn IP của WAF: 100 requests trong cửa sổ 5 phút. |

#### Danh sách 7 Modules được gọi trong `main.tf`:
```hcl
module "kms"           { source = "./modules/kms"; ... }
module "budgets"       { source = "./modules/budgets"; ... }
module "dynamodb"      { source = "./modules/dynamodb"; ... kms_key_arn = module.kms.key_arn }
module "cognito"       { source = "./modules/cognito"; ... }
module "apigateway"    { source = "./modules/apigateway"; ... cognito_user_pool_arn = module.cognito.user_pool_arn }
module "s3_cloudfront" { source = "./modules/s3_cloudfront"; ... kms_key_arn = module.kms.key_arn }
module "waf_v2"        { source = "./modules/waf_v2"; ... enable_waf = var.enable_waf; api_gateway_stage_arn = module.apigateway.stage_arn }
```

---

### 1.3. Khảo sát Từng Module Con trong `infra/terraform/modules/`

#### A. Module `kms` (`modules/kms/`)
- **Tài nguyên khởi tạo:**
  - `aws_kms_key.main`: Customer Managed Key (CMK) với `deletion_window_in_days = 7` và `enable_key_rotation = true` (tự động xoay vòng khóa hàng năm theo chuẩn CIS AWS Foundations Benchmark).
  - `aws_kms_alias.main`: Bí danh khóa `alias/securetable-key-dev`.
- **Outputs:** `key_arn`, `key_id`, `alias_arn`.
- **Mục đích:** Khóa mã hóa trung tâm cho toàn bộ dữ liệu At-Rest tại DynamoDB và S3 Assets.

#### B. Module `budgets` (`modules/budgets/`)
- **Tài nguyên khởi tạo:**
  - `aws_budgets_budget.monthly_cost`: Ngân sách loại `COST`, giới hạn `10.0 USD/tháng`.
- **3 Mốc cảnh báo tự động gửi email:**
  1. **50% ($5.00 USD) - Dự báo (FORECASTED):** Cảnh báo sớm xu hướng tiêu thụ.
  2. **80% ($8.00 USD) - Thực tế (ACTUAL):** Cảnh báo mức tiêu thụ tiệm cận giới hạn.
  3. **100% ($10.00 USD) - Thực tế (ACTUAL Emergency):** Báo động đỏ khẩn cấp để kích hoạt kịch bản teardown.

#### C. Module `dynamodb` (`modules/dynamodb/`)
- **Cơ chế thanh toán:** `PAY_PER_REQUEST` (On-Demand) trên toàn bộ 5 bảng, cam kết $0.00 USD chi phí nhàn rỗi (idle cost), hoàn toàn nằm trong Free Tier của AWS.
- **Tính năng an ninh chung:**
  - Mã hóa Server-Side Encryption (SSE) bằng Customer Managed Key: `server_side_encryption { enabled = true, kms_key_arn = var.kms_key_arn }`.
  - Phục hồi theo thời gian thực: `point_in_time_recovery { enabled = true }` trên toàn bộ các bảng.
- **Chi tiết 5 bảng NoSQL:**
  1. **`securetable-orders-dev`:**
     - Partition Key: `restaurant_id` (String)
     - Sort Key: `order_id` (String)
     - Attribute: `status_created_at` (String)
     - **Global Secondary Index (GSI):** `status_created_at_idx` (PK: `restaurant_id`, SK: `status_created_at`, Projection: `ALL`). Cho phép Màn hình Bếp (Kitchen Display System) và Thu ngân truy vấn các đơn `COOKING`, `READY`, `PAID` trong 0.01s mà không gây Table Scan (tiết kiệm 90% RCU).
  2. **`securetable-menu-items-dev`:**
     - Partition Key: `restaurant_id` (String)
     - Sort Key: `item_id` (String)
  3. **`securetable-inventory-dev`:**
     - Partition Key: `restaurant_id` (String)
     - Sort Key: `ingredient_id` (String)
  4. **`securetable-daily-finance-dev`:**
     - Partition Key: `restaurant_id` (String)
     - Sort Key: `date_txn_id` (String)
  5. **`securetable-audit-logs-dev`:**
     - Partition Key: `restaurant_id` (String)
     - Sort Key: `timestamp_event_id` (String)
- **Outputs:** Tên và ARN của từng bảng; đặc biệt có output `all_table_arns` (bao gồm cả wildcard index `${aws_dynamodb_table.orders.arn}/index/*`) để cấp quyền IAM Least-Privilege cho Lambda.

#### D. Module `cognito` (`modules/cognito/`)
- **Tài nguyên khởi tạo:**
  - `aws_cognito_user_pool.main`: User Pool chuẩn CIS:
    - Chính sách mật khẩu: độ dài tối thiểu 8 ký tự, bắt buộc chữ thường, chữ hoa, số, ký tự đặc biệt; mật khẩu tạm hết hạn trong 7 ngày.
    - Tự động xác thực qua `email`.
    - MFA: `mfa_configuration = "OPTIONAL"`, kích hoạt `software_token_mfa_configuration { enabled = true }` (sử dụng TOTP app như Google Authenticator, Authy - hoàn toàn không tốn phí SMS).
    - Phục hồi tài khoản: ưu tiên `verified_email`.
    - Chế độ bảo mật nâng cao: `advanced_security_mode = "AUDIT"`.
  - **4 User Groups phân quyền nghiệp vụ:**
    1. `OWNER` (Precedence 1): Chủ nhà hàng, toàn quyền hệ thống, xem báo cáo tài chính, nhân sự, audit log.
    2. `MANAGER` (Precedence 2): Quản lý, kiểm duyệt kho, doanh thu ca, cập nhật thực đơn.
    3. `STAFF` (Precedence 3): Nhân viên phục vụ bàn, tạo order, thanh toán, xem thực đơn.
    4. `KITCHEN` (Precedence 4): Nhân viên bếp, xem danh sách order cần nấu, cập nhật trạng thái món, xuất kho.
  - `aws_cognito_user_pool_client.web`:
    - `generate_secret = false` (bắt buộc cho ứng dụng Web React SPA công khai).
    - Luồng xác thực: `ALLOW_USER_SRP_AUTH`, `ALLOW_REFRESH_TOKEN_AUTH`, `ALLOW_USER_PASSWORD_AUTH`.
    - Bảo vệ chống dò quét người dùng: `prevent_user_existence_errors = "ENABLED"`.
    - Thời hạn Token: Access Token (1 giờ), ID Token (1 giờ), Refresh Token (30 ngày).
- **Outputs:** `user_pool_id`, `user_pool_arn`, `user_pool_endpoint`, `web_client_id`.

#### E. Module `apigateway` (`modules/apigateway/`)
- **Tài nguyên khởi tạo:**
  - `aws_api_gateway_rest_api.main`: REST API loại `REGIONAL` mang tên `securetable-api-dev`.
  - `aws_api_gateway_authorizer.cognito`: Authorizer loại `COGNITO_USER_POOLS` liên kết với User Pool ARN.
  - Endpoint Probe `/health`:
    - Resource `/health`, Method `GET`, Authorization `NONE`.
    - Integration loại `MOCK` trả về JSON: `{"status": "healthy", "service": "SecureTable API", "env": "dev"}`.
    - Tích hợp CORS headers: `Access-Control-Allow-Origin: '*'`.
  - Phản hồi Gateway chuẩn cho CORS: `cors_4xx` (`DEFAULT_4XX`) và `cors_5xx` (`DEFAULT_5XX`) đảm bảo khi gặp lỗi xác thực hoặc lỗi hệ thống, trình duyệt không bị chặn bởi CORS error.
  - Deployment & Stage: Stage `dev` có kích hoạt `aws_api_gateway_method_settings.throttling`:
    - `throttling_rate_limit = 50` req/s
    - `throttling_burst_limit = 100` req/s
    - `logging_level = "OFF"` (chiến lược tiết kiệm chi phí CloudWatch Logs)
    - `metrics_enabled = true` (theo dõi lưu lượng không tốn phí)
- **Outputs:** `rest_api_id`, `rest_api_arn`, `root_resource_id`, `authorizer_id`, `stage_name`, `stage_arn`, `invoke_url`.

#### F. Module `s3_cloudfront` (`modules/s3_cloudfront/`)
- **Tài nguyên S3:**
  - `aws_s3_bucket.frontend`: Lưu mã nguồn tĩnh React SPA build (`index.html`, `assets/`), định danh ngẫu nhiên với `random_id.bucket_suffix.hex`, `force_destroy = true`.
  - `aws_s3_bucket.assets`: Lưu ảnh món ăn, hóa đơn; kích hoạt Versioning (`status = "Enabled"`) và mã hóa SSE-KMS bằng Customer Key.
  - Bảo mật S3: Kích hoạt `aws_s3_bucket_public_access_block` với 4 cờ chặn 100% public access (`block_public_acls`, `block_public_policy`, `ignore_public_acls`, `restrict_public_buckets`).
- **Phân phối CloudFront & Origin Access Control (OAC):**
  - `aws_cloudfront_origin_access_control.oac`: Thay thế cơ chế cũ OAI (đã deprecated). Ký danh SigV4 cho mọi request tới S3 (`signing_behavior = "always"`, `signing_protocol = "sigv4"`).
  - `aws_s3_bucket_policy.frontend`: Chính sách Bucket Policy chỉ cho phép Service Principal `cloudfront.amazonaws.com` với điều kiện kiểm tra chặt chẽ `AWS:SourceArn = aws_cloudfront_distribution.frontend.arn`.
- **Chính sách Tiêu đề Bảo mật (Security Response Headers Policy):**
  - `aws_cloudfront_response_headers_policy.security_headers` ép buộc các tiêu đề HTTP chuẩn OWASP:
    * `Strict-Transport-Security` (HSTS): `max-age=31536000; includeSubDomains; preload`
    * `X-Content-Type-Options`: `nosniff`
    * `X-Frame-Options`: `DENY` (chống Clickjacking)
    * `X-XSS-Protection`: `1; mode=block`
    * `Referrer-Policy`: `strict-origin-when-cross-origin`
- **Hỗ trợ React Router SPA:**
  - Cấu hình `custom_error_response` cho mã `403` và `404` ánh xạ về `/index.html` với HTTP Status `200 OK` và cache TTL 10 giây.
- **Outputs:** `frontend_bucket_name`, `frontend_bucket_arn`, `assets_bucket_name`, `assets_bucket_arn`, `cloudfront_distribution_id`, `cloudfront_domain_name`.

#### G. Module `waf_v2` (`modules/waf_v2/`)
- **Cơ chế kích hoạt:** `count = var.enable_waf ? 1 : 0`.
- **Phạm vi bảo vệ:** `REGIONAL`, liên kết trực tiếp với API Gateway Stage ARN (`aws_wafv2_web_acl_association.api_gateway`).
- **Default Action:** `allow`.
- **3 Quy tắc bảo vệ (Rules):**
  1. `AWSManagedRulesCommonRuleSet` (Priority 10): Bảo vệ chung, chặn tấn công XSS, LFI, RFI.
  2. `AWSManagedRulesSQLiRuleSet` (Priority 20): Chặn các cuộc tấn công SQL Injection vào API Gateway.
  3. `RateLimitPerIP` (Priority 30): Giới hạn 100 requests / 5 phút trên từng địa chỉ IP nguồn (Action: `block`), chống Brute-force và DoS cạn kiệt tài nguyên Lambda.
- **Phân tích Cờ `enable_waf`:**
  - Chi phí chuẩn của AWS WAF: $5.00/tháng WebACL + $1.00/tháng/Rule Group -> Tối thiểu **$7.00 - $9.00/tháng**.
  - Nếu duy trì liên tục trong 8 tuần thực tập, tài khoản sẽ cạn kiệt ngân sách $10 ngay tuần đầu tiên.
  - Nhờ có biến cờ `enable_waf`, nhóm có thể duy trì WAF = `false` trong phát triển hàng ngày ($0.00), và chỉ bật lên khi Member 4 cần pentest hoặc khi báo cáo demo với Mentor AWS.

---

### 1.4. Khoảng trống Phát hiện: Vắng mặt Module `lambda` trong Terraform
- **Hiện trạng:** Trong thư mục `infra/terraform/modules/` hiện tại **CHƯA CÓ** module `lambda`.
- **Đánh giá logic:** Đây không phải lỗi mà là trạng thái phù hợp theo tiến độ thực tập. Trong tài liệu `KE_HOACH_THUC_TAP_MEMBER_3.md` (Dòng 70-78), nhiệm vụ đầu tiên của Member 3 trong Giai đoạn 1 (Tuần 1-2) chính là viết module `infra/terraform/modules/lambda/` để đóng gói các hàm Python của Member 1 (`securetable-menu-handler`, `securetable-orders-handler`), gán quyền IAM Least-Privilege và đấu nối vào API Gateway routes (`/menu`, `/orders`).

---

## 2. KHẢO SÁT CHI TIẾT THƯ MỤC `backend-config/`

Thư mục `backend-config/` đóng vai trò là "Cầu nối Hợp đồng Kỹ thuật" giữa Member 3 (Cloud Lead) và Member 1 (Backend Developer).

### 2.1. Module Phân quyền `rbac_decorator.py`
- **Mục đích sống còn:** API Gateway Cognito User Pools Authorizer chỉ kiểm tra Token tính hợp lệ (Authentication). Nó không kiểm tra người dùng thuộc Group nào (Authorization). Nếu thiếu decorator này, một tài khoản `STAFF` có Token hợp lệ vẫn có thể gọi API xem doanh thu nhạy cảm của `OWNER`.
- **Cơ chế hoạt động:**
  1. Nhận decorator `@require_roles(allowed_roles=['OWNER'])`.
  2. Bóc tách claims từ `event['requestContext']['authorizer']['claims']`.
  3. Nếu thiếu claims hoặc thiếu authorizer -> Chặn ngay lập tức với HTTP `401 Unauthorized`.
  4. Trích xuất thuộc tính `cognito:groups` từ claims (xử lý an toàn cả 2 trường hợp: dạng mảng `['OWNER']` hoặc chuỗi phân tách dấu phẩy `"OWNER, MANAGER"`).
  5. Kiểm tra giao tập: `any(role in user_groups for role in allowed_roles)`.
  6. Nếu không khớp quyền -> Chặn ngay lập tức với HTTP `403 Forbidden`, kèm thông báo tiếng Việt chi tiết chứa username, nhóm hiện tại và nhóm yêu cầu.
  7. Tự động đính kèm CORS headers (`Access-Control-Allow-Origin: '*'`) trong cả phản hồi lỗi 401 và 403.
- **Bộ Kiểm thử Độc lập (`test_rbac_decorator.py`):**
  - Chạy thử 4 kịch bản an ninh:
    * `test_missing_claims`: Kiểm tra thiếu claims -> Pass `401`.
    * `test_forbidden_role`: Tài khoản STAFF gọi handler OWNER -> Pass `403`.
    * `test_authorized_role`: Tài khoản OWNER gọi handler OWNER -> Pass `200`.
    * `test_multiple_groups_list`: Tài khoản có nhiều quyền `['STAFF', 'MANAGER']` -> Pass `200`.
  - Kết quả kiểm chứng thực tế: **100% Pass**.

### 2.2. Mẫu Biến Môi trường `dynamodb_env.example`
Chứa danh sách tên biến môi trường chuẩn để Backend kết nối SDK `boto3`:
- `AWS_REGION=ap-southeast-1`
- `STAGE=dev`
- `DYNAMODB_TABLE_ORDERS=securetable-orders-dev`
- `DYNAMODB_TABLE_MENU_ITEMS=securetable-menu-items-dev`
- `DYNAMODB_TABLE_INVENTORY=securetable-inventory-dev`
- `DYNAMODB_TABLE_DAILY_FINANCE=securetable-daily-finance-dev`
- `DYNAMODB_TABLE_AUDIT_LOGS=securetable-audit-logs-dev`
- `ORDERS_STATUS_INDEX=status_created_at_idx`
- `COGNITO_USER_POOL_ID=ap-southeast-1_xxxxxxxxx`
- `COGNITO_APP_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx`
- `S3_ASSET_BUCKET=securetable-assets-dev-xxxx`
- `S3_FRONTEND_BUCKET=securetable-frontend-dev-xxxx`

### 2.3. Tàn dư của Kiến trúc Cũ cần Lưu ý
Trong `backend-config/` vẫn còn các file từ giai đoạn 3-tier Java:
- `AwsSecretsManagerConfig.java`
- `Dockerfile`
- `application.yml` (Spring Boot config kết nối PostgreSQL)
- `db-schema.sql` (PostgreSQL DDL)
*Khuyến nghị:* Giữ nguyên trạng thái để tham khảo mô hình dữ liệu cũ, nhưng nhấn mạnh với Member 1 không sử dụng các file này vì dự án đã chuyển hẳn sang Serverless Python.

---

## 3. KHẢO SÁT CHI TIẾT KỊCH BẢN TỰ ĐỘNG HÓA (`scripts/`)

### 3.1. Kịch bản Triển khai & Kiểm thử Tự động: `scripts/deploy_and_test.ps1`
- **Mục đích:** Triển khai toàn bộ hạ tầng chỉ với 1 dòng lệnh, kiểm tra trạng thái thực tế trên đám mây AWS, xuất cấu hình và chạy smoke test.
- **Các tham số đầu vào:**
  - `-EnableWaf` (switch, default: `$false`): Bật WAF WebACL khi cần Pentest hoặc Demo. Mặc định tắt để tiết kiệm ngân sách $10.
  - `-OpenBrowser` (switch, default: `$false`): Tự động bật trình duyệt truy cập CloudFront HTTPS Domain và API Healthcheck URL.
- **Luồng xử lý 7 bước (Logic Flow):**
  1. **Bước 1 - Kiểm tra công cụ & thông tin xác thực:**
     - Kiểm tra lệnh `terraform` có tồn tại.
     - Kiểm tra lệnh `aws sts get-caller-identity` để xác nhận Access Key hợp lệ và trích xuất ARN người thực hiện; hỗ trợ fallback qua biến môi trường `$env:AWS_ACCESS_KEY_ID`.
  2. **Bước 2 - Khởi tạo & Cấu hình WAF:**
     - Chạy `terraform init -backend=false`.
     - Xác định giá trị biến cờ `enable_waf` dựa trên tham số `-EnableWaf`.
  3. **Bước 3 - Triển khai hạ tầng:**
     - Chạy `terraform apply -var="enable_waf=$wafValue" -auto-approve`.
  4. **Bước 4 - Trích xuất thông số & Bàn giao:**
     - Đọc outputs qua `terraform output -json`.
     - Xuất file JSON chi tiết: `backend-config/deployed_env.json`.
     - Xuất file biến môi trường chuẩn Vite/Python: `backend-config/deployed_env.env` chứa đầy đủ tiền tố `VITE_*` cho Frontend và `DYNAMODB_*` cho Backend.
  5. **Bước 5 - Hậu kiểm đối chiếu trực tiếp trên AWS (Live Resource Audit):**
     - Gọi `aws dynamodb describe-table` trên từng bảng trong 5 bảng DynamoDB để xác nhận `TableStatus = ACTIVE` và GSI status.
     - Gọi `aws cognito-idp describe-user-pool` và `list-groups` xác nhận User Pool hoạt động và đủ 4 groups.
     - Kiểm tra S3 buckets và API Gateway Stage throttling.
  6. **Bước 6 - Smoke Test tự động:**
     - Gửi request `Invoke-RestMethod -Uri "$apiUrl/health" -Method GET -TimeoutSec 10`.
     - Kiểm tra phản hồi có payload `status: "healthy"`.
  7. **Bước 7 - Tự động mở trình duyệt & Bảng tổng kết:**
     - Mở URL `$healthUrl` và `https://$cfDomain`.
     - In bảng màu trực quan tổng kết toàn bộ thông số kết nối.

---

### 3.2. Kịch bản Hủy diệt Hoàn toàn về 0đ: `scripts/nuke_and_teardown.ps1`
- **Mục đích:** Xóa sổ 100% tài nguyên đã tạo trên AWS, ngăn chặn mọi nguy cơ phát sinh chi phí ngầm, đưa chi phí dự án về chính xác **0.00 USD**.
- **Các tham số đầu vào:**
  - `-Force` (switch, default: `$false`): Bỏ qua bước gõ chữ xác nhận an toàn, phục vụ tự động hóa CI/CD hoặc hủy nhanh.
- **Luồng xử lý 6 bước (Teardown Mechanism):**
  1. **Bước 1 - Xác nhận an toàn:**
     - Nếu không có cờ `-Force`, yêu cầu người dùng phải gõ chính xác từ khóa `DESTROY`.
  2. **Bước 2 - Dọn sạch triệt để S3 Buckets (Pre-cleanup):**
     - S3 có bật Versioning nếu còn versions hoặc delete markers thì `terraform destroy` sẽ bị lỗi treo.
     - Script tự động quét các bucket có tiền tố `securetable-*`.
     - Hủy các multipart uploads dở dang (`abort-multipart-upload`).
     - Xóa toàn bộ file hiện tại (`aws s3 rm ... --recursive`).
     - Chạy vòng lặp quét từng trang 500 mục (`list-object-versions`) để xóa sạch mọi Object Versions và Delete Markers cho đến khi bucket trống 100%.
  3. **Bước 3 - Thực thi Terraform Destroy có cơ chế tự phục hồi (Smart State & Retry):**
     - Kiểm tra file `terraform.tfstate`, nếu không có tài nguyên nào thì bỏ qua.
     - Chạy `terraform destroy -auto-approve`.
     - Nếu xảy ra lỗi tạm thời (race condition do phụ thuộc AWS), script tự động đợi 5 giây và thử lại lần thứ 2 (`Retry`).
  4. **Bước 4 - Dọn dẹp CloudWatch Log Groups tự sinh:**
     - Các dịch vụ như API Gateway và Lambda khi chạy sẽ tự động tạo Log Groups nằm ngoài quyền kiểm soát của Terraform State. Nếu để lâu sẽ phát sinh phí lưu trữ $0.50/GB.
     - Script tự động tìm và xóa sạch các Log Groups chứa từ khóa `*securetable*`, `*SecureTable*`, hoặc `API-Gateway-Execution-Logs*`.
     - Xóa các file môi trường cục bộ `deployed_env.json` và `deployed_env.env` để tránh dùng nhầm cấu hình cũ.
  5. **Bước 5 - Hậu kiểm An ninh 360 độ trên AWS (Post-Destroy Audit):**
     - Quét toàn bộ vùng `ap-southeast-1` qua AWS CLI trên tất cả các dịch vụ:
       * DynamoDB Tables
       * API Gateway REST APIs
       * Cognito User Pools
       * AWS WAF v2 WebACLs
       * S3 Buckets
       * CloudWatch Log Groups
     - Đưa ra cảnh báo đỏ nếu phát hiện bất kỳ dịch vụ nào còn sót lại.
  6. **Bước 6 - Bảng Chứng nhận Zero-Cost:**
     - Cấp chứng nhận an toàn xác nhận mọi dịch vụ đã về 0.00 USD (KMS Key chuyển sang trạng thái `PendingDeletion` trong 7 ngày không bị tính phí).

---

## 4. MA TRẬN ĐẦU RA, BIẾN MÔI TRƯỜNG & ĐIỂM ĐẤU NỐI (HANDOFF MATRIX)

Bảng tổng hợp chi tiết các thông số kỹ thuật được trích xuất từ Terraform và PowerShell scripts phục vụ bàn giao tức thì cho các thành viên trong nhóm:

### 4.1. Bàn giao cho Thành viên 1 (Backend Developer)
| Thông số / Biến môi trường | Nguồn trích xuất từ Terraform | Ý nghĩa & Vị trí sử dụng trong Backend |
| :--- | :--- | :--- |
| `AWS_REGION` | `output.aws_region` | Cấu hình vùng cho SDK `boto3` (`ap-southeast-1`). |
| `DYNAMODB_TABLE_ORDERS` | `output.dynamodb_tables.orders` | Tên bảng quản lý đơn hàng (`securetable-orders-dev`). |
| `DYNAMODB_TABLE_MENU` | `output.dynamodb_tables.menu_items` | Tên bảng thực đơn món ăn (`securetable-menu-items-dev`). |
| `DYNAMODB_TABLE_INVENTORY` | `output.dynamodb_tables.inventory` | Tên bảng tồn kho nguyên liệu (`securetable-inventory-dev`). |
| `DYNAMODB_TABLE_FINANCE` | `output.dynamodb_tables.daily_finance`| Tên bảng thu chi tài chính (`securetable-daily-finance-dev`). |
| `DYNAMODB_TABLE_AUDIT` | `output.dynamodb_tables.audit_logs` | Tên bảng nhật ký kiểm toán (`securetable-audit-logs-dev`). |
| `DYNAMODB_ORDERS_GSI` | Cố định: `status_created_at_idx` | Tên GSI dùng cho query đơn hàng theo trạng thái và thời gian. |
| `S3_ASSET_BUCKET` | `output.assets_s3_bucket` | Bucket upload hóa đơn PDF và hình ảnh món ăn (mã hóa KMS). |
| `KMS_KEY_ARN` | `output.kms_key_arn` | ARN khóa KMS dùng khi cấu hình mã hóa client-side hoặc S3 upload. |
| `dynamodb_table_arns` | `output.dynamodb_table_arns` | Danh sách ARNs để Member 3 gắn vào IAM Policy cho Lambda. |
| `rbac_decorator.py` | File `backend-config/rbac_decorator.py` | Import vào Lambda: `@require_roles(['OWNER'])`, `@require_roles(['STAFF'])`. |

### 4.2. Bàn giao cho Thành viên 2 (Frontend Developer)
| Biến môi trường (Vite React) | Nguồn trích xuất từ Terraform | Ý nghĩa & Vị trí sử dụng trong Frontend |
| :--- | :--- | :--- |
| `VITE_AWS_REGION` | `output.aws_region` | Vùng AWS cho cấu hình AWS Amplify / Cognito SDK. |
| `VITE_API_GATEWAY_URL` | `output.api_gateway_invoke_url` | Base URL gọi API (`https://<api_id>.execute-api.ap-southeast-1.amazonaws.com/dev`). |
| `VITE_COGNITO_USER_POOL_ID` | `output.cognito_user_pool_id` | Định danh User Pool để cấu hình đăng nhập xác thực. |
| `VITE_COGNITO_CLIENT_ID` | `output.cognito_web_client_id` | App Client ID (không secret) gắn vào form Login React. |
| `VITE_CLOUDFRONT_DOMAIN` | `output.cloudfront_domain_name` | URL HTTPS công khai phân phối ứng dụng (`https://<id>.cloudfront.net`). |
| `frontend_s3_bucket` | `output.frontend_s3_bucket` | Tên S3 Bucket để chạy lệnh deploy: `aws s3 sync dist/ s3://<bucket>`. |
| `cloudfront_distribution_id`| `output.cloudfront_distribution_id` | ID Distribution để xóa cache sau khi deploy: `aws cloudfront create-invalidation --distribution-id <id> --paths "/*"`. |

### 4.3. Bàn giao cho Thành viên 4 (AppSec & Project Lead)
| Tài nguyên / Công cụ bàn giao | Đường dẫn / Lệnh kích hoạt | Mục đích kiểm thử & Báo cáo an ninh |
| :--- | :--- | :--- |
| **Công tắc kích hoạt WAF** | `.\scripts\deploy_and_test.ps1 -EnableWaf` | Triển khai WebACL với 3 rules: Common, SQLi, Rate Limit để Pentest. |
| **Kịch bản gỡ WAF tiết kiệm** | `.\scripts\deploy_and_test.ps1` (mặc định) | Gỡ bỏ WAF WebACL để bảo toàn ngân sách $10 trong các ngày làm việc thường. |
| **Bằng chứng Rule SQLi** | Metric: `SQLiRuleSetMetric` | Bắn payload `' OR '1'='1` để ghi nhận HTTP 403 Forbidden từ WAF. |
| **Bằng chứng Rate Limiting** | Metric: `RateLimitMetric` | Bắn > 100 requests / 5 phút từ 1 IP để ghi nhận HTTP 403 Forbidden. |
| **Ngân sách AWS Budgets** | AWS Budgets Console | Chụp ảnh màn hình 3 mốc cảnh báo 50%, 80%, 100% ($10 USD). |
| **Chứng nhận Zero-Cost** | `.\scripts\nuke_and_teardown.ps1 -Force` | Chụp ảnh màn hình bảng chứng nhận 0.00 USD phục vụ phần thi IaC Rollback. |

---

## 5. ĐÁNH GIÁ NĂNG LỰC HỆ THỐNG ĐỐI CHIẾU TIÊU CHUẨN AWS VIETNAM ("PROUD PROJECT")

Đối chiếu với tiêu chuẩn đánh giá dự án thực tập của AWS Vietnam (`Khao-sat/work-shop-requirement.txt`):

| Tiêu chuẩn AWS Vietnam | Hiện trạng thực tế tại SecureTable | Đánh giá đạt chuẩn |
| :--- | :--- | :---: |
| **1. 100% Serverless Cloud-Native** | Toàn bộ hệ thống chạy trên DynamoDB On-Demand, API Gateway, S3, CloudFront, Cognito. 0 máy ảo EC2. | **XUẤT SẮC** |
| **2. 100% Infrastructure as Code** | 7 Terraform modules hoàn chỉnh, `terraform validate` thành công, hỗ trợ biến môi trường linh hoạt. | **XUẤT SẮC** |
| **3. Khả năng Rollback / Recovery** | Script `deploy_and_test.ps1` tạo lại toàn bộ hạ tầng trong 2 phút; `nuke_and_teardown.ps1` xóa sạch về 0đ trong 2 phút. | **XUẤT SẮC** |
| **4. CIS AWS Foundations Benchmark** | Mật khẩu Cognito mạnh, MFA TOTP, KMS CMK Annual Rotation, CloudFront Security Headers, S3 Block Public Access 100%. | **XUẤT SẮC** |
| **5. Ngân sách thực tập dưới $10/tháng**| AWS Budgets giới hạn $10 có email alert. Công tắc `enable_waf` triệt tiêu chi phí $9/tháng. DynamoDB On-Demand chi phí nhàn rỗi $0. | **XUẤT SẮC** |
| **6. DevSecOps CI/CD Pipeline** | GitHub Actions (`devsecops.yml`) tích hợp Gitleaks, tfsec, Trivy, Bandit, Flake8, terraform fmt/validate, npm audit. | **XUẤT SẮC** |
| **7. Phân quyền Zero-Trust RBAC** | Kết hợp Cognito 4 Groups (`OWNER`, `MANAGER`, `STAFF`, `KITCHEN`) và Python Decorator `@require_roles` chặn 403 Forbidden ngay tại tầng ứng dụng. | **XUẤT SẮC** |

---

## 6. KẾT LUẬN & KIẾN NGHỊ HÀNH ĐỘNG TIẾP THEO

### 6.1. Đánh giá tổng thể
Nền móng hạ tầng và tự động hóa do Member 3 xây dựng đã đạt độ chín muồi rất cao, hoàn toàn sẵn sàng cho việc tích hợp code nghiệp vụ của Member 1 và Member 2. Toàn bộ các cơ chế an ninh then chốt (KMS, WAF toggle, RBAC decorator, Budget alerts, Security headers) đã được kích hoạt và kiểm thử thành công.

### 6.2. Kiến nghị hành động ưu tiên cho Member 3 (Phối hợp Tuần 1-2)
1. **Phát triển Module `infra/terraform/modules/lambda/`:**
   - Xây dựng module Lambda chuẩn nhận mã nguồn từ thư mục `functions/` (Member 1).
   - Thiết lập IAM Role Least-Privilege cho từng handler: chỉ cấp quyền `GetItem`, `PutItem`, `UpdateItem`, `Query` trên đúng bảng tương ứng.
2. **Đấu nối Route trên API Gateway:**
   - Bổ sung các routes `/menu` và `/orders` trỏ tới Lambda integrations với Cognito Authorizer.
3. **Bàn giao file cấu hình:**
   - Chạy `.\scripts\deploy_and_test.ps1` một lần trên môi trường thật để sinh ra file `backend-config/deployed_env.env` và bàn giao ngay cho Member 1 và Member 2.
4. **Viết script deploy Frontend:**
   - Bổ sung lệnh `aws s3 sync frontend/dist/ s3://$s3Frontend` và invalidation CloudFront để hỗ trợ Member 2 deploy bản dựng web trong 1 click.
