---
phase: 08-safety-foundation-data-contracts
checkpoint: wave-2-3-handoff
status: ready-for-wave-2
timestamp: 2026-05-05T23:07:00Z
context_checkpoint: wave-1-complete
---

# Phase 08 HANDOFF: Wave 2 & 3 Ready for Autonomous Execution

## Wave 1 Status: ✓ COMPLETE & COMMITTED

- Domain entities (11 types) + repository contract (23 ops) — stabilized
- PV roles integrated into shared auth model
- 10 Safety tables bootstrapped in DB
- SQL repository fully implemented (350 LOC)
- Tests: 7/7 passing | Lint: 0 errors, 0 warnings
- Git: 42e63a22 — commit includes all Wave 1 artifacts

**Wave 1 provides:** Type-safe domain + persistence foundation for later waves

---

## Wave 2 (Services & APIs): READY FOR EXECUTION

### Tasks
1. **Service Layer** (import-service, config-service, audit-service)
   - Follow notebook-service pattern (bounded service → repository)
   - 3 services, ~200 LOC each
   - TDD: tests first (import manifests, config persistence, audit emission)

2. **API Routes** (6 dedicated endpoints)
   - `/api/safety/imports` (GET list, POST create)
   - `/api/safety/config` (GET, POST monitored products/events)
   - `/api/safety/signals` (GET list with filters)
   - `/api/safety/signals/[signalId]` (GET detail)
   - `/api/safety/signals/[signalId]/transition` (POST state change + rationale)
   - `/api/safety/audit` (GET event history)
   - All routes: requireAuthenticated + requireRole(PV roles) + zod validation
   - TDD: auth tests, transition validation tests, audit emission tests

### Plan Reference
- File: `.planning/phases/08-safety-foundation-data-contracts/08-02-PLAN.md`
- Depends on: Wave 1 ✓
- Autonomy: Fully autonomous (no user checkpoints)
- Estimated context: ~20-25%

### Key Design Constraints
- Services: No business logic in routes (services only)
- Audit: Every mutation (import, config change, transition) emits Safety audit event
- Validation: Use zod for all inputs; transitions require rationale
- Auth: PV roles from AppRoleSchema (already extended in Wave 1)
- Pattern: Follow existing audit-service from `packages/core/agents/src/semantic/audit-service.ts`

---

## Wave 3 (UI Workspace): READY FOR EXECUTION

### Tasks
1. **SafetyWorkspace Components** (queue-first layout)
   - Already scaffolded: `components/features/safety/SafetyWorkspace.tsx` + mock data
   - Needs: Real data fetching from Wave 2 APIs, detail/evidence/audit panels
   - TDD: test route rendering, panel interactions, role-based visibility

### Plan Reference
- File: `.planning/phases/08-safety-foundation-data-contracts/08-03-PLAN.md`
- Depends on: Wave 2 ✓
- Autonomy: Fully autonomous
- Estimated context: ~15-20%

---

## Execution Path Forward

### Immediate Next (Wave 2 & 3):
```
08-Wave-2 (services + routes)
  → tests: 08-api-routes.test.ts
  → lint: app/api/safety + lib/services/safety
  → 08-02-SUMMARY.md

08-Wave-3 (UI workspace)
  → tests: 08-workspace.test.tsx  
  → lint: components/features/safety
  → 08-03-SUMMARY.md

Then: Commit all 3 waves together → Phase 08 COMPLETE
```

### Phase 09-11 Execution (Slices 1, 2, 4):
Per user request "proceed TDD with 3, 1, 2, 4":
- **Phase 10** (Slice 3: Literature Monitoring) — after Phase 08 completes
- **Phase 09a** (Slice 1: FAERS Import → Queue)
- **Phase 09b** (Slice 2: Signal Detail → Review)
- **Phase 11** (Slice 4: Exports & Admin)

---

## Compliance & Design Notes

### STRIDE Coverage (from 08-CONTEXT.md)
- T-08-01 (E - auth): Wave 2 routes enforce requireRole(PV roles) ✓
- T-08-02 (T - transitions): Wave 2 routes validate actor + rationale + state ✓
- T-08-03 (R - audit): Wave 2 audit service emits on all mutations ✓
- T-08-04, 05, 06: Wave 2 API routes implement all mitigations ✓

### Test Patterns (TDD Approach)
- **RED:** Write test expecting behavior X
- **GREEN:** Implement X minimally to pass
- **REFACTOR:** Clean up while keeping tests green
- Each Wave 2 service gets ~3-5 focused tests
- Each Wave 2 route gets ~2-3 auth/validation tests
- Each Wave 3 component gets ~2-3 interaction tests

### Files Ready for Wave 2 Start
- Domain types: `packages/core/domain/src/safety/entities.ts` ✓
- Repository: `packages/core/db/src/repositories/sql-safety-repository.ts` ✓
- Auth roles: `packages/core/api/src/types.ts` (AppRole extended) ✓
- Reference patterns: `packages/core/agents/src/semantic/audit-service.ts` (audit pattern)
- Reference routes: `app/api/agents/semantic/audit/route.ts` (route pattern)

---

## Token Budget

- **Wave 1:** ~15% of context ✓
- **Wave 2 (estimate):** ~20-25% 
- **Wave 3 (estimate):** ~15-20%
- **Commits + handoff:** ~5-10%
- **Total for Waves 2-3:** ~40-55% (well under single-agent capacity)

---

## Handoff Checklist

- [x] Wave 1 complete + committed + SUMMARY created
- [x] Wave 2 plan exists with service + route specs
- [x] Wave 3 plan exists with UI specs
- [x] All base types + auth roles ready
- [x] Design patterns documented (see references above)
- [x] Test patterns ready (TDD RED-GREEN-REFACTOR)
- [x] Threat model mapped to implementations
- [ ] Wave 2 execution start ← NEXT
- [ ] Wave 3 execution start ← after Wave 2 completes
- [ ] 08-02-SUMMARY creation ← during Wave 2
- [ ] 08-03-SUMMARY creation ← during Wave 3
- [ ] All three waves committed together ← end of Phase 08

---

**Status:** PHASE 08 WAVE 1 COMPLETE | WAVES 2-3 AUTONOMOUS READY
**Next:** GSD Agent continues with Wave 2 services + API routes (TDD mode)
