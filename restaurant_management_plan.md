# 🍽️ DỰ ÁN: HỆ THỐNG QUẢN LÝ NHÀ HÀNG AN TOÀN TRÊN AWS
### **"SecureTable"** – Restaurant Management System with AWS Security

> **Nhóm:** 4 thành viên – Chuyên ngành An toàn Thông tin
> **Thực tập tại:** AWS Vietnam
> **Thời gian:** 8 tuần

---

## 📖 1. Ý TƯỞNG DỰ ÁN

### Vấn đề thực tế (từ khảo sát gia đình)

> *"Ba/mẹ/người thân mở nhà hàng/quán ăn nhỏ. Hiện tại quản lý bằng sổ tay + ghi nhớ:
> gọi món bằng miệng, tính tiền bằng máy tính tay, ghi thu chi vào sổ, 
> không biết hôm nay lãi bao nhiêu, nhân viên có gian lận không, 
> khách quen thích ăn gì cũng không nhớ..."*

### Giải pháp: SecureTable

Hệ thống quản lý nhà hàng **đơn giản, dễ dùng** chạy trên AWS, tập trung vào:
- 🍕 **Quản lý gọi món & thanh toán** (thay sổ tay)
- 📊 **Quản lý thu chi & báo cáo doanh thu** (thay Excel)
- 📦 **Quản lý kho nguyên liệu** (biết khi nào hết hàng)
- 👥 **Quản lý nhân viên & ca làm** (biết ai làm ca nào)
- 🔐 **Bảo mật toàn diện bằng AWS** (điểm nhấn ATTT)

---

## 🏗️ 2. TỔNG QUAN CHỨC NĂNG

### Sơ đồ chức năng chính

```mermaid
flowchart TD
    System["🍽️ SecureTable\nRestaurant Management System"]

    System --> F1["🪑 Quản lý Bàn & Đơn hàng\n• Sơ đồ bàn (trống/đang dùng)\n• Tạo order theo bàn\n• Thêm/sửa/xóa món\n• In hóa đơn / Thanh toán"]

    System --> F2["📋 Quản lý Thực đơn\n• CRUD món ăn\n• Phân loại (khai vị, chính, tráng miệng, nước)\n• Giá bán, ảnh, mô tả\n• Ẩn/hiện món hết nguyên liệu"]

    System --> F3["📦 Quản lý Kho\n• Nhập nguyên liệu\n• Xuất kho khi nấu\n• Cảnh báo sắp hết\n• Lịch sử nhập/xuất"]

    System --> F4["💰 Quản lý Thu Chi\n• Doanh thu theo ngày/tuần/tháng\n• Chi phí (nguyên liệu, lương, điện nước)\n• Báo cáo lãi/lỗ\n• Biểu đồ trực quan"]

    System --> F5["👥 Quản lý Nhân viên\n• Tài khoản & phân quyền\n• Ca làm việc\n• Lịch sử hoạt động"]

    System --> F6["🔐 Bảo mật (ATTT)\n• Xác thực MFA\n• Mã hóa dữ liệu\n• WAF chống tấn công\n• Audit Log truy vết\n• Security Dashboard"]
```

### 4 vai trò người dùng (Actors)

| Vai trò | Quyền hạn | Ví dụ |
|---------|-----------|-------|
| **Owner (Chủ)** | Toàn quyền: xem báo cáo tài chính, quản lý nhân viên, cấu hình hệ thống, xem audit log | Ba/Mẹ – chủ quán |
| **Manager (Quản lý)** | Duyệt nhập kho, xem doanh thu ca, quản lý thực đơn, xem log nhân viên | Quản lý nhà hàng |
| **Staff (Nhân viên phục vụ)** | Tạo order, thêm món vào bàn, thanh toán, xem thực đơn | Nhân viên bồi bàn |
| **Kitchen (Bếp)** | Xem danh sách món cần nấu, cập nhật trạng thái món, báo hết nguyên liệu | Đầu bếp |

---

## ☁️ 3. KIẾN TRÚC AWS

