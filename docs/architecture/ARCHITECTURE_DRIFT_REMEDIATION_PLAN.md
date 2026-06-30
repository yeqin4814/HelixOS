# Architecture Drift Remediation Plan

Date: 2026-06-28
Status: Proposed execution backlog
Scope: Helix OS modularity, scalability, performance, and enterprise operability guardrails

## Objective

Stabilize the architecture against drift by enforcing tenant seams, improving module depth, reducing shallow coupling, and adding measurable guardrails in CI.

## Operating Principles

1. Enforce seams at the lowest practical layer.
2. Prefer deep modules over pass-through abstractions.
3. Fail closed on tenancy and auth.
4. Standardize interfaces for errors and observability.
5. Add architecture conformance tests so drift is caught pre-merge.

## Prioritized Worklist

### P0. Error and Observability Contract (Critical, Current Priority)

Owner: Platform + Observability
Target window: Days 1-21

Problem:
- Actions and API routes return inconsistent failure shapes.
- Console-only logging reduces traceability and incident response speed.

Evidence:
- app/api/agents/route.ts
- lib/actions/notebook-actions.ts

Changes:
1. Introduce shared API error middleware with correlationId and tenant metadata.
2. Introduce shared ActionResult error envelope:
   - code
   - message
   - retryable
   - correlationId
3. Replace unstructured console paths with structured logger events.

Acceptance criteria:
- Every API route emits correlationId in response and logs.
- Every server action failure returns structured error envelope.
- Error dashboards can aggregate by code and tenant.

Verification:
- tests/unit/__tests__/lib/api/perf-middleware.test.ts
- tests/unit/__tests__/error-handling.test.ts
- new tests/unit/__tests__/lib/actions/action-error-envelope.test.ts

---

### P1. Tenant and Auth Enforcement (Deferred from current wave)

Owner: Platform + Security
Target window: Backlog (re-enter when reprioritized)

Problem:
- Dev/demo bypass can hide tenancy bugs.
- Database interface does not enforce tenant context.

Evidence:
- packages/core/auth/src/route-security.ts
- packages/core/db/src/factory.ts
- packages/core/db/src/remote.ts

Changes:
1. Replace global dev bypass with explicit opt-in demo policy at route seam.
2. Require tenant context in database module interface before query/execute.
3. Add deny-by-default behavior when tenant context is absent.

Acceptance criteria:
- Requests without tenant context fail with deterministic 4xx/5xx policy error.
- No implicit demo user in shared dev/staging environments.
- Cross-tenant read/write integration tests fail as expected.

Verification:
- tests/unit/__tests__/security/auth-bypass.test.ts
- tests/unit/__tests__/lib/tenant/tenant-context.test.ts
- new tests/unit/__tests__/security/tenant-db-enforcement.test.ts

---

### P1. Notebook and Command Center Interaction Performance (High)

Owner: Frontend Platform
Target window: Days 15-35

Problem:
- Runtime dynamic imports on critical interaction paths.
- Optional dashboard modules lack resilient local loading/error containment.

Evidence:
- app/notebook/page.tsx
- app/command-center/page.tsx

Changes:
1. Convert frequently used action imports to static module imports.
2. Keep optional features behind explicit lazy boundaries with fallback UI.
3. Add loading and error containment around dynamic visualization modules.

Acceptance criteria:
- First interaction latency reduced on notebook and command-center flows.
- Dynamic feature failures do not blank parent workspaces.
- Bundle and lazy chunk profile is explicit and monitored.

Verification:
- tests/unit/__tests__/lib/build/bundle-budget.test.ts
- tests/unit/__tests__/lib/lazy/prefetch.test.ts
- tests/e2e/command-center.spec.ts
- tests/notebook-ralph.spec.ts

---

### P1. Marketplace and Module-Seam Cleanup (High)

Owner: Marketplace + Platform Architecture
Target window: Days 21-45

Problem:
- Deprecated marketplace entrypoint still used by page layer.
- Mixed direct orchestrator dependencies increase shallow coupling.

Evidence:
- app/marketplace/page.tsx
- lib/services/marketplace-om.ts
- lib/actions/marketplace-actions.ts

Changes:
1. Introduce a single marketplace facade module interface.
2. Migrate routes/actions/pages to facade-only dependency.
3. Add lint/CI rule banning deprecated module imports.

Acceptance criteria:
- No imports from deprecated marketplace-om entrypoint.
- Marketplace page and actions depend on one stable interface seam.
- CI fails on future deprecated seam regressions.

