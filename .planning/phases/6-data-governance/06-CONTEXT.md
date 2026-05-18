# Phase 6: Data Governance & Multi-Tenancy — Discussion & Context

**Date Started:** 2026-05-08  
**Status:** DISCUSS Phase  
**Depends on:** Phase 5 (Scalable Scout Orchestration) ✅ COMPLETE

---

## Executive Summary

Phase 6 introduces multi-tenant data isolation and governance infrastructure to support the enterprise discovery platform. This phase bridges the gap between Phase 5's 5-source orchestration and Phase 7's production release by:

1. **Isolating evidence, findings, and audit events** to workspaces/organizations (tenants)
2. **Establishing role-based governance policies** at the governance layer
3. **Implementing comprehensive audit logging** for compliance and forensics
4. **Integrating Elicit.com patterns** for governance and multi-tenant scoping

---

## Context: What We Have

### Phase 5 Delivered
- ✅ 5-source parallel discovery (PubMed, ClinicalTrials, Cochrane, Semantic Scholar, DeepScout)
- ✅ Cross-source deduplication at the result level
- ✅ Multi-source attribution in FindingCard UI
- ✅ 20+ test cases passing

### Existing Infrastructure
- `lib/tenant/` module with TenantContext and TenantFilter (re-exported from `packages/core/tenant`)
- `TenantContext` for scoping execution to a single tenant (AsyncLocalStorage-based)
- `TenantFilter.apply()` for SQL query filtering (`WHERE tenant_id = ?`)
- `OperationalAuditLog` interface in semantic-types
- `acim-service` with immutable audit logging (narrative signing, verification)
- `PVRole` type used in Safety services (literature, export, audit)
- Feature flag infrastructure for gradual rollout

### What's NOT In Place
- ❌ Evidence scoping to tenant_id (schema extension needed)
- ❌ Findings scoped to tenant at persistence layer
- ❌ Audit events scoped to tenant (current ACIM not multi-tenant aware)
- ❌ Role-based governance policies (policy engine)
- ❌ Workspace-level permission checks
- ❌ Cross-tenant access prevention tests

---

## Requirements: Grey Areas & Decisions Needed

### ❓ Grey Area 1: Evidence Ownership Model
**Question:** When evidence is created in the research discovery UI, who owns it?
- **Option A:** Evidence belongs to a single tenant (scoped at persist time)
- **Option B:** Evidence is global, but access is filtered by tenant role
- **Option C:** Evidence is duplicated per tenant (denormalization)

**Recommendation:** **Option A** (single-tenant ownership)
- Simpler scoping, easier audit trail
- Matches Elicit.com patterns (each workspace has its own evidence pool)
- Avoids cross-tenant leakage

### ❓ Grey Area 2: Workspace vs. Organization Scoping
**Question:** Should data be scoped to "workspace" or "organization"?
- **Workspace:** Flat, per-user or per-team scratch space
- **Organization:** Multi-workspace container for enterprise customers

**Recommendation:** **Organization + Workspace hierarchy**
- Organizations are top-level tenants (org_id)
- Workspaces are sub-containers within orgs (workspace_id)
- TenantFilter applies to org_id at the database layer
- Workspace filtering happens at the API/service layer

### ❓ Grey Area 3: Governance Policy Model
**Question:** How do we define and enforce governance policies?
- **Option A:** Flat policy list (all policies applied globally)
- **Option B:** Policy inheritance (org policies → workspace policies)
- **Option C:** Policy templates + customization per workspace

**Recommendation:** **Option B** (policy inheritance)
- Org defines baseline policies (compliance rules)
- Workspaces can inherit and extend
- Audit trail shows which policy version applied

### ❓ Grey Area 4: Audit Event Retention
**Question:** How long should audit logs be retained?
- **Option A:** 90 days (short-term compliance)
- **Option B:** 7 years (long-term compliance, e.g., FDA)
- **Option C:** Configurable per org (policy-driven)

**Recommendation:** **Option C** (configurable per org)
- Allow compliance teams to set retention policies
- Archive old logs to cold storage
- Provide immutable proof of deletion

### ❓ Grey Area 5: Evidence Lineage & Multi-Tenant Dedup
**Question:** If PubMed evidence is used in two organizations, should we:
- **Option A:** Create separate evidence records per tenant
- **Option B:** Create one evidence record with multi-tenant access (shared evidence)
- **Option C:** Create shared evidence + tenant-specific metadata layers

**Recommendation:** **Option C** (shared evidence + tenant metadata)
- PubMed paper (external ID + metadata) is shared globally
- Each tenant's FindingCard references the shared evidence
- Tenant-specific annotations (trust level, relevance) stored separately
- Reduces duplicates, enables cross-tenant insights