```mermaid
flowchart TD
    subgraph Users["👥 Người dùng"]
        Owner["👤 Chủ nhà hàng\n(Điện thoại/Laptop)"]
        Staff["👨‍🍳 Nhân viên\n(Tablet tại bàn)"]
        Kitchen["🍳 Bếp\n(Màn hình bếp)"]
    end

    subgraph Edge["🛡️ Lớp bảo vệ ngoài"]
        CF["☁️ CloudFront\n• HTTPS\n• Cache static files"]
        WAF["🛡️ AWS WAF\n• Chặn SQLi, XSS\n• Rate limit\n• Block IP xấu"]
    end

    subgraph Auth["🔐 Xác thực"]
        Cognito["🔐 Amazon Cognito\n• Đăng nhập email/SĐT\n• MFA cho Owner/Manager\n• 4 User Groups"]
    end

    subgraph App["⚡ Ứng dụng"]
        APIGW["🚪 API Gateway\n• REST API\n• Cognito Authorizer"]
        Lambda["⚡ Lambda Functions\n• Python / Node.js\n\nModules:\n• orders\n• menu\n• inventory\n• finance\n• staff\n• audit"]
    end

    subgraph Data["💾 Dữ liệu"]
        DDB["💾 DynamoDB\n• orders (đơn hàng)\n• menu_items (thực đơn)\n• inventory (kho)\n• transactions (thu chi)\n• audit_logs (nhật ký)"]
        S3["📦 S3 Bucket\n• Ảnh món ăn\n• Hóa đơn PDF\n• Backup data\n(SSE-KMS encrypted)"]
        SM["🔑 Secrets Manager\n• API keys\n• DB credentials"]
        KMS["🔑 KMS\n• Mã hóa DynamoDB\n• Mã hóa S3"]
    end

    subgraph Monitor["🔍 Giám sát"]
        CT["📝 CloudTrail\n• Log mọi API call"]
        CW["📊 CloudWatch\n• Dashboard\n• Alarm"]
        GD["🔍 GuardDuty\n• Phát hiện xâm nhập"]
    end

    Users --> CF --> WAF --> APIGW
    Users --> Cognito --> APIGW
    APIGW --> Lambda
    Lambda --> DDB & S3 & SM
    DDB & S3 --> KMS
    Lambda --> CT --> CW
    GD --> CW
```

### 12 AWS Services sử dụng

| # | Service | Vai trò | Liên quan ATTT |
|---|---------|---------|:--------------:|
| 1 | **CloudFront** | HTTPS + CDN | ✅ Mã hóa truyền tải |
| 2 | **WAF** | Tường lửa web | ✅ Chặn tấn công |
| 3 | **Cognito** | Xác thực người dùng | ✅ MFA, phân quyền |
| 4 | **API Gateway** | Quản lý API | ✅ Rate limit, auth |
| 5 | **Lambda** | Xử lý logic | ✅ Least privilege |
| 6 | **DynamoDB** | Database | ✅ Mã hóa at rest |
| 7 | **S3** | Lưu file/ảnh | ✅ SSE-KMS encryption |
| 8 | **KMS** | Quản lý khóa | ✅ Key management |
| 9 | **Secrets Manager** | Lưu bí mật | ✅ No hardcode secrets |
| 10 | **CloudTrail** | Audit log | ✅ Truy vết hành vi |
| 11 | **CloudWatch** | Giám sát | ✅ Alert bất thường |
| 12 | **GuardDuty** | Phát hiện xâm nhập | ✅ Threat detection |

### 💰 Chi phí: ~$0 (AWS Free Tier)

| Service | Free Tier / tháng | Dự kiến dùng |
|---------|-------------------|--------------|
| Lambda | 1M requests | ~5,000 |
| API Gateway | 1M calls (12 tháng) | ~5,000 |
| DynamoDB | 25GB + 25 WCU/RCU | ~1GB |
| S3 | 5GB (12 tháng) | ~500MB |
| Cognito | 50,000 MAU | ~20 users |
| CloudFront | 1TB (12 tháng) | ~5GB |
| CloudTrail | 1 trail free | 1 trail |

---

## 🗃️ 4. THIẾT KẾ DATABASE (DynamoDB)

### Bảng chính

