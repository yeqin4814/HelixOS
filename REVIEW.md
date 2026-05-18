---
phase: ad-hoc-review
reviewed: 2026-05-08T00:00:00Z
depth: deep
files_reviewed: 42
files_reviewed_list:
  - app/api/copilotkit/runtime.ts
  - app/api/copilotkit/route.ts
  - app/api/copilotkit/info/route.ts
  - app/api/safety/diagnostics/route.ts
  - app/api/safety/signals/[signalId]/export/route.ts
  - app/api/safety/signals/[signalId]/literature/[literatureId]/route.ts
  - app/api/safety/signals/[signalId]/literature/route.ts
  - app/api/safety/signals/[signalId]/summary-draft/route.ts
  - components/features/safety/agent/AgentWorkflowStepper.tsx
  - components/features/safety/agent/SafetyAgentPanel.tsx
  - components/features/safety/agent/SafetyCommandBar.tsx
  - components/features/safety/agent/use-safety-agent.ts
  - components/features/safety/audit/AiAuditPanel.tsx
  - components/features/safety/discovery/DiscoveryTab.tsx
  - components/features/safety/layout/SafetyContextBar.tsx
  - components/features/safety/layout/SafetyTabWorkspace.tsx
  - components/features/safety/layout/use-safety-workspace-state.ts
  - components/features/safety/reports/ReportsTab.tsx
  - components/features/safety/review/ReviewValidateTab.tsx
  - lib/services/safety/ai-summary-service.ts
  - lib/services/safety/export-service.ts
  - lib/services/safety/literature-service.ts
  - lib/actions/research/sources/semantic-scholar-search.ts
  - lib/actions/research/utils/cross-source-deduplication.ts
  - lib/domain/models/audit-event.ts
  - lib/domain/models/evidence.ts
  - lib/domain/models/finding.ts
  - lib/domain/models/governance-policy.ts
  - lib/services/governance/policy-engine.ts
  - tests/safety/safety-ai-traceability.test.ts
  - tests/safety/safety-export-service.test.ts
  - tests/safety/safety-literature-monitoring.test.ts
  - tests/safety/safety-api-routes.test.ts
  - tests/safety/safety-agent-panel.test.tsx
  - tests/safety/safety-workspace-state.test.tsx
  - tests/safety/safety-workspace.test.tsx
  - tests/safety/safety-reports-audit.test.tsx
  - tests/unit/lib/domain/models/governance-policy.test.ts
  - tests/unit/lib/domain/models/evidence-finding.multi-tenant.test.ts
  - tests/unit/lib/domain/models/audit-event.multi-tenant.test.ts
  - tests/unit/lib/actions/research/sources/semantic-scholar-search.test.ts
  - tests/unit/lib/actions/research/utils/cross-source-deduplication.test.ts
findings:
  critical: 3
  warning: 5
  info: 0
  total: 8
status: issues_found
---

# Code Review Report

**Reviewed:** 2026-05-08T00:00:00Z
**Depth:** deep
**Files Reviewed:** 42
**Status:** issues_found

## Summary

Reviewed the scoped CopilotKit, Safety workspace, research utility, and governance/domain-model changes plus the matching new tests. The main risks are one authorization gap on Safety literature reads, one export-path correctness issue that allows unreviewed literature into reviewer-facing exports, and one audit-integrity issue where claimed immutability is only shallow. I also found a user-visible workspace regression and several stale/broken tests that no longer exercise the implementation they claim to cover.

## Critical Issues

### CR-01: Safety Literature Read Route Is Under-Authorized

**File:** `app/api/safety/signals/[signalId]/literature/route.ts:5-12`
**Issue:** The GET handler uses `requireAuthenticated()` instead of `requireRole()`. That means any authenticated HelixOS user can read signal-scoped literature links, including PMIDs/PMCIDs and reviewer workflow state, while the write path is explicitly restricted to `pv_admin` and `pv_reviewer`.
**Fix:** Gate the GET path with the same PV roles used by the POST path, or add an explicit read-only PV role if that access is intended.

```ts
const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer', 'pv_read_only'])
if ('response' in authResult) return authResult.response
```

### CR-02: Reviewer Exports Include Unreviewed Literature

**File:** `lib/services/safety/export-service.ts:149-155`
**Issue:** Export citations include every linked paper except `rejected` ones. `pending` literature is therefore exported into the reviewer summary even though it has not been accepted by a human reviewer. For a reviewer-ready or regulator-facing artifact, that is the wrong evidence boundary.
**Fix:** Restrict exports to accepted literature only, or split pending material into a clearly separate appendix that is never used as supporting citations.

