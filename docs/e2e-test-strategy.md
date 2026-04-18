# E2E Test Strategy — Helix OS

> Audit date: 2026-04-17 | Issue #37 mega-plan review

## Current State

- **32 Playwright spec files** in `tests/`
- Config: single Chromium project, `storageState` auth, dev server on `:3000`
- No CI gating — tests are not run in any pipeline today
- Auth is mocked via `localStorage` keys (`helix_demo_role`, `helix_session_unlocked`)

---

## Full Spec Inventory (32 files)

### Tier 1 — KEEP (core flows, likely functional)

| # | File | Route(s) | Domain | Assessment |
|---|------|----------|--------|------------|
| 1 | `evidence-center.spec.ts` | `/evidence-center` | Evidence lifecycle | 312 lines, thorough canvas/sandbox/reporting coverage. **Core flow.** |
| 2 | `discover.spec.ts` | `/research-notebook` | Research discovery | 276 lines, search → results → add-to-notebook. **Core flow.** |
| 3 | `command-center.spec.ts` | `/command-center` | Governance | KPIs, risk heatmap, mission-control nav. **Core flow.** |
| 4 | `marketplace.spec.ts` | `/marketplace` | Data catalog | Hero search, categories, filters. **Core flow.** |
| 5 | `operations-lineage.spec.ts` | `/lineage` | Data lineage | 117 lines, lifecycle inventory, DAG interaction. **Core flow.** |

### Tier 2 — KEEP with caution (valuable but may need selector updates)

| # | File | Route(s) | Assessment |
|---|------|----------|------------|
| 6 | `evidence-center-lifecycle.spec.ts` | `/evidence-center` | Hardcoded `localhost:3000` in goto (bypasses `baseURL`). Good lifecycle flow. |
| 7 | `evidence-stakeholder-portal.spec.ts` | `/evidence-center` | Focus modal + portal tests. Relies on `data-testid`. |
| 8 | `sub-agent-panel.spec.ts` | `/quality/agents`, `/policies/agents` | 187 lines, excellent `data-testid` usage. |
| 9 | `lineage.spec.ts` | `/quality/lineage` | KPIs + blast-radius scenarios. |
| 10 | `insights-center.spec.ts` | `/insights` | Category tabs, stencil names. Uses `execSync` import (unused?). |
| 11 | `agentic-marketplace.spec.ts` | `/agentic-marketplace` | Intent → Brokerage flow. 60s LLM timeout. |
| 12 | `policies.spec.ts` | `/policies` | Simple smoke test, 15 lines. |
| 13 | `quality-ai.spec.ts` | `/quality`, `/ai-model-registry` | Simple smoke, 21 lines. |

### Tier 3 — MARK as skipped (duplicate, fragile, or niche)