```
📋 Table: orders (Đơn hàng)
├── PK: restaurant_id
├── SK: order_id (ORD#2026-10-27#001)
├── table_number: 5
├── status: OPEN | COOKING | SERVED | PAID | CANCELLED
├── items: [{menu_item_id, name, qty, price, note}]
├── subtotal: 350000
├── discount: 0
├── total: 350000
├── payment_method: CASH | TRANSFER | CARD
├── created_by: staff_user_id
├── created_at: 2026-10-27T19:30:00Z
└── updated_at: ...

📋 Table: menu_items (Thực đơn)
├── PK: restaurant_id
├── SK: item_id (MENU#pho-bo)
├── name: "Phở Bò Tái"
├── category: MAIN | APPETIZER | DESSERT | DRINK
├── price: 55000
├── image_url: s3://bucket/pho-bo.jpg
├── available: true
└── description: "Phở bò tái, nước dùng hầm xương 12 tiếng"

📋 Table: inventory (Kho nguyên liệu)
├── PK: restaurant_id
├── SK: ingredient_id (INV#thit-bo)
├── name: "Thịt bò"
├── unit: "kg"
├── current_stock: 15.5
├── min_threshold: 5  (cảnh báo khi < 5kg)
├── last_restocked: 2026-10-25
└── transactions: [{type: IN/OUT, qty, date, by}]

📋 Table: daily_finance (Thu chi hàng ngày)
├── PK: restaurant_id
├── SK: date#transaction_id (2026-10-27#TXN001)
├── type: REVENUE | EXPENSE
├── category: FOOD_SALES | INGREDIENT | SALARY | RENT | UTILITY
├── amount: 5500000
├── description: "Doanh thu ca sáng"
├── recorded_by: user_id
└── created_at: ...

📋 Table: audit_logs (Nhật ký bảo mật)
├── PK: restaurant_id
├── SK: timestamp#event_id
├── actor: {user_id, username, role, ip_address}
├── action: LOGIN | CREATE_ORDER | UPDATE_MENU | DELETE_ITEM | VIEW_FINANCE
├── resource: {type, id}
├── change_details: {old_value, new_value}
└── status: SUCCESS | FAILED
```

---

## 👥 5. PHÂN CHIA NHÓM 4 NGƯỜI

```mermaid
flowchart TD
    Project["🍽️ SecureTable – Nhóm 4 người ATTT"]

    Project --> M1["👨‍💻 Thành viên 1\n\nBACKEND DEVELOPER\n━━━━━━━━━━━━━\n• Lambda Functions (Python)\n• Business logic\n• DynamoDB operations\n• API design"]

    Project --> M2["👩‍💻 Thành viên 2\n\nFRONTEND DEVELOPER\n━━━━━━━━━━━━━\n• Giao diện Web (React)\n• UI cho Staff, Kitchen, Owner\n• Security Dashboard\n• Responsive (tablet/phone)"]

    Project --> M3["☁️ Thành viên 3\n\nCLOUD / DEVSECOPS\n━━━━━━━━━━━━━\n• AWS Infrastructure\n• Cognito, KMS, S3\n• Secrets Manager\n• CI/CD pipeline"]

    Project --> M4["🛡️ Thành viên 4\n\nAPPSEC / PROJECT LEAD\n━━━━━━━━━━━━━\n• AWS WAF, CloudTrail\n• Penetration Testing\n• Khảo sát gia đình\n• Báo cáo & Slide"]
```

---

## 📅 6. TO-DO LIST CHI TIẾT – GIAI ĐOẠN ĐẦU (Tuần 1 & 2)

---

### 📌 TUẦN 1: "Setup & Khảo sát"

#### 🔵 Ngày 1-2: CẢ NHÓM (Kickoff)

| # | Việc cần làm | Chi tiết | Ai |
|---|---|---|---|
| 1 | Họp kickoff | Thống nhất tên project, scope, timeline, công cụ | Cả 4 |
| 2 | Tạo GitHub repo | Repo mới `SecureTable`, thêm `.gitignore`, `README.md` | Bạn 1 |
| 3 | Tạo project board | Trello hoặc Notion – 4 cột: To Do / In Progress / Review / Done | Bạn 4 |
| 4 | Gửi form khảo sát | Lấy template khảo sát đã có, mỗi người gửi cho 2-3 người thân | Cả 4 |
| 5 | Setup AWS account | Tạo IAM user, bật MFA root, tạo Budget Alert \$5 và \$10 | Bạn 3 |
| 6 | Chọn tech stack | Frontend: React + Vite. Backend: Python Lambda. DB: DynamoDB | Cả 4 |

