# SecureTable – Đặc tả API (Backend)

> Bản nháp 3 · cập nhật 10/11/2026
> Phạm vi: các endpoint do **API Gateway (REST) + Lambda** cung cấp.
> Các điểm mở ở bản 1 và bản 2 đã được nhóm chốt, xem mục 10.

---

## 1. Tổng quan

- **Kiến trúc liên quan:** CloudFront (giao diện từ S3) · Cognito (đăng nhập, MFA) · API Gateway REST + WAF · Lambda · DynamoDB · S3 (ảnh món) · EventBridge Scheduler + SNS (báo cáo cuối ngày, sao lưu hằng tuần).
- **6 Lambda function:** `menu` (món, loại món), `orders` (bàn, bill, bếp, thông báo), `inventory`, `finance`, `audit`, `report` (chạy theo lịch, không có endpoint).
- **Cập nhật màn hình:** polling, không dùng WebSocket.
- **Tài khoản:** admin tạo thủ công trong Cognito, không có endpoint quản lý user. Tắt tự đăng ký. MFA bắt buộc với mọi tài khoản.
- **Đăng nhập, MFA:** frontend làm việc trực tiếp với Cognito, backend không có endpoint đăng nhập. Admin đọc lịch sử đăng nhập qua CloudTrail (xem mục 10).
- **Hóa đơn:** dạng JSON hoặc văn bản thuần, không tạo PDF.
- **Không có:** discount, phương thức thanh toán.
- **Sao lưu:** EventBridge Scheduler xuất DynamoDB sang S3 hằng tuần (cần PITR đang bật), giữ vài bản gần nhất, không có endpoint.

---

## 2. Role

Role lấy từ **group của Cognito** trong JWT. **ADMIN luôn được phép mọi endpoint.** ADMIN cũng là người quản lý AWS console (tạo tài khoản Cognito, đọc log CloudTrail).

| Group | Vai trò | Quyền chính |
|---|---|---|
| `ADMIN` | Quản trị | Toàn quyền; quản lý món, loại món, công thức, danh mục nguyên liệu, bàn; đọc audit log, báo cáo |
| `RECEPTION` | Lễ tân | Xếp bàn, mở và đóng bill (kể cả đóng bill kèm cờ "không trả tiền") |
| `WAITER` | Phục vụ | Đặt món vào bill, xem thông báo món bị từ chối hoặc đã phục vụ; **không hủy món đã gửi bếp** |
| `KITCHEN` | Bếp | Xem hàng đợi, nhấn "Đã phục vụ", từ chối món do hết nguyên liệu (bắt buộc chọn nguyên liệu hết) hoặc hủy món theo yêu cầu khách (chỉ khi món chưa phục vụ) |
| `INVENTORY` | Quản lý kho | Nhập kho, kiểm kê, đọc và ghi tồn kho, giá nhập. **Không tạo nguyên liệu mới** |

---

## 3. Quy ước chung

- **Base path:** `/v1`.
- **Xác thực:** header `Authorization: Bearer <JWT Cognito>`. Role và định danh người dùng chỉ lấy từ token, **không nhận từ body hoặc query**.
- **Dữ liệu:** JSON UTF-8. Tiền là số nguyên VND. Số lượng nguyên liệu theo đơn vị gốc (tối đa 3 chữ số thập phân). Thời gian ISO 8601. **Ngày kinh doanh là ngày dương lịch theo giờ Việt Nam** (quán đóng cửa khoảng 19:00).
- **Idempotency:** header `Idempotency-Key` bắt buộc với các thao tác ảnh hưởng tiền hoặc kho: đặt món, `serve`, `reject`, `close`, `receipts`, `counts`. Gửi lại cùng key không tạo bản ghi mới.
- **Phân trang:** `limit` (mặc định 50, tối đa 200) và `cursor`.
- **Giới hạn:** payload tối đa 10 KB; từ chối trường lạ; kiểm kiểu, độ dài, định dạng mọi đầu vào. Báo cáo và lịch sử xem tối đa 31 ngày mỗi lần.
- **Audit:** ghi mọi thao tác ghi dữ liệu (ai, làm gì, trên cái gì, kết quả), việc ADMIN xem báo cáo tài chính, và các lần bị từ chối quyền ở tầng Lambda. Kể cả khi **bếp ghi dữ liệu vào kho**. Không ghi đăng nhập (xem CloudTrail). Giữ 12 tháng.
- **Polling khuyến nghị:** `GET /kitchen/queue` 3-5 giây; `GET /alerts` và `GET /tables` 10-15 giây; tạm dừng khi tab ẩn.
- **Định dạng lỗi:**

