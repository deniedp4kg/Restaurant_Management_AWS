# Vá nền SecureTable trước khi dựng lõi

Phần code của Thành (Terraform 7 module, `rbac_decorator`, hai script PowerShell deploy/nuke, CI) là một **nền hạ tầng chạy đúng cú pháp nhưng mới đạt khoảng một nửa rubric**. Nhóm chưa có Lambda, route nghiệp vụ, frontend, CloudWatch alarm, EventBridge, remote state hay repo git, và state hiện có **0 resource (chưa deploy)**. Đợt rà soát ngày 05/11 chạy công cụ thật trên bản sao code của nhóm và tìm ra **6 lỗi 🔴 nghiêm trọng** cùng nhiều lỗi 🟠/🟡. Các lỗi 🔴 là: script nuke in "CHỨNG NHẬN ZERO-COST" ngay cả khi còn tài nguyên sót; script nuke xoá rỗng mọi bucket có tiền tố `securetable-`; Cognito bật `AUDIT` trên tier mặc định (cần tier PLUS); MFA chỉ ở mức `OPTIONAL` và bất kỳ ai có Client ID cũng tự đăng ký được, trái đặc tả. Thêm một lỗi 🔴 về repo: `.gitignore` không chặn file access key CSV. Bản vá đề xuất gồm 30 file (2.159 dòng diff) và đã qua kiểm thử: **10/10 test IaC, 22/22 test RBAC, checkov 62 passed / 0 failed khi có danh sách rủi ro chấp nhận**. Bản vá **chưa được áp**: nó nằm ở `C:\Users\Acer\OneDrive\Desktop\MY_WORKSPACE\AI\Claude\SecureTable_Workspace\` (code đề xuất ở `04_Code_de_xuat\`, file `05_Ban_va_va_kiem_thu\securetable_review_2026-11-05.patch`, log bằng chứng ở `05_Ban_va_va_kiem_thu\logs\`), còn **Claude chưa sửa bất kỳ file nào trong `Desktop\AWS`**. Về tiền, toàn bộ hệ thống khi tắt WAF tốn khoảng **$0,20/tháng**. Nếu bật WAF liên tục với 4 rule như bản vá thì tốn khoảng **$9,22/tháng**, sát trần $10, và đó là giá us-east-1, chỉ dùng làm cận dưới. Vì vậy WAF phải bật theo phiên pentest. Cả ba câu hỏi mở đều có hướng chốt rõ: **5 vai trò theo đặc tả**; **dựng lại schema** thành 1 bảng lõi + audit + finance (đang chưa có dữ liệu nên đây là thời điểm rẻ nhất); **báo cáo EventBridge bản tối thiểu trong 8 tuần**, còn email HTML qua SES để pha 2.

> **Quy ước nguồn trong báo cáo.** "(Rà soát 05/11)" là kết quả Claude chạy công cụ thật (OpenTofu 1.8.8 + provider aws 5.100.0, checkov 3.4.3, pytest, bandit, flake8, PowerShell 7.4.6 + PSScriptAnalyzer, AWS CLI giả lập) trên bản sao code của nhóm. Đây là nguồn chính cho phần lỗi, bản vá, kết quả test và rubric. Các nguồn còn lại là tài liệu bên ngoài, có URL. Nhãn **[XM]** = đã xác minh (có nguồn hoặc có bằng chứng chạy thử); **[SL]** = suy luận của người phân tích.

## Nền hạ tầng mới đạt khoảng 40–60% rubric, phần thiếu nằm ngoài Terraform

Phần Terraform hiện gọi 7 module: sns, budgets, dynamodb, cognito, apigateway, s3_cloudfront, waf_v2. Module `kms` có trong thư mục nhưng không được gọi. API Gateway mới có một route `/health` dạng MOCK. Repo chưa có `functions/` của Khang, `frontend/` của Nga, alarm, EventBridge, SES, remote state và `.git` (Rà soát 05/11). Rubric workshop FCJ chấm theo hệ thống chạy được từ đầu đến cuối, nên phần hạ tầng tốt vẫn không bù được việc chưa có lõi serverless.

| Hạng mục rubric | Hiện trạng (Rà soát 05/11) [XM] | Mức | Bản vá giải quyết | Còn thiếu để đạt [SL] |
|---|---|---|---|---|
| Serverless hoàn chỉnh | Có hạ tầng nền; thiếu Lambda, routes, frontend | Chưa đạt (~40%) | Không | Module Lambda, route theo OpenAPI, Cognito authorizer, frontend trên CloudFront |
| CI/CD + testing | CI có sẵn nhưng gần như không cổng nào chặn; chưa có CD | Một phần | Có: cổng chặn thật, `terraform test` (10 bài), pytest RBAC 22 case | CD qua GitHub OIDC; test Lambda với moto; contract test |
| Custom metrics & alerts | Mới có Budgets | Chưa đạt | Một phần: log JSON `RBAC_DENIED` để làm metric filter | ≤10 alarm, ≤3 dashboard, metric EMF (Powertools) → SNS |
| 100% IaC + rollback | IaC tốt; chưa có git, remote state, cách rollback | Một phần | Không | S3 backend + `use_lockfile`, git tag, Lambda alias, chứng minh `plan` = No changes |
| CIS AWS Foundations | Chưa chứng minh được các mục cấp tài khoản | Chưa chứng minh | Một phần (S3 TLS-only, đủ 4 cờ BPA) | Root MFA, không có access key cho root, CloudTrail, Access Analyzer, xoay key |
| OAuth 2.0 + session | Cognito SRP + token; chưa có Authorization Code + PKCE | Một phần | Có: MFA ON, chỉ admin tạo user, bật revoke token | Hỏi mentor xem có bắt buộc luồng OAuth (managed login/PKCE) không |
| Rate limiting + caching | Có throttling API, WAF rate (khi bật), CloudFront cache tĩnh | Đạt cơ bản | Có: rate 1000/5 phút, KnownBadInputs | Giữ nguyên, **không** bật API cache (tốn tiền) |
| Schema tối ưu cloud | 5 bảng + GSI; chưa có bàn/bill/kiểm kê | Một phần | Không | Schema lai ở phần dưới |
| Backup + restore | PITR bật cho 5 bảng, S3 versioning; chưa diễn tập | Một phần | Có: lifecycle dọn noncurrent version | DR drill ≥3 lần, đo RTO/RPO |

Có hai điểm trong rubric phụ thuộc vào cách mentor hiểu, nên cần hỏi trước khi đầu tư công. Điểm thứ nhất là "OAuth 2.0". Hiện nhóm dùng SRP qua API, chưa dùng endpoint OAuth. Managed login (Hosted UI kiểu mới) thuộc tier Essentials, là tier mặc định và miễn phí tới 10.000 MAU, nên đổi sang Authorization Code + PKCE không tốn thêm tiền ([AWS Docs: Cognito feature plans](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-sign-in-feature-plans.html); [Amazon Cognito Pricing](https://aws.amazon.com/cognito/pricing/)). Điểm thứ hai là "CIS". Phần lớn control CIS v5.0 trên Security Hub (IAM.4/6/9 cho root, CloudTrail.x, Config.1, IAM.28 Access Analyzer) là **cấu hình cấp tài khoản, không nằm trong Terraform của ứng dụng**. Các control EC2/RDS/EFS không áp dụng cho kiến trúc thuần serverless ([Security Hub: CIS AWS Foundations Benchmark](https://docs.aws.amazon.com/securityhub/latest/userguide/cis-aws-foundations-benchmark.html); [Security Hub IAM controls](https://docs.aws.amazon.com/securityhub/latest/userguide/iam-controls.html)). Vì vậy bằng chứng CIS nên là một bảng đối chiếu: control nào đạt, control nào không áp dụng và lý do. Không cần cố viết Terraform cho mọi control.

## Sáu lỗi 🔴 làm sai lời hứa "zero-cost" và "chỉ admin tạo tài khoản"

Lỗi nặng nhất không nằm ở hạ tầng mà ở script. Script nuke **in chứng nhận "KHÔNG PHÁT SINH BẤT KỲ KHOẢN PHÍ NÀO" và trả exit 0 ngay cả khi phần hậu kiểm vừa thấy bucket và CloudFront còn sót**. Lỗi này đã được tái hiện bằng AWS CLI giả lập (Rà soát 05/11). Script deploy có phần "live audit" cho S3, SNS và API Gateway chỉ in chữ xanh cố định, không gọi AWS. Như vậy hai công cụ mà nhóm định dùng làm bằng chứng vận hành lại đang tạo ra bằng chứng giả.

Phía Cognito có ba lỗi 🔴 đi cùng nhau. Đặt `advanced_security_mode = "AUDIT"` bắt buộc user pool phải ở tier PLUS, trong khi pool mới mặc định là Essentials ([AWS Docs: Cognito feature plans](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-sign-in-feature-plans.html)). PLUS có giá $0,020/MAU và **không có free tier** ([Amazon Cognito Pricing](https://aws.amazon.com/cognito/pricing/)). Kết quả là `apply` sẽ lỗi hoặc phát sinh phí ngoài dự kiến; thông báo lỗi cụ thể chưa được xác nhận vì chưa apply thật. Ngoài ra MFA đang để `OPTIONAL`, và thiếu `allow_admin_create_user_only`. Client ID luôn công khai trong frontend, nên ai cũng tự gọi SignUp được, trái yêu cầu "chỉ admin tạo tài khoản" của Khang.

### Bảng lỗi theo mức độ và trạng thái trong bản vá

| ID | Mức | Lỗi (Rà soát 05/11) | Bằng chứng | Trạng thái |
|---|---|---|---|---|
| B1 | 🔴 | Nuke in chứng nhận zero-cost và exit 0 dù còn tài nguyên sót | Tái hiện bằng CLI giả lập | ✅ Đã vá trong bản đề xuất: chỉ chứng nhận khi sạch; còn sót → exit 2; không có CLI → exit 3 |
| B2 | 🔴 | Nuke dọn rỗng **mọi** bucket `securetable-*` (kể cả bucket state tương lai) | Bucket giả `securetable-tfstate-xyz` bị `s3 rm --recursive` | ✅ Đã vá: chỉ lấy bucket từ `terraform output`, fallback bằng regex đúng mẫu tên |
| T1 | 🔴 | Cognito `AUDIT` trên tier mặc định (cần PLUS) | Đối chiếu tài liệu AWS; chưa apply thật | ✅ Đã vá: `user_pool_tier = ESSENTIALS`; threat protection chỉ bật qua biến `enable_cognito_threat_protection` |
| T2 | 🔴 | MFA `OPTIONAL`, trái đặc tả | Đọc code | ✅ Đã vá: `mfa_configuration = "ON"` (TOTP) |
| T3 | 🔴 | Thiếu `allow_admin_create_user_only = true` | Đọc code | ✅ Đã vá |
| C4 | 🔴 | `.gitignore` không chặn `*accessKeys*.csv`, `.env`, `deployed_env.*`…; lại đang ignore `.terraform.lock.hcl` | Thư mục `key/` có file CSV access key | ✅ Đã vá `.gitignore` · ⛔ **Chưa**: xoay key và chuyển key ra khỏi OneDrive (Thành phải tự làm) |
| B3 | 🟠 | Nuke xoá mọi log group `API-Gateway-Execution-Logs*` trong region | Tái hiện: log của API khác bị xoá | ✅ Đã vá: chỉ xoá log của API thuộc stack |
| B5 | 🟠 | Hậu kiểm bỏ sót CloudFront; Cognito chỉ liệt kê 20 pool; `catch {}` rỗng biến lỗi thành "sạch" | Đọc code + chạy thử | ✅ Đã vá: thêm hậu kiểm CloudFront, liệt kê 60 pool, lỗi được tính là "không kiểm tra được" |
| B7 | 🟠 | "Live audit" giả cho S3/SNS/API (dòng 233–246) | Đọc code | ✅ Đã vá: kiểm thật Public Access Block, SubscriptionsConfirmed, stage API, trạng thái CloudFront |
| B8 | 🟠 | Không kiểm exit code của `init`; `apply -auto-approve` không qua plan file | Đọc code | ✅ Đã vá: `plan -out` → `apply` plan file |
| B9 | 🟠 | Có thể deploy với email mẫu `@example.com` | Chạy giả lập | ✅ Đã vá: gặp email mẫu thì dừng với exit 1 |
| T4 | 🟠 | Client cho phép `ALLOW_USER_PASSWORD_AUTH` | Đọc code | ✅ Đã vá: chỉ giữ SRP |
| T5 | 🟠 | DynamoDB `server_side_encryption { enabled = true }` dùng AWS **managed** key, không phải owned key như tài liệu nhóm ghi | Tài liệu Terraform ([aws_dynamodb_table](https://raw.githubusercontent.com/hashicorp/terraform-provider-aws/main/website/docs/r/dynamodb_table.html.markdown)) | ✅ Đã vá: bỏ block → AWS owned key, đúng Quyết định 6 |
| T6 | 🟠 | WAF rate 100 req/5 phút/IP; tablet cả quán chung 1 IP NAT | [SL] vận hành | ✅ Đã vá một phần: 1000/5 phút, validation ≥10 · cần đo tải thật |
| T7 | 🟠 | Versioning bật nhưng không có rule dọn noncurrent version / multipart dở | checkov CKV_AWS_300 | ✅ Đã vá: noncurrent 30 ngày, abort multipart 7 ngày |
| T8 | 🟠 | Không có policy ép TLS; bucket backup không có policy | checkov | ✅ Đã vá: Deny non-TLS cho cả 3 bucket |
| T9 | 🟠 | Budgets mặc định tính cả credit → cảnh báo có thể không bao giờ kêu | [SL] từ cơ chế provider + Free Plan | ✅ Đã vá: `include_credit = false` · cần xem lại trên console |
| P1 | 🟠 | `rbac_decorator` chỉ tách theo dấu phẩy; `"[OWNER]"` → 403 | Tái hiện: `'[OWNER MANAGER]' → 403` | ✅ Đã vá: `parse_groups()` đọc list, `A,B`, `[A B]`, `[A, B]`, JSON |
| C1 | 🟠 | tfsec `soft_fail`, Trivy không đặt exit code, Bandit/Flake8 `\|\| true`; không chạy test RBAC | Đọc workflow | ✅ Đã vá: checkov/Trivy/pytest/bandit/flake8 đều chặn |
| B4 | 🟡 | Lỗi dấu nháy dòng 293 làm in sai cột | Tái hiện | ✅ Đã vá |
| B6 | 🟡 | Không hiện account ID trước khi xác nhận xoá | Đọc code | ✅ Đã vá |
| B10 | 🟡 | `"$10"`, `"$9"` trong ngoặc kép bị hiểu là biến rỗng | Tái hiện: in "ngân sách )." | ✅ Đã vá |
| B11 | 🟡 | UTF-8 không BOM → lỗi font trên Windows PowerShell 5.1 | PSScriptAnalyzer | ✅ Đã vá (lưu UTF-8 BOM) · chưa thử trên PS 5.1 |
| T10 | 🟡 | SNS topic policy thiếu `aws:SourceAccount` (confused deputy) | checkov CKV_AWS_385 | ✅ Đã vá |
| T11 | 🟡 | CloudFront dùng chứng chỉ mặc định → `TLSv1.2_2021` bị bỏ qua | checkov CKV_AWS_174 | ⛔ **Chưa vá** (cần tên miền + ACM); tạm ghi vào rủi ro chấp nhận và **sửa tài liệu nhóm**, bỏ câu "ép TLS 1.2+" |
| T12 | 🟡 | Tag `Project = "SmartKitchen-Inventory"` (tên cũ) | Đọc code | ✅ Đã vá: `SecureTable` |
| T13 | 🟡 | CORS `*` cứng; API access log tắt | checkov CKV_AWS_76 | ✅ Đã vá: biến `cors_allow_origin`; access log tuỳ chọn, giữ 7 ngày |
| T14 | 🟡 | Module `kms` có mặt nhưng không dùng | checkov CKV2_AWS_64 | ✅ Đã vá: chuyển vào `legacy_3tier_modules/kms_unused` |
| P2 | 🟡 | Phản hồi 403 lộ danh sách vai trò; không log JSON khi bị từ chối | Đọc code | ✅ Đã vá: 403 trơn + log `RBAC_DENIED` |
| C2 | 🟡 | tfsec đã nhập vào Trivy; action chưa ghim SHA; quyền `security-events: write` thừa | Đọc workflow | ◐ Một phần: quyền rút về `contents: read` · **chưa** ghim SHA |
| C3 | 🟡 | CI ghi `terraform_version: "1.16.6"`, không xác minh được bản này tồn tại | Đọc workflow | ◐ Một phần: đổi sang 1.9.8 (≥1.7 mới có `mock_provider`); Thành cần đối chiếu `terraform version` trên máy |

### Kết quả kiểm thử trước và sau khi vá (Rà soát 05/11)

| Kiểm thử | Bản gốc | Bản vá |
|---|---|---|
| `validate` + `fmt -check -recursive` | Hợp lệ, format sạch | Hợp lệ, format sạch |
| `terraform test` (mock provider, 10 run) | Hỏng ngay ở run đầu | **10/10 PASS** |
| pytest RBAC | 4/4 PASS (bộ test cũ không có case bracket) | **22/22 PASS** |
| flake8 / bandit | 1 lỗi E501 / 0 lỗi | Sạch / sạch |
| checkov (không dùng config) | 64 passed / 43 failed | 69 passed / 38 failed |
| checkov với `.checkov.yaml` | n/a | **62 passed / 0 failed** (38 mục còn lại là 26 rủi ro được chấp nhận có lý do) |
| PSScriptAnalyzer | deploy 55, nuke 38 cảnh báo | deploy 2, nuke 12 cảnh báo nhỏ (đã bỏ rule WriteHost/ApprovedVerbs) |
| Nuke với CLI giả lập | Còn sót vẫn chứng nhận, exit 0; xoá nhầm bucket/log khác | Sạch → exit 0; còn sót → liệt kê, **không** chứng nhận, exit 2; không đụng bucket hay log ngoài stack |
| Deploy với CLI giả lập | Deploy được với email mẫu | Email mẫu → exit 1; email thật → init → plan → apply plan, exit 0 |

**Chưa kiểm được**: `terraform apply` thật trên AWS (không có credential và cần Thành duyệt); Terraform CLI chính chủ (vì releases.hashicorp.com bị chặn nên đợt này dùng OpenTofu, cú pháp tương thích); Windows PowerShell 5.1 (mới chạy trên PS 7.4 Linux).

Có một điểm về PowerShell cần biết khi sửa tiếp. Lệnh native như `aws` hay `terraform` trả exit code khác 0 **không tự ném lỗi**. Biến `$PSNativeCommandUseErrorActionPreference` chỉ có từ PowerShell 7.4 và mặc định là `$false` ([about_Preference_Variables](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_preference_variables?view=powershell-7.5)). Vì vậy, để script chạy được cả trên Windows PowerShell 5.1, cần kiểm `$LASTEXITCODE` sau mỗi lệnh native, theo đúng cách bản vá đã làm cho `terraform init`.

## Chi phí thực chỉ khoảng $0,20/tháng; WAF bật liên tục ăn hơn 90% trần

Nguyên tắc ghi giá trong phần này: AWS chỉ công bố được giá Singapore (ap-southeast-1) cho **S3 storage, CloudFront và Cognito** (Cognito một giá cho mọi region). Mọi đơn giá khác lấy theo **us-east-1 và chỉ là cận dưới** cho ap-southeast-1, vì Singapore thường đắt hơn; với API Gateway, một nguồn bên thứ ba ghi REST ở Singapore cao hơn us-east-1 từ 5–34% ([CostGoat – API Gateway](https://costgoat.com/pricing/amazon-api-gateway)). Giả định tải do người nghiên cứu đặt [SL]: 30.000 API request/tháng, 15 MAU, 0,1 GB dữ liệu DynamoDB, 1 GB S3 Standard + 0,5 GB backup Glacier, log khoảng 0,1 GB. Kịch bản "WAF bật" dùng đúng cấu hình bản vá: **1 web ACL + 4 rule** (KnownBadInputs, Common, SQLi và rate-based theo IP).

| Dịch vụ | Công thức / đơn giá | Region giá | WAF tắt | WAF bật (4 rule) | Nguồn |
|---|---|---|---|---|---|
| Cognito Essentials | 15 MAU ≤ 10.000 MAU miễn phí | Mọi region | $0,00 | $0,00 | [Cognito Pricing](https://aws.amazon.com/cognito/pricing/) |
| (tuỳ chọn) Cognito Plus + AUDIT | 15 × $0,020, không có free tier | Mọi region | +$0,30 | +$0,30 | [Cognito Pricing](https://aws.amazon.com/cognito/pricing/) |
| API Gateway REST | 0,03 triệu × $3,50 (Singapore có thể tới ≈ $0,141) | us-east-1 = cận dưới | $0,105 | $0,105 | [API Gateway Pricing](https://aws.amazon.com/api-gateway/pricing/) |
| Lambda | Nằm trong 1 triệu request / 400.000 GB-s miễn phí | — | $0,00 | $0,00 | [Lambda Pricing](https://aws.amazon.com/lambda/pricing/) |
| DynamoDB on-demand | WRU $0,625/triệu, RRU $0,125/triệu, PITR $0,20/GB | us-east-1 = cận dưới | $0,034 | $0,034 | [DynamoDB On-demand](https://aws.amazon.com/dynamodb/pricing/on-demand/) |
| S3 | Standard $0,025/GB, Glacier FR $0,0045/GB (Singapore); request theo giá us-east-1 | SG + us-east-1 | $0,064 | $0,064 | [CostGoat – S3](https://costgoat.com/pricing/amazon-s3) |
| CloudFront | Free mỗi tháng: 1 TB + 10 triệu request | Nhóm Singapore | $0,00 | $0,00 | [CloudFront PAYG](https://aws.amazon.com/cloudfront/pricing/pay-as-you-go) |
| EventBridge Scheduler | 30 lần/tháng ≪ 14 triệu miễn phí | — | $0,00 | $0,00 | [EventBridge Pricing](https://aws.amazon.com/eventbridge/pricing/) |
| CloudWatch | ≤10 alarm, ≤3 dashboard, 5 GB log miễn phí | — | $0,00 | $0,00 | [CloudWatch Pricing](https://aws.amazon.com/cloudwatch/pricing/) |
| Budgets | Chỉ thông báo: miễn phí | — | $0,00 | $0,00 | [Budgets Pricing](https://aws.amazon.com/aws-cost-management/aws-budgets/pricing/) |
| SNS email | Chưa lấy được đơn giá; vài chục email/tháng | — | ≈ $0* | ≈ $0* | [SNS Pricing](https://aws.amazon.com/sns/pricing/) |
| SES (pha 2) | 500 email × $0,10/1.000 | us-east-1 | ($0,05) | ($0,05) | [SES Pricing](https://aws.amazon.com/ses/pricing/) |
| WAF web ACL | $5/tháng, tính theo giờ | Ví dụ không ghi region | — | $5,00 | [WAF Pricing](https://aws.amazon.com/waf/pricing/) |
| WAF rule / managed group | 4 × $1 | Ví dụ không ghi region | — | $4,00 | [WAF Pricing](https://aws.amazon.com/waf/pricing/) |
| WAF request | 0,03 triệu × $0,60 | Ví dụ không ghi region | — | $0,018 | [WAF Pricing](https://aws.amazon.com/waf/pricing/) |
| **Tổng (Essentials, chưa có SES)** | | | **≈ $0,20** | **≈ $9,22** | tính từ các dòng trên |
| **Tổng (Plus + AUDIT)** | | | **≈ $0,50** | **≈ $9,52** | tính từ các dòng trên |

Bảng cho thấy **WAF quyết định toàn bộ bài toán ngân sách**. Mọi dịch vụ khác cộng lại chưa tới $0,25. Với 4 rule như bản vá, WAF bật cả tháng còn chừa khoảng $0,5–0,8 so với trần, và đây mới là giá cận dưới. Nếu giá WAF ở Singapore cao hơn ví dụ của AWS, hoặc nhóm lỡ để sót một khoản ẩn, trần $10 sẽ bị phá. Vì phí cố định WAF được tính theo giờ ([AWS WAF Pricing](https://aws.amazon.com/waf/pricing/)), cách hợp lý là **tạo WAF khi bắt đầu phiên pentest và xoá hẳn web ACL sau đó** [SL]. Chỉ gỡ association thì ACL vẫn tồn tại và vẫn bị tính tiền. Một phiên 4 giờ tốn (5 + 4) × 4/730 ≈ **$0,05 phí cố định**, cộng $0,06 cho 100.000 request hoặc $0,30 cho 500.000 request. Bản vá đã để WAF **tắt mặc định**, đúng với hướng này.

Còn ba điểm về ngân sách cần biết. Thứ nhất, tài khoản tạo từ 15/07/2025 dùng mô hình **credit $100 + tối đa $100**. Một trong các hoạt động được thưởng $20 chính là tạo cảnh báo AWS Budgets ([AWS News Blog](https://aws.amazon.com/blogs/aws/aws-free-tier-update-new-customers-can-get-started-and-explore-aws-with-up-to-200-in-credits)). Credit được tính như chi phí âm nên che mất chi tiêu thật; nguồn này khuyến nghị tắt tuỳ chọn tính credit trong budget ([AWS Builder Center](https://builder.aws.com/content/3Kkt4kNiDSUnO3n6db2weSNubzE/the-dollar0-aws-account-in-2026-free-plan-credits-guardrails)). Bản vá T9 (`include_credit = false`) dựa đúng vào điểm này. Thứ hai, các khoản ẩn có thể phá trần ngay: NAT Gateway khoảng $0,045/giờ ≈ **$32,85/tháng**, mỗi public IPv4 $0,005/giờ ≈ $3,65/tháng ([VPC Pricing](https://aws.amazon.com/vpc/pricing/)), mỗi KMS CMK $1/tháng ([KMS Pricing](https://aws.amazon.com/kms/pricing/)), API cache 0,5 GB khoảng $14,60/tháng ([CostGoat – API Gateway](https://costgoat.com/pricing/amazon-api-gateway)), dashboard thứ tư trở đi $3/tháng, và log group mặc định không bao giờ hết hạn ([AWS re:Post](https://www.repost.aws/articles/ARJhe7eJ4UQeC6vrhX33TtiQ/understanding-cloudwatch-costs-why-your-bill-jumped-what-s-driving-it-and-how-to-cut-it)). Thứ ba, đổi REST API sang HTTP API chỉ tiết kiệm khoảng $0,08–0,11/tháng nhưng mất hẳn WAF, cache, execution log và X-Ray ([AWS Docs: HTTP vs REST](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html)), nên **giữ REST**.

| Cách cắt giảm (xếp theo tác động) | Tiết kiệm | Đánh đổi |
|---|---|---|
| WAF tắt mặc định, chỉ tạo/xoá theo phiên pentest (bản vá đã làm) | ≈ $9/tháng | Không có lớp chặn liên tục; cần quy trình bật/tắt rõ ràng |
| Khi bật WAF, giảm còn 3 rule (bỏ rule ít giá trị nhất) | $1/tháng mỗi rule | Phạm vi chặn hẹp hơn |
| WAF qua CloudFront flat-rate Free plan ($0, tối đa 5 rule) | ≈ $9/tháng | Phải đưa API ra sau CloudFront và chặn truy cập thẳng vào API; điều kiện tài khoản "using AWS Free Tier" chưa rõ ([AWS Docs](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.md)). **Để pha 2** |
| Giữ Cognito Essentials, chỉ bật Plus khi demo threat protection | $0,30/tháng | Không có risk log |
| Đặt `retention_in_days` 7–14 cho **mọi** log group, kể cả log Lambda | Tránh tiền tích luỹ | Ít dữ liệu điều tra cũ |
| Gộp backup thành 1 file ≥128 KB/ngày | Tránh phí transition + 40 KB overhead/object | Lifecycle Glacier gần như không tiết kiệm ở 0,5 GB; object <128 KB mặc định không được chuyển lớp ([AWS Docs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html)) |
| Không NAT, không EIP, không CMK, không đặt Lambda trong VPC, không API cache | Tránh $3,65–32,85/tháng mỗi khoản | Không có |

## Schema lai và giao dịch "Đã phục vụ" giải bài toán trừ kho của Khang

Vì state đang có **0 resource**, đổi schema lúc này không tốn công migrate dữ liệu, chỉ tốn công code. Đây là thời điểm rẻ nhất để làm. Hướng dẫn của AWS nêu rằng single-table phù hợp khi các entity "có tương quan truy cập cao", còn multi-table phù hợp khi chúng có yêu cầu vận hành độc lập ([AWS Developer Guide](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-modeling-nosql.html)). Alex DeBrie chỉ ra rằng với on-demand, single-table **không tiết kiệm tiền**; lợi ích thật của nó là đọc nhiều loại item trong một request ([Alex DeBrie](https://alexdebrie.com/posts/dynamodb-single-table)). Bill + món và nguyên liệu + dòng kiểm kê đúng là các nhóm được đọc cùng nhau. Audit thì khác: nó cần IAM riêng (không cho Update/Delete) và stream riêng. Mỗi stream chỉ nên có tối đa 2 Lambda đọc cùng lúc ([AWS Developer Guide: Streams + Lambda](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.Lambda.html)). Từ đó đề xuất [SL] là **3 bảng**:

| Bảng mới | Thay cho bảng cũ | Nội dung | Lý do |
|---|---|---|---|
| `st_core` (PK `PK`, SK `SK`, GSI1–GSI3, Streams `NEW_AND_OLD_IMAGES`) | `orders`, `menu_items`, `inventory` | Bàn, bill + order item, menu + công thức, nguyên liệu, sổ kho, nhập kho, kiểm kê, thất thoát, thông báo | Đọc theo item collection; một transaction trong cùng bảng |
| `st_audit` (PK `AUD#r1#<ngày>`, SK `<ISO ts>#<ulid>`, GSI1 `ENT#<entity_id>`) | `audit_logs` | Nhật ký bất biến | Lambda chỉ có `PutItem` + điều kiện `attribute_not_exists`; chỉ Lambda đọc của admin có `Query` |
| `st_finance` (PK `R#r1`, SK `DAY#<yyyy-mm-dd>#v<rev>`) | `daily_finance` | Rollup ngày/tuần/tháng, có phiên bản | Một job ghi; không trộn với luồng ghi liên tục |

