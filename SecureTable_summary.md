# SecureTable – Restaurant Inventory Management and QR Self-Ordering System on AWS

**Technical Summary for FCAJ Submission**
**Project:** SecureTable
**Deployment Region:** Asia Pacific (Singapore) – `ap-southeast-1`
**Architecture:** AWS Serverless
**Scope:** Proposal and Workshop summary

## 1. Problem Statement

### 1.1. Background

Many small restaurants still manage ingredient purchases, kitchen orders, table bills, and daily revenue using notebooks, spreadsheets, or separate tools. Although these methods are inexpensive to start with, they make it difficult to maintain consistent information across reception, kitchen, warehouse, and management activities.

In particular, several problems can occur:

- **Inaccurate ingredient inventory:** Stock receipts, consumption during cooking, and actual remaining quantities may not be reconciled promptly.
- **Manual ordering and communication:** Orders passed verbally or through separate channels can be delayed, duplicated, or misunderstood.
- **Limited traceability:** When an ingredient is missing or a purchase record is corrected, identifying the cause and the responsible action is difficult.
- **Inconsistent billing:** Completed, rejected, unpaid, and empty bills need to be distinguished to avoid misleading revenue figures.
- **Time-consuming reporting:** Managers must manually consolidate revenue, purchase costs, and inventory differences at the end of each day or week.
- **Operational and security risks:** Different employees need different access permissions, while application data requires monitoring and recovery mechanisms.

### 1.2. Project Objectives

SecureTable aims to build an integrated restaurant management system for a small restaurant, emphasizing **ingredient traceability**, **QR-based self-ordering**, **consistent billing**, and **automated reporting**.

The project targets the following outcomes:

1. Let customers view the menu and place multiple orders by scanning a fixed QR code at their table.
2. Connect customer orders to the kitchen queue and the corresponding open table bill.
3. Record ingredients purchased, reserved for pending orders, consumed by completed dishes, and adjusted through stocktaking.
4. Support different bill outcomes: `PAID`, `UNPAID`, and `EMPTY`.
5. Allow managers to review financial information and business-level audit records.
6. Automate financial emails and periodic data backups.
7. Apply access control, monitoring, and cost optimization using managed AWS services.

## 2. Proposed Solution

### 2.1. Solution Overview

**SecureTable** is a web-based restaurant management application built with an AWS Serverless architecture. Customers access a public ordering interface without creating an account. Employees log in to role-specific interfaces for reception, kitchen, inventory, and administration.

The solution uses a centralized database and business rules to connect table sessions, orders, ingredient quantities, bill closure, financial records, and audit events. Instead of maintaining a continuously running application server, the backend is executed on demand through AWS Lambda.

### 2.2. AWS Architecture and Service Responsibilities

| Component | AWS Services / Technologies | Responsibilities |
|---|---|---|
| Static frontend | Amazon S3, Amazon CloudFront; HTML, CSS, JavaScript | Deliver customer and staff websites over HTTPS from a private S3 bucket through CloudFront Origin Access Control (OAC). |
| API layer | Amazon API Gateway (REST API) | Expose `/v1/guest/*` and `/v1/staff/*` endpoints and integrate requests with Lambda functions. |
| Business logic | AWS Lambda (Python) | Validate requests, apply restaurant business rules, update inventory, orders, bills, finance, and audit records. |
| Database | Amazon DynamoDB | Store restaurant entities and support conditional writes, transactions, and on-demand access. |
| Staff authentication | Amazon Cognito User Pool | Authenticate staff and assign application groups such as `RECEPTION`, `KITCHEN`, `INVENTORY`, and `ADMIN`. |
| Authorization | Amazon Cognito Authorizer, AWS IAM, Lambda role checks | Validate staff tokens, restrict business operations, and grant each Lambda only necessary AWS permissions. |
| Scheduling and notifications | Amazon EventBridge Scheduler, Amazon SNS | Schedule daily/weekly financial reports and send email notifications. |
| Backup | DynamoDB Point-in-Time Recovery (PITR), DynamoDB Export to S3, Amazon S3 | Export selected business tables for scheduled backups; apply storage lifecycle rules. |
| Monitoring and auditing | Amazon CloudWatch, AWS CloudTrail | Collect logs/metrics, create operational alarms, and review AWS management activity. |
| Edge protection | AWS WAF associated with CloudFront | Add web-request filtering as an additional layer of protection. |

The deployed application uses a single CloudFront distribution with two main routing behaviors: the default behavior serves the S3 frontend, while `/v1/*` forwards API calls to API Gateway without caching dynamic responses. The backend resources are located in the Singapore Region (`ap-southeast-1`).

### 2.3. Backend Modules

The current consolidated architecture organizes the backend into **eight Lambda functions**:

