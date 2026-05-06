# 04-15 SUMMARY: Screening Persistence and Rerun Server Actions

**Status:** ✅ Completed  
**Phase:** 04-synthesis-mission-intelligence  
**Plan:** 04-15  
**TDD:** RED → GREEN ✓  

## What Was Built

### New Files
- `lib/actions/research/screening-actions.ts` — server actions for `saveScreeningDecision`, `listScreeningState`, `rerunSynthesisFromScreening`
- `lib/db/migrations/008_research_screening.sql` — schema migration adding `research_screening_decisions` and `research_screening_methods` tables
- `tests/unit/integration/research-screening-actions.test.ts` — 6 integration tests covering all three server actions

### Modified Files
- `packages/core/db/src/repositories/sql-notebook-repository.ts` — added `ScreeningDecisionRow`, `ScreeningMethodsRow` types; `saveScreeningDecision`, `listScreeningState`, `markScreeningRerun` methods; `rebuildScreeningMethods`, `mapScreeningDecision`, `mapMethodsSnapshot`, `fetchMethodsRow`, `fetchMethodsSnapshot` private helpers
- `packages/core/db/src/bootstrap.ts` — added `CREATE TABLE IF NOT EXISTS research_screening_decisions` and `research_screening_methods` to schema bootstrap (used by `ensureResearchSchema`)
- `lib/services/research/notebook-service.ts` — added `saveScreeningDecision`, `listScreeningState`, `markScreeningRerun` delegation methods

## Test Results
```
✓ tests/unit/integration/research-screening-actions.test.ts (6 tests) 18ms
```

All 6 tests pass (run in isolation as per shared file-db conventions for these integration suites):
1. persists a screening decision and returns the saved row
2. lists screening state with methods snapshot counts  
3. returns empty state for a new notebook
4. blocks rerun when no included sources exist
5. skips rerun when included source membership has not changed
6. reruns synthesis when included source membership changes

## Schema Design
- `research_screening_decisions` — one row per (notebook_id, source_id) with `UNIQUE` constraint enabling upsert; stores decision, relevance_score, supporting_quote, explanation
- `research_screening_methods` — one row per notebook_id (methods snapshot); tracks counts, included source IDs, narrative summary, and last-rerun source membership for delta detection

## Key Patterns
- `saveScreeningDecision` rebuilds the methods snapshot on every save via `rebuildScreeningMethods` so counts stay consistent
- `rerunSynthesisFromScreening` uses `needsSynthesisRerun` (from plan 04-14) to skip redundant reruns by comparing `lastRerunSourceIds` vs current `includedSourceIds`
- The migration file avoids leading SQL comments to work with the existing `initializeResearchDB` runner which filters comment-only statements

## Migration Application
Schema was applied to the on-disk `helix.db` via `sqlite3 helix.db < lib/db/migrations/008_research_screening.sql`. For new environments the migration is picked up automatically by `initializeResearchDB()` (once the underlying 001 migration idempotency is fixed).

## Next Step
`04-16`: Screening tab UI, exact-quote card, methods metadata display, and rerun controls in the Research Notebook workspace.
