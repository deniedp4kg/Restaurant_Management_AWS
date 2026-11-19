# SecureTable Frontend & Security Defense Dashboard (Thành viên 2)

Giao diện website nhà hàng tầm trung (**Nhà Hàng Bếp Việt Chú Ba — VI / EN**), **Cổng nhân viên POS** và **Trung Tâm Phòng Thủ An Ninh & Chống Hacker** (Security Dashboard), tuân thủ đặc tả `backend_folder/securetable-api.md`, `backend-config/rbac_decorator.py` và hạ tầng Terraform AWS của Thành viên 3.

## 1. Cấu trúc đường dẫn ứng dụng
- `#/` — Trang chủ khách hàng (Hero không gian quán, Câu chuyện, Món đặc trưng, Thư viện không gian, Thông tin ghé quán; song ngữ `VI / EN`)
- `#/menu` — Thực đơn phân loại 4 nhóm (Khai vị, Món chính, Đồ uống, Tráng miệng) kèm ảnh & giá VND
- `#/visit` — Cuộn tới thông tin giờ mở cửa, địa chỉ Google Maps, số đặt bàn
- `#/staff` — Cổng Nhân viên (Cognito SRP + MFA bắt buộc) & **Security Dashboard**

## 2. Kết nối AWS sau khi chạy `scripts/deploy_and_test.ps1`
Copy các biến `VITE_*` từ `../backend-config/deployed_env.env` vào `frontend/.env`:

```env
VITE_AWS_REGION=ap-southeast-1
VITE_API_GATEWAY_URL=https://xxxxxxxxxx.execute-api.ap-southeast-1.amazonaws.com/dev
VITE_COGNITO_USER_POOL_ID=ap-southeast-1_xxxxxxxxx
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_CLOUDFRONT_DOMAIN=https://xxxxxxxxxxxxxx.cloudfront.net
```

Hoặc bấm **⚙️ Cấu hình AWS (.env)** trên màn hình đăng nhập `#/staff` để dán trực tiếp nội dung `deployed_env.json` / `deployed_env.env`.

## 3. Chạy ứng dụng

### Cách A: Chạy ngay bản dựng `dist/` bằng Python (Không cần Node.js)
```powershell
cd frontend/dist
python -m http.server 8080
```
Mở `http://localhost:8080` trên trình duyệt.

### Cách B: Phát triển & Build bằng Vite + React (Node.js 20+)
```bash
cd frontend
npm install
npm run dev
```
*(Lưu ý CI: `.github/workflows/devsecops.yml` dùng `npm ci`, nên sau khi chạy `npm install` trên máy có Node.js, hãy commit `frontend/package-lock.json` lên Git).*

### Cách C: Deploy lên S3 + CloudFront
```bash
aws s3 sync frontend/dist s3://<S3_BUCKET_FRONTEND> --delete
aws cloudfront create-invalidation --distribution-id <CLOUDFRONT_DIST_ID> --paths "/*"
```

## 4. Đồng bộ ma trận quyền Backend (`securetable-api.md` §9)
- **ADMIN**: Toàn quyền — Tài chính (`/v1/finance/daily/{date}`, `/v1/finance/summary`), Danh mục/Món/Công thức (`/v1/categories`, `/v1/menu`), Nguyên liệu (`/v1/ingredients`), Bàn (`/v1/tables`), Security Dashboard & Audit Logs (`/v1/audit-logs`).
- **RECEPTION**: `/v1/tables`, `/v1/bills`, `/v1/bills/{id}?format=text`, `/v1/bills/{id}/close` (`PAID`/`UNPAID`/`EMPTY`), xem bill đóng trong ngày (không gọi `/v1/menu`).
- **WAITER**: `/v1/tables`, `/v1/menu`, `/v1/categories`, `/v1/bills/{id}/items` (tối đa 10 phần/lượt, có `Idempotency-Key`), `/v1/alerts` & `/v1/bills/{billId}/items/{itemId}/ack`.
- **KITCHEN**: `/v1/kitchen/queue` (polling 4s, hỗ trợ ETag 304), `/v1/menu` (xem công thức), `serve`, `reject` (`INGREDIENT_OUT` hoặc `CUSTOMER_REQUEST`).
- **INVENTORY**: `/v1/ingredients`, `/v1/inventory/receipts` (tối đa 25 dòng), `/v1/inventory/counts` (`?dry_run=true`, tối đa 30 dòng), `/v1/inventory/movements`.