| # | File | Route(s) | Reason to skip |
|---|------|----------|----------------|
| 14 | `agent-hardening.spec.ts` | `/governance/agents` | Hardcoded `localhost:3000`; references route `/governance/agents` that may not exist; uses broken `page.locator('placeholder=...')` syntax. |
| 15 | `agentic-dqm-loop.spec.ts` | `/quality/fit-assessment` | Calls `test.setTimeout` twice; duplicates `us-011-012-verification.spec.ts`. |
| 16 | `ai-model-registry.spec.ts` | `/ai-model-registry` | Duplicated by `quality-ai.spec.ts`. Keep one. |
| 17 | `ai-observability.spec.ts` | `/ai-observability` | Ops-lead persona smoke test; low-value assertions. |
| 18 | `business-persona.spec.ts` | `/marketplace/datasets` | 120s timeout; relies on LLM calls; fragile concierge interaction. |
| 19 | `data-contracts.spec.ts` | `/contracts` | Ops-lead persona smoke test. |
| 20 | `data-lineage.spec.ts` | `/lineage` | Duplicates `operations-lineage.spec.ts` with weaker assertions. |
| 21 | `data-observability.spec.ts` | `/observability` | Ops-lead persona smoke test. |
| 22 | `data-triage-hub.spec.ts` | `/triage-hub` | Duplicates `operations-lead.spec.ts` triage section. |
| 23 | `fit-library.spec.ts` | `/quality/fit-library` | Hardcoded mock data names; breaks on any data change. |
| 24 | `insights-hardening.spec.ts` | `/insights` | Duplicates `insights-center.spec.ts` with less coverage. |
| 25 | `issues-triage-hardening.spec.ts` | `/command-center/issues` | Hardcoded row count (`toHaveCount(5)`); brittle. |
| 26 | `marketplace-concierge.spec.ts` | `/marketplace` | 60s LLM timeout; concierge UI may have changed. |
| 27 | `mission-control-fleet.spec.ts` | `/command-center/mission-control` | Mocks API routes inline (108 lines); essentially a unit test. |
| 28 | `operations-lead.spec.ts` | `/triage-hub`, `/observability` | Broad persona test; duplicated by domain-specific specs. |
| 29 | `policy-subroutes.spec.ts` | `/policies/codified`, `/policies/lifecycle` | Extremely weak assertions (`h1, h2, h3 first visible`). |
| 30 | `products.spec.ts` | `/marketplace/products` | Hardcoded mock product names. |
| 31 | `scorecard.spec.ts` | `/command-center/scorecard` | 16-line smoke test with no interaction. |
| 32 | `us-011-012-verification.spec.ts` | `/quality/fit-assessment` | One-off user-story verification; not a reusable flow. |

---

## 5 Core E2E Flows to Maintain

These map to the five highest-value user journeys in Helix OS:

### 1. Auth flow (login → session → protected route)
- **Status:** No spec exists today. Auth is faked via `localStorage`.
- **Action:** Create `auth.spec.ts` when real auth is implemented.
- **Spec outline:** Login page → valid credentials → redirected to `/command-center` → refresh retains session → logout clears state.

### 2. Protocol lifecycle (create → edit → save → version)
- **Covered by:** `evidence-center.spec.ts` (Tier 1)
- **Flow:** Navigate to Evidence Center → open Study Canvas → configure PICO → run feasibility → generate report.

### 3. Research discovery (search → results → add to notebook)
- **Covered by:** `discover.spec.ts` (Tier 1)
- **Flow:** Open Research Notebook → search PubMed/semantic → view results → add to notebook → verify notebook entry.

### 4. Evidence Center workflow (create study → workflow → lock)
- **Covered by:** `evidence-center.spec.ts` + `evidence-center-lifecycle.spec.ts` (Tier 1 + Tier 2)
- **Flow:** Desk portfolio view → Canvas blueprint → Toolkit templates → Sandbox feasibility → Reporting synthesis.

### 5. Agent interaction (chat → response → trace visible)
- **Covered by:** `agentic-marketplace.spec.ts` (Tier 2, partially)
- **Action:** Strengthen with explicit agent-trace assertions once AI observability stabilizes.
- **Flow:** Declare intent in marketplace → agent matches products → agent status bar visible → trace/reasoning accessible.

---

## Criteria for Adding New E2E Tests

Add a new E2E spec when **all** of the following are true:

1. **User-facing critical path** — the flow involves real user value (not internal plumbing)
2. **Stable selectors** — the page has `data-testid` attributes or stable ARIA roles
3. **No LLM dependency** — the test must not depend on live AI responses (mock them)
4. **Deterministic data** — the test uses seeded/mock data, not live API responses
5. **Not duplicated** — no existing spec already covers the same route + interaction

### When NOT to write E2E tests
- Smoke tests that only check `heading visible` — use component tests instead
- Persona-switching variations — test persona logic in unit tests
- Specs that require >30s timeouts for LLM calls

---

## Recommended Next Steps

1. Add `test.describe.configure({ mode: 'serial' })` to long lifecycle specs
2. Fix all hardcoded `localhost:3000` URLs → use relative paths (leverage `baseURL`)
3. Add `.skip` annotations to Tier 3 specs with a `// TODO: prune or rewrite` comment
4. Create a CI job that runs only Tier 1 specs on PR merge
5. Track spec health: if a Tier 2 spec fails 3x in a row, demote to Tier 3