```json
{ "error": { "code": "DISH_UNAVAILABLE", "message": "…", "details": {} } }
```

---

## 4. Endpoint

### 4.1 Function `menu`

| Endpoint | Role | Mô tả |
|---|---|---|
| `GET /categories` | WAITER, KITCHEN | Danh sách loại món |
| `POST /categories` | ADMIN | Thêm loại món: `{name}` |
| `PUT /categories/{categoryId}` | ADMIN | Đổi tên loại món |
| `DELETE /categories/{categoryId}` | ADMIN | Xóa loại món. `409 CATEGORY_IN_USE` nếu còn món thuộc loại này |
| `GET /menu?category_id=` | WAITER, KITCHEN | Danh sách món: `id`, `name`, `category_id`, `price`, `image_url` (link ngắn hạn), `availability` (`AVAILABLE` hoặc `UNAVAILABLE`), `max_portions` (số phần đặt được lúc này, tối đa 10, để giao diện giới hạn nút tăng giảm). `availability` và `max_portions` tính lúc đọc từ công thức, tồn kho và lượng đang giữ chỗ. `missing_ingredients` chỉ hiện cho KITCHEN và ADMIN |
| `GET /menu/{dishId}` | WAITER, KITCHEN | Chi tiết món. Công thức (`recipe`) chỉ hiện cho KITCHEN và ADMIN |
| `POST /menu` | ADMIN | Tạo món: `name`, `category_id`, `price`, `description?`, `image_key?`, `recipe[{ingredient_id, qty}]` (qty theo đơn vị gốc; nguyên liệu phải có trong danh mục) |
| `PUT /menu/{dishId}` | ADMIN | Sửa món và công thức. **Không ảnh hưởng** các phần đã đặt (đã lưu bản sao giá và công thức) |
| `DELETE /menu/{dishId}` | ADMIN | Xóa món. Bill cũ không bị ảnh hưởng vì đã lưu bản sao |
| `POST /menu/{dishId}/image-upload-url` | ADMIN | Body `{content_type, size}` → `{upload_url, image_key, expires_in}`. Chỉ nhận `image/jpeg`, `png`, `webp` và giới hạn dung lượng |

### 4.2 Function `orders`

#### Bàn

| Endpoint | Role | Mô tả |
|---|---|---|
| `GET /tables` | RECEPTION, WAITER | `[{table_id, name, status (FREE/OCCUPIED), bill_id?, flags{has_rejected, has_served}}]` |
| `POST /tables` | ADMIN | Tạo bàn (MVP có thể nạp sẵn bằng script) |
| `PUT /tables/{tableId}` | ADMIN | Sửa bàn |
| `DELETE /tables/{tableId}` | ADMIN | Xóa bàn. `409 STATE_CONFLICT` nếu bàn đang `OCCUPIED` |

#### Bill