### Key cụ thể trong `st_core`

| Entity | PK | SK | Thuộc tính chính | GSI |
|---|---|---|---|---|
| Bàn | `R#r1` | `TABLE#T05` | `status` FREE/OCCUPIED/RESERVED, `current_bill_id`, `version` | — |
| Bill | `BILL#<id>` | `META` | `table_id`, `status` OPEN/CLOSED/VOID_EMPTY, `business_date`, `subtotal`, `discount{type,value,reason,approved_by}`, `served_item_count` | GSI1 sparse `R#r1#BILL#OPEN` / `opened_at`; GSI2 `R#r1#CLOSED#<date>` / `<closed_at>#<id>` |
| Món trong bill | `BILL#<id>` | `ITEM#<ulid>` | `menu_item_id`, `qty`, `unit_price_snapshot`, `recipe_snapshot`, `ing_ids` (String Set), `status` PENDING/ACCEPTED/SERVED/REJECTED, `blocked_ing_id`, `deducted` | GSI3 sparse `R#r1#KITCHEN#<status>` / `<created_at>#<item_id>` (chỉ PENDING/ACCEPTED) |
| Menu + công thức | `R#r1` | `MENU#<id>` | `price`, `available` (tự động), `recipe[{ing_id, qty_base}]` | — |
| Nguyên liệu | `R#r1` | `ING#<id>` | `base_unit` ml/g/pcs, `pack_size_base`, `on_hand_base` (số nguyên), `status` AVAILABLE/LOW/OUT, `reorder_point_base`, `avg_cost_per_base`, `version` | — |
| Nguyên liệu → món | `ING#<id>` | `MENU#<id>` | (chỉ cạnh nối) | Dùng khi OUT để tắt `available` của các món dùng nguyên liệu đó |
| Sổ kho | `ING#<id>` | `MOV#<ts>#<kind>#<ref>` | `kind` RECEIPT/SERVE/ADJUST/WASTE, `delta_base`, `unit_cost`, `actor` | — |
| Nhập kho | `RCPT#<id>` | `META` / `LINE#<ing_id>` | NCC, số lượng, đơn giá, người nhập | — |
| Kiểm kê | `STK#<id>` | `META` / `LINE#<ing_id>` | `counted_qty` + `count_unit` (vd 3,5 chai), `counted_base` (7000 ml), `system_base_at_cut`, `variance_base`, `variance_value` | GSI2 `R#r1#STK` / `counted_at` |
| Thông báo | `USER#<sub>` hoặc `ROLE#waiter` | `NTF#<ts>#<id>` | `type`, `ref`, `read`, `ttl` (30 ngày) | — |