#### 🔵 Ngày 3-5: MỖI NGƯỜI LÀM RIÊNG

##### 👨‍💻 Bạn 1 – Backend Developer

```
Ngày 3:
  ☐ Thiết kế API Endpoints (viết trên Google Docs/Notion):
  
     AUTH:
     POST /auth/login       → Đăng nhập (Cognito)
     POST /auth/register    → Đăng ký nhân viên mới
     
     MENU:
     GET    /menu           → Lấy thực đơn
     POST   /menu           → Thêm món       (Manager+)
     PUT    /menu/{id}      → Sửa món        (Manager+)
     DELETE /menu/{id}      → Xóa món        (Owner)
     
     ORDERS:
     GET    /orders         → Danh sách đơn hàng
     POST   /orders         → Tạo đơn mới     (Staff+)
     PUT    /orders/{id}    → Cập nhật đơn    (Staff+)
     PATCH  /orders/{id}/pay → Thanh toán     (Staff+)
     
     INVENTORY:
     GET    /inventory      → Xem kho
     POST   /inventory/in   → Nhập kho        (Manager+)
     POST   /inventory/out  → Xuất kho        (Kitchen+)
     
     FINANCE:
     GET    /finance/daily  → Thu chi hôm nay  (Manager+)
     GET    /finance/report → Báo cáo tháng   (Owner)
     POST   /finance        → Ghi nhận thu/chi (Manager+)
     
     AUDIT:
     GET    /audit-logs     → Xem nhật ký     (Owner)

Ngày 4:
  ☐ Code Lambda function đầu tiên: CRUD Menu
     - Tạo file: functions/menu/handler.py
     - Kết nối DynamoDB (boto3)
     - Test local bằng SAM CLI hoặc viết script test

Ngày 5:
  ☐ Code Lambda function thứ hai: Tạo & Xem Order
     - POST /orders: validate input → save DynamoDB → return order_id
     - GET /orders: query by restaurant_id, filter by status/date
  ☐ Viết Postman Collection cho tất cả API đã làm
  ☐ Meeting cuối tuần: Demo API cho nhóm
```

##### 👩‍💻 Bạn 2 – Frontend Developer

```
Ngày 3:
  ☐ Khởi tạo project: npx create-vite@latest securetable --template react
  ☐ Cài thư viện: Tailwind CSS, React Router, Axios, Chart.js
  ☐ Thiết kế wireframe 5 trang chính (vẽ tay hoặc Figma):
  
     Trang 1: 🔐 Login (đăng nhập)
     Trang 2: 🪑 Floor Plan (sơ đồ bàn – bàn nào trống, bàn nào đang dùng)
     Trang 3: 📋 Order (tạo đơn gọi món cho bàn X)
     Trang 4: 📊 Dashboard Owner (doanh thu, biểu đồ, cảnh báo)
     Trang 5: 🛡️ Security Dashboard (audit log, login history)

Ngày 4:
  ☐ Code trang Login:
     - Form: email/SĐT + mật khẩu
     - Gọi Cognito Auth (hoặc mock API trước)
     - Sau login → redirect theo role
  ☐ Code layout chính:
     - Sidebar: Menu, Orders, Kho, Thu chi, Nhân viên, Bảo mật
     - Header: Tên nhà hàng, user info, nút logout

Ngày 5:
  ☐ Code trang Floor Plan (sơ đồ bàn):
     ┌─────────────────────────────────┐
     │  🪑 SƠ ĐỒ BÀN – Tầng 1        │
     │                                 │
     │  [Bàn 1]  [Bàn 2]  [Bàn 3]    │
     │   🟢       🔴       🟢        │
     │  Trống   2 khách   Trống      │
     │                                 │
     │  [Bàn 4]  [Bàn 5]  [Bàn 6]    │
     │   🔴       🟡       🟢        │
     │  4 khách  Đang TT  Trống      │
     └─────────────────────────────────┘
     
     🟢 = Trống  🔴 = Đang dùng  🟡 = Đang thanh toán
     
     Click vào bàn → mở trang Order cho bàn đó
  ☐ Meeting cuối tuần: Demo giao diện cho nhóm
```