| Endpoint | Role | Mô tả |
|---|---|---|
| `POST /bills` | RECEPTION | Body `{table_id, guest_count?}`. Mở bill, bàn thành `OCCUPIED`. `409 TABLE_NOT_FREE` nếu bàn không trống |
| `GET /bills?status=OPEN` | RECEPTION, WAITER | Các bill đang mở (chính là các bàn đang có bill) |
| `GET /bills?status=CLOSED&from=&to=` | RECEPTION (chỉ hôm nay), ADMIN | Bill đã đóng, kèm kết quả (`PAID`, `UNPAID`, `EMPTY`) |
| `GET /bills/{billId}` | RECEPTION, WAITER | Danh sách phần (món) và trạng thái từng phần, gom theo `line_id`; tổng tiền = tổng giá các phần **`SERVED`**. `?format=text` trả hóa đơn dạng văn bản thuần (`text/plain`) để in |
| `POST /bills/{billId}/close` | RECEPTION | Body `{unpaid?: boolean, note?}`. Chặn `409 PENDING_ITEMS` nếu còn phần `ORDERED`. Xem quy tắc bên dưới |

**`close`:**
- Tổng > 0 và không có cờ `unpaid`: kết quả `PAID`. Một transaction ghi doanh thu, đóng bill, bàn về `FREE`.
- Tổng > 0 và `unpaid = true` (khách bỏ về chưa trả tiền): kết quả `UNPAID`, **bắt buộc `note`**. Đóng bill, giải phóng bàn, **không ghi doanh thu**; ghi một dòng `UNPAID_BILL` (kèm giá trị) vào sổ cái và audit.
- Tổng = 0 (bill rỗng): kết quả `EMPTY`. Đóng bill, giải phóng bàn, không tính vào doanh thu và số bill; ghi audit `CLOSE_EMPTY_BILL` và cộng vào bộ đếm bill rỗng của ngày.

#### Món trong bill

| Endpoint | Role | Mô tả |
|---|---|---|
| `POST /bills/{billId}/items` | WAITER | Body `{items:[{dish_id, qty, note?}]}`. `qty` là số nguyên 1-10 (giao diện mặc định 1, bấm tăng giảm); **tổng không quá 10 phần mỗi request**. Bill phải `OPEN`. Server **tách mỗi phần thành một món riêng**, các phần cùng một dòng có chung `line_id`. Kiểm tra và **giữ chỗ nguyên liệu cho tất cả các phần** trong cùng một thao tác ghi có điều kiện. `409 DISH_UNAVAILABLE` kèm nguyên liệu thiếu và `max_portions`. Các phần vào hàng đợi bếp. **Không có endpoint hủy món cho WAITER** |

#### Bếp

| Endpoint | Role | Mô tả |
|---|---|---|
| `GET /kitchen/queue` | KITCHEN | Các phần `ORDERED`, cũ nhất trước, kèm bàn và ghi chú. Mỗi phần là một yêu cầu riêng. Danh sách nhỏ nên trả đủ mỗi lần; dùng ETag để trả 304 khi không có gì mới |
| `POST /bills/{billId}/items/{itemId}/serve` | KITCHEN | Một transaction: phần thành `SERVED`, trừ tồn và giảm lượng giữ chỗ theo công thức đã lưu, ghi lịch sử kho, cập nhật bill |
| `POST /bills/{billId}/items/{itemId}/reject` | KITCHEN | Từ chối hoặc hủy một phần. Body `{reason, out_ingredient_ids?, note?}`, xem bên dưới |

**`reject`:** phần thành `REJECTED` kèm `reason`, nhả lượng giữ chỗ, sinh thông báo cho phục vụ. Chỉ thực hiện được khi phần còn `ORDERED`. Mỗi phần là một yêu cầu riêng nên nếu giữa chừng hết nguyên liệu thì các phần đã phục vụ vẫn tính tiền, các phần còn lại bị từ chối.

- `reason = INGREDIENT_OUT`: bắt buộc `out_ingredient_ids` (ít nhất 1, thuộc công thức của phần). Với mỗi nguyên liệu: **tồn được đặt về 0**, lượng tồn theo sổ trước đó được **ghi vào thất thoát** (quy ra tiền theo giá nhập gần nhất, lý do `KITCHEN_OUT`), và **ghi audit `INGREDIENT_MARKED_OUT`** (người đổi là bếp, tồn trước và sau, thất thoát). Tự từ chối các phần `ORDERED` khác dùng nguyên liệu đó. "Hết" nghĩa là tồn bằng 0; hết hết khi nhập kho hoặc kiểm kê ghi nhận lớn hơn 0.
- `reason = CUSTOMER_REQUEST`: khách yêu cầu hủy phần chưa làm. Không đổi tồn kho, không từ chối phần khác. Ghi audit, và được đếm trong báo cáo cuối ngày.