---

## Requirements: Phase 6 Scope

### REQ-2.6.1: Multi-Tenant Data Isolation
**Acceptance Criteria:**
- [ ] Evidence model extends with tenant_id (organization_id)
- [ ] TenantFilter applied to all evidence queries
- [ ] Findings scoped to owner organization's evidence
- [ ] Integration tests verify cross-tenant isolation
- [ ] Security test: attempt to access org-B evidence from org-A context fails

### REQ-2.6.2: Role-Based Governance Policy Engine
**Acceptance Criteria:**
- [ ] GovernancePolicy model defined (policy_id, org_id, rules, retention_days)
- [ ] GovernancePolicyEngine service evaluates rules at runtime
- [ ] Policies can enforce: retention windows, access levels, audit depth
- [ ] Policy inheritance: org policies → workspace overrides
- [ ] Policies are versioned (with timestamps)

### REQ-2.6.3: Comprehensive Audit Logging (Governance Layer)
**Acceptance Criteria:**
- [ ] AuditEvent model extended with: org_id, workspace_id, actor_role, action_category
- [ ] Immutable audit persistence (append-only)
- [ ] Audit events logged for: evidence creation, findings access, policy changes
- [ ] Audit logs queryable by org/workspace/actor/timestamp
- [ ] Audit trail hash supports forensics (tamper detection)

### REQ-2.6.4: Workspace/Organization Context in APIs
**Acceptance Criteria:**
- [ ] API routes accept org_id and workspace_id parameters
- [ ] withTenant() wrapper ensures scoping
- [ ] Unauthorized cross-org access returns 403 Forbidden
- [ ] Role-based checks enforce who can: create findings, modify evidence, read audit logs

---

## Design Patterns from Elicit.com

**Reference:** Multi-tenant knowledge discovery platform

1. **Evidence Sharing:** Global evidence (from external sources) with tenant-specific metadata layers
2. **Policy Inheritance:** Org-level baseline policies with workspace-level customization
3. **Audit Trail:** Immutable, append-only event log per org; forensics-ready
4. **Workspace Scoping:** Every operation rooted in org_id + workspace_id context
5. **Role-Based Gates:** Evidence creation/access gated by actor role + workspace membership

---

## Assumptions & Constraints

### Assumptions
1. **Backward Compatibility:** Existing evidence (pre-Phase 6) assigned to a "default" organization
2. **Single-Tenant First:** Initial MVP supports basic multi-tenancy; complex hierarchies deferred
3. **Synchronous Policies:** Policy evaluation at query time; async evaluation deferred
4. **External Evidence Sharing:** PubMed/ClinicalTrials data is globally shareable (not org-restricted)

### Constraints
1. **Database Migration:** Adding org_id to evidence tables is complex; must support rollback
2. **Audit Log Storage:** Append-only logs can grow rapidly; archival strategy needed
3. **Policy Evaluation Performance:** Runtime policy checks must not degrade query performance (<50ms)
4. **Existing Tests:** Phase 5 tests assume default org; must be made explicit

---

## Test Strategy

### Unit Tests
- TenantFilter applied correctly to SQL queries
- GovernancePolicyEngine rule evaluation
- AuditEventLogger serialization

### Integration Tests
- Cross-org isolation verified (org-A cannot see org-B evidence)
- Workspace filtering works within org context
- Policy inheritance (org policy + workspace override)

### E2E Tests
- Create evidence in org-A, verify not visible in org-B
- Access evidence through role-based governance gate
- Audit log captures all governance decisions

---

## Open Questions for Planning Phase

1. **Shared Evidence Strategy:** Confirm Option C (shared evidence + tenant metadata)
2. **Policy Evaluation:** Synchronous at query time or async+cache?
3. **Audit Archive:** Cloud storage vs. cold database?
4. **Backward Compatibility:** Do we migrate all existing evidence to "default" org, or allow org-less records?
5. **Role Definition:** Do we reuse PVRole from Safety, or define broader governance roles?

---

## Next Steps

1. **Planning Phase:** Create 3-4 executable plans
   - 06-01-PLAN: Evidence & Findings multi-tenant schema + TenantFilter integration
   - 06-02-PLAN: GovernancePolicy model + policy engine
   - 06-03-PLAN: AuditEvent multi-tenant logging + immutable persistence
   - 06-04-PLAN: API layer role-based gates + E2E validation

2. **Execution Phase:** TDD approach (RED → GREEN → REFACTOR) for each plan
3. **Integration:** Verify no breaking changes to Phase 5 discovery flow
