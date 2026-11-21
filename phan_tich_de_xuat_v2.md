# 🔍 Phân Tích Đề Xuất Sửa Đổi – SecureTable v2 (đã cập nhật theo góp ý nhóm)

> **Phân tích lần đầu:** 05/11/2026 · **Cập nhật:** 21/11/2026
> **Đầu vào:** Đề xuất kiến trúc AWS + Luồng nghiệp vụ (bạn Khang) + Góp ý & câu trả lời của nhóm
> **Trạng thái:** ✅ Đã chốt toàn bộ, không còn câu hỏi mở

---

## 🧾 0. Bảng Quyết Định Đã Chốt

| # | Chủ đề | Quyết định của nhóm |
|---|--------|---------------------|
| 1 | Database | ✅ **DynamoDB** (nhà hàng nhỏ, lượng dữ liệu ít) |
| 2 | GuardDuty | ❌ Bỏ |
| 3 | Secrets Manager | ❌ Bỏ (dùng IAM Role thay thế) |
| 4 | KMS | ✅ **Giữ 1 CMK duy nhất cho S3 Backup bucket** |
| 5 | S3 | ✅ Tách thành 3 bucket: Frontend / Assets / Backup |
| 6 | Gửi báo cáo | ✅ **Cách nhanh: EventBridge → (Lambda) → SNS → email dạng plain text** |
| 7 | EventBridge | ✅ **Tính là service chính** → tổng cộng **13 services** |
| 8 | Kiểm kho | ✅ Làm vào **cuối ngày**, số lượng **ước lượng, không cần chính xác 100%** |
| 9 | Vai trò | ✅ **Bỏ Manager**, Admin có toàn quyền → **5 vai trò** |
| 10 | Đóng bill | ✅ **Bàn tự động về "Trống"** |
| 11 | Thống kê | ✅ **Gửi email + có Dashboard web** |
| 12 | Công thức món (recipes) | ✅ **Lưu chung trong `menu_items`** |

---

## ✅ 1. Phần BỎ Dịch Vụ AWS

### 1.1 Bỏ GuardDuty → ✅ Đã chốt
- Tiết kiệm chi phí, đỡ cảnh báo thừa, tập trung bảo mật tầng ứng dụng (WAF, Cognito, Audit Log).
- WAF + Cognito MFA + CloudTrail + Audit Log là đủ cho project quy mô này.

### 1.2 Bỏ Secrets Manager → ✅ Đã chốt
- Lambda gọi DynamoDB qua AWS SDK + **IAM Role**, nên không có mật khẩu hay khóa nào cần cất giữ.
- Secrets Manager chỉ cần khi dùng RDS (username/password) hoặc API key của bên thứ 3, mà project không có trường hợp nào như vậy.

### 1.3 KMS → ✅ GIỮ 1 CMK cho Backup bucket

| Hạng mục | Cách mã hóa |
|----------|-------------|
| DynamoDB | Mã hóa mặc định (AWS owned key), miễn phí |
| S3 Frontend, S3 Assets | SSE-S3 mặc định, miễn phí |
| **S3 Backup** | **SSE-KMS với 1 Customer Managed Key (CMK)**, bật **Key Rotation** |

**Lý do chọn phương án này:**
- Backup chứa audit log và báo cáo tài chính, là dữ liệu nhạy cảm nhất nên đáng dùng CMK.
- Chỉ có 1 key nên chi phí khoảng **\$1/tháng** và config đơn giản.
- Demo được: Key Policy theo nguyên tắc least privilege, Key Rotation, và CloudTrail ghi lại mọi lần dùng key.

> [!WARNING]
> **Key Policy chỉ cho phép:** Lambda Role của Finance/Report (để ghi backup) và IAM user Admin. Phải test kỹ: nếu Lambda Role thiếu quyền `kms:GenerateDataKey` thì ghi file vào backup sẽ báo lỗi `AccessDenied`.

---

## 🆕 2. Phần THÊM Dịch Vụ AWS

### 2.1 Vì sao chọn DynamoDB (nhà hàng nhỏ)