#### Thông báo cho phục vụ

| Endpoint | Role | Mô tả |
|---|---|---|
| `GET /alerts?since=` | WAITER | Hai loại: `ITEM_REJECTED` (kèm `reason`, bắt buộc `ack`, chưa ack thì còn hiện) và `ITEM_SERVED` (chỉ để biết, tự ẩn sau 10 phút hoặc khi `ack`). Mọi WAITER thấy chung; giao diện có thể gom theo `line_id` |
| `POST /bills/{billId}/items/{itemId}/ack` | WAITER | Xác nhận đã biết, dùng chung cho hai loại |

> Gợi ý triển khai: mỗi thông báo là một mục riêng trong bảng `orders` (tạo cùng transaction với `serve` hoặc `reject`, xóa khi `ack`), nên mỗi lần poll chỉ đọc vài dòng. Có thể gộp cờ thông báo vào `GET /tables` để màn hình phục vụ chỉ cần một request mỗi chu kỳ.

### 4.3 Function `inventory`

| Endpoint | Role | Mô tả |
|---|---|---|
| `GET /ingredients` | INVENTORY | Tồn, đơn vị gốc, quy cách, lượng giữ chỗ, ngưỡng tối thiểu, giá nhập gần nhất, trạng thái (`IN_STOCK`, `LOW`, `OUT` khi tồn bằng 0) |
| `POST /ingredients` | ADMIN | Tạo nguyên liệu: `name`, `base_unit`, `pack_units[{name, factor}]` (ví dụ chai 2 lít: factor 2), `min_threshold`. Nguyên liệu phải có trong danh mục trước khi nhập kho hoặc đưa vào công thức |
| `PUT /ingredients/{id}` | ADMIN | Sửa tên, ngưỡng, quy cách. Không cho đổi đơn vị gốc khi đang dùng trong công thức. Không có endpoint xóa nguyên liệu (nguyên liệu không dùng thì bỏ khỏi công thức) |
| `POST /inventory/receipts` | INVENTORY | Nhập kho: `{note?, items:[{ingredient_id, qty, unit, unit_price}]}`. **Giá nhập ghi theo từng lần nhập** (giá lên xuống), và trở thành giá nhập gần nhất của nguyên liệu. Một transaction: tăng tồn, ghi chi nguyên liệu, ghi audit; gửi mail báo admin qua SNS. Tối đa 25 dòng mỗi lần |
| `GET /inventory/receipts?from=&to=` | INVENTORY | Lịch sử phiếu nhập |
| `POST /inventory/counts` | INVENTORY | Kiểm kê (số lượng thực tế có thể là ước lượng): `{items:[{ingredient_id, qty, unit}]}`, tối đa 30 dòng. Hỗ trợ `?dry_run=true` để xem chênh lệch trước khi ghi. Tính lượng theo sổ so với thực tế, thất thoát (lượng và tiền theo giá nhập gần nhất, làm tròn VND), cập nhật tồn thành số thực tế, ghi lịch sử và audit. Nên làm lúc không có đơn |
| `GET /inventory/counts?from=&to=` | INVENTORY | Lịch sử kiểm kê |
| `GET /inventory/movements?ingredient_id=&from=&to=` | INVENTORY | Lịch sử biến động: nhập, dùng theo công thức, điều chỉnh (kiểm kê hoặc bếp báo hết) |

### 4.4 Function `finance`