##### ☁️ Bạn 3 – Cloud / DevSecOps

```
Ngày 3:
  ☐ Tạo cấu trúc AWS:
     - VPC (nếu dùng RDS) hoặc skip (nếu dùng DynamoDB - serverless)
     - S3 Bucket "securetable-assets":
       • Block ALL public access
       • Enable SSE-S3 hoặc SSE-KMS
       • Enable versioning
     - DynamoDB Tables:
       • orders (PAY_PER_REQUEST mode – free tier friendly)
       • menu_items
       • inventory
       • daily_finance
       • audit_logs
       → Bật Encryption at rest (KMS default)

Ngày 4:
  ☐ Setup Amazon Cognito:
     - User Pool "securetable-users"
     - Password policy: 8+ chars, uppercase, number, special char
     - MFA: Optional (bật cho Owner/Manager sau)
     - 4 Groups: OWNER, MANAGER, STAFF, KITCHEN
     - App Client cho frontend
     - Test: tạo user → đăng nhập → nhận JWT token
  ☐ Setup Secrets Manager:
     - Secret "securetable/api-keys" (nếu cần)

Ngày 5:
  ☐ Setup API Gateway:
     - REST API "securetable-api"
     - Cognito Authorizer (verify JWT)
     - Tạo resource: /menu, /orders, /inventory, /finance, /audit-logs
     - Kết nối từng route với Lambda function của Bạn 1
     - Enable CORS cho frontend
  ☐ Test end-to-end: Frontend → API Gateway → Lambda → DynamoDB
  ☐ Meeting cuối tuần: Demo hệ thống chạy trên AWS
```

##### 🛡️ Bạn 4 – AppSec / Project Lead

```
Ngày 3:
  ☐ Thu thập kết quả khảo sát (từ form đã gửi ngày 1-2)
  ☐ Tổng hợp thành 3 insights:
     - Insight 1: "X% người thân gặp khó khăn quản lý thu chi"
     - Insight 2: "Y% lo ngại về gian lận nhân viên"  
     - Insight 3: "Z% không biết cách bảo mật tài khoản"
  ☐ Tạo infographic/biểu đồ kết quả khảo sát (Canva hoặc Google Slides)

Ngày 4:
  ☐ Nghiên cứu & liệt kê các lỗ hổng phổ biến trong Restaurant Management:
     - SQL/NoSQL Injection (thao túng query)
     - Broken Access Control (nhân viên xem doanh thu Owner)
     - Insecure Direct Object Reference – IDOR (đổi order_id xem đơn nhà hàng khác)
     - Brute Force Login (dò password)
     - XSS (nhúng script qua tên món ăn)
  ☐ Viết checklist kiểm tra bảo mật cho hệ thống

Ngày 5:
  ☐ Test thử API (nếu Bạn 1 đã có API chạy):
     - Gửi request không có token → phải trả 401
     - Gửi request token của STAFF → gọi API Owner → phải trả 403
     - Gửi payload XSS: tên món = <script>alert(1)</script>
  ☐ Bắt đầu viết slide (cấu trúc):
     1. Giới thiệu nhóm
     2. Vấn đề thực tế (kết quả khảo sát)
     3. Giải pháp: SecureTable
     4. Kiến trúc AWS
     5. Demo
     6. Đánh giá bảo mật (trước vs sau)
     7. Kết luận
  ☐ Meeting cuối tuần: Trình bày kế hoạch bảo mật cho nhóm
```

---

### 📌 TUẦN 2: "Kết nối & Bảo mật"

#### Mục tiêu cuối Tuần 2:
> ✅ Hệ thống chạy trên AWS: Nhân viên mở tablet → Đăng nhập → Chọn bàn → Gọi món → Thanh toán
> ✅ WAF đã bảo vệ API
> ✅ Audit Log ghi lại mọi thao tác
> ✅ Owner đăng nhập có MFA

