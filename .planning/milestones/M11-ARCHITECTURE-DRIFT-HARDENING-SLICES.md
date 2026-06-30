# Milestone 11 — Architecture Drift Hardening Slices

Date: 2026-06-28
Status: Proposed
Source: docs/architecture/ARCHITECTURE_DRIFT_REMEDIATION_PLAN.md

## Slice M11-1 — Enforce Tenant/Auth Seams (Deferred)

Outcome:
- Every request path and database operation enforces tenant context at a hard seam.

Scope:
- packages/core/auth/src/route-security.ts
- packages/core/db/src/factory.ts
- packages/core/db/src/remote.ts

Tasks:
1. Replace implicit dev/demo bypass with explicit opt-in policy guard.
2. Add tenant-context precondition checks to db interface methods.
3. Fail closed when tenant context is missing.
4. Add cross-tenant negative tests.

Acceptance Criteria:
- Requests without tenant context are rejected deterministically.
- No implicit demo identity in shared dev/staging flows.
- Cross-tenant read/write tests fail as expected.

Verification:
- tests/unit/__tests__/security/auth-bypass.test.ts
- tests/unit/__tests__/lib/tenant/tenant-context.test.ts
- tests/unit/__tests__/security/tenant-db-enforcement.test.ts (new)

Owner: Platform + Security
Priority: Deferred
Estimate: 4-6 days

---

## Slice M11-2 — Standardize Error + Observability Contracts

Outcome:
- API and server-action failures emit one consistent interface with correlation metadata.

Scope:
- app/api/agents/route.ts
- lib/actions/notebook-actions.ts
- shared API/action helpers

Tasks:
1. Introduce centralized API error wrapper.
2. Define shared error envelope `{ code, message, retryable, correlationId }`.
3. Replace ad-hoc `console.error` catch/fallback paths.
4. Add route/action tests for envelope compliance.

Acceptance Criteria:
- Every API failure returns correlationId.
- Every action failure returns typed error envelope.
- Structured logs include route, tenant, and correlation metadata.

Verification:
- tests/unit/__tests__/error-handling.test.ts
- tests/unit/__tests__/lib/api/response-helpers.test.ts
- tests/unit/__tests__/lib/actions/action-error-envelope.test.ts (new)

Owner: Platform + Observability
Priority: P0
Estimate: 5-7 days

---

## Slice M11-3 — Performance Hardening for Notebook + Command Center

Outcome:
- Interaction latency and resilience improve on key user journeys.

Scope:
- app/notebook/page.tsx
- app/command-center/page.tsx

Tasks:
1. Remove runtime action imports from high-frequency handlers.
2. Add explicit lazy boundaries with local loading and error fallback.
3. Measure and enforce bundle/interaction budgets.

Acceptance Criteria:
- No critical-path dynamic imports in notebook interaction handlers.
- Dynamic widget failures do not blank parent workspace.
- Bundle budget checks pass in CI.

Verification:
- tests/unit/__tests__/lib/build/bundle-budget.test.ts
- tests/unit/__tests__/lib/lazy/prefetch.test.ts
- tests/notebook-ralph.spec.ts
- tests/e2e/command-center.spec.ts

Owner: Frontend Platform
Priority: P1
Estimate: 4-6 days

---

## Slice M11-4 — Marketplace Seam Consolidation

Outcome:
- Marketplace route/action flows depend on a single stable facade seam.

Scope:
- app/marketplace/page.tsx
- lib/services/marketplace-om.ts
- lib/actions/marketplace-actions.ts

Tasks:
1. Introduce/standardize one facade interface for marketplace operations.
2. Migrate page/action imports to facade.
3. Add CI conformance test for deprecated seam usage.

Acceptance Criteria:
- No active route/action imports from deprecated marketplace entrypoint.
- Facade seam is the only dependency path from route/action layer.

Verification:
- tests/e2e/marketplace.spec.ts
- tests/e2e/marketplace-concierge.spec.ts
- tests/unit/__tests__/architecture/deprecated-marketplace-imports.test.ts (new)

Owner: Marketplace + Platform Architecture
Priority: P1
Estimate: 3-5 days

---

## Slice M11-5 — State Ownership Deepening

Outcome:
- Store ownership is explicit, legacy state paths are retired, and route modules are more compositional.

Scope:
- app/evidence-center/page.tsx
- lib/stores/*

Tasks:
1. Publish state ownership map for evidence/protocol/notebook surfaces.
2. Remove or quarantine legacy protocol store path from active flows.
3. Extract orchestration logic into focused hooks/modules.

Acceptance Criteria:
- Store ownership map checked in.
- No active imports from legacy store paths.
- Evidence-center route reduced in orchestration complexity.

Verification:
- tests/unit/lib/stores/screening-store.test.ts
- tests/e2e/evidence-center.spec.ts
- tests/e2e/evidence-center-lifecycle.spec.ts
- tests/unit/__tests__/architecture/store-ownership-contract.test.ts (new)

Owner: Frontend Architecture
Priority: P1
Estimate: 5-8 days

---

## Slice M11-6 — Route Resilience + Scalability Guardrails

Outcome:
- Top-level routes degrade gracefully and external/data paths are protected by measurable SLO guardrails.

Scope:
- route-level error containment wrappers
- DB/external fetch scalability checks

Tasks:
1. Apply route resilience wrapper pattern to top-level workspace routes.
2. Add route-level failure-isolation smoke tests.
3. Add scalability conformance checks for critical SLO paths.

Acceptance Criteria:
- Child feature failures do not crash route shells.
- Resilience smoke suite passes on PR.
- SLO-oriented tests and checks pass in CI.

Verification:
- tests/e2e/insights-center.spec.ts
- tests/e2e/evidence-center-ux-audit.spec.ts
- tests/e2e/route-resilience.spec.ts (new)
- tests/unit/enterprise-readiness/slo-user-facing-tier.test.ts

Owner: Frontend Platform + Data Platform
Priority: P2
Estimate: 4-7 days

---

## Execution Order

1. M11-2 (error/observability contracts)
2. M11-3 + M11-4 (performance + seam cleanup, parallel)
3. M11-5 (state ownership deepening)
4. M11-6 (resilience + scalability guardrails)
5. M11-1 (tenant/auth seams, when reprioritized)

## Gate Policy

A slice can only be marked complete when:
1. Acceptance criteria are met.
2. Verification suite is green.
3. New architecture conformance tests are in CI.
4. No regression in route liveness for impacted surfaces.