| Lambda function | Main responsibility |
|---|---|
| `SecureTable-GuestServices` | Create guest sessions and retrieve the menu. |
| `SecureTable-Ordering` | Accept customer orders, validate active sessions, and reserve ingredient quantities. |
| `SecureTable-Reception` | Manage tables, open and view bills, calculate receipts, and close bills. |
| `SecureTable-Kitchen` | Retrieve pending orders, complete dishes, and reject dishes with reasons, including out-of-stock handling. |
| `SecureTable-Inventory` | Record purchases, correct recent receipts, and support inventory-related operations. |
| `SecureTable-AdminDashboard` | Provide financial summaries and business audit records. |
| `SecureTable-Report` | Generate daily/weekly financial reports and publish them through SNS. |
| `SecureTable-Backup` | Initiate scheduled DynamoDB exports to S3. |

**Data storage:** The system uses **18 DynamoDB tables** to separate tables/bills, orders/order items, menu and ingredients, receipts and corrections, inventory movements/counts, finance records, audit history, guest sessions, idempotency, pending ingredient references, and notification/report dispatch state. The backup plan selects **13 business tables**, rather than exporting all short-lived supporting tables.

### 2.4. Key Business Rules

- Each restaurant table has a **fixed QR code**. The code can be scanned at any time, but the backend issues a valid guest session only when the table has an open bill.
- Customers can place additional orders while their bill remains open; they cannot cancel confirmed dishes themselves.
- When an order is accepted, the backend checks ingredient availability and **reserves** the quantities required by the dish recipe.
- Kitchen staff can mark dishes `COMPLETED` or `REJECTED`. A completed dish consumes the reserved ingredients and contributes to the bill amount; a rejected dish is not charged.
- If Kitchen confirms that an ingredient is **out of stock**, the system marks it unavailable, handles pending dishes that depend on it, and prevents new orders requiring that ingredient until stock is restored.
- Inventory staff record purchases and corrections, with a restriction on correcting the most recent receipt. Stocktaking compares actual quantities with book quantities and records discrepancies.
- Reception closes bills using the appropriate outcome (`PAID`, `UNPAID`, or `EMPTY`), releases the table, and invalidates guest ordering access to the closed bill.
- The Finance Dashboard distinguishes collected revenue from unpaid amounts; financial estimates are not presented as audited accounting profit.

### 2.5. Security, Reliability, and Cost-Oriented Design

- **Least privilege:** Separate Lambda execution roles and function-specific IAM policies restrict database and service access.
- **Authentication:** Cognito authenticates employees; Guest Session Tokens control QR ordering independently of staff authentication.
- **Authorization:** API Gateway protects staff API methods, while Lambda checks the authenticated user's group for business permissions.
- **Network and frontend security:** HTTPS is used through CloudFront, with a private S3 frontend origin protected by OAC. AWS WAF supplements rather than replaces application authorization.
- **Data consistency:** DynamoDB transactions, conditional writes, and idempotency mechanisms reduce duplicate submissions and inconsistent stock or bill updates.
- **Operational visibility:** CloudWatch provides application logs, metrics, and alarms; business Audit Logs are separate from CloudTrail's AWS account-level management event history.
- **Recovery preparation:** PITR and export-to-S3 backups support data recovery workflows, subject to successful export completion and restoration tests.
- **Cost control:** Serverless processing, DynamoDB on-demand capacity, Lambda configuration tuning, and S3 Lifecycle reduce the need for always-on infrastructure.

## 3. End-to-End Workflow

### 3.1. Staff Login and Role-Based Access

1. A staff member opens the SecureTable website served by CloudFront.
2. The user signs in through Amazon Cognito.
3. The frontend routes the user to their assigned interface (`RECEPTION`, `KITCHEN`, `INVENTORY`, or `ADMIN`).
4. For protected requests, API Gateway validates the Cognito token and the corresponding Lambda checks the user's group before performing business operations.

**Outcome:** Employees use only the application functions permitted for their roles.

### 3.2. Opening a Table and Creating a Guest Session

1. Reception selects a free table and opens its bill.
2. A customer scans the table's static QR code and loads the customer frontend through CloudFront.
3. The frontend calls `POST /v1/guest/sessions` through API Gateway.
4. The GuestServices Lambda verifies the table and its `OPEN` bill in DynamoDB before issuing a Guest Session Token.
5. The customer requests the menu with `GET /v1/guest/menu`.

**Outcome:** The QR code does not independently authorize ordering; the active bill and guest session are checked by the backend.

### 3.3. Ordering, Ingredient Reservation, and Kitchen Processing