##### 👨‍💻 Bạn 1 – Backend (Tuần 2)

```
☐ Code Lambda: Inventory (Nhập/Xuất kho)
   - POST /inventory/in: nhập nguyên liệu + ghi audit log
   - POST /inventory/out: xuất kho khi nấu + auto trừ stock
   - GET /inventory: xem tồn kho + cảnh báo sắp hết (< min_threshold)

☐ Code Lambda: Finance (Thu chi)
   - Khi thanh toán order → tự động tạo bản ghi REVENUE
   - POST /finance: ghi nhận chi phí (nguyên liệu, lương, điện...)
   - GET /finance/report?period=daily|weekly|monthly: tổng hợp thu chi

☐ Code Lambda: Audit Log
   - Mọi Lambda khác gọi hàm log_audit() khi thực hiện thao tác
   - GET /audit-logs?from=&to=&user=&action=: query log với filter

☐ Thêm input validation cho MỌI API:
   - Kiểm tra type, length, format
   - Escape special characters (chống XSS)
   - Reject payload quá lớn (> 10KB)
```

##### 👩‍💻 Bạn 2 – Frontend (Tuần 2)

```
☐ Code trang Order (gọi món):
   ┌──────────────────────────────────────┐
   │  📋 ĐƠN HÀNG – Bàn 5               │
   │                                      │
   │  Thực đơn:          Đã chọn:        │
   │  ┌────────────┐     ┌─────────────┐ │
   │  │🍜 Phở Bò   │     │ Phở Bò  x2  │ │
   │  │   55,000đ  │     │ Cơm Gà  x1  │ │
   │  │  [+ Thêm]  │     │ Trà Đá  x3  │ │
   │  │            │     │             │ │
   │  │🍗 Cơm Gà  │     │ Tổng:       │ │
   │  │   45,000đ  │     │ 205,000đ   │ │
   │  │  [+ Thêm]  │     │             │ │
   │  └────────────┘     │ [Gửi bếp]  │ │
   │                      │ [Thanh toán]│ │
   │                      └─────────────┘ │
   └──────────────────────────────────────┘

☐ Code trang Kitchen Display (màn hình bếp):
   ┌──────────────────────────────────────┐
   │  🍳 BẾP – Món cần nấu               │
   │                                      │
   │  🔴 Bàn 5 (3 phút trước)            │
   │  ├─ Phở Bò x2                       │
   │  ├─ Cơm Gà x1          [✅ Xong]    │
   │                                      │
   │  🟡 Bàn 2 (8 phút trước)            │
   │  ├─ Bún Bò x1          [✅ Xong]    │
   │  └─ Gỏi Cuốn x2       [✅ Xong]    │
   └──────────────────────────────────────┘

☐ Code trang Dashboard Owner:
   - Doanh thu hôm nay (số lớn, nổi bật)
   - Biểu đồ doanh thu 7 ngày gần nhất (Chart.js)
   - Số đơn hàng, khách hàng
   - Top 5 món bán chạy
   - Cảnh báo: kho sắp hết, login bất thường

☐ Code trang Security Dashboard:
   - Bảng audit log (table có filter)
   - Lịch sử đăng nhập (user, thời gian, IP, thiết bị)
   - Đăng nhập thất bại gần đây
```

##### ☁️ Bạn 3 – Cloud (Tuần 2)

```
☐ Bật MFA cho Cognito (Owner & Manager groups):
   - TOTP (Google Authenticator / Authy) hoặc SMS
   - Test flow: Login → Nhập OTP → Vào dashboard

☐ Cấu hình CloudFront:
   - Origin 1: S3 bucket (frontend static files)
   - Origin 2: API Gateway (backend API)
   - HTTPS only (redirect HTTP → HTTPS)
   - Custom domain (nếu có) hoặc dùng CloudFront URL

☐ Deploy frontend lên S3 + CloudFront:
   - npm run build → upload dist/ lên S3
   - CloudFront invalidation khi deploy mới

☐ Bật CloudTrail:
   - Management events: ON (free)
   - Tạo CloudWatch Log Group cho trail
   - Test: Xem log khi ai đó tạo DynamoDB item

☐ Setup CloudWatch Dashboard:
   - Widget 1: Số API calls / giờ
   - Widget 2: Số lỗi 4xx, 5xx
   - Widget 3: Lambda execution time
   - Alarm: Gửi email nếu lỗi 5xx > 10 trong 5 phút
```