Toàn bộ thiết kế này là [SL]. Lưu số lượng bằng số nguyên theo đơn vị cơ sở (ml, g, cái) để tránh sai số số thực. Giữ tiền tố `R#r1` để sau này có thể khoá từng nhà hàng bằng `dynamodb:LeadingKeys` ([AWS Developer Guide: IAM conditions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/specifying-conditions.html)).

### Ba luồng nghiệp vụ khó nhất và cách làm nguyên tử

Thao tác **"Đã phục vụ"** nên là một `TransactWriteItems` gồm khoảng n + 4 item: (1) chuyển món từ ACCEPTED sang SERVED, có điều kiện `deducted` chưa đặt; (2) cộng `subtotal` của bill, có điều kiện bill còn OPEN; (3..n+2) trừ `on_hand_base` của từng nguyên liệu; (n+3) ghi sổ kho; (n+4) ghi audit sang `st_audit`. Giới hạn của một transaction là 100 item và 4 MB, mỗi item chỉ được một action, và các bảng có thể khác nhau nếu cùng account/region ([TransactWriteItems](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_TransactWriteItems.html)), nên một công thức 10 nguyên liệu vẫn nằm gọn. Chống trừ trùng có hai lớp. Lớp bền là **điều kiện trạng thái trên chính món**: bấm hai lần thì lần sau bị `ConditionalCheckFailed` và cả transaction bị huỷ. Lớp phụ là `ClientRequestToken = "srv-" + ulid`, nhưng token này chỉ có hiệu lực 10 phút ([TransactWriteItems](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_TransactWriteItems.html)), nên không thể dựa vào nó một mình. Một điểm cần Khang chốt: khi kho trên sổ không đủ thì **chặn phục vụ** (điều kiện `on_hand_base >= q`), hay **cho phép âm rồi gắn cờ lệch kho**. Đề xuất [SL] là cho phép âm, vì bếp đã thấy tận mắt là còn hàng, nên chỗ sai nằm ở sổ chứ không phải ở bếp.

