# DISPATCH History

## 2026-11-02T14:30:19Z
Sender: e8292ab5-19a0-4e16-a95a-11c7c6169980 (parent)

Create a comprehensive action plan and collaboration roadmap document for Member 3 (Cloud Architecture & DevSecOps Lead) of Project SecureTable (Restaurant Management System with AWS Security) for the remaining phases of the 8-week AWS Vietnam internship.

Working directory: c:\Users\Acer\OneDrive\Desktop\AWS
Integrity mode: development

## Reference Material
- Project overview & technical foundation: `TONG_HOP_DU_AN_SECURETABLE.md`
- AWS Vietnam internship workshop requirements: `Khao-sat/work-shop-requirement.txt`
- Codebase & automation assets: `infra/terraform/`, `backend-config/`, `scripts/deploy_and_test.ps1`, `scripts/nuke_and_teardown.ps1`

## Requirements

### R1. Phased Action Plan Document (KE_HOACH_THUC_TAP_MEMBER_3.md)
Create a comprehensive markdown document titled `KE_HOACH_THUC_TAP_MEMBER_3.md` in the workspace root detailing the action plan for Member 3 across the remaining internship phases:
- Phase 1 (Weeks 1-2): System integration & cross-component connection (connecting Frontend, Backend, and Serverless Infrastructure).
- Phase 2 (Weeks 3-4): Feature completion, business logic wiring, and security hardening (WAF tuning, RBAC enforcement, secrets management).
- Phase 3 (Weeks 5-6): Advanced metrics, observability, threat detection, and automated load/stress testing.
- Phase 4 (Weeks 7-8): Final rehearsals, penetration testing reports, presentation/demo preparation, and internship graduation.
Each phase must outline concrete, prioritized technical tasks for Member 3 building on top of the completed Terraform Serverless foundation and PowerShell automation scripts.

### R2. Cross-Member Collaboration Matrix & Technical Handoff Contracts
Establish explicit collaboration protocols and technical handoff interfaces between Member 3 and all other team members based on the roles defined in `TONG_HOP_DU_AN_SECURETABLE.md`:
- Member 1 (Backend Developer): Technical handoffs for DynamoDB tables, GSI queries, boto3 integration, and `rbac_decorator.py` integration into Lambda endpoints.
- Member 2 (Frontend Developer): Technical handoffs for Cognito UserPoolId, ClientId, API Gateway invoke URLs, CloudFront domain, and auth integration (Amplify/SDK).
- Member 4 (AppSec & Project Lead): Collaboration on threat modeling, penetration testing (WAF on vs off comparison using `deploy_and_test.ps1 -EnableWaf`), CloudWatch audit dashboards, and slide preparation.
Specify exact interface definitions, environment variable templates, and CI/CD validation gates to ensure zero blockers across the team.

### R3. Milestone Feasibility Verification & Testing Strategy
Define checkable verification criteria and testing procedures for each milestone to validate feasibility before declaring a phase complete:
- Objective pass/fail criteria for infrastructure, backend API integration, and frontend hosting.
- Cost verification mechanism ensuring all deployed resources remain strictly within the $10/month budget and AWS Free Tier.
- Security verification aligning with CIS AWS Foundations Benchmark and AWS Well-Architected Framework pillars.

### R4. Standards for Outstanding Graduation Performance
Detail the specific deliverables, operational practices, and evaluation criteria required for Member 3 to achieve an outstanding ("Proud Project") evaluation from AWS Vietnam mentors, including architectural documentation, IaC rollback readiness, zero-cost teardown verification (`nuke_and_teardown.ps1`), and security telemetry.

## Acceptance Criteria

### Deliverable & Structure
- [ ] A file named `KE_HOACH_THUC_TAP_MEMBER_3.md` exists in the repository root `c:\Users\Acer\OneDrive\Desktop\AWS`.
- [ ] The document includes dedicated sections for all 4 phases (Weeks 1-2, Weeks 3-4, Weeks 5-6, Weeks 7-8), the cross-member collaboration matrix, milestone feasibility verification, and the excellence standards checklist.

### Phase Tasks & Concrete Next Steps
- [ ] Each phase provides prioritized, actionable tasks specifically tailored for Member 3 (Cloud Architecture & DevSecOps Lead).
- [ ] Tasks directly leverage and expand upon the existing Terraform modules, `rbac_decorator.py`, `deploy_and_test.ps1`, and `nuke_and_teardown.ps1`.

### Collaboration & Interface Contracts
- [ ] The collaboration matrix defines concrete technical handoffs (APIs, parameters, environment variables, permissions) for Member 1, Member 2, and Member 4.
- [ ] Concrete mechanisms are specified to eliminate cross-team dependencies and blocking issues.

### Feasibility, Budget & Security Guardrails
- [ ] Every milestone includes objective, verifiable acceptance criteria rather than self-assessed claims.
- [ ] The plan includes budget controls guaranteeing costs remain under $10/month (e.g. keeping WAF disabled during routine development and only enabling via flag for testing/demo).
- [ ] Requirements explicitly reference and align with the guidelines in `Khao-sat/work-shop-requirement.txt` and `TONG_HOP_DU_AN_SECURETABLE.md`.
