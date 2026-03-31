# Testing Strategy - HelixOS

**Last updated:** 2026-03-31T11:29:02Z
**Confidence:** Medium

## Infrastructure

- **Unit/Integration:** `vitest` (Next.js context-aware tests)
- **E2E/Browser:** `playwright` (High-fidelity scenario tests)
- **Environment:** `jsdom` for React Testing Library

## Test Frameworks

| Format | Purpose | Details |
|--------|---------|---------|
| **Ralph-Loop** | Autonomous E2E pipeline verification | `.ralph/` task-based validation |
| **Vitest** | Component unit tests and hook logic | `tests/*.unit.test.ts` |
| **Playwright** | Business scenario E2E (Navigation, Ingestion, Synthesis) | `tests/*.scenario.ts` |

## Locators & Selector Patterns

- **Decoupled Locators:** Use `data-testid` where possible (e.g., `data-testid="step-next"`) to avoid test breakage on UI/text changes.
- **Role-based Testing:** Simulate personas by setting `localStorage` (`helix_session_unlocked`, `helix_demo_role`).

## Critical Test Scenarios

- **OMOP ETL Pipeline:** Verified across 4 stages (Load, Map, Transform, Verify) with mandatory Pre-flight checks.
- **Research Ingestion:** Validating PDF/Word document extraction and synthesis into "Territories".
- **Agent Orchestration:** Checking the "Plan-Exec-Verify" loop integration within the `TeamOrchestrator`.

## Directory Naming

- **Tests:** `tests/` and `vitest-tests/`
- **Output:** `test-results/` and `clinivisa_test_output.json`

## Commands

- `npm run test` — Run all Vitest unit/integration tests
- `npx playwright test` — Run all Playwright E2E tests
- `npm run test:omop` — Targeted OMOP conversion pipeline validation