| Tiêu chí | DynamoDB ✅ | RDS (MySQL/Postgres) |
|----------|-------------|----------------------|
| Lượng dữ liệu nhà hàng nhỏ | Khoảng 100–300 bill/ngày, dưới 1GB/năm → rất dư | Dư, nhưng phải chạy server 24/7 |
| Free Tier | **25GB, miễn phí vĩnh viễn** | 750h/tháng, **chỉ 12 tháng** |
| Quản lý server | Serverless, không cần quản lý | Phải lo instance, VPC, backup |
| Credentials | **IAM Role**, không cần mật khẩu | Cần username/password → lại phải dùng Secrets Manager |
| Kết nối Lambda | Gọi trực tiếp bằng SDK | Lambda phải nằm trong VPC → cold start chậm hơn |
| Mã hóa at rest | Bật sẵn, miễn phí | Phải tự bật |
| Hạn chế | Không có JOIN, phần tổng hợp báo cáo phải làm trong Lambda | Có SQL đầy đủ |

> [!NOTE]
> Với quy mô nhà hàng nhỏ, việc không có JOIN không thành vấn đề: báo cáo cuối ngày chỉ cần quét vài trăm bản ghi, Lambda xử lý trong chưa tới 1 giây.

### 2.2 Tách S3 thành 3 Buckets → ✅ Đã chốt

| Bucket | Mục đích | Truy cập | Mã hóa | Lifecycle | Public |
|--------|----------|----------|--------|-----------|--------|
| `securetable-frontend` | React SPA | CloudFront (OAC) | SSE-S3 | Giữ luôn | ❌ |
| `securetable-assets` | Ảnh món ăn, logo | CloudFront (OAC) | SSE-S3 | Giữ luôn | ❌ |
| `securetable-backup` | Audit log archive, báo cáo, data export | **Chỉ Lambda Role + Admin** | **SSE-KMS (CMK)** | → Glacier sau 90 ngày | ❌ **TUYỆT ĐỐI KHÔNG** |

**Lý do tách** (AWS Well-Architected, Security Pillar, separation of concerns):
- Quyền truy cập mỗi bucket khác nhau.
- Lifecycle khác nhau: assets cần đọc nhanh, backup thì chuyển xuống Glacier cho rẻ.
- Giảm phạm vi ảnh hưởng: nếu bucket assets bị cấu hình sai thì chỉ lộ ảnh, backup vẫn an toàn.
- Nên bật **Versioning** cho bucket backup để không bị mất do xóa nhầm.

### 2.3 Gửi báo cáo → ✅ CÁCH NHANH (SNS plain text)

```
EventBridge (cron cuối ngày) → Lambda (Report) → SNS → Email Admin (plain text)
                                    │
                                    ├─→ Query DynamoDB, tính các chỉ số
                                    └─→ Lưu bản báo cáo vào S3 Backup (SSE-KMS)
```

| | Đã chọn: SNS plain text | Để sau (tùy chọn): Lambda + SES HTML |
|---|---|---|
| Thời gian setup | **~1 ngày** | Thêm 1–2 ngày |
| Hiển thị | Email chữ thường, đủ thông tin | Email HTML đẹp |
| Setup thêm | Chỉ cần confirm subscription | Phải verify email/domain trên SES |
| Free Tier | 1,000 email/tháng | 62,000 email/tháng |

> [!TIP]
> Lambda vẫn **định dạng nội dung** trước khi đẩy lên SNS (căn cột, xuống dòng) để email plain text dễ đọc. Nếu còn thời gian ở tuần 6–7 thì chỉ cần đổi bước cuối từ SNS sang SES, phần còn lại giữ nguyên.

**Ví dụ email plain text:**
```
[SecureTable] BÁO CÁO NGÀY 21/11/2026
--------------------------------------
Bill đã đóng (tiền > 0):   87
Doanh thu:                 12,450,000đ
Tiền nhập nguyên liệu:     4,200,000đ
Thất thoát (quy ra tiền):  185,000đ
Tiền lời:                  8,065,000đ
--------------------------------------
Top thất thoát: Dầu ăn (-0.8L), Thịt bò (-0.3kg)
Chi tiết: xem Dashboard SecureTable
```

### 2.4 EventBridge → ✅ Thành service chính
- Dùng cho **scheduled rules**: báo cáo cuối ngày, cuối tuần, cuối tháng.
- Miễn phí với scheduled rules, không ảnh hưởng budget.

