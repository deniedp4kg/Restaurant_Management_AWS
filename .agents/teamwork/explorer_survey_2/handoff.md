# Handoff Report: Survey of Project Requirements, 8-Week Structure, Team Roles & AWS Evaluation

**Agent:** explorer_survey_2  
**Working Directory:** `c:\Users\Acer\OneDrive\Desktop\AWS\.agents\teamwork\explorer_survey_2`  
**Date:** 2026-11-02T14:38:00Z  
**Target File Generated:** `c:\Users\Acer\OneDrive\Desktop\AWS\.agents\teamwork\explorer_survey_2\survey_project_roles.md`

---

## 1. Observation

1. **`ORIGINAL_REQUEST.md` (lines 17-40):**
   - R1 mandates a phased action plan document (`KE_HOACH_THUC_TAP_MEMBER_3.md`) across 4 phases: Phase 1 (Weeks 1-2: System integration & cross-component connection), Phase 2 (Weeks 3-4: Feature completion, business logic wiring, security hardening), Phase 3 (Weeks 5-6: Advanced metrics, observability, threat detection, load/stress testing), Phase 4 (Weeks 7-8: Final rehearsals, pen testing reports, presentation/demo, graduation).
   - R2 defines cross-member collaboration matrix & technical handoff contracts with Member 1 (Backend - DynamoDB, GSI, boto3, `rbac_decorator.py`), Member 2 (Frontend - Cognito IDs, API URLs, CloudFront domain), Member 4 (AppSec & Lead - threat modeling, WAF pentest, CloudWatch audit dashboards, slide prep).
   - R3 defines milestone feasibility verification (objective pass/fail criteria, cost verification strictly within $10/month budget and Free Tier, CIS AWS Foundations Benchmark compliance).
   - R4 details standards for outstanding ("Proud Project") evaluation from AWS Vietnam mentors.

