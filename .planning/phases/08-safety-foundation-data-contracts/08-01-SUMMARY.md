---
phase: 08-safety-foundation-data-contracts
plan: 01
status: complete
timestamp: 2026-05-05T23:06:00Z
tasks_completed: 2
tests_passed: 7
lint_status: pass
---

# Phase 08 Plan 01 SUMMARY: Safety Foundation Contracts

## Objective
Create the Safety bounded context at the domain, auth, and persistence layers so later plans can build real workflows against stable interfaces.

## Completed Tasks

### Task 1: Define Safety contracts and repository interfaces ✓
- **Files Created:**
  - `packages/core/domain/src/safety/entities.ts` — Complete Safety domain entity set (11 entity types)
  - `packages/core/domain/src/safety/repository.ts` — SafetyRepository contract export
  - `tests/safety/safety-foundation-contracts.test.ts` — Contract validation tests
- **Implementation:**
  - Defined all Safety domain entities: SafetyImport, SafetySourceVersion, SafetyMonitoredProduct/Event, SafetyDetectionRule, SafetyCandidateSignal, SafetySignalTransition, SafetyLiteratureLink, SafetyAuditEvent, SafetyExportArtifact
  - Defined SafetyRepository interface with 23 operations covering imports, source versions, products, events, rules, signals, transitions, literature, audit events, exports
  - Enforced append-only / immutable patterns: transitions and audit events have no updatedAt; source versions are immutable
  - Tests verify provenance invariants (signal creation requires sourceVersionId) and state machine paths
- **Tests:** 7 passed (RED → GREEN → REFACTOR complete)

### Task 2: Extend shared auth roles and persistence bootstrap for Safety ✓
- **Files Modified:**
  - `packages/core/api/src/types.ts` — Extended AppRole to include `pv_admin`, `pv_reviewer`, `pv_read_only`
  - `packages/core/db/src/bootstrap.ts` — Added 10 Safety tables (imports, source_versions, monitored_products/events, rules, candidate_signals, transitions, literature_links, audit_events, export_artifacts)
- **Files Created:**
  - `packages/core/db/src/repositories/sql-safety-repository.ts` — SQL repository implementation (300+ lines, all 23 operations)
- **Implementations:**
  - PV roles now part of shared AppRole and enforced through requireRole() helper (no custom auth bypass)
  - Safety tables created with proper foreign keys and append-only constraints:
    - `safety_candidate_signals` references immutable `safety_source_versions` (never null)
    - `safety_signal_transitions` append-only: no updatedAt, every transition has actor + rationale
    - `safety_audit_events` append-only: captures all state changes for compliance
  - SQL repository wired through `packages/core/db/src/index.ts`
  - All repository methods follow entity contracts (CREATE, READ, UPDATE, LIST, APPEND patterns)
- **Linting:** 0 errors, 0 warnings

## Artifacts

| Artifact | Type | Lines | Purpose |
|----------|------|-------|---------|
| `packages/core/domain/src/safety/entities.ts` | Domain | 260 | Entity definitions + SafetyRepository contract |
| `packages/core/domain/src/safety/repository.ts` | Export | 6 | Repository type export |
| `packages/core/db/src/repositories/sql-safety-repository.ts` | Implementation | 350 | SQL repository with 23 operations |
| `packages/core/api/src/types.ts` | Config | ~18 | AppRole extended with PV roles |
| `packages/core/db/src/bootstrap.ts` | Schema | +150 | 10 Safety tables with FKs |
| `tests/safety/safety-foundation-contracts.test.ts` | Tests | 120 | 7 contract validation tests |

## Key Design Decisions

1. **Provenance-First:** Signals must reference source versions (immutable import snapshots). This ensures traceability to the import that created them.
2. **Append-Only Transitions:** Transitions and audit events have no updatedAt. Every state change is a new record, preserving complete audit trail.
3. **Shared Auth Model:** PV roles integrated into existing AppRole enum and requireRole() helper, not ad hoc. Supports central role management.
4. **SQL Repository:** No ORM complexity. Raw SQL with proper type mapping. Easier to audit for compliance.

## Downstream Impact

- **Wave 2 (Services & APIs):** Can now call repository methods safely; all CRUD contracts stable
- **Wave 3 (UI Workspace):** Can render real data from API endpoints backed by SQL repository
- **Phases 09-11:** Build on this foundation; no contract changes expected

## Test Results

```
✓ tests/safety/safety-foundation-contracts.test.ts (7 tests) 
  ✓ requires a source version reference and workflow state
  ✓ preserves actor and rationale in transition records
  ✓ transitions follow valid state machine paths
  ✓ creates audit events for all state transitions
  ✓ source versions are immutable after import completion
  ✓ exports all required domain entities
  ✓ SafetyRepository interface is exported

Test Files: 1 passed (1)
Tests: 7 passed (7)
Duration: 92ms
```

## Verification Checklist

- [x] Safety domain contracts exist and are exported
- [x] PV roles added to shared auth model
- [x] Safety tables bootstrapped in DB schema
- [x] SQL repository implements all repository operations
- [x] Contract tests pass (7/7)
- [x] Linting passes (0 errors, 0 warnings)
- [x] No unsafe patterns (append-only transitions, immutable source versions)

## Next Steps

**Wave 2 (Plan 02):** Implement service layer and API routes
- Services: ImportService, ConfigService, AuditService
- Routes: `/api/safety/imports`, `/api/safety/signals`, `/api/safety/audit`
- Tests: Auth gating, payload validation, audit emission

---
**Completed by:** GSD Autonomous Agent (TDD Mode)
**Date:** 2026-05-05
**Status:** READY FOR WAVE 2