##### 🛡️ Bạn 4 – AppSec (Tuần 2)

```
☐ Cấu hình AWS WAF (gắn vào CloudFront hoặc API Gateway):
   Rule 1: AWSManagedRulesCommonRuleSet (chặn tấn công phổ biến)
   Rule 2: AWSManagedRulesSQLiRuleSet (chặn SQL/NoSQL Injection)
   Rule 3: Rate limit 100 requests / 5 phút / IP (chặn brute force)
   Rule 4: Block IP từ quốc gia ngoài VN (geo restriction - tùy chọn)

☐ Pentest lần 1 "TRƯỚC KHI CÓ WAF" (chụp screenshot):
   Test 1: Gửi SQL Injection payload → Ghi nhận kết quả
   Test 2: Brute force login 50 lần → Ghi nhận
   Test 3: XSS trong tên món ăn → Ghi nhận
   Test 4: IDOR – đổi order_id xem đơn người khác → Ghi nhận
   → Lưu tất cả evidence vào thư mục "pentest-before/"

☐ Bật WAF → Pentest lần 2 "SAU KHI CÓ WAF" (chụp screenshot):
   Test 1 lại: SQL Injection → 403 Forbidden ✅
   Test 2 lại: Brute force → Bị block sau 100 req ✅
   Test 3 lại: XSS → 403 Forbidden ✅
   → Lưu evidence vào "pentest-after/"
   → So sánh TRƯỚC vs SAU → Đây là phần ấn tượng nhất trong báo cáo!

☐ Cập nhật slide:
   - Thêm kết quả khảo sát (biểu đồ)
   - Thêm screenshot pentest trước/sau
   - Thêm kiến trúc AWS diagram
```

---

## ✅ 7. CHECKLIST NGHIỆM THU

### Cuối Tuần 1:

| # | Deliverable | Người | ☐ |
|---|-------------|:-----:|:-:|
| 1 | GitHub repo có code Lambda + Frontend | 1 & 2 | ☐ |
| 2 | API: CRUD Menu + Tạo Order hoạt động | 1 | ☐ |
| 3 | Giao diện: Login + Floor Plan + Order (local) | 2 | ☐ |
| 4 | AWS: DynamoDB tables + S3 + Cognito + API Gateway | 3 | ☐ |
| 5 | Kết quả khảo sát 5-10 responses + infographic | 4 | ☐ |
| 6 | Postman Collection cho tất cả API | 1 | ☐ |
| 7 | Project board cập nhật đầy đủ | 4 | ☐ |

### Cuối Tuần 2:

| # | Deliverable | Người | ☐ |
|---|-------------|:-----:|:-:|
| 1 | API: Inventory + Finance + Audit Log | 1 | ☐ |
| 2 | UI: Order + Kitchen Display + Dashboard Owner + Security Dashboard | 2 | ☐ |
| 3 | Frontend deploy trên S3 + CloudFront (HTTPS) | 3 | ☐ |
| 4 | Cognito MFA cho Owner/Manager | 3 | ☐ |
| 5 | CloudTrail + CloudWatch Dashboard | 3 | ☐ |
| 6 | WAF rules hoạt động | 4 | ☐ |
| 7 | Pentest report: TRƯỚC vs SAU (có screenshot) | 4 | ☐ |
| 8 | Slide thuyết trình v1 (draft) | 4 | ☐ |
| 9 | **DEMO END-TO-END:** Mở web → Login MFA → Chọn bàn → Gọi món → Bếp thấy → Thanh toán → Owner xem doanh thu → Xem audit log | Cả 4 | ☐ |

---

## 📅 8. TỔNG QUAN 4 GIAI ĐOẠN (8 tuần)