2. **`TONG_HOP_DU_AN_SECURETABLE.md` (lines 22-142):**
   - Problem statement: Survey of small family restaurants (Uncle Ba's Pho restaurant) suffering from pen-and-paper ordering mistakes, cashier cash theft/fraud, raw inventory depletion mid-shift, unorganized financial records, and zero security.
   - Strategic Decisions (/grill-me):
     * Decision 1: Scrapped legacy 3-tier architecture (EC2 + RDS PostgreSQL + Spring Boot Java) in favor of 100% Serverless Cloud-Native (Lambda Python + DynamoDB + API Gateway + S3 & CloudFront) to eliminate $20-$50/month fixed server costs.
     * Decision 2: Resolved AWS WAF cost trap ($5/month WebACL + $1/month/rule = $9/month) by implementing Terraform boolean flag `enable_waf = false` by default, toggled via `-EnableWaf` in `deploy_and_test.ps1`.
     * Decision 3: Authorization gap resolved via `rbac_decorator.py` inspecting `cognito:groups` claims and returning 403 Forbidden.
     * Decision 4: Added DynamoDB GSI `status_created_at_idx` to `orders` table to allow 0.01s cooking status queries and eliminate RCU-heavy table scans.
     * Decision 5: DevSecOps CI/CD scanning with Gitleaks, tfsec, Trivy, Bandit, Flake8.

3. **`Khao-sat/work-shop-requirement.txt` (lines 1-50):**
   - Graduation criteria: "Very difficult, as we don’t evaluate through tests but through your ability to build real-world projects. Requirements increase with your skill level."
   - Junior/Middle core: Serverless system, CI/CD pipeline with comprehensive testing, monitoring with custom metrics and alerts, 100% IaC with rollback capability, CIS AWS Foundations Benchmark compliance, OAuth 2.0 & session management, API Gateway rate limiting/caching, cloud-optimized DB schema, backup and restore strategy.
   - The "Proud Project" definition: "each project must be a complete case study where you can: Present detailed architecture, Demo all features, Explain every design decision, Prove achieved metrics, Share lessons learned, Write in-depth blog posts."

4. **`Workshop/plan/restaurant_management_plan.md` (lines 200-588):**
   - 4 Team roles: Member 1 (Backend Developer), Member 2 (Frontend Developer), Member 3 (Cloud / DevSecOps), Member 4 (AppSec / Project Lead).
   - Detailed breakdown of Week 1 kickoff and Week 2 integration, with 4-phase master schedule (Weeks 1-2: Setup & MVP; Weeks 3-4: Feature completion & Security; Weeks 5-6: Advanced metrics & Fraud detection; Weeks 7-8: Final rehearsal, Pentest & Live Demo).
   - Live demo script (15 min): 2 min story, 6 min system demo, 5 min security demo (WOW factors: MFA, WAF block, RBAC 403, CloudWatch blocked attacks), 2 min conclusion.

5. **Existing Codebase State (`infra/terraform/`, `backend-config/`, `scripts/`):**
   - Terraform: 7 active modules (`budgets`, `kms`, `dynamodb`, `cognito`, `apigateway`, `s3_cloudfront`, `waf_v2`), validated with AWS Provider v5.100.0.
   - Backend config: `rbac_decorator.py` with passing unit tests (`test_rbac_decorator.py`), `dynamodb_env.example`.
   - Automation scripts: `deploy_and_test.ps1` (with `-EnableWaf`, `-OpenBrowser`), `nuke_and_teardown.ps1` (with `-Force` and Post-Teardown Audit confirming $0.00 zero-cost).

---

## 2. Logic Chain

1. **Alignment with Mentor Rubric (Observation 3 & Observation 2):**
   - AWS Vietnam mentors reject theoretical knowledge and require working systems built with real-world purpose.
   - The Uncle Ba Pho restaurant case provides an authentic business justification. The migration from legacy 3-tier to 100% Serverless directly fulfills the workshop's Junior/Middle core criteria and Senior DDoS/WAF benchmarks.

2. **Feasibility of Budget Constraint (Observation 1, 2 & 5):**
   - The team has a hard cap of $10.00/month. Routine continuous running of AWS WAF ($9/month) would trigger budget failure.
   - The conditional toggle `enable_waf` and PowerShell automation ensure development costs remain strictly within Free Tier (< $1.00 - $2.00/month), while preserving the ability to demonstrate WAF protection on-demand.
   - `nuke_and_teardown.ps1` post-teardown audit guarantees that all ephemeral resources are destroyed at the end of each session, ensuring 0.00 USD lingering spend.

3. **Role Decoupling & Elimination of Blockers (Observation 2, 4 & 5):**
   - Member 3 serves as the foundational enabler ("Technical Backbone"). If Member 3's infrastructure outputs are ambiguous, Members 1, 2, and 4 will be blocked.
   - By creating concrete contracts (`deployed_env.env` with `VITE_` prefixes for Member 2, table names and `rbac_decorator.py` for Member 1, and `-EnableWaf` flag for Member 4), Member 3 decouples the development streams, allowing each member to progress in parallel.

4. **Phased Roadmap Coherence (Observation 1 & 4):**
   - The 8-week timeline maps cleanly into 4 2-week phases:
     * Phase 1 integrates the core MVP (Menu & Orders).
     * Phase 2 completes business functions (Inventory, Finance, Audit) and enforces security (MFA, Secrets Manager).
     * Phase 3 adds enterprise observability (CloudWatch dashboard, Alarms, GuardDuty) and stress-tests 100 CCU auto-scaling.
     * Phase 4 executes the disaster recovery rehearsal (Nuke to 2-minute Rebuild), collects pentest comparison evidence, and rehearses the 15-minute live demo.

---

## 3. Caveats

- **Free Tier Expiration:** Some Free Tier components (e.g. 1M API Gateway calls/month, 5GB S3 standard) are only valid for 12 months from account creation. The team must ensure the AWS account used is either new or within its first 12 months.
- **External Network Access for CloudFront Invalidation / CLI:** Running deployment scripts requires active internet connectivity and valid AWS IAM credentials (`AdministratorAccess` or scoped equivalent).
- **No caveats regarding analysis scope:** All requested files, roles, requirements, and constraints have been thoroughly examined and documented.

---

## 4. Conclusion

- A comprehensive analysis report has been generated at:  
  `c:\Users\Acer\OneDrive\Desktop\AWS\.agents\teamwork\explorer_survey_2\survey_project_roles.md`.
- The report covers all 9 essential dimensions: Executive Summary, Project Context & Real-world Problem, AWS Vietnam Evaluation Framework & "Proud Project" criteria, 8-Week 4-Phase Detailed Roadmap, Team Roles Analysis (with Member 3 deep-dive and zero-blocker collaboration matrix), FinOps & Free Tier Budget Guardrails, CIS Benchmark Security Architecture, 15-Minute Live Demo Strategy with 4 WOW factors, and Final Synthesis.
- The investigation confirms that Member 3 has already completed the foundational IaC modules and automation scripts, placing the team in an optimal position to complete Phase 1 and execute Phases 2-4 with zero friction.

---

## 5. Verification Method

1. **Verify Report Existence and Completeness:**
   - Inspect `c:\Users\Acer\OneDrive\Desktop\AWS\.agents\teamwork\explorer_survey_2\survey_project_roles.md`.
   - Confirm it contains all sections: Bối cảnh, Khung đánh giá AWS Vietnam, Lộ trình 8 tuần qua 4 giai đoạn, Ma trận vai trò nhóm, FinOps ngân sách $10, Kiến trúc an ninh đa tầng, và Kịch bản Demo 15 phút.
2. **Verify Cross-File Consistency:**
   - Verify that all milestones match `ORIGINAL_REQUEST.md`.
   - Verify that architectural details match `TONG_HOP_DU_AN_SECURETABLE.md` and `Workshop/plan/restaurant_management_plan.md`.
   - Verify that evaluation criteria match `Khao-sat/work-shop-requirement.txt`.
3. **Invalidation Conditions:**
   - Any modification to the $10/month budget cap or AWS evaluation rubric would require updating the FinOps and evaluation sections accordingly.