### 📊 Danh sách 13 AWS Services chính thức

| # | Service | Vai trò | Liên quan ATTT |
|---|---------|---------|:--------------:|
| 1 | CloudFront | HTTPS + CDN cho frontend & assets | ✅ Mã hóa đường truyền |
| 2 | WAF | Tường lửa web, chặn SQLi/XSS, rate limit | ✅ Chặn tấn công |
| 3 | Cognito | Đăng nhập + **MFA bắt buộc** + 5 Groups | ✅ Xác thực, phân quyền |
| 4 | API Gateway | REST API + Cognito Authorizer | ✅ Kiểm soát truy cập |
| 5 | Lambda | Xử lý logic (6 functions) | ✅ Least privilege |
| 6 | DynamoDB | Database (7 bảng) | ✅ Mã hóa at rest |
| 7 | S3 (×3) | Frontend / Assets / Backup | ✅ Tách quyền, Block Public |
| 8 | IAM | Roles + Policies | ✅ Least privilege |
| 9 | KMS | 1 CMK cho Backup bucket | ✅ Quản lý khóa, Key Rotation |
| 10 | CloudTrail | Audit log tầng hạ tầng | ✅ Truy vết |
| 11 | CloudWatch | Dashboard + Alarm | ✅ Giám sát |
| 12 | **EventBridge** | Lịch gửi báo cáo | Tự động hóa |
| 13 | SNS | Gửi email báo cáo + cảnh báo | Thông báo |
| ~~–~~ | ~~GuardDuty~~ | ❌ Bỏ | |
| ~~–~~ | ~~Secrets Manager~~ | ❌ Bỏ | |

---

## 🔄 3. Phân Tích Luồng Nghiệp Vụ

### 3.1 Phần I — Luồng Đặt Món

```mermaid
flowchart TD
    A["Khách vào nhà hàng"] --> B["Lễ tân đặt bàn + mở bill\n(Bàn: Trống → Đang dùng)"]
    B --> D["Phục vụ chọn bàn đang dùng\n+ chọn món"]
    D --> E{"Món đang\n'Có thể phục vụ'?"}
    E -->|Không| G["Không cho đặt (món bị làm mờ)"]
    E -->|Có| F["Gửi request vào Bếp"]
    F --> H{"Bếp xét nguyên liệu thực tế"}
    H -->|Không đủ| J["Bếp bấm 'Từ chối'\n+ BẮT BUỘC chọn NL đã hết"]
    J --> K["NL → 'Đã hết'\nCác request khác dùng NL đó → tự động bị từ chối\nCác món dùng NL đó → 'Không phục vụ'"]
    K --> L["Thông báo cho Phục vụ → báo Khách"]
    H -->|Đủ| I["Bếp chế biến → bấm 'Đã phục vụ'"]
    I --> M["Trừ NL theo công thức\n+ Cộng tiền món vào bill"]
    M --> N["Khách thanh toán → Lễ tân Close bill"]
    N --> O{"Bill > 0đ?"}
    O -->|Có| P["Cộng vào Doanh thu"]
    O -->|Không| Q["Không ghi nhận vào báo cáo"]
    P --> R["Bàn TỰ ĐỘNG về 'Trống'"]
    Q --> R
```

**Điểm mạnh:**
- Kiểm tra 2 lớp: hệ thống tự kiểm tra kho khi đặt món, sau đó bếp kiểm tra thực tế.
- Chỉ trừ kho **sau khi** món đã phục vụ, nên món bị từ chối không cần cộng lại kho.
- Bill 0đ không bị tính vào báo cáo.
- ✅ **Đã chốt:** Close bill thì bàn tự động về "Trống", lễ tân không phải làm tay.

**Còn cần làm rõ:**

| # | Vấn đề | Gợi ý |
|---|--------|-------|
| 1 | Khách gọi thêm món khi bill đang mở | Cho phép tạo request mới gắn vào cùng `bill_id` |
| 2 | Biết phục vụ nào gửi request | Lưu `waiter_id` trong `order_requests` |

### 3.2 Phần II — Quản Lý Kho Nguyên Liệu (kiểm kho CUỐI NGÀY)