```mermaid
flowchart LR
    P1["🏗️ Tuần 1-2\n\nSETUP & MVP\n━━━━━━━━\n• Khảo sát\n• API cơ bản\n• Giao diện chính\n• Deploy AWS\n• WAF + Cognito"]

    P2["🔐 Tuần 3-4\n\nHOÀN THIỆN & BẢO MẬT\n━━━━━━━━\n• Hoàn thiện chức năng\n• Input validation\n• Secrets Manager\n• GuardDuty\n• Pentest chi tiết"]

    P3["🌟 Tuần 5-6\n\nTÍNH NĂNG NÂNG CAO\n━━━━━━━━\n• Security Score\n• Phát hiện gian lận\n  (đơn bất thường)\n• Báo cáo nâng cao\n• Live Attack Map"]

    P4["🎬 Tuần 7-8\n\nDEMO & BÁO CÁO\n━━━━━━━━\n• Pentest lần cuối\n• So sánh trước/sau\n• Cho gia đình dùng thử\n• Hoàn thiện slide\n• Live Demo"]

    P1 --> P2 --> P3 --> P4
```

### Mức ưu tiên:

| Mức | Tính năng | Tuần |
|:---:|-----------|:----:|
| 🔴 **BẮT BUỘC** | Gọi món, thanh toán, xem doanh thu | 1-2 |
| 🔴 **BẮT BUỘC** | Login Cognito + MFA + phân quyền | 1-2 |
| 🔴 **BẮT BUỘC** | WAF + Audit Log + CloudTrail | 2 |
| 🔴 **BẮT BUỘC** | Pentest trước/sau + Báo cáo + Slide | 2, 7-8 |
| 🟡 **NÊN CÓ** | Quản lý kho, thu chi báo cáo | 2-3 |
| 🟡 **NÊN CÓ** | Kitchen Display, Security Dashboard | 2-3 |
| 🟡 **NÊN CÓ** | GuardDuty, Secrets Manager | 3-4 |
| 🟢 **BONUS** | Security Score cho nhà hàng | 5-6 |
| 🟢 **BONUS** | AI phát hiện đơn hàng gian lận | 5-6 |
| 🟢 **BONUS** | Live Attack Map | 5-6 |

---

## 🎬 9. KỊCH BẢN DEMO CHO MENTOR (15 phút)

```
🎬 Phần 1: CÂU CHUYỆN (2 phút)
"Qua khảo sát gia đình, nhóm phát hiện chú Ba mở quán phở 
 gặp nhiều khó khăn: ghi order bằng giấy hay nhầm, cuối ngày 
 không biết lãi lỗ bao nhiêu, từng bị nhân viên lén tính tiền
 không qua hệ thống. Nhóm quyết định xây dựng SecureTable..."

🎬 Phần 2: DEMO HỆ THỐNG (6 phút)
• Nhân viên mở tablet → Login → Floor Plan → Chọn Bàn 5
• Gọi món: Phở Bò x2, Cơm Gà x1, Trà Đá x3 → Gửi bếp
• Màn hình bếp hiện: "Bàn 5 – 3 món cần nấu"
• Bếp bấm "Xong" → Nhân viên thấy → Mang ra cho khách
• Thanh toán: 205,000đ – Tiền mặt → In hóa đơn
• Owner mở Dashboard: Doanh thu hôm nay 3,500,000đ
• Owner mở Audit Log: Thấy mọi thao tác (ai, lúc nào, làm gì)

🎬 Phần 3: DEMO BẢO MẬT (5 phút)  ← WOW factor!
• Demo 1: Owner đăng nhập có MFA (nhập OTP từ điện thoại)
• Demo 2: Gửi SQL Injection → WAF chặn → 403 Forbidden
• Demo 3: Nhân viên cố truy cập trang doanh thu → Bị chặn (403)
• Demo 4: Xem CloudWatch Dashboard: "47 tấn công đã bị chặn hôm nay"
• Show: Pentest TRƯỚC vs SAU (slide so sánh screenshot)

🎬 Phần 4: KẾT LUẬN (2 phút)
• 12 AWS Services đã sử dụng
• Chi phí: $0 (Free Tier)
• Feedback từ chú Ba (người dùng thực)
• Bài học rút ra
```