| Endpoint | Role | Mô tả |
|---|---|---|
| `GET /finance/daily/{date}` | ADMIN | `closed_bills` (đã trả tiền), `unpaid_bills` (số lượng và giá trị), `empty_bills_closed`, `items_cancelled_by_customer`, `revenue` (thu), `ingredient_spend` (chi), `profit` (= thu − chi; âm nghĩa là chưa thu hồi được vốn), `estimated_usage`, `loss` (lượng và tiền, từ kiểm kê và từ bếp báo hết) |
| `GET /finance/summary?from=&to=` | ADMIN | Tổng hợp theo khoảng ngày, kèm số liệu từng ngày (tối đa 31 ngày) |

### 4.5 Function `audit`

| Endpoint | Role | Mô tả |
|---|---|---|
| `GET /audit-logs?from=&to=&actor=&action=&resource=&cursor=` | ADMIN | Chỉ đọc. Lọc theo thời gian, người dùng, hành động, đối tượng |

---

## 5. Máy trạng thái

**Phần món (mỗi phần là một yêu cầu riêng):** `ORDERED` → `SERVED` | `REJECTED` (kèm `reason`: `INGREDIENT_OUT` hoặc `CUSTOMER_REQUEST`)

**Bill:** `OPEN` → `CLOSED` (kèm `outcome`: `PAID`, `UNPAID`, `EMPTY`)

**Bàn:** `FREE` ⇄ `OCCUPIED`

**Nguyên liệu:** `IN_STOCK` / `LOW` (dưới ngưỡng) / `OUT` (tồn bằng 0)

Quy tắc chính:

1. Chỉ đặt món khi bill `OPEN` và món `AVAILABLE`.
2. Món `AVAILABLE` khi mọi nguyên liệu trong công thức đủ cho số phần yêu cầu (**tồn trừ lượng đang giữ chỗ**).
3. Đặt món giữ chỗ nguyên liệu cho từng phần; `serve` trừ tồn thật và giảm giữ chỗ; `reject` nhả giữ chỗ.
4. Chỉ phần `SERVED` được tính tiền.
5. Phục vụ **không** có quyền hủy món. Khách đổi ý sau khi đã chốt món thì khách chịu; riêng phần chưa làm, bếp có thể hủy với lý do `CUSTOMER_REQUEST`.
6. `close` chặn nếu còn phần `ORDERED`. Phần bị bỏ quên có thể được xử lý bằng `serve` hoặc `reject` (kể cả bởi ADMIN).
7. Bếp báo hết nguyên liệu thì tồn đặt về 0 và lượng tồn sổ trước đó là thất thoát.
8. `serve` không bị chặn khi tồn sổ âm (món đã nấu thật); lần kiểm kê tiếp theo sẽ đưa tồn về số thực tế.

---

## 6. Báo cáo cuối ngày (không có endpoint)

EventBridge Scheduler gọi Lambda `report` lúc **22:00 giờ Việt Nam** (quán đóng cửa khoảng 19:00), Lambda gửi mail cho admin qua SNS. Nội dung:

- Số bill đã trả tiền, số bill rỗng bị đóng, số bill không trả tiền (kèm tổng giá trị).
- Số phần bị hủy theo yêu cầu khách.
- Thu (doanh thu), chi (tiền nhập nguyên liệu), thu − chi.
- Lượng nguyên liệu đã dùng (ước tính theo công thức).
- Tồn thực tế theo lần kiểm kê gần nhất. Nếu hôm đó chưa kiểm kê, ghi chú: **"chưa kiểm kê, lần gần nhất ngày X"** (hoặc "chưa từng kiểm kê"), và tồn hiển thị là tồn theo sổ.
- Thất thoát (lượng, quy ra tiền): từ kiểm kê và từ bếp báo hết; đây là số ước lượng.
- Nguyên liệu dưới ngưỡng tối thiểu.

Chỉ gửi bản tóm tắt, không gửi chi tiết từng đơn.

---

## 7. Ví dụ

**Đặt món (3 tô phở và 2 trà đá thành 5 phần riêng):**