```ts
const citations = literatureLinks
  .filter((entry) => entry.status === 'accepted')
  .sort((left, right) => (right.relevanceScore ?? 0) - (left.relevanceScore ?? 0))
  .map((entry) => ({
    id: entry.id,
    label: entry.pubmedId ? `${entry.title} (PMID ${entry.pubmedId})` : entry.title,
  }))
```

### CR-03: Audit Event “Immutability” Is Bypassable

**File:** `lib/domain/models/audit-event.ts:65-72`
**Issue:** The model claims immutable append-only audit events, but only applies a shallow `Object.freeze(this)`. Nested objects such as `metadata` remain mutable after construction, so callers can alter the contents of an already-instantiated audit event without changing the hash field or creating a new event.
**Fix:** Deep-freeze nested structures before exposing the instance, or clone and freeze nested values on assignment.

```ts
this.metadata = data.metadata ? deepFreeze(structuredClone(data.metadata)) : undefined
Object.freeze(this)
```

## Warnings

### WR-01: Export Route Leaks Server Storage Paths

**File:** `app/api/safety/signals/[signalId]/export/route.ts:18-26`
**Issue:** The route returns the raw `artifact` from `generateSignalExport()`, and that artifact contains `storagePath` from the server filesystem (`lib/services/safety/export-service.ts:184-202`). This discloses internal path layout to every authorized caller and couples the API to server-local storage details.
**Fix:** Return a response DTO that omits `storagePath` and exposes only a safe artifact ID, file name, and a separate download endpoint if needed.

### WR-02: “Release Signal” Does Not Actually Release the Signal

**Files:** `components/features/safety/layout/use-safety-workspace-state.ts:40-42`, `components/features/safety/layout/SafetyTabWorkspace.tsx:364-373`
**Issue:** `releaseSignal()` clears `activeSignalId`, but the workspace immediately falls back to `filteredSignals[0] ?? signals[0]` and the effect re-selects that signal. In practice, the user cannot keep the workspace in a true no-signal state, so the “Release signal” control is self-reversing.
**Fix:** Track an explicit “no selection” state and do not auto-reselect after a manual release.

### WR-03: Policy Engine Can Apply the Wrong Workspace Policy and Evict Fresh Cache Entries Early

**File:** `lib/services/governance/policy-engine.ts:38-45,82-91`
**Issue:** `evaluatePolicies()` blindly picks the first workspace policy in the array, with no workspace ID or version discrimination. Separately, every `setPoliciesInCache()` call schedules a new uncancelled timeout, so an older timeout can delete a newer cache entry for the same key. Both behaviors can yield incorrect policy enforcement.
**Fix:** Evaluate against an explicit workspace context and latest applicable version, and store/cancel timeout handles per cache key before scheduling a replacement eviction.

### WR-04: Semantic Scholar Search Silently Ignores Caller-Supplied Filters

**File:** `lib/actions/research/sources/semantic-scholar-search.ts:86-107`
**Issue:** The query builder uses `searchTerms`, `evidenceLevel`, and a narrow population mapping, but ignores `timeHorizon` and `studyDesign` entirely even though both are part of `SearchParams` and documented in the function comment. Callers can pass those filters and get broader results than requested.
**Fix:** Either encode those filters into the query or drop them from the advertised interface until they are supported. Add query-builder tests for `timeHorizon` and `studyDesign` so this cannot regress silently.

### WR-05: Newly Added Tests Are Stale or Broken Before They Reach the Reviewed Logic

**Files:** `tests/safety/safety-agent-panel.test.tsx:33-74`, `tests/unit/lib/domain/models/evidence-finding.multi-tenant.test.ts:186`, `tests/unit/lib/domain/models/governance-policy.test.ts:28-80`, `tests/unit/lib/domain/models/audit-event.multi-tenant.test.ts`
**Issue:** The targeted vitest run showed multiple test suites that no longer match the implementation or current test harness:
- `safety-agent-panel.test.tsx` still renders `SafetyAgentPanel` with `mode`, `onModeChange`, and `onSuggestion` props that the component no longer accepts, and the suite currently dies on a CopilotKit CSS import before assertions run.
- `evidence-finding.multi-tenant.test.ts` contains a literal syntax error at line 186.
- `governance-policy.test.ts` and `audit-event.multi-tenant.test.ts` use CommonJS `require()` alias loading that fails under the current vitest setup; many test cases also instantiate models without the fields their constructors now require.
**Fix:** Update these tests to use the current component/model interfaces and the existing ESM import style already used elsewhere in the repo. Add one integration test for `SafetyTabWorkspace` that verifies manual release leaves no active signal selected.

---

_Reviewed: 2026-05-08T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