Thao tác **"bếp từ chối và bắt buộc chọn nguyên liệu đã hết"** gồm một transaction: món hiện tại sang REJECTED, nguyên liệu `status = OUT`, tạo thông báo cho phục vụ, ghi audit. Sau đó **DynamoDB Streams kích hoạt một Lambda** quét hàng đợi bếp (GSI3, lọc bằng `contains(ing_ids, :x)`) và từ chối từng món còn lại bằng conditional update. Streams đảm bảo thứ tự theo từng item, mỗi record xuất hiện đúng một lần và được giữ 24 giờ ([AWS Developer Guide: Streams](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html)). Lambda retry cả batch tới khi xử lý thành công ([Streams + Lambda](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.Lambda.html)), nên luồng này vẫn bền khi Lambda lỗi giữa chừng. Đánh đổi là độ trễ vài giây. Cùng lúc đó, cạnh nối `ING#x → MENU#m` dùng để đặt `available = false`, để phục vụ không gửi thêm món mới dùng nguyên liệu đã hết.

**Kiểm kê và tính thất thoát**: các nguồn ngành dùng chung công thức actual usage = tồn đầu + nhập − tồn cuối, theoretical usage = số món bán × định lượng ([Altametrics](https://altametrics.com/blog/how-to-calculate-food-cost-variance-in-your-restaurant.html); [MarginEdge](https://www.marginedge.com/blog/a-restaurant-operators-guide-to-actual-vs-theoretical-food-costs-and-usage)). Trong SecureTable, "bot" chỉ cần so `counted_base` với `system_base_at_cut`, rồi ghi movement `ADJUST` thay vì ghi đè tồn. Cần tách waste đã khai báo khỏi hao hụt không giải thích được. Ngưỡng cảnh báo phải để cấu hình được: các con số 1–3% hay 5% đều đến từ nhà cung cấp phần mềm ([Supy](https://supy.io/blog/learn-theoretical-food-cost-vs-actual-guide)), không phải chuẩn ngành độc lập. Với số ước lượng như "3,5 chai", mỗi dòng có thêm `tolerance_base` (ví dụ nửa chai), để chênh lệch trong sai số đếm không bị gắn cờ thất thoát.

### Ma trận quyền 5 vai trò cho các hành động chính trong đặc tả

Tên nhóm theo bản vá: `ADMIN`, `RECEPTION`, `WAITER`, `KITCHEN`, `INVENTORY`. Ký hiệu: R = đọc, W = ghi, A = duyệt, "—" = không có quyền. Ma trận là [SL], dựa trên đặc tả của Khang.

| Hành động | ADMIN | RECEPTION | WAITER | KITCHEN | INVENTORY |
|---|---|---|---|---|---|
| Xem sơ đồ / trạng thái bàn | R | R/W | R | R | — |
| Mở bill (bàn Trống → Đang dùng) | W | W | — | — | — |
| Gửi món (chỉ món `available`) | W | — | W | — | — |
| Huỷ món chưa vào bếp | W | — | W (bill của mình) | — | — |
| Nhận / từ chối món (bắt buộc chọn nguyên liệu hết) | R | — | R (trạng thái) | W | — |
| Bấm "Đã phục vụ" (trừ kho + cộng bill) | W | — | W? | W? | — |
| Đóng bill; bill rỗng → VOID_EMPTY | W | W | — | — | — |
| Giảm giá trong hạn mức / vượt hạn mức, void | A / A | W / — | — | — | — |
| Xem tồn kho | R | — | R (chỉ cờ còn/hết) | R | R/W |
| Nhập kho (cộng chi phí, báo admin) | W | — | — | — | W |
| Kiểm kê, điều chỉnh nhỏ | A | — | — | — | W |
| Duyệt thất thoát lớn | A | — | — | — | — |
| Báo cáo doanh thu / lợi nhuận | R | — | — | — | R (phần kho/chi phí) |
| Đọc audit log | R | — | — | — | — |
| Tạo tài khoản, gán nhóm | W | — | — | — | — |

"W?" nghĩa là đặc tả chưa nói rõ ai bấm "Đã phục vụ". Khang cần chốt **một** vai trò, hoặc tách thành hai bước: bếp bấm "Xong", phục vụ bấm "Đã phục vụ". Quyền lấy từ claim `cognito:groups`. Claim này luôn là **mảng** trong JWT ([ID token](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-the-id-token.html)), nhưng qua API Gateway REST nó thường đến dưới dạng chuỗi phân tách bằng dấu phẩy ([AWS re:Post](https://repost.aws/questions/QUFJRBaEJRSmmqarNrvCWoQA/aws-cognito-group)). `parse_groups()` trong bản vá xử lý được mọi dạng đã biết. Một người được thuộc nhiều nhóm ([Cognito user groups](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-user-groups.html)), nên quán nhỏ cho chủ kiêm thu ngân chỉ cần gán thêm nhóm, không phải sửa kiến trúc.

## Ba câu hỏi mở: chốt 5 vai trò, dựng lại bảng, làm báo cáo bản tối thiểu

| Câu | Đề xuất | Lý do | Rủi ro / điều kiện |
|---|---|---|---|
| **Q2: 4/5/6 vai trò** | **Chốt 5**: ADMIN, RECEPTION, WAITER, KITCHEN, INVENTORY. Không thêm CUSTOMER hay Quản lý ca trong 8 tuần | Khớp đặc tả; bản vá đã khai báo 5 nhóm bằng biến `user_groups`. Gộp xuống 4 (Lễ tân + Phục vụ) làm mất phân tách giữa người mở bill và người gửi món. Thêm nhóm thứ 6 sau này không phải đổi kiến trúc [SL] | Đổi tên từ OWNER/MANAGER/STAFF/KITCHEN ảnh hưởng code của Khang và Nga, nên phải thống nhất **viết hoa** đúng như bản vá |
| **Q4: thêm bảng bàn/bill/kiểm kê hay gộp** | **Gộp theo kiểu lai**: bàn, bill, món, kiểm kê, sổ kho, thông báo nằm trong `st_core`; tách riêng `st_audit` và `st_finance` | Chưa có dữ liệu nên không tốn migrate; transaction "Đã phục vụ" gọn trong một bảng chính; audit cần IAM/stream riêng | Generic PK/SK khó học hơn. Nếu Khang không kịp, **phương án dự phòng** là giữ 5 bảng cũ và thêm `bills` (nhúng món), `tables`, `stocktakes`, `stock_ledger`; transaction trải trên 4 bảng vẫn chạy được nhưng IAM rối hơn |
| **Q5: báo cáo EventBridge** | **Làm bản tối thiểu trong 8 tuần**: EventBridge Scheduler → 1 Lambda tính rollup ngày từ dữ liệu gốc → ghi `st_finance` → gửi SNS plain text cho admin. Tuần/tháng chỉ cộng các rollup ngày. Email HTML qua Lambda + SES **để pha 2** | Đúng Quyết định 6; chi phí ≈ $0 (14 triệu invocation miễn phí, [EventBridge Pricing](https://aws.amazon.com/eventbridge/pricing/)); đáp ứng luôn yêu cầu đặc tả và mục "custom metrics & alerts" | Chưa xác minh hỗ trợ múi giờ của Scheduler. Nếu dùng cron UTC, cắt ngày lúc 04:00 giờ Việt Nam = **21:00 UTC** ngày hôm trước. Khoá gửi theo `(period, rev)` để EventBridge retry không gửi trùng |

## Kế hoạch tám tuần cho Thành: khoá rủi ro trước, dựng lõi sau

Kế hoạch đánh số theo tuần còn lại, tính từ ngày Thành duyệt bản vá. Nếu nhóm đã qua vài tuần thì gộp các tuần đầu lại. Thứ tự ưu tiên bên trong mỗi tuần là từ trên xuống.

| Tuần | Việc của Thành (ưu tiên giảm dần) | Bằng chứng nộp rubric |
|---|---|---|
| 1 | (1) Chạy `gitleaks dir .` trên `Desktop\AWS`; **đặt `.gitignore` mới trước**, rồi `git init` và tạo repo private, commit bản gốc. Như vậy patch thành một diff có thể review và rollback (`git apply --check securetable_review_2026-11-05.patch`). (2) Xoay IAM access key, đưa thư mục `key/` ra khỏi OneDrive, bật MFA cho root, đảm bảo root không có access key. (3) Chạy lại trên máy: `terraform fmt -check -recursive`, `validate`, `terraform test`, `pytest`, `Invoke-ScriptAnalyzer` (thử cả Windows PowerShell 5.1). (4) Bootstrap S3 backend với `use_lockfile = true` (DynamoDB lock đã deprecated, [Terraform S3 backend](https://developer.hashicorp.com/terraform/language/backend/s3)). (5) `apply` lần đầu với email thật, xác nhận subscription SNS, rồi log `event['requestContext']['authorizer']` để chốt định dạng `cognito:groups` | Diff + log test; ảnh chụp Budgets với `include_credit = false` |
| 2 | Module Lambda (artifact trong S3 có key chứa git SHA, `publish = true`, alias `live`); route REST theo OpenAPI của Khang, Cognito authorizer dùng ID token; mỗi nhóm Lambda một IAM role riêng; `retention_in_days` cho mọi log group; GitHub OIDC với 2 role (plan read-only, apply giới hạn `main`/environment) và xoá key tĩnh khỏi Secrets | CI xanh; `plan` sau apply = No changes |
| 3 | Terraform cho `st_core`/`st_audit`/`st_finance` + GSI + Streams; IAM allow-list cho audit (không có Update/Delete); ≤10 alarm (Lambda Errors/Throttles, API 5XX/Latency, DynamoDB Throttled, metric filter `RBAC_DENIED`) → SNS; ≤2 dashboard | Ảnh alarm chuyển ALARM → email |
| 4 | Event source mapping từ stream sang Lambda auto-reject; EventBridge Scheduler cho rollup; đặt `cors_allow_origin` bằng domain CloudFront; script bật/tắt WAF theo phiên | Demo auto-reject end-to-end |
| 5 | Baseline CIS cấp tài khoản (CloudTrail multi-region, Access Analyzer, BPA cấp tài khoản); phiên pentest có WAF cùng Phát (ZAP baseline + payload SQLi/XSS thủ công, chỉ trên hệ thống của nhóm); tạo WAF, test, xoá WAF | Bảng đối chiếu CIS; so sánh trước/sau WAF (403, `BlockedRequests`) |
| 6 | DR drill: PITR restore ≥3 lần, ghi min/avg/max. Không đặt mục tiêu RTO dưới 20 phút, vì restore PITR mất tối thiểu 20 phút ([AWS Knowledge Center](https://repost.aws/knowledge-center/dynamodb-restore-taking-long)) và RPO khoảng 5 phút ([PITR how it works](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery_Howitworks.html)); khôi phục object S3 từ version cũ | Bảng RTO/RPO đo thật |
| 7 | Demo rollback: tag v1 → v2 cố tình lỗi → alarm kêu → trỏ alias về v1; chạy nuke → deploy lại và đo thời gian từng bước | Video + timestamp |
| 8 | Nâng cổng scanner lên chặn mức HIGH; chạy lại toàn trình từ repo sạch; nuke cuối kỳ và hậu kiểm thêm sau 24–48 giờ trên Billing | Slide bằng chứng |

## Bàn giao cho Khang, Nga, Phát theo hợp đồng rõ ràng

Hợp đồng giữa các phần là ba thứ: **OpenAPI** (backend ↔ frontend), **`outputs.tf` của Terraform** (cloud ↔ backend/frontend), và **danh sách cổng CI bắt buộc** (appsec). Tên biến môi trường dưới đây là đề xuất [SL]; nhóm có thể đổi, nhưng phải đổi đồng bộ ở cả Terraform và code.

### Khang (Backend)

| ☐ | Hạng mục | Chi tiết |
|---|---|---|
| ☐ | File | `rbac_decorator.py` bản vá (`parse_groups()`, `require_roles([...])`, 403 không lộ vai trò, log `RBAC_DENIED`) + 22 test pytest; cấu trúc `functions/<domain>/handler.py` |
| ☐ | Biến môi trường | `TABLE_CORE`, `TABLE_AUDIT`, `TABLE_FINANCE`, `SNS_TOPIC_ARN`, `CORS_ALLOW_ORIGIN`, `POWERTOOLS_SERVICE_NAME`, `POWERTOOLS_METRICS_NAMESPACE=SecureTable`, `LOG_LEVEL` |
| ☐ | Hợp đồng nhóm | 5 chuỗi viết hoa `ADMIN/RECEPTION/WAITER/KITCHEN/INVENTORY`; claim lấy từ `requestContext.authorizer.claims` (ID token) |
| ☐ | Hợp đồng dữ liệu | Bảng key `st_core` ở trên; transaction "Đã phục vụ" (n + 4 item); xử lý `CancellationReasons`: "đã serve" → trả 200 idempotent, `TransactionConflict` → retry có backoff |
| ☐ | Khang phải chốt | Ai bấm "Đã phục vụ"; chặn hay cho âm kho; giữ schema lai hay dùng phương án dự phòng; danh sách endpoint trong OpenAPI |
| ☐ | Test | pytest + moto với credential giả (`AWS_ACCESS_KEY_ID=testing`…), mock dựng trước khi tạo client ([moto](https://docs.getmoto.org/en/latest/docs/getting_started.html)) |

### Nga (Frontend)

| ☐ | Hạng mục | Chi tiết |
|---|---|---|
| ☐ | Biến build (đặt tên theo bundler, ví dụ tiền tố `VITE_`) | `API_BASE_URL`, `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID`, `AWS_REGION=ap-southeast-1`; tất cả lấy từ `terraform output` / `deployed_env.json` (file này đã nằm trong `.gitignore`) |
| ☐ | Luồng đăng nhập | **Không có màn SignUp**. Phải xử lý `NEW_PASSWORD_REQUIRED` → `MFA_SETUP` (QR từ `AssociateSoftwareToken`) → `SOFTWARE_TOKEN_MFA`; nếu thiếu, user mới do admin tạo sẽ kẹt ([Cognito TOTP](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa-totp.html)) |
| ☐ | Phiên | Gửi ID token trong header `Authorization`; refresh token 1 ngày (chờ Thành duyệt); khi đổi ca gọi `GlobalSignOut`; mỗi nhân viên một tài khoản và TOTP riêng, không dùng chung tablet |
| ☐ | Lỗi | 401 (hết phiên), 403 (sai vai trò, body không có danh sách vai trò), 429 (throttle/WAF), 409 (xung đột trạng thái) |
| ☐ | Bảo mật web | CSP bắt đầu bằng `Content-Security-Policy-Report-Only` qua custom response headers policy, vì managed policy không có CSP ([CloudFront managed headers](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-response-headers-policies.html)); `connect-src` gồm domain API và `cognito-idp.ap-southeast-1.amazonaws.com`; `npm audit` chặn mức critical trong CI |

### Phát (Nhóm trưởng / AppSec)

| ☐ | Hạng mục | Chi tiết |
|---|---|---|
| ☐ | Rà danh sách rủi ro chấp nhận | `.checkov.yaml` có 26 ngoại lệ (Quyết định 6, chi phí, thiết kế), mỗi mục cần lý do + ngày hết hạn |
| ☐ | WAF | 4 rule REGIONAL (có KnownBadInputs/Log4j), rate 1000/5 phút/IP, mặc định tắt; lịch các phiên pentest và văn bản đồng ý chỉ quét hệ thống của nhóm |
| ☐ | Threat model | Tablet dùng chung + IP NAT; IAM-immutability của audit **không** chống được admin tài khoản AWS; Cognito Plus/threat protection tắt (rủi ro tồn dư); T11 (TLS mặc định của CloudFront) |
| ☐ | Runbook | Lộ key: disable → tra CloudTrail → tạo key mới → xoá key cũ → rồi mới rewrite history ([AWS Security Blog](https://aws.amazon.com/blogs/security/what-to-do-if-you-inadvertently-expose-an-aws-access-key/); [GitHub Docs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)) |
| ☐ | CI | Cổng bắt buộc khi merge: fmt/validate/`terraform test`/checkov/Trivy/Gitleaks/pytest/bandit; branch protection trên `main`; ghim SHA cho action (việc còn lại của C2) |
| ☐ | Dashboard | Theo dõi metric filter `RbacDeniedAttempts` và alarm WAF `BlockedRequests` khi WAF bật |

## Những quyết định chỉ Thành được ký

| # | Việc cần Thành duyệt | Mặc định trong bản vá / đề xuất |
|---|---|---|
| 1 | Áp bản vá vào `Desktop\AWS` (Claude **chưa** ghi gì vào thư mục này) | Áp sau khi `git init` và commit bản gốc |
| 2 | Đổi tên nhóm Cognito sang 5 vai trò viết hoa | `ADMIN/INVENTORY/RECEPTION/WAITER/KITCHEN` |
| 3 | Refresh token 1 ngày (nhân viên đăng nhập lại + TOTP mỗi ngày) | 1 ngày, chỉnh bằng biến |
| 4 | `terraform apply` thật lên AWS với email thật | Chưa chạy |
| 5 | Xoay access key, chuyển `key/` khỏi OneDrive, tạo repo private | Chưa làm |
| 6 | WAF tắt mặc định, chỉ bật theo phiên; rate 1000/5 phút | Tắt; 1000 |
| 7 | Cognito Plus/threat protection tắt (rủi ro tồn dư) | Tắt; bật bằng biến khi cần demo (+$0,30/tháng) |
| 8 | DynamoDB `deletion_protection_enabled = false` để nuke được | false |
| 9 | Chấp nhận 26 ngoại lệ trong `.checkov.yaml` (cùng Phát) | Có lý do từng mục |
| 10 | Terraform 1.9.8 trong CI, khác 1.16.6 hiện ghi | 1.9.8 |
| 11 | Schema lai 3 bảng (cùng Khang) | Đề xuất |
| 12 | Q5: báo cáo bản tối thiểu SNS trong 8 tuần, SES để pha 2 | Đề xuất |

## Danh sách điểm chưa xác minh cần kiểm lại

| # | Điểm chưa xác minh | Cách kiểm |
|---|---|---|
| 1 | Kết quả với Terraform CLI chính chủ (đợt này chỉ dùng OpenTofu) | `terraform validate` / `terraform test` trên máy Thành |
| 2 | Script chạy trên Windows PowerShell 5.1 | Chạy cả hai script trên PS 5.1 với `-WhatIf` hoặc trong account dev |
| 3 | Thông báo lỗi thật khi `AUDIT` đi cùng tier Essentials (T1) | Không cần thử, vì bản vá đã loại bỏ; chỉ thử nếu cần làm bằng chứng |
| 4 | Định dạng `cognito:groups` khi qua REST authorizer | Log `requestContext.authorizer` ở lần deploy đầu |
| 5 | Giá Singapore của WAF, API Gateway, DynamoDB, CloudWatch, SNS | AWS Pricing Calculator cho ap-southeast-1 hoặc dòng `APS1-` trên hoá đơn |
| 6 | Budgets `include_credit = false` có hoạt động đúng trên tài khoản credit không | Xem budget trên console sau 24 giờ |
| 7 | Tài khoản đang ở Free plan hay Paid plan; WAF và CloudFront flat-rate có dùng được không; credit hết hạn sau 6 hay 12 tháng (các trang AWS mâu thuẫn) | Trang Billing → Credits và Free Tier trên console |
| 8 | SES còn free tier không (nguồn AWS và bên thứ ba mâu thuẫn) | Chỉ quan trọng ở pha 2 |
| 9 | `terraform_version 1.16.6` có tồn tại; phiên bản tối thiểu hỗ trợ `use_lockfile` | `terraform version`; changelog |
| 10 | EventBridge Scheduler có hỗ trợ múi giờ Asia/Ho_Chi_Minh | Tài liệu Scheduler; nếu không thì dùng cron 21:00 UTC |
| 11 | Transactional write tốn gấp đôi WCU; mức `TransactionConflict` khi nhiều bàn dùng chung một nguyên liệu | Trang giá + load test nhỏ bằng k6 |
| 12 | Thời gian xoá CloudFront và tạo lại WAF | Đo trong lần nuke → redeploy, không trích số ngoài |
| 13 | Rubric "OAuth 2.0" có bắt buộc Authorization Code + PKCE không | Hỏi mentor FCJ |
| 14 | Hạn lưu chứng từ/nhật ký theo luật Việt Nam (để đặt retention audit) | Hỏi kế toán / tra Luật Kế toán |

## Kết luận

Kết quả đợt rà soát đổi vị trí rủi ro lớn nhất của SecureTable. Rủi ro lớn nhất không phải là thiếu tính năng mà là **công cụ báo cáo sai**: một script chứng nhận "zero-cost" khi tài nguyên vẫn còn chạy, một bước "live audit" chỉ in chữ, và một budget có thể im lặng vì credit. Với một dự án bị chấm theo bằng chứng, đây là lỗi có thể làm mất điểm toàn bộ phần vận hành, và bản vá đã sửa đúng những chỗ này cùng với test để chứng minh. Bài toán ngân sách thực ra chỉ còn một biến là WAF; phần còn lại chỉ khoảng một phần năm mươi trần. Vì vậy trần $10 là một kỷ luật vận hành (bật/xoá WAF theo phiên, đặt retention log) chứ không phải giới hạn kiến trúc.

Việc có đòn bẩy cao nhất trong tuần tới vì thế không phải viết thêm Terraform. Đó là **đưa code vào git đúng thứ tự** (`.gitignore` trước, commit sau), **xoay key**, **apply một lần thật** để chốt định dạng claim, và **ký hợp đồng schema/OpenAPI với Khang**. Lý do là mọi tuần sau đều phụ thuộc vào cái khung đó, và chưa có dữ liệu thật nên đổi hướng lúc này gần như không tốn gì.