```json
POST /v1/bills/B123/items
{ "items": [ { "dish_id": "pho-bo", "qty": 3, "note": "ít hành" },
             { "dish_id": "tra-da", "qty": 2 } ] }

201 Created
{ "items": [ { "item_id": "I1", "line_id": "L1", "dish": "Phở bò", "status": "ORDERED" },
             { "item_id": "I2", "line_id": "L1", "dish": "Phở bò", "status": "ORDERED" },
             { "item_id": "I3", "line_id": "L1", "dish": "Phở bò", "status": "ORDERED" },
             { "item_id": "I4", "line_id": "L2", "dish": "Trà đá", "status": "ORDERED" },
             { "item_id": "I5", "line_id": "L2", "dish": "Trà đá", "status": "ORDERED" } ] }
```

**Bếp từ chối vì hết nguyên liệu:**

```json
POST /v1/bills/B123/items/I2/reject
{ "reason": "INGREDIENT_OUT", "out_ingredient_ids": ["thit-bo"], "note": "thịt bị ôi" }

200 OK
{ "rejected_items": ["I2", "I3"],
  "ingredients_out": [ { "ingredient_id": "thit-bo", "book_before": 3.0,
                         "unit": "kg", "loss_vnd": 540000 } ] }
```

**Bếp hủy phần theo yêu cầu khách:**

```json
POST /v1/bills/B123/items/I3/reject
{ "reason": "CUSTOMER_REQUEST", "note": "khách đổi món" }

200 OK
{ "rejected_items": ["I3"] }
```

**Đóng bill, khách bỏ về chưa trả tiền:**

```json
POST /v1/bills/B123/close
{ "unpaid": true, "note": "khách bỏ về" }

200 OK
{ "bill_id": "B123", "outcome": "UNPAID", "total": 205000 }
```

**Kiểm kê (ước lượng, có quy đổi đơn vị):**

```json
POST /v1/inventory/counts
{ "items": [ { "ingredient_id": "dau-an", "qty": 3.5, "unit": "chai" } ] }

200 OK
{ "items": [ { "ingredient_id": "dau-an", "book": 8.0, "actual": 7.0,
               "unit": "l", "diff": -1.0, "loss_vnd": 45000 } ] }
```

---

## 8. Mã lỗi

| HTTP | Mã | Khi nào |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Dữ liệu sai kiểu, độ dài, định dạng, trường lạ, số phần ngoài 1-10 |
| 401 | `UNAUTHORIZED` | Thiếu hoặc sai token |
| 403 | `FORBIDDEN` | Sai role |
| 404 | `NOT_FOUND` | Không tìm thấy đối tượng |
| 409 | `TABLE_NOT_FREE` | Bàn đang dùng |
| 409 | `DISH_UNAVAILABLE` | Món không phục vụ đủ số phần (kèm nguyên liệu thiếu và `max_portions`) |
| 409 | `PENDING_ITEMS` | Đóng bill khi còn phần chưa xử lý |
| 409 | `CATEGORY_IN_USE` | Xóa loại món còn món đang dùng |
| 409 | `STATE_CONFLICT` | Chuyển trạng thái không hợp lệ (ví dụ hủy phần đã phục vụ) hoặc dữ liệu đã bị người khác đổi |
| 413 | `PAYLOAD_TOO_LARGE` | Vượt 10 KB |
| 429 | `RATE_LIMITED` | Quá giới hạn request |

---

## 9. Ma trận quyền

ADMIN luôn được phép nên không liệt kê.