```mermaid
flowchart TD
    A["QL kho nhập NL\n(loại, số lượng, đơn giá)"] --> B["Cộng vào tồn kho\n+ ghi giao dịch IMPORT"]
    B --> C["Cộng vào 'Tiền nguyên liệu'"]
    C --> D["SNS: email thông báo nhập kho cho Admin"]

    E["CUỐI NGÀY: QL kho ước lượng\nlượng NL còn lại thực tế"] --> F["Gửi form kiểm kho lên hệ thống"]
    F --> G["Lambda Inventory so sánh:\nTồn kho hệ thống vs Thực tế"]
    G --> H["Thất thoát = Hệ thống − Thực tế\nTiền thất thoát = Thất thoát × Đơn giá"]
    H --> I["Cập nhật tồn kho = số thực tế\n+ ghi giao dịch RECONCILE"]
    I --> J["Đưa vào báo cáo cuối ngày"]
```

**Quy ước đã chốt:**
- ⏰ **Tần suất:** kiểm kho **cuối ngày**, trước giờ EventBridge gửi báo cáo, để báo cáo luôn có số thất thoát của ngày hôm đó.
- 📏 **Đơn vị không cần chính xác 100%:** QL kho được phép **ước lượng**. Ví dụ còn khoảng 3.5 chai dầu 2L thì ghi `7 L` hoặc `3.5 chai`.
  - Mỗi nguyên liệu có 1 **đơn vị chuẩn** (kg, L, cái...) do Admin đặt lúc tạo.
  - Cho nhập **số thập phân** (0.5, 3.5...) và làm tròn tới 1–2 chữ số.
  - Vì là số ước lượng, báo cáo gọi là **"thất thoát ước tính"** chứ không phải con số tuyệt đối.
- 💰 **Đơn giá:** lưu theo **từng lần nhập**. Tiền thất thoát tính theo đơn giá của lần nhập gần nhất (đơn giản, đủ dùng).

> [!NOTE]
> "Con bot" trong đề xuất chính là **Lambda Inventory** (endpoint `POST /inventory/reconcile`), không cần dịch vụ riêng.

### 3.3 Phần III — Báo Cáo Cho Admin (Email + Dashboard)

✅ **Đã chốt: làm cả 2 kênh.**

| Kênh | Cách làm | Khi nào |
|------|----------|---------|
| 📧 **Email** | EventBridge → Lambda Finance → SNS (plain text) | Tự động mỗi ngày/tuần/tháng |
| 📊 **Dashboard web** | Trang Admin gọi `GET /finance/report?period=` | Admin mở xem bất cứ lúc nào |

> [!TIP]
> Email và Dashboard dùng **chung 1 hàm tính toán** trong Lambda Finance. Code 1 lần, dùng cho 2 chỗ, nên số liệu 2 bên luôn khớp nhau.

| Chỉ số | Nguồn dữ liệu (DynamoDB) |
|--------|--------------------------|
| Số bill đã đóng (tiền > 0) | `bills` (status = CLOSED, total > 0) |
| Doanh thu | Tổng `bills.total` |
| Lượng NL nhập + tiền nhập | `inventory_transactions` (type = IMPORT) |
| Lượng NL đã dùng (ước tính) | `inventory_transactions` (type = USAGE) |
| Lượng NL còn lại thực tế | `inventory` (sau khi kiểm kho) |
| Thất thoát + tiền thất thoát | `inventory_transactions` (type = RECONCILE) |
| Chi / Tiền lời | Chi = tiền nhập NL; Lời = Doanh thu − Chi |

### 3.4 Phần IV — Bảo Mật & Phân Quyền (5 vai trò, đã bỏ Manager)

- 🔐 **Mọi tài khoản đều bắt buộc MFA** (Cognito: MFA = Required, dùng TOTP).
- 👤 **Không cho tự đăng ký:** chỉ Admin tạo/sửa tài khoản nhân viên (Cognito `AdminCreateUser`).