Verification:
- tests/e2e/marketplace.spec.ts
- tests/e2e/marketplace-concierge.spec.ts
- new tests/unit/__tests__/architecture/deprecated-marketplace-imports.test.ts

---

### P1. State Management Deepening (High)

Owner: Frontend Architecture
Target window: Days 30-60

Problem:
- Multiple overlapping stores reduce locality and create sync risk.
- Large route modules mix orchestration and rendering concerns.

Evidence:
- app/evidence-center/page.tsx
- lib/stores/protocol-store.legacy.ts
- lib/stores/protocol-store.ts
- lib/stores/protocol-store-composed.ts

Changes:
1. Define authoritative state ownership map for each workspace.
2. Retire legacy protocol store path and codify migration plan.
3. Extract route-level orchestration into focused hooks/modules.

Acceptance criteria:
- Store ownership document checked into docs.
- No legacy store imports from feature routes.
- Evidence center route reduced to compositional surface.

Verification:
- tests/unit/lib/stores/screening-store.test.ts
- tests/e2e/evidence-center.spec.ts
- tests/e2e/evidence-center-lifecycle.spec.ts
- new tests/unit/__tests__/architecture/store-ownership-contract.test.ts

---

### P2. Route Resilience Standardization (Medium)

Owner: Frontend Platform
Target window: Days 45-75

Problem:
- Error boundaries are concentrated in one module family.

Evidence:
- components/features/research-notebook/ErrorBoundary.tsx
- components/features/research-notebook/SynthesisErrorBoundary.tsx

Changes:
1. Define shared route resilience pattern for all workspace roots.
2. Apply standardized fallback and recovery semantics.
3. Add smoke tests for failure isolation by route.

Acceptance criteria:
- Every top-level route has resilient failure containment.
- Child module failure does not crash whole workspace.

Verification:
- tests/e2e/evidence-center-ux-audit.spec.ts
- tests/e2e/insights-center.spec.ts
- new tests/e2e/route-resilience.spec.ts

---

### P2. Database and External IO Scalability Guardrails (Medium)

Owner: Platform + Data
Target window: Days 60-90

Problem:
- Scalability controls and caching semantics are not uniformly enforced.

Evidence:
- packages/core/db/src/remote.ts
- app/marketplace/page.tsx

Changes:
1. Define and enforce DB client concurrency policy and metrics.
2. Introduce request dedup and caching policy for high-churn external lookups.
3. Add SLO checks for latency/error budgets on critical routes.

Acceptance criteria:
- Measured p95 latency and error-rate SLOs published and tracked.
- External data fetch hot paths covered by dedup/cache policy.

Verification:
- tests/unit/enterprise-readiness/slo-user-facing-tier.test.ts
- tests/unit/enterprise-readiness/slo-policy.test.ts
- tests/unit/__tests__/lib/cache/request-dedup.test.ts

## CI Guardrails (Must Add)

1. Architecture conformance suite run in CI:
   - Tenant enforcement tests
   - Deprecated seam import checks
   - Action error-envelope contract checks
2. Bundle budget gate for key workspaces:
   - command-center
   - notebook
   - evidence-center
3. Route resilience smoke tests on pull requests for critical user journeys.

## Delivery Cadence

### 0-30 Days
- Complete the current-wave P0 item (error/observability contract).
- Ship CI conformance baseline.
- Gate new feature merges on error-contract checks and bundle/resilience conformance.

### 31-60 Days
- Complete P1 performance and module-seam tasks.
- Remove deprecated marketplace seam usage.
- Finish store ownership map and legacy store retirement.

### 61-90 Days
- Complete P2 resilience and scalability guardrails.
- Publish architecture scorecard trend report.
- Re-evaluate tenant/auth seam track for re-entry based on business priority.

## Architecture Scorecard (Track Weekly)

1. Tenant seam compliance: percent routes/actions enforcing tenant context.
2. Error contract compliance: percent endpoints/actions returning standardized envelope.
3. Deprecated seam debt: count of deprecated imports in active routes/actions.
4. Bundle health: per-workspace budget pass/fail and delta trend.
5. Resilience coverage: percent top-level routes with error containment.
6. Test conformance: architecture suite pass rate in CI.

## Suggested Execution Model

1. Create one epic per P0/P1/P2 group.
2. Break into vertical slices with strict acceptance tests.
3. Require architecture conformance green before merge.
4. Record ADRs for any intentional exceptions.