| Nhóm endpoint | RECEPTION | WAITER | KITCHEN | INVENTORY |
|---|:-:|:-:|:-:|:-:|
| `GET /categories` | | ✓ | ✓ | |
| `GET /menu`, `GET /menu/{id}` | | ✓ | ✓ | |
| Sửa loại món, menu, công thức, ảnh | | | | |
| Tạo, sửa nguyên liệu; tạo, sửa, xóa bàn | | | | |
| `GET /tables` | ✓ | ✓ | | |
| `POST /bills`, `close` | ✓ | | | |
| `GET /bills` (OPEN) | ✓ | ✓ | | |
| `GET /bills` (CLOSED) | ✓ (hôm nay) | | | |
| Đặt món (`POST …/items`) | | ✓ | | |
| `GET /kitchen/queue`, `serve`, `reject` | | | ✓ | |
| `GET /alerts`, `ack` | | ✓ | | |
| `GET /ingredients`, nhập kho, kiểm kê, lịch sử kho | | | | ✓ |
| `GET /finance/*`, `GET /audit-logs` | | | | |

---

## 10. Các điểm đã chốt và còn mở

**Đã chốt (10/11/2026):**

1. Giữ chỗ nguyên liệu khi đặt món; mỗi phần là một yêu cầu riêng trong bếp.
2. Không có hủy món bởi phục vụ hay admin. Khách đổi ý giữa chừng thì khách chịu; bếp chỉ hủy được phần chưa làm với lý do khách yêu cầu.
3. Không đóng bill khi còn phần chưa phục vụ.
4. Ghi lại số bill rỗng bị đóng.
5. Bếp đánh dấu nguyên liệu hết: tồn về 0, lượng tồn sổ ghi vào thất thoát, ghi audit.
6. Admin tạo nguyên liệu mới; admin tự quản lý loại món và công thức.
7. Báo cáo chỉ gồm thu, chi và thu − chi. Âm nghĩa là chưa thu hồi được vốn.
8. Không làm discount, không làm phương thức thanh toán.
9. Không có lịch sử đăng nhập trong ứng dụng; admin đọc qua CloudTrail.
10. Không có ngưỡng cảnh báo hay so sánh tuần cho kiểm kê; admin tự so sánh.
11. Hóa đơn dạng JSON hoặc văn bản; không PDF.
12. Cho đóng bill kèm cờ "không trả tiền", không tính doanh thu, có ghi chú bắt buộc và đưa vào báo cáo.
13. Xóa món, xóa bàn thay vì ẩn.
14. Báo cáo 22:00 giờ Việt Nam; sao lưu DynamoDB sang S3 hằng tuần.

**Còn mở:**

- **Đọc lịch sử đăng nhập:** các lần đăng nhập vào Cognito được ghi trong CloudTrail (`InitiateAuth`, lỗi đăng nhập có mã lỗi như `NotAuthorizedException`), nhưng log chỉ chứa mã người dùng (`sub`), không có tên đăng nhập, nên cần một bảng đối chiếu `sub` với tên. CloudTrail phải đẩy log sang CloudWatch Logs nếu muốn truy vấn bằng Logs Insights.
- **Ghi thay đổi item DynamoDB bằng CloudTrail:** mặc định CloudTrail **không** ghi thao tác ở mức item (data events). Có thể bật có chọn lọc cho bảng `audit_logs` (có phí nhỏ). Chưa quyết định.
- Trang quản trị trong ứng dụng chỉ còn **xem audit log** (`GET /audit-logs`).

---

## 11. Ghi chú triển khai

- Function `orders` cần **quyền ghi hẹp vào bảng kho** (tăng giảm lượng giữ chỗ, trừ tồn khi `serve`, đặt tồn về 0 khi `reject` vì hết nguyên liệu), vì các thao tác này nằm trong cùng một transaction với việc đổi trạng thái phần món. Giới hạn bằng điều kiện IAM trên thuộc tính được phép sửa, và ghi mọi thay đổi vào lịch sử kho và audit.
- Mỗi phần món lưu **bản sao giá và công thức** tại thời điểm đặt, nên đổi hoặc xóa món không làm sai bill cũ.
- Đặt món tách thành các phần riêng; giới hạn 10 phần mỗi request để transaction không vượt giới hạn 100 mục của DynamoDB.
- Từ chối hàng loạt khi nguyên liệu hết cần xử lý theo lô và có tính idempotent (chạy lại không làm sai trạng thái).