1. The customer chooses dishes and sends an order through `POST /v1/guest/orders`.
2. The Ordering Lambda validates the session, dish availability, and required ingredient quantities.
3. DynamoDB stores the order and its items while reserving the corresponding ingredients using consistent write operations.
4. Kitchen views the queue, including table numbers and pending dishes.
5. For `COMPLETED` items, the backend records ingredient consumption and adds the corresponding dish charge to the bill.
6. For `REJECTED` items, the backend records a reason and releases applicable reservations.
7. If an ingredient is marked out of stock, pending dishes that require it are rejected according to the application's business logic, and new orders depending on it are blocked.
8. The customer can refresh order history to view the updated item statuses.

**Illustrative scenario:** Both *Bún bò* (fresh rice noodles and beef) and *Phở* (pho noodles and beef) require beef. If Kitchen confirms that beef is out of stock, an unprocessed dish using beef is affected even if it is a different menu item.

### 3.4. Billing and Table Reuse

1. Reception opens the bill details and reviews completed and rejected items.
2. The system calculates the payable amount from eligible completed dishes; rejected dishes are excluded.
3. Reception closes the bill with the relevant outcome:
   - `PAID`: payment has been received;
   - `UNPAID`: payment is outstanding and can be documented with a note;
   - `EMPTY`: the bill has no chargeable dishes.
4. Pending items are resolved according to the bill-closure rules before finalization.
5. After closure, the table becomes available again and the old guest session cannot submit new orders into the closed bill.

**Outcome:** Table occupancy, customer ordering access, and financial results remain connected to the bill lifecycle.

### 3.5. Inventory Receipt, Correction, and End-of-Day Stocktaking

1. Inventory staff create a purchase receipt, specifying ingredients, quantities, and unit prices.
2. The system increases recorded stock and registers purchase cost and audit information.
3. If needed, the most recent receipt can be corrected with a reason; the adjustment is kept traceable.
4. At the end of operations, staff enter the actual quantities counted in storage.
5. The application compares actual inventory against recorded stock, identifies positive or negative differences, and confirms the stocktaking results.
6. Updated quantities and discrepancy records provide input for inventory monitoring and financial summaries.

**Outcome:** Ingredient records reflect purchases, kitchen consumption, corrections, and stocktaking rather than relying exclusively on manual estimates.

### 3.6. Financial Dashboard and Business Audit

1. The Admin opens the Finance Dashboard to review daily or weekly business summaries.
2. The system distinguishes `PAID`, `UNPAID`, and `EMPTY` bills; only collected payments contribute to cash revenue.
3. Purchase expenses, estimated ingredient consumption costs, and estimated stock losses are reported separately where applicable.
4. The Audit Dashboard allows the administrator to review recorded business operations, such as stock receipts, corrections, kitchen actions, and bill handling.

**Outcome:** Managers can review financial indicators and trace changes made during restaurant operations.

### 3.7. Automated Financial Reports

1. **Amazon EventBridge Scheduler** triggers `SecureTable-Report` at **22:00 daily** and **22:15 on Sundays**, using the `Asia/Ho_Chi_Minh` time zone.
2. Report Lambda reads the relevant DynamoDB records and summarizes bills, revenue, unpaid amounts, purchases, estimated ingredient costs, losses, and stock information.
3. The system determines whether the reporting period meets the required closing conditions. If required stocktaking records are missing, the report can be marked **provisional** rather than finalized.
4. Amazon SNS sends the generated report to the subscribed administrator email address.
5. Report-dispatch records help track deliveries and prevent unintended duplicate sends.

**Outcome:** A restaurant manager can receive daily and weekly summaries without manually exporting application data.

### 3.8. Scheduled Backup, Monitoring, and Recovery Checks

1. EventBridge Scheduler invokes `SecureTable-Backup` at **02:00 on Sundays** (Vietnam time).
2. Backup Lambda requests DynamoDB **Export to S3** for the 13 selected business tables, which require PITR to be enabled.
3. Export jobs run asynchronously; an initiation response does **not** prove the backup has completed. Every job must be checked for `COMPLETED` status and the expected S3 files.
4. An S3 Lifecycle rule is configured to transition older backups to **S3 Glacier Flexible Retrieval after 30 days**.
5. CloudWatch collects function and API operational data and can trigger alerts through SNS; CloudTrail provides AWS management-event history.
6. Recovery procedures must be validated by restoring selected backup data and checking its contents.

**Outcome:** Reporting and backup processes run separately from customer ordering, with monitoring and verification mechanisms for failures.

## 4. Additional (Optional)

### 4.1. Implementation and Workshop Scope

The Workshop documents the deployment and verification process through the following stages:

1. System overview and architecture.
2. Prerequisites and AWS account preparation.
3. Frontend deployment using Amazon S3 and CloudFront.
4. DynamoDB table setup.
5. Authentication and authorization using Cognito and IAM.
6. Lambda backend implementation and API Gateway integration.
7. Automated reporting, data backup, and storage lifecycle.
8. Security hardening and system monitoring.
9. End-to-end testing.
10. Resource cleanup to avoid unnecessary spending.

