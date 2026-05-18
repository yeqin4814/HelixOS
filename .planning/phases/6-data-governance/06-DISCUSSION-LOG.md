# Phase 6: Data Governance & Multi-Tenancy — Discussion Log

**Date:** 2026-05-08  
**Author:** Autonomous Agent  
**Status:** DISCUSS Phase Complete

---

## Key Decisions Made

### Decision 1: Multi-Tenant Scoping Strategy
**Decided:** Option A (Single-tenant evidence ownership) + Option C (Shared evidence with tenant metadata)

**Rationale:**
- Evidence is created within an organization context (org_id)
- External evidence (PubMed papers) is shareable across orgs via shared metadata layer
- Reduces duplicates, enables org-specific annotations (trust level, relevance, notes)
- Matches Elicit.com governance model

**Implication:**
- Evidence table extends with organization_id foreign key
- Evidence access filtered by org_id in TenantFilter
- Shared evidence (from external sources) references external_source_id for dedup

---

### Decision 2: Workspace vs. Organization Hierarchy
**Decided:** Two-level hierarchy (Organization + Workspace)

**Rationale:**
- Organizations = top-level tenants (enterprise customers, compliance boundaries)
- Workspaces = sub-containers for teams/projects within org
- TenantFilter operates on org_id (database layer)
- Workspace filtering happens at API/service layer (faster than DB query)

**Implication:**
- Evidence scoped by org_id (mandatory)
- Findings can be scoped by workspace_id (optional, within org)
- Audit logs capture both org_id and workspace_id

---

### Decision 3: Governance Policy Model
**Decided:** Policy Inheritance (org baseline + workspace customization)

**Rationale:**
- Org defines baseline policies (compliance, retention, access levels)
- Workspaces inherit and can extend/override
- Audit trail shows which policy version applied at decision time
- Supports both strict compliance orgs and flexible teams

**Implication:**
- GovernancePolicy table with org_id, workspace_id (nullable), rules JSON, version
- Policy evaluation: workspace policy overrides org policy if present
- Audit events include policy_id + policy_version for forensics

---

### Decision 4: Audit Retention
**Decided:** Configurable per organization (Option C)

**Rationale:**
- Different orgs have different compliance requirements (FDA = 7 years, internal = 90 days)
- Policy-driven retention (auditable, defensible)
- Archive old logs to cold storage (S3/GCS) for long-term retention

**Implication:**
- AuditEventRetentionPolicy in GovernancePolicy
- Async archival job runs nightly
- Audit queries support filtering by retention_period

---

### Decision 5: Evidence Lineage & Multi-Tenant Dedup
**Decided:** Shared Evidence Layer + Tenant Metadata

**Rationale:**
- PubMed paper discovered by org-A and org-B = same external record (shared)
- Each org stores tenant-specific metadata: trust_level, relevance_score, notes
- Reduces storage, enables org-specific governance without duplicates

**Implication:**
- Evidence table: has organization_id (creator org) + optional shared_evidence_id (external)
- Finding references Evidence (with org_id constraint)
- CrossOrgEvidenceMetadata table stores tenant-specific annotations

---

## Requirements Confirmed

### REQ-2.6.1: Multi-Tenant Data Isolation ✅
- Evidence model extends with organization_id
- TenantFilter applied to all evidence queries
- Findings scoped to owner organization's evidence
- Cross-tenant isolation tested

### REQ-2.6.2: Role-Based Governance Policy Engine ✅
- GovernancePolicy model (org policies + workspace overrides)
- GovernancePolicyEngine evaluates rules at runtime
- Policy inheritance versioned and audited

### REQ-2.6.3: Comprehensive Audit Logging ✅
- AuditEvent extended with org_id, workspace_id, actor_role, action_category
- Immutable append-only persistence
- Audit trail hash for forensics

### REQ-2.6.4: Workspace/Organization Context in APIs ✅
- API routes accept org_id, workspace_id
- withTenant() wrapper ensures scoping
- 403 Forbidden for cross-org access

---

## Assumptions Confirmed

1. ✅ **Backward Compatibility:** Existing evidence assigned to "default" org during migration
2. ✅ **Single-Tenant First:** Basic multi-tenancy; hierarchies deferred to Phase 7
3. ✅ **Synchronous Policies:** Runtime evaluation; async caching deferred
4. ✅ **External Evidence Sharing:** PubMed data globally shareable (no org restriction)

---

## Constraints Acknowledged

1. **Database Migration:** Adding org_id requires migration + rollback strategy
2. **Audit Log Storage:** Archive strategy needed for long-term retention
3. **Policy Performance:** <50ms target for policy evaluation
4. **Existing Tests:** Make org context explicit in all tests

---

## Open Questions Resolved

| Question | Resolution | Impact |
|----------|-----------|--------|
| Shared Evidence Strategy | Option C (shared + tenant metadata) | Dedup at metadata layer |
| Policy Evaluation | Synchronous at query time | No async caching (Phase 7) |
| Audit Archive | Cold storage (S3/GCS) | Long-term retention policy |
| Backward Compatibility | "default" org migration | One-time setup cost |
| Role Definition | Reuse PVRole + extend for governance | Consistent with Phase 8-12 |

---

## Phase 6 Planning Recommendations

### Plan 06-01: Evidence & Findings Multi-Tenant Schema
- Extend Evidence model with organization_id
- Extend Findings model with organization_id + workspace_id
- Create TenantFilter integration tests
- Create cross-tenant isolation tests

### Plan 06-02: Governance Policy Model & Engine
- Define GovernancePolicy schema (org, workspace, rules, retention)
- Implement GovernancePolicyEngine (rule evaluation, inheritance, versioning)
- Add policy versioning audit trail

### Plan 06-03: Audit Event Multi-Tenant Logging
- Extend AuditEvent model with org_id, workspace_id, actor_role, action_category
- Implement immutable event persistence (append-only)
- Add forensics support (audit trail hash, tamper detection)

### Plan 06-04: API Layer & E2E Validation
- Add org_id, workspace_id to API routes
- Implement withTenant() wrapper for all queries
- Add 403 Forbidden for cross-org access
- Create E2E tests: create evidence → verify isolation → audit trail

---

## Success Criteria

Phase 6 will be considered COMPLETE when:

1. ✅ Evidence, Findings, and AuditEvents are multi-tenant scoped
2. ✅ GovernancePolicyEngine enforces policies at runtime
3. ✅ Cross-tenant isolation verified by tests (no leakage)
4. ✅ All new tests passing (targeting 90%+ coverage)
5. ✅ Audit logging captures governance decisions
6. ✅ Zero breaking changes to Phase 5 discovery
7. ✅ STATE.md updated: Phase 6 marked COMPLETE

---

## Next Action

Proceed to PLAN phase. Create 4 executable plans (06-01 through 06-04) with full TDD structure.
