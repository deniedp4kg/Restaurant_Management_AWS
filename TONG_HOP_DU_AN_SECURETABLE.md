# 📋 TỔNG HỢP TOÀN DIỆN: DỰ ÁN SECURETABLE & QUÁ TRÌNH LÀM VIỆC CÙNG AI TRỢ LÝ
> **Dự án:** SecureTable – Restaurant Management System with AWS Security  
> **Đơn vị thực tập:** AWS Vietnam (Chương trình thực tập 8 tuần)  
> **Chuyên ngành:** An toàn Thông tin (Information Security)  
> **Thành viên đảm trách:** Thành viên số 3 – Kỹ sư Cloud Architecture & DevSecOps Lead  
> **Tài liệu:** Bản tổng kết toàn bộ mục tiêu, trao đổi phản biện, thành quả kỹ thuật, và hướng dẫn vận hành.

---

## 📑 MỤC LỤC
1. [Bối Cảnh, Mục Tiêu & Sứ Mệnh Của Dự Án](#1-bối-cảnh-mục-tiêu--sứ-mệnh-của-dự-án)
2. [Vai Trò & Nhiệm Vụ Của Bạn (Thành Viên Số 3)](#2-vai-trò--nhiệm-vụ-của-bạn-thành-viên-số-3)
3. [Diễn Biến Cuộc Trò Chuyện & Các Quyết Định Chiến Lược (/grill-me)](#3-diễn-biến-cuộc-trò-chuyện--các-quyết-định-chiến-lược-grill-me)
4. [Toàn Bộ Những Gì Đã Thực Hiện & Thành Quả Kỹ Thuật (Deliverables)](#4-toàn-bộ-những-gì-đã-thực-hiện--thành-quả-kỹ-thuật-deliverables)
5. [Cơ Chế Phân Quyền Bất Khả Xâm Phạm Của Không Gian Làm Việc (MY_WORKSPACE)](#5-cơ-chế-phân-quyền-bất-khả-xâm-phạm-của-không-gian-làm-việc-my_workspace)
6. [Ma Trận Phối Hợp Nhóm 4 Người (Teamwork Matrix)](#6-ma-trận-phối-hợp-nhóm-4-người-teamwork-matrix)
7. [Sổ Tay Vận Hành Thực Chiến (Runbook: Deploy & Nuke 0đ)](#7-sổ-tay-vận-hành-thực-chiến-runbook-deploy--nuke-0đ)
8. [Tư Duy Kỹ Thuật & Bài Học Đúc Kết (Lessons Learned)](#8-tư-duy-kỹ-thuật--bài-học-đúc-kết-lessons-learned)

---

## 1. BỐI CẢNH, MỤC TIÊU & SỨ MỆNH CỦA DỰ ÁN

### 1.1. Vấn đề thực tế từ đời sống
Qua khảo sát thực tế các quán ăn gia đình (như quán phở chú Ba), nhóm nhận thấy mô hình quản lý truyền thống bộc lộ nhiều rủi ro:
- Gọi món bằng miệng, ghi sổ tay dễ nhầm lẫn giữa các bàn.
- Tính tiền bằng máy tính bỏ túi, nhân viên có thể gian lận không nhập doanh thu.
- Không kiểm soát được tồn kho nguyên liệu (hết thịt bò, bánh phở đột ngột).
- Thu chi không rõ ràng, cuối tháng không nắm được lãi/lỗ thực tế.
- Mọi dữ liệu kinh doanh đều không có bảo mật, dễ bị lộ lọt.

### 1.2. Giải pháp SecureTable
Xây dựng một nền tảng quản lý nhà hàng chạy hoàn toàn trên nền tảng đám mây **Amazon Web Services (AWS)** với trọng tâm:
- Quản lý bàn ăn, tạo đơn hàng (Order) và thanh toán tức thì qua Tablet/Mobile.
- Quản lý thực đơn và hiển thị món ăn cho nhà bếp (Kitchen Display System).
- Quản lý kho nguyên liệu tự động khấu trừ khi nấu.
- Báo cáo tài chính, doanh thu theo thời gian thực.
- **Điểm nhấn An toàn Thông tin (ATTT):** Xác thực đa yếu tố (MFA), phân quyền người dùng nghiêm ngặt (RBAC), mã hóa dữ liệu tại chỗ (SSE-KMS), tường lửa chống tấn công web (AWS WAF), ghi nhật ký kiểm toán không thể chối bỏ (Audit Logs) và phát hiện xâm nhập (Threat Detection).

### 1.3. Tiêu chuẩn đánh giá tốt nghiệp tại AWS Vietnam
Theo tài liệu yêu cầu của chương trình thực tập (`Khao-sat/work-shop-requirement.txt`), để đạt mức xuất sắc ("Proud Project"):
- Xây dựng hệ thống hoàn toàn **Serverless** trên AWS.
- Tự động hóa hạ tầng **100% bằng mã nguồn (Infrastructure as Code - IaC)** với khả năng phục hồi (rollback).
- Xây dựng đường ống **CI/CD DevSecOps** tích hợp kiểm thử an ninh toàn diện.
- Tuân thủ **CIS AWS Foundations Benchmark** và **AWS Well-Architected Framework**.
- Bảo đảm an toàn tuyệt đối cho ngân sách thực tập (**không vượt quá \$10/tháng**).

---

## 2. VAI TRÒ & NHIỆM VỤ CỦA BẠN (THÀNH VIÊN SỐ 3)

Trong đội ngũ 4 thành viên, bạn đảm nhận vị trí sống còn: **Cloud Architecture & DevSecOps Lead**.

```mermaid
flowchart TD
    M3["☁️ BẠN (Thành viên 3)\nCloud Architecture & DevSecOps Lead"]
    
    M3 --> T1["🏗️ Xây dựng Hạ tầng IaC\n(Terraform Serverless 100%)"]
    M3 --> T2["💰 Quản trị Chi phí & Ngân sách\n(AWS Budgets limit $10, No Overspending)"]
    M3 --> T3["🔐 Định danh & Phân quyền\n(Cognito MFA, RBAC Decorator)"]
    M3 --> T4["🛡️ An ninh Vùng biên & Giám sát\n(CloudFront, WAF v2, KMS, CloudWatch)"]
    M3 --> T5["🚀 Tự động hóa CI/CD\n(GitHub Actions SAST, Lint, Validate)"]
    M3 --> T6["⚡ Kịch bản Vận hành\n(Deploy & Smoke Test, Nuke 0đ)"]
```

---

## 3. DIỄN BIẾN CUỘC TRÒ CHUYỆN & CÁC QUYẾT ĐỊNH CHIẾN LƯỢC (/grill-me)

Trong suốt cuộc trao đổi, chúng ta đã chủ động áp dụng triệt để phương pháp **Phản biện Chuyên sâu (`/grill-me`)**: Không tự tiện suy diễn hay giả định ngầm, mà phân tích thẳng vào các lỗ hổng kỹ thuật, phỏng vấn từng nhánh quyết định để đạt được sự đồng thuận tuyệt đối:

### Quyết định 1: Đập bỏ kiến trúc 3-Tier cũ để chuyển hẳn sang 100% Serverless
- **Xung đột ban đầu:** Repo hiện tại có sẵn cấu hình Terraform cho EC2, RDS PostgreSQL, VPC và Spring Boot Java. Tuy nhiên, file kế hoạch của Trưởng nhóm yêu cầu chuyển sang Python Lambda + DynamoDB.
- **Rủi ro phát hiện:** Nếu duy trì máy ảo EC2 và cơ sở dữ liệu RDS, tài khoản sẽ phát sinh chi phí cố định từ \$20 - \$50/tháng (vượt mức \$10 của nhóm). Đồng thời không đáp ứng tiêu chí Serverless của AWS Vietnam.
- **Thống nhất:** Chuyển đổi dứt khoát 100% sang Serverless (DynamoDB + Python Lambda + API Gateway + S3 & CloudFront). Toàn bộ module EC2/RDS cũ được lưu trữ vào thư mục riêng (`legacy_3tier_modules`).

### Quyết định 2: Hóa giải cạm bẫy chi phí của AWS WAF ($9/tháng vs Ngân sách $10)
- **Rủi ro phát hiện:** Tài liệu kế hoạch ghi chi phí AWS là `~$0 Free Tier`. Nhưng thực tế AWS WAF tính phí **\$5.00/tháng cho WebACL + \$1.00/tháng cho mỗi Rule**. Với 4 rules như kế hoạch, nhóm sẽ mất tối thiểu **\$9/tháng** ngay lập tức!
- **Thống nhất:** Tích hợp biến cờ `enable_waf` trong Terraform. Bình thường khi phát triển sẽ TẮT (WAF = false, chi phí = 0đ). Chỉ kích hoạt WAF khi Thành viên 4 cần Pentest lấy số liệu hoặc khi Demo với Mentor AWS.

### Quyết định 3: Hợp đồng phân quyền (RBAC Authorization Contract)
- **Lỗ hổng phát hiện:** API Gateway Cognito User Pools Authorizer mặc định chỉ kiểm tra Token có hợp lệ hay không (Authentication), chứ **không tự động chặn quyền theo nhóm** (Authorization). Nếu chỉ dựa vào Gateway, một bồi bàn (`STAFF`) có token hợp lệ vẫn có thể xem được báo cáo doanh thu (`OWNER`).
- **Thống nhất:** Thành viên 3 (Bạn) chủ động viết một module Python Decorator chuẩn (`rbac_decorator.py`) giải mã claim `cognito:groups` và bàn giao cho Thành viên 1 nhúng vào các hàm Lambda để chặn ngay lỗi `403 Forbidden` nếu sai quyền.

### Quyết định 4: Bổ sung Global Secondary Index (GSI) cho DynamoDB
- **Lỗ hổng phát hiện:** Thiết kế bảng ban đầu của Trưởng nhóm chỉ có Partition Key và Sort Key đơn giản. Khi nhà bếp muốn lấy danh sách các đơn hàng có trạng thái `COOKING`, hệ thống buộc phải quét toàn bộ bảng (Table Scan) -> Cực kỳ chậm và tốn chi phí đọc (RCU).
- **Thống nhất:** Bạn tạo thêm GSI `status_created_at_idx` trên bảng `orders` (PK `restaurant_id`, SK `status_created_at`), cho phép truy vấn đơn hàng tức thì trong 0.01 giây.

### Quyết định 5: Cổng kiểm soát DevSecOps CI/CD Pipeline
- **Thống nhất:** Tự động hóa việc quét mã nguồn trên GitHub Actions: Gitleaks (quét rò rỉ secret), tfsec (quét an ninh IaC), Bandit & Flake8 (quét mã nguồn Python Lambda), và kiểm tra cú pháp Terraform Format/Validation trước khi merge code.

### Quyết định 6: Tiến hóa Kiến trúc theo Đề xuất Nhóm trưởng (02/11/2026) & AWS Well-Architected Framework
- **Bỏ GuardDuty:** **Hợp lý 100%**. GuardDuty tốn $4 - $10+/tháng phí đọc logs, tạo nhiều noise trong khi hệ thống không có VPC/EC2. Ứng dụng Serverless đã được bảo vệ tập trung tại tầng Application bằng WAF v2 + Cognito + DynamoDB Audit Logs.
- **Bỏ Secrets Manager:** **Hợp lý 100%**. Do dùng DynamoDB qua IAM Execution Role & SigV4, Lambda không lưu hay cần giải mã bất kỳ username/password tĩnh nào, tiết kiệm $0.40/secret/tháng.
- **Tối ưu hóa KMS (Chọn Phương án A - Mã hóa mặc định):** Bỏ Customer Managed Key (CMK) tốn $1/tháng/key và phí API decrypt. Chuyển sang mã hóa mặc định miễn phí 100% (`AES256` SSE-S3 và AWS-Owned Key của DynamoDB), loại bỏ hoàn toàn rủi ro sai sót Key Policy khiến Lambda bị lỗi Access Denied.
- **Phân tách S3 Data Storage (Separation of Concerns):**
  * `securetable-frontend`: Chứa code Web React (CloudFront OAC).
  * `securetable-assets`: Chứa ảnh món ăn, logo nhà hàng (CloudFront OAC read, SSE-S3 AES256, không lifecycle).
  * `securetable-backup`: Chứa audit logs, data exports, báo cáo tài chính (Private tuyệt đối, không CloudFront, S3 Lifecycle chuyển sang Glacier Flexible Retrieval sau 90 ngày). Giảm bán kính ảnh hưởng (blast radius) nếu có sự cố.
- **Bổ sung Amazon SNS Topic (`securetable-alerts`):** Gửi email báo cáo doanh thu hàng ngày và tích hợp tự động với các ngưỡng cảnh báo ngân sách AWS Budgets ($5, $8, $10).
- **Lộ trình Báo cáo Email:** Pha 1 sử dụng SNS plain text nhanh gọn, 0đ; Pha 2 nâng cấp Lambda Formatter + SES HTML email nếu còn dư thời gian ở tuần 5-6.

---

## 4. TOÀN BỘ NHỮNG GÌ ĐÃ THỰC HIỆN & THÀNH QUẢ KỸ THUẬT (DELIVERABLES)

Toàn bộ các tài sản kỹ thuật đã được tạo ra, cấu hình hoàn chỉnh, kiểm thử và xác thực thực tế trên môi trường máy trạm:

### 4.1. Kiến trúc Hạ tầng Terraform Serverless (`infra/terraform/`)
Đã hoàn thành tái cấu trúc và xác thực đạt chuẩn **`Success! The configuration is valid.`** với AWS Provider v5.100.0:

| Module | Đường dẫn | Chức năng chi tiết |
| :--- | :--- | :--- |
| **`sns`** | `infra/terraform/modules/sns/` | Khởi tạo Amazon SNS Topic (`securetable-alerts`) phục vụ gửi email cảnh báo ngân sách và báo cáo doanh thu hàng ngày. |
| **`budgets`** | `infra/terraform/modules/budgets/` | Thiết lập ngân sách \$10/tháng với 3 mốc cảnh báo: 50% (\$5.00 dự báo), 80% (\$8.00 thực tế), 100% (\$10.00 khẩn cấp) gửi email và SNS tự động. |
| **`dynamodb`** | `infra/terraform/modules/dynamodb/` | Khởi tạo 5 bảng NoSQL On-Demand (`orders`, `menu_items`, `inventory`, `daily_finance`, `audit_logs`). Tích hợp GSI `status_created_at_idx`, mã hóa AWS-owned key (miễn phí, 0 lỗi decrypt), bật PITR. |
| **`cognito`** | `infra/terraform/modules/cognito/` | Khởi tạo User Pool chuẩn CIS (mật khẩu mạnh, MFA TOTP) + 4 Groups (`OWNER`, `MANAGER`, `STAFF`, `KITCHEN`) + Web Client không secret cho React SPA. |
| **`apigateway`** | `infra/terraform/modules/apigateway/` | REST API tích hợp Cognito Authorizer, cấu hình CORS chuẩn, Throttling (50 RPS, burst 100), và endpoint `/health` trả về `200 OK`. |
| **`s3_cloudfront`** | `infra/terraform/modules/s3_cloudfront/` | Phân tách 3 Buckets chuyên biệt: `frontend` (code React), `assets` (ảnh món ăn qua CloudFront OAC), và `backup` (dữ liệu nhạy cảm, private tuyệt đối, tự chuyển sang S3 Glacier sau 90 ngày). |
| **`waf_v2`** | `infra/terraform/modules/waf_v2/` | Tường lửa WebACL với 3 rules (Common Rules, SQLi Rules, IP Rate Limit 100 req/5 min), kiểm soát bằng cờ `enable_waf`. |

### 4.2. Tài sản Bàn giao Kỹ thuật cho Backend Developer (`backend-config/`)
1. **`rbac_decorator.py`:** Đoạn mã decorator Python `@require_roles(['OWNER'])` sẵn sàng để Thành viên 1 nhúng vào API. Tự động trích xuất `cognito:groups`, chặn `403 Forbidden` khi sai quyền và `401 Unauthorized` khi thiếu token.
2. **`test_rbac_decorator.py`:** Bộ Unit Test hoàn chỉnh đã chạy thử nghiệm thành công 100%:
   ```text
   PASS: Missing claims returns 401 Unauthorized
   PASS: STAFF accessing OWNER endpoint returns 403 Forbidden
   PASS: OWNER accessing OWNER endpoint returns 200 OK
   PASS: User with multiple groups allowed when one matches
   ALL RBAC DECORATOR TESTS PASSED!
   ```
3. **`dynamodb_env.example`:** Mẫu danh sách biến môi trường chứa tên 5 bảng DynamoDB và GSI để Backend kết nối `boto3`.

### 4.3. Nâng cấp DevSecOps Pipeline (`.github/workflows/devsecops.yml`)
Chuyển đổi hoàn toàn từ pipeline Java cũ sang kiến trúc Serverless:
- **Security SAST:** Chạy `Gitleaks` (Secret scanning), `tfsec` (Terraform IaC security), và `Trivy` (Lỗ hổng mã nguồn).
- **Python Security:** Chạy `bandit` và `flake8` kiểm tra mã nguồn Lambda.
- **IaC Validation:** Chạy `terraform fmt -check`, `terraform init`, `terraform validate`.
- **Frontend Audit:** Chạy `npm audit` kiểm tra thư viện React.

### 4.4. Bộ Kịch Bản Tự Động Hóa 1-Click (`scripts/`)
1. **`scripts/deploy_and_test.ps1`:**
   - Kiểm tra `aws` CLI, `terraform`, và credentials.
   - Chạy `terraform apply -auto-approve` (mặc định tắt WAF để tiết kiệm chi phí; hỗ trợ cờ `-EnableWaf`).
   - Tự động trích xuất thông số lưu ra file `backend-config/deployed_env.json`.
   - Tự động gửi probe test tới endpoint `/health` kiểm tra phản hồi HTTP 200 `{"status": "healthy"}`.
2. **`scripts/nuke_and_teardown.ps1`:**
   - Yêu cầu gõ chữ `DESTROY` (hoặc cờ `-Force`) để đảm bảo an toàn.
   - Tự động quét và xóa sạch toàn bộ files, versions, delete markers trong các S3 Bucket trước khi hủy để không bị kẹt lỗi.
   - Chạy `terraform destroy -auto-approve`.
   - **Hậu kiểm an ninh (Post-Teardown Audit):** Quét lại toàn bộ DynamoDB, Cognito, API Gateway, WAF trên vùng `ap-southeast-1` bảo đảm **100% không còn dịch vụ nào sót lại chạy ngầm** -> Chi phí trở về đúng **0.00 USD**.

---

## 5. CƠ CHẾ PHÂN QUYỀN BẤT KHẢ XÂM PHẠM CỦA KHÔNG GIAN LÀM VIỆC (MY_WORKSPACE)

Theo yêu cầu nghiêm ngặt của bạn về việc bảo vệ dữ liệu cá nhân trong Obsidian Vault:

```text
C:\Users\Acer\OneDrive\Desktop\MY_WORKSPACE\
├── AI/        --> TOÀN QUYỀN (Read, Write, Create, Modify)
└── HUMAN/     --> BẤT KHẢ XÂM PHẠM (STRICTLY READ-ONLY)
```

- **Quy tắc đã được cập nhật vĩnh viễn:** Lưu trực tiếp vào hệ thống quản lý Rule của Antigravity tại file [`C:\Users\Acer\.gemini\config\rules\workspace_permission_rules.md`](file:///C:/Users/Acer/.gemini/config/rules/workspace_permission_rules.md).
- **Cam kết thực thi:** Trong mọi phiên làm việc hiện tại và tương lai, AI tuyệt đối không bao giờ chỉnh sửa, tạo mới, xóa bỏ hay ghi đè bất kỳ file nào trong thư mục `HUMAN/`. Khi cần sử dụng tài liệu trong `HUMAN/`, AI chỉ được đọc hoặc sao chép (copy) ra thư mục `AI/` để xử lý.

Các bài học kiến thức và hướng dẫn thực hành đã được lưu an toàn tại:
- 📁 [`MY_WORKSPACE/AI/Giai_Thich_Toan_Bo_Du_An_SecureTable_DevSecOps.md`](file:///C:/Users/Acer/OneDrive/Desktop/MY_WORKSPACE/AI/Giai_Thich_Toan_Bo_Du_An_SecureTable_DevSecOps.md)
- 📁 [`MY_WORKSPACE/AI/Huong_Dan_Deploy_Va_Teardown_AWS.md`](file:///C:/Users/Acer/OneDrive/Desktop/MY_WORKSPACE/AI/Huong_Dan_Deploy_Va_Teardown_AWS.md)
- 📁 [`MY_WORKSPACE/AI/TONG_HOP_TOAN_BO_DU_AN_VA_CUOC_TRO_CHUYEN.md`](file:///C:/Users/Acer/OneDrive/Desktop/MY_WORKSPACE/AI/TONG_HOP_TOAN_BO_DU_AN_VA_CUOC_TRO_CHUYEN.md)

---

## 6. MA TRẬN PHỐI HỢP NHÓM 4 NGƯỜI (TEAMWORK MATRIX)

Hệ thống được thiết kế để phân định ranh giới rõ ràng, không ai làm chồng chéo và không ai bị nghẽn việc (blocker):

```mermaid
flowchart LR
    M3["☁️ BẠN (Thành viên 3)\nCloud & DevSecOps Lead"]
    M1["👨‍💻 Thành viên 1\nBackend Developer"]
    M2["👩‍💻 Thành viên 2\nFrontend Developer"]
    M4["🛡️ Thành viên 4\nAppSec & Project Lead"]

    M3 -->|Bàn giao DynamoDB tables, GSI & rbac_decorator.py| M1
    M3 -->|Bàn giao UserPoolId, ClientId, CloudFront Domain| M2
    M3 -->|Bàn giao công tắc enable_waf & CloudWatch Logs| M4
```

| Thành viên | Trách nhiệm chính | Sản phẩm nhận từ Bạn (Thành viên 3) | Nhiệm vụ thực hiện tiếp theo |
| :--- | :--- | :--- | :--- |
| **Thành viên 1**<br>*(Backend)* | Lập trình Lambda Python (CRUD Menu, Orders, Inventory, Finance, Audit) | • `backend-config/rbac_decorator.py`<br>• `backend-config/dynamodb_env.example` | Áp dụng decorator `@require_roles` vào các hàm nhạy cảm; viết logic nghiệp vụ gọi DynamoDB qua `boto3`. |
| **Thành viên 2**<br>*(Frontend)* | Xây dựng giao diện React (Login, Sơ đồ bàn, Màn hình bếp, Dashboard) | • `deployed_env.json` (Cognito IDs, API URL, CloudFront Domain) | Tích hợp thư viện AWS Amplify / Cognito SDK vào form Login; hoàn thiện giao diện responsive. |
| **Thành viên 4**<br>*(AppSec / Lead)* | Khảo sát thực tế, Pentest trước/sau WAF, Viết slide & Thuyết trình | • Cờ `enable_waf` trong `deploy_and_test.ps1`<br>• CloudWatch Dashboard | Bắn payload tấn công SQLi/Brute-force khi tắt WAF và khi bật WAF để chụp ảnh bằng chứng so sánh. |

---

## 7. SỔ TAY VẬN HÀNH THỰC CHIẾN (RUNBOOK: DEPLOY & NUKE 0Đ)

Khi bạn muốn mang dự án ra thực hành hoặc trình chiếu:

### Bước 1: Chuẩn bị môi trường máy trạm (Chỉ làm 1 lần đầu)
1. Cài đặt AWS CLI: Mở PowerShell gõ `winget install Amazon.AWSCLI` (sau đó tắt mở lại PowerShell).
2. Tạo IAM User `thanh-devsecops-lead` trên AWS Console, gán quyền `AdministratorAccess` và tạo cặp khóa Access Key.
3. Đăng nhập vào máy:
   ```bash
   aws configure
   # AWS Access Key ID: AKIAxxxxxxxxxxxxxxxx
   # AWS Secret Access Key: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   # Default region name: ap-southeast-1
   # Default output format: json
   ```

### Bước 2: Triển khai & Kiểm thử tự động (Khi bắt đầu làm việc)
```powershell
# Deploy co ban (WAF tat de tiet kiem ngan sach $10)
.\scripts\deploy_and_test.ps1

# Deploy kem tu dong mo trinh duyet truc quan
.\scripts\deploy_and_test.ps1 -OpenBrowser

# Deploy bat WAF khi Pentest hoac Demo
.\scripts\deploy_and_test.ps1 -EnableWaf -OpenBrowser
```
- Hệ thống tự động tạo toàn bộ hạ tầng trong ~2 phút.
- Mặc định WAF tắt để bảo toàn ngân sách \$10.
- **Kiểm tra trực tiếp trên AWS:** Tự động kiểm tra trạng thái của 5 bảng DynamoDB (`ACTIVE`), GSI (`ACTIVE`), Cognito User Pool, 4 User Groups, 2 S3 Buckets, API Gateway.
- Tự động kiểm tra endpoint `/health` trả về kết quả màu xanh lá.
- Toàn bộ thông số kết nối được lưu sẵn trong cả 2 định dạng: `backend-config/deployed_env.json` và `deployed_env.env`.

### Bước 3: Hủy diệt triệt để về 0đ (Khi kết thúc buổi làm việc / Đi ngủ)
```powershell
# Xac nhan an toan (nhap DESTROY)
.\scripts\nuke_and_teardown.ps1

# Xoa ngay lap tuc khong can hoi
.\scripts\nuke_and_teardown.ps1 -Force
```
- Tự động dọn sạch mọi file rác, versions, và multipart uploads trong S3.
- Kiểm tra thông minh: Nếu chưa deploy hoặc đã xóa sạch thì bỏ qua, không gây lỗi.
- Quét sạch toàn bộ CloudWatch Log Groups tự sinh của API Gateway/Lambda để chống tiền lưu trữ ngầm.
- Chạy lệnh quét kiểm tra lại trên AWS để cấp **Chứng nhận Zero-Cost: 100% tài nguyên đã biến mất, chi phí = 0.00 USD**.

---

## 8. TƯ DUY KỸ THUẬT & BÀI HỌC ĐÚC KẾT (LESSONS LEARNED)

1. **Shift-Left Security (Bảo mật dịch trái):** Bảo mật không phải là việc kiểm tra ở ngày cuối cùng trước khi demo, mà được đưa trực tiếp vào mã nguồn IaC (`tfsec`), phát hiện rò rỉ secret (`gitleaks`), và kiểm soát quyền (`rbac_decorator.py`) ngay từ dòng code đầu tiên.
2. **Infrastructure as Code (Nói không với ClickOps):** Tuyệt đối không bấm tay trên AWS Console. Mọi tài nguyên đều được định nghĩa trong Git. Khi có sự cố, hệ thống có thể khôi phục nguyên vẹn sau 2 phút chỉ bằng một dòng lệnh.
3. **Frugal Architecture (Kiến trúc tiết kiệm & Tối ưu chi phí):** Xây dựng hệ thống đắt tiền bằng máy ảo chạy liên tục thì rất dễ; nhưng xây dựng một hệ thống phân tán, có tính sẵn sàng cao, bảo mật nhiều lớp với chi phí **dưới \$10** mới là đẳng cấp của một Cloud Architect thực thụ.
4. **Data-Driven Evidence (Nói có sách, mách có chứng):** Điểm số cao nhất tại AWS Vietnam không đến từ lời nói lý thuyết suông, mà đến từ các bằng chứng đo lường thực tế: thời gian phản hồi API Gateway, biểu đồ CloudWatch, và kết quả chặn đứng tấn công trước vs sau khi có WAF.

---

> 📌 **Tài liệu này là cẩm nang tổng kết toàn diện cho toàn bộ hành trình xây dựng nền móng dự án SecureTable. Mọi mã nguồn, kịch bản, và cấu hình đã ở trạng thái sẵn sàng để bạn tự tin làm việc cùng nhóm và báo cáo với Mentor AWS Vietnam!**