The implementation is based primarily on the **AWS Management Console**, with a single AWS deployment environment and role separation at the application level.

### 4.2. Known Limitations and Future Improvements

- **Static QR codes are copyable.** A guest session is bound to an active bill but does not prove that the customer is physically present at the table. Further verification or dispute-handling controls may be added.
- **WAF coverage is limited to CloudFront traffic.** Direct requests to an exposed API Gateway endpoint do not pass through the CloudFront Web ACL; server-side authentication and authorization remain essential.
- **Financial values are estimates.** Ingredient consumption costs and losses use available costing information and do not incorporate every operating expense (such as rent, utilities, or staff salaries).
- **Scheduled exports are not instantaneous backups.** Export completion, retention costs, restore testing, and recovery time must be considered.
- **End-of-day inventory requires operational discipline.** Reports may remain provisional if stocktaking is incomplete.
- **Future extensions** may include stronger table-access verification, richer disputes handling, multi-branch support, payment integration, and broader operational analytics.

### 4.3. Source and Documentation

- Source code (Lambda): https://github.com/Akvlol/SecureTable-source-code/
- AWS Pricing Calculator: https://calculator.aws/
- AWS documentation: https://docs.aws.amazon.com/

## 5. Cost

### 5.1. Budget Assumptions

The Proposal estimates monthly costs for a small demo restaurant in **Singapore (`ap-southeast-1`)**, with the following planning assumptions:

| Parameter | Assumption |
|---|---|
| Restaurant | Approximately 10 tables |
| Daily bills | Approximately 20–30 |
| REST API calls | Approximately 40,000 per month |
| Lambda invocations | Approximately 60,000 per month, largely with 256 MB allocated memory |
| DynamoDB storage | Approximately 1 GB |
| Reporting | One daily report and one weekly report |
| Backup | Weekly export of 13 selected business tables |
| CloudFront and WAF | CloudFront Free Plan assumed; WAF cost estimated as included when eligible |

### 5.2. Estimated Monthly Service Costs

| No. | AWS service / category | Estimated USD/month |
|---:|---|---:|
| 1 | Amazon CloudFront and S3 frontend | $0.50 |
| 2 | Amazon API Gateway (REST API) | $0.20 |
| 3 | AWS Lambda | $0.30 |
| 4 | Amazon DynamoDB | $1.00 |
| 5 | Amazon Cognito | $0.00 |
| 6 | Amazon CloudWatch | $1.00 |
| 7 | Amazon EventBridge Scheduler and SNS | $0.10 |
| 8 | AWS WAF (subject to CloudFront Free Plan eligibility) | $0.00 |
| 9 | DynamoDB PITR, export, and S3 backup storage | $2.50 |
| 10 | AWS CloudTrail Event History | $0.00 |
| | **Subtotal – estimated services** | **$5.60** |
| | **Contingency allowance** | **$2.00** |
| | **Total estimated monthly budget** | **$7.60** |

**Important:** These figures are the **planning estimates from the SecureTable Proposal**, not actual AWS invoices or verified live quotations. Actual billing depends on traffic, data volume, Region prices, AWS account eligibility, free usage/credits, CloudFront plan terms, PITR duration, export sizes, log retention, and additional configured features. WAF can incur separate charges if it is not covered by the selected plan. PITR may incur ongoing charges even in months with no export.

The reference 12-month equivalent is **$91.20**, assuming the same usage and estimated monthly budget throughout the year; this is **not** an annual contract or spending commitment.

### 5.3. Cost Optimization Strategy

- **Serverless instead of always-on EC2:** Lambda processes requests only when invoked, reducing idle compute charges.
- **Static hosting:** S3 and CloudFront serve customer/staff pages without a dedicated web server.
- **On-demand database capacity:** DynamoDB is suited to variable, relatively low request volumes in the demo environment.
- **Lambda consolidation and tuning:** Related operations are grouped into eight business-oriented functions, and allocated memory is adjusted based on observed needs.
- **Targeted backups:** Export only 13 business-critical DynamoDB tables instead of all 18 tables, and use S3 Lifecycle for older backup objects.
- **Monitoring and cleanup:** Apply log retention, inspect billing data, configure budget alerts when available, and remove unused resources after the Workshop.

### 5.4. Cost Risks to Monitor

The main costs that could diverge from the estimate are **DynamoDB PITR and exports**, **S3 backup retention and Glacier minimum-storage charges**, **CloudWatch logs and alarms**, **API Gateway traffic**, and **WAF/CloudFront pricing-plan eligibility**. Cost reports should distinguish estimated spending from measured AWS Billing/Cost Explorer totals.
