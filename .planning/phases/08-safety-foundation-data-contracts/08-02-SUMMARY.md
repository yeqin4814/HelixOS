---
phase: 08-safety-foundation-data-contracts
plan: 02
status: complete
timestamp: 2026-05-05T23:31:00Z
tests_passed: 6
lint_status: pass
---

# Phase 08 Plan 02 SUMMARY: Safety Services and API Routes

## Objective
Add the role-gated Safety API surface and service layer so the module has real backend contracts before the UI shell is wired.

## Completed

### Service layer
- Added `lib/services/safety/import-service.ts`
  - Creates versioned import manifests backed by `SafetyImport` + `SafetySourceVersion`
  - Maps operator-facing import status into `pending`, `completed`, `failed`
  - Exposes signal list, signal detail, and transition operations against the Safety repository
- Added `lib/services/safety/config-service.ts`
  - Persists monitored products, monitored events, and detection rule thresholds
  - Returns a config overview shaped for downstream queue/admin UI consumers
  - Carries cadence at the service contract layer for Wave 2 config workflows
- Added `lib/services/safety/audit-service.ts`
  - Emits typed Safety audit events for import creation and signal transitions
  - Exposes signal-scoped event retrieval for the dedicated audit route

### API routes
- Added `app/api/safety/imports/route.ts`
  - `GET` lists import manifests
  - `POST` creates an import manifest and emits an audit event
  - Role-gated to PV users, with mutation restricted to `pv_admin`
- Added `app/api/safety/config/route.ts`
  - `GET` returns monitored products, events, and rules
  - `POST` creates product, event, or rule records through a discriminated request shape
  - Mutation restricted to `pv_admin`
- Added `app/api/safety/signals/route.ts`
  - `GET` returns provenance-aware signal list filters
- Added `app/api/safety/signals/[signalId]/route.ts`
  - `GET` returns signal detail plus transition history
- Added `app/api/safety/signals/[signalId]/transition/route.ts`
  - `POST` enforces protected transitions with required rationale
  - Records the transition and emits a Safety audit event
- Added `app/api/safety/audit/route.ts`
  - `GET` returns dedicated Safety event history rather than generic semantic audit payloads

### Tests
- Added `tests/safety/safety-api-routes.test.ts`
  - Verifies import manifests expose source-versioned failure states
  - Verifies config workflows persist products/events/rules with cadence in service output
  - Verifies audit events are emitted for imports and transitions
  - Verifies transition route rejects missing rationale
  - Verifies audit route returns `{ events }`
  - Verifies signals route returns provenance-aware payloads

## Validation
- `npx vitest run tests/safety/safety-api-routes.test.ts` ✓
- `npm run lint -- lib/services/safety app/api/safety tests/safety/safety-api-routes.test.ts` ✓

## Files Added
- `lib/services/safety/import-service.ts`
- `lib/services/safety/config-service.ts`
- `lib/services/safety/audit-service.ts`
- `app/api/safety/imports/route.ts`
- `app/api/safety/config/route.ts`
- `app/api/safety/signals/route.ts`
- `app/api/safety/signals/[signalId]/route.ts`
- `app/api/safety/signals/[signalId]/transition/route.ts`
- `app/api/safety/audit/route.ts`
- `tests/safety/safety-api-routes.test.ts`

## Remaining for Phase 08
- Wave 3 only: wire the Safety workspace UI to these backend contracts and replace the current mock-only shell.
