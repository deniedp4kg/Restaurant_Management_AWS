# Project: SecureTable - Action Plan & Collaboration Roadmap for Member 3 (Cloud Architecture & DevSecOps Lead)

## Architecture
- Architecture Pattern: 100% Serverless Cloud-Native on AWS (S3, CloudFront, API Gateway, Lambda Python, DynamoDB Pay-Per-Request, Cognito User Pools, KMS CMK, AWS WAF v2, CloudWatch, AWS Budgets).
- Defense-in-Depth Security:
  1. Edge: AWS CloudFront OAC + AWS WAF v2 (OWASP Top 10, IP reputation, rate limiting, toggle via `enable_waf`).
  2. Identity: AWS Cognito User Pools + TOTP MFA for managers + SPA OAuth flow.
  3. API & AuthZ: API Gateway HTTP/REST + Cognito User Pools Authorizer + Lambda Layer `rbac_decorator.py` enforcing 6 roles (`ADMIN`, `MANAGER`, `WAITER`, `KITCHEN`, `CASHIER`, `CUSTOMER`).
  4. Data: DynamoDB 5 tables with KMS CMK encryption at rest, PITR, GSI `status_created_at_idx` for <10ms queries.
  5. DevSecOps: 1-click deploy & test (`deploy_and_test.ps1`), 1-click zero-cost teardown & 360° audit (`nuke_and_teardown.ps1`), Git pre-commit hooks, CIS benchmark compliance.

## Feature Inventory
| # | Feature / Requirement | Description | Milestone | Source |
|---|-----------------------|-------------|-----------|--------|
| 1 | R1: 4-Phase Action Plan | Weeks 1-2 (Integration & MVP), Weeks 3-4 (Business wiring & Hardening), Weeks 5-6 (Observability & Load testing), Weeks 7-8 (Rehearsal, Pentest & Graduation) | M1 | ORIGINAL_REQUEST §R1 |
| 2 | R2: Cross-Member Collaboration Matrix | Explicit handoff contracts for Member 1 (Backend), Member 2 (Frontend), Member 4 (AppSec/Lead) with exact parameters, env vars, permissions | M1 | ORIGINAL_REQUEST §R2 |
| 3 | R3: Feasibility & Verification Strategy | Checkable verification criteria, testing procedures, CIS AWS Benchmark, AWS Well-Architected alignment, Free Tier / $10 budget controls | M1 | ORIGINAL_REQUEST §R3 |
| 4 | R4: Outstanding Performance Standards | "Proud Project" evaluation criteria, IaC rollback readiness in 2 mins, zero-cost teardown audit (`nuke_and_teardown.ps1`), 15-min Live Demo scenario | M1 | ORIGINAL_REQUEST §R4 |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Member 3 Action Plan Document | Author `KE_HOACH_THUC_TAP_MEMBER_3.md` at root covering all 4 requirements (R1, R2, R3, R4) in rigorous detail | Survey complete | IN_PROGRESS |

## Interface Contracts & Deliverables
### Target Deliverable: `c:\Users\Acer\OneDrive\Desktop\AWS\KE_HOACH_THUC_TAP_MEMBER_3.md`
- Detailed action plan across Phase 1, Phase 2, Phase 3, Phase 4.
- Technical handoff matrix & contracts:
  - Member 1 (Backend): DynamoDB table names, GSI schemas, `rbac_decorator.py` integration guide, IAM Lambda execution roles, CORS responses.
  - Member 2 (Frontend): Cognito UserPoolId, ClientId, API Gateway invoke URLs, CloudFront domain, `.env` file template with `VITE_` prefixes.
  - Member 4 (AppSec & Project Lead): Threat modeling (STRIDE), WAF comparison testing protocol (`deploy_and_test.ps1 -EnableWaf`), CloudWatch audit dashboards, slide preparation.
- Feasibility, Budget & Security Guardrails:
  - $10/month cap with Free Tier guardrails, dynamic WAF toggle mechanism (`enable_waf` default false).
  - CIS AWS Foundations Benchmark Serverless compliance checklist.
  - AWS Well-Architected Framework 5-pillar review.
- Outstanding Graduation Performance ("Proud Project"):
  - 15-minute Live Demo script with 4 WOW factors (TOTP MFA, WAF SQLi block, RBAC 403 Forbidden, 2-minute disaster recovery nuke & rebuild).
  - Disaster recovery runbook & post-teardown zero-cost verification.

## Code Layout
- Target Deliverable: `KE_HOACH_THUC_TAP_MEMBER_3.md` (root directory `c:\Users\Acer\OneDrive\Desktop\AWS\`)
- Existing reference assets:
  - `infra/terraform/` (modules: apigateway, budgets, cognito, dynamodb, kms, s3_cloudfront, waf_v2, main.tf, variables.tf, outputs.tf)
  - `backend-config/` (policies, roles, `rbac_decorator.py`, `test_rbac_decorator.py`, `dynamodb_env.example`)
  - `scripts/` (`deploy_and_test.ps1`, `nuke_and_teardown.ps1`)
  - `TONG_HOP_DU_AN_SECURETABLE.md`
  - `Khao-sat/work-shop-requirement.txt`