| Vai trò | Cognito Group | Được phép | API chính |
|---------|:------------:|-----------|-----------|
| **Admin** | `ADMIN` | **Toàn quyền**: quản lý món + công thức, tạo/sửa tài khoản NV, đọc audit log, xem báo cáo | Tất cả |
| **Lễ tân** | `RECEPTION` | Đặt bàn, mở/đóng bill | `POST /tables/{id}/open`, `POST /bills/{id}/close` |
| **Phục vụ** | `WAITER` | Gửi request món, nhận thông báo bị từ chối. **Không** hủy được request đã gửi bếp | `POST /order-requests`, `GET /order-requests?waiter=me` |
| **Bếp** | `KITCHEN` | Bấm "Đã phục vụ", hoặc từ chối (**bắt buộc** chọn NL đã hết) | `PATCH /order-requests/{id}/served`, `PATCH /order-requests/{id}/reject` |
| **QL kho** | `INVENTORY` | Đọc/ghi thông tin kho: nhập kho, kiểm kho, đơn giá | `GET/POST /inventory`, `POST /inventory/reconcile` |

> [!IMPORTANT]
> **Demo bảo mật mạnh nhất từ bảng này:** dùng token của `WAITER` gọi `PATCH /order-requests/{id}/reject` hoặc `GET /audit-logs` → nhận **403 Forbidden**. Đây là phần chống Broken Access Control (OWASP #1) để Bạn 4 pentest.

---

## 🔄 4. So Sánh vs Plan Cũ

| Khía cạnh | Plan cũ | Bản v2 (đã chốt) |
|-----------|---------|------------------|
| Trọng tâm | 6 module dàn trải | **Kho nguyên liệu + Luồng đặt món + Bảo mật** |
| Quản lý nhân viên | Ca làm, lương | ❌ Bỏ, chỉ giữ tài khoản + đăng nhập + audit log |
| Vai trò | 4 (Owner, Manager, Staff, Kitchen) | **5** (Admin, Lễ tân, Phục vụ, Bếp, QL kho) |
| MFA | Chỉ Owner/Manager | **Bắt buộc cho tất cả** |
| Kho | CRUD + cảnh báo | **Công thức món + tự trừ kho + kiểm kho cuối ngày + thất thoát** |
| Báo cáo | Dashboard Chart.js | **Dashboard + Email tự động (EventBridge + SNS)** |
| AWS Services | 12 (có GuardDuty, Secrets Manager) | **13** (thêm EventBridge, SNS; bỏ GuardDuty, Secrets Manager) |
| DynamoDB | 5 bảng | **7 bảng** |
| S3 | 1 bucket | **3 bucket** |

---

## 💬 5. Ghi Chú Bạn Khang

- **Bỏ quản lý ca làm, lương, giờ giấc:** ✅ Đồng ý. Phần này không ảnh hưởng trực tiếp tới thu chi nguyên liệu hay bảo mật, lại tốn thời gian.
- **Giữ lịch sử đăng nhập:** ✅ Ghi vào `audit_logs` (action = `LOGIN` / `LOGIN_FAILED`), đồng thời là dữ liệu cho Security Dashboard.
- **HTML hay text, có dashboard không:** đã chốt **text email + dashboard**.
- **Discount:** không làm, để giữ scope gọn.

---

## 💾 6. Tổng Hợp Các Bảng DynamoDB

### 📊 Tổng cộng: **7 bảng** kết nối DynamoDB

| # | Bảng | Mục đích | PK | SK | Lambda dùng |
|---|------|----------|----|----|-------------|
| 1 | `tables` | Bàn ăn & trạng thái Trống/Đang dùng | `restaurant_id` | `table_id` | Orders |
| 2 | `menu_items` | Món ăn **+ công thức (embed)** + trạng thái phục vụ | `restaurant_id` | `item_id` | Menu, Orders, Inventory |
| 3 | `bills` | Hóa đơn theo bàn | `restaurant_id` | `bill_id` | Orders, Finance |
| 4 | `order_requests` | Request món: Phục vụ → Bếp | `restaurant_id` | `request_id` | Orders |
| 5 | `inventory` | Tồn kho hiện tại của từng NL | `restaurant_id` | `ingredient_id` | Inventory, Orders |
| 6 | `inventory_transactions` | Lịch sử kho: IMPORT / USAGE / RECONCILE | `restaurant_id` | `date#txn_id` | Inventory, Orders, Finance |
| 7 | `audit_logs` | Nhật ký bảo mật (ai, làm gì, lúc nào) | `restaurant_id` | `timestamp#event_id` | **Tất cả** (ghi) / Audit (đọc) |

**Không cần tạo bảng riêng cho:**
- ❌ `users`: Cognito đã quản lý tài khoản và group.
- ❌ `recipes`: **lưu chung trong `menu_items`** (đã chốt).
- ❌ `daily_finance`: số liệu thu chi **tính ra từ** `bills` + `inventory_transactions`, báo cáo đã gửi thì lưu vào S3 Backup.
- ❌ `inventory_reconciliation`: gộp vào `inventory_transactions` với `type = RECONCILE`.

### Ma trận Lambda ↔ Bảng (R = đọc, W = ghi)

| Lambda | tables | menu_items | bills | order_requests | inventory | inventory_txn | audit_logs |
|--------|:------:|:----------:|:-----:|:--------------:|:---------:|:-------------:|:----------:|
| **Menu** | | RW | | | R | | W |
| **Orders** | RW | RW | RW | RW | RW | W | W |
| **Inventory** | | W | | R | RW | RW | W |
| **Staff** *(chỉ gọi Cognito)* | | | | | | | W |
| **Finance** *(Dashboard + Report)* | | | R | | R | R | W |
| **Audit** | | | | | | | R |

```mermaid
flowchart LR
    subgraph L["⚡ Lambda"]
        LM["Menu"]
        LO["Orders"]
        LI["Inventory"]
        LS["Staff"]
        LF["Finance"]
        LA["Audit"]
    end
    subgraph D["💾 DynamoDB – 7 bảng"]
        T1["tables"]
        T2["menu_items\n(+ công thức)"]
        T3["bills"]
        T4["order_requests"]
        T5["inventory"]
        T6["inventory_transactions"]
        T7["audit_logs"]
    end
    LM --> T2
    LO --> T1 & T2 & T3 & T4 & T5 & T6
    LI --> T2 & T4 & T5 & T6
    LF --> T3 & T5 & T6
    LS -.-> COG["Cognito"]
    LA --> T7
    L -.ghi log.-> T7
```

### Schema chi tiết

```
📋 1. tables
├── PK: restaurant_id     SK: table_id (TABLE#05)
├── name: "Bàn 5"
├── status: EMPTY | OCCUPIED
├── current_bill_id: "BILL#2026-11-21#012" | null
└── updated_at

📋 2. menu_items  (công thức lưu CHUNG)
├── PK: restaurant_id     SK: item_id (MENU#pho-bo)
├── name: "Phở Bò Tái"
├── category: MAIN | APPETIZER | DESSERT | DRINK
├── price: 55000
├── image_key: "food/pho-bo.jpg"          (S3 Assets)
├── availability: AVAILABLE | UNAVAILABLE  (tự cập nhật theo kho)
├── recipe: [                              ← công thức embed
│     { ingredient_id: "INV#thit-bo",   qty: 0.15, unit: "kg" },
│     { ingredient_id: "INV#banh-pho",  qty: 0.2,  unit: "kg" },
│     { ingredient_id: "INV#hanh-la",   qty: 0.02, unit: "kg" }
│   ]
└── updated_by, updated_at

📋 3. bills
├── PK: restaurant_id     SK: bill_id (BILL#2026-11-21#012)
├── table_id: "TABLE#05"
├── status: OPEN | CLOSED
├── items: [{ request_id, item_id, name, price }]  (chỉ món đã phục vụ)
├── total: 205000
├── opened_by, closed_by   (lễ tân)
└── opened_at, closed_at

📋 4. order_requests
├── PK: restaurant_id     SK: request_id (REQ#2026-11-21#0045)
├── bill_id, table_id
├── item_id, quantity
├── status: PENDING | SERVED | REJECTED
├── waiter_id
├── reject_reason: { ingredient_id: "INV#thit-bo" } | null
├── handled_by (bếp)
└── created_at, updated_at
    🔎 GSI: status-index (để màn hình Bếp lấy các request PENDING)

📋 5. inventory
├── PK: restaurant_id     SK: ingredient_id (INV#thit-bo)
├── name: "Thịt bò"
├── unit: "kg"            (đơn vị chuẩn, cho phép số thập phân)
├── current_qty: 15.5
├── status: IN_STOCK | OUT_OF_STOCK
├── last_unit_price: 250000
└── last_reconciled_at

📋 6. inventory_transactions
├── PK: restaurant_id     SK: date#txn_id (2026-11-21#TXN0031)
├── ingredient_id
├── type: IMPORT | USAGE | RECONCILE
├── qty_change: +10 | -0.15 | -0.3
├── unit_price: 250000     (IMPORT)
├── system_qty, actual_qty (RECONCILE → tính thất thoát)
├── ref_id: request_id     (USAGE)
└── created_by, created_at

📋 7. audit_logs
├── PK: restaurant_id     SK: timestamp#event_id
├── actor: { user_id, username, role, ip }
├── action: LOGIN | LOGIN_FAILED | OPEN_TABLE | CLOSE_BILL | REJECT_REQUEST
│          | IMPORT_STOCK | RECONCILE | UPDATE_MENU | CREATE_USER | ...
├── resource: { type, id }
├── change: { old, new }
└── result: SUCCESS | DENIED
```

> [!NOTE]
> **Luồng tự trừ kho:** Bếp bấm "Đã phục vụ" → Lambda Orders đọc `menu_items.recipe` → trừ từng NL trong `inventory` → ghi `inventory_transactions` (USAGE) → nếu NL nào không còn đủ cho 1 phần → set các món dùng NL đó thành `UNAVAILABLE`.

---

## 👥 7. Tác Động Đến Phân Chia Công Việc

| Bạn | Thay đổi | Mức tải |
|-----|----------|:-------:|
| **Bạn 1 – Backend** | Luồng order request + từ chối dây chuyền (cascade reject), tự trừ kho theo recipe, kiểm kho/thất thoát, hàm tính báo cáo dùng chung cho Email + Dashboard | 🔴 **Tăng nhiều** |
| **Bạn 2 – Frontend + Infra** | Tạo 7 bảng DynamoDB + 3 bucket S3. UI: Sơ đồ bàn (Lễ tân), Order Request (Phục vụ), Kitchen Display + nút Từ chối, Form nhập kho/kiểm kho, Quản lý món + công thức, Dashboard báo cáo, Security Dashboard | 🟡 Tăng |
| **Bạn 3 – Cloud Security** | Bớt GuardDuty + Secrets Manager. Thêm: 5 Cognito Groups + MFA bắt buộc, **1 CMK + Key Policy**, **EventBridge rules**, **SNS topic** | 🟢 Vừa |
| **Bạn 4 – AppSec/Lead** | Giữ nguyên + thêm test phân quyền cho 5 vai trò | 🟢 Vừa |

> [!WARNING]
> **Bạn 1 quá tải.** Gợi ý: **Bạn 3** nhận code **Lambda Finance (Report)** vì nó gắn liền với EventBridge + SNS + KMS mà Bạn 3 đang setup. **Bạn 2** có thể nhận **Lambda Menu** (CRUD đơn giản).

---

## ✅ 8. Các Câu Hỏi Đã Chốt

| # | Câu hỏi | Quyết định |
|---|---------|------------|
| Q1 | Vai trò Manager còn giữ không? | **Bỏ Manager, Admin toàn quyền** → 5 vai trò |
| Q3 | Close bill thì bàn tự về "Trống"? | **Có, tự động** |
| Q6 | Thống kê: Web hay Email? | **Cả Email + Dashboard** |
| Q8 | EventBridge có tính là service riêng? | **Có, là service chính** → 13 services |
| Q9 | Recipes để riêng hay chung `menu_items`? | **Để chung** trong `menu_items` |

> [!NOTE]
> Các câu hỏi còn lại (Q2, Q4, Q5, Q7) **nhóm đã quyết định bỏ**. Hệ thống làm theo đúng luồng nghiệp vụ gốc của bạn Khang, không thêm tính năng ngoài phạm vi.

---

## 🎯 Tổng Kết

- **Kiến trúc chốt:** 13 AWS services · 7 bảng DynamoDB · 3 bucket S3 · 1 CMK · 6 Lambda · 5 vai trò, tất cả bắt buộc MFA.
- **Điểm nhấn demo:** tự trừ kho theo công thức, phát hiện thất thoát cuối ngày, email báo cáo tự động, chặn sai quyền (403), WAF chặn tấn công (pentest trước/sau).
- **Bước tiếp theo:** cập nhật `restaurant_management_plan.md` + `phan_chia_cap_nhat.md` theo bản v2.
