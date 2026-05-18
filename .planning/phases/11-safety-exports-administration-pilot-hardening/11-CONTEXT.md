# Phase 11: Exports, Administration & Pilot Hardening — Context

**Status:** Context captured  
**Milestone:** 3 — Safety Signal Workspace MVP  
**Depends on:** Phase 08, Phase 09, Phase 10

---

## Phase Goal

Make the Safety workspace pilot-ready for regulated reviewer use by adding reviewer-ready exports, durable administration controls, fuller audit coverage, and operator-visible diagnostics.

---

## <decisions>

### D-01. Export formats — PDF and DOCX only
- Phase 11 delivers reviewer-ready **PDF and DOCX** exports only.
- CSV and other export formats remain out of scope for this phase.

### D-02. Export scope — selected signal record only
- Exports are generated from the **currently selected Safety signal**.
- Phase 11 does not introduce bulk multi-signal export workflows.

### D-03. Export payload — regulated reviewer summary
- Every export must include:
  - source version
  - key disproportionality metrics
  - linked literature citations
  - current workflow state
  - reviewer rationale
  - export timestamp
- Phase 11 may not emit skeletal placeholder exports missing these fields.

### D-04. Export persistence — artifact plus audit event
- Generated exports must persist as `SafetyExportArtifact` rows.
- Export generation must also emit immutable `export_generated` audit events.

### D-05. Administration surface — remain inside the current Safety workspace
- Configuration and diagnostics stay in the existing Safety route shell for Phase 11.
- Do not introduce a separate standalone admin application or separate Safety route tree.

### D-06. Rule cadence — persist to durable storage
- Detection rule cadence must be persisted in the database.
- The current in-memory cadence map is not acceptable for pilot hardening.

### D-07. Access control — preserve Safety persona model
- `pv_admin` manages configuration and admin-only actions.
- `pv_reviewer` may generate exports and inspect diagnostics relevant to signal operations.
- `pv_read_only` remains read-only.

### D-08. Diagnostics scope — import failures, extraction failures, and citation gaps
- Operator-visible diagnostics for this phase must cover at least:
  - failed imports
  - failed extractions / summary generation failures
  - missing citations in AI-backed signal summaries
- Diagnostics must include operator-readable reasons rather than opaque status flags only.

### D-09. Audit completeness — include reviewer edits, config changes, and exports
- Audit coverage for Phase 11 must include:
  - imports
  - assignments
  - transitions
  - reviewer literature decisions / reviewer edits
  - configuration changes
  - export generation
- Audit records remain append-only.

### D-10. Stay aligned with the current queue-first workflow
- Phase 11 augments the existing queue-first review surface rather than replacing it.
- The tab-based Safety Agent shell remains deferred to Phase 12.

</decisions>

---

## <specifics>

### Existing Reusable Seams

| Surface | Current Path | Role in Phase 11 |
|---|---|---|
| Export artifact persistence | `packages/core/domain/src/safety/entities.ts`, `packages/core/db/src/repositories/sql-safety-repository.ts` | Existing durable export artifact contract |
| Config API and service | `app/api/safety/config/route.ts`, `lib/services/safety/config-service.ts` | Existing monitored product/event/rule configuration seam |
| Audit API and service | `app/api/safety/audit/route.ts`, `lib/services/safety/audit-service.ts` | Existing append-only audit retrieval seam |
| Safety route shell | `app/safety/page.tsx`, `components/features/safety/layout/SafetyWorkspace.tsx` | Existing queue-first workspace to extend |
| Signal detail surface | `components/features/safety/signal/SignalDetailPanel.tsx` | Existing selected-signal surface for exports and admin actions |

### Current Gaps Confirmed On Disk
- Detection rule cadence is currently stored in-memory only in `SafetyConfigService`
- Export persistence exists at the repository level but no export service or Safety export route exists
- Audit recording currently covers imports, assignments, and transitions only
- No Safety diagnostics route or reviewer-visible diagnostics surface exists yet

### Phase 11 Outcome Shape
- Reviewers can generate PDF or DOCX summaries from a selected signal
- Export generation is persisted and auditable
- Admins can manage durable Safety configuration including cadence
- Users can inspect operator-readable diagnostics for failed runs and citation gaps
- Audit coverage expands to reviewer edits, config changes, and exports

</specifics>

---

## <canonical_refs>
- `.planning/ROADMAP.md`
- `.planning/REQUIREMENTS.md`
- `.planning/STATE.md`
- `.planning/phases/10-safety-literature-monitoring-ai-traceability/10-01-SUMMARY.md`
- `.planning/phases/10-safety-literature-monitoring-ai-traceability/10-02-SUMMARY.md`
- `.planning/phases/10-safety-literature-monitoring-ai-traceability/10-03-SUMMARY.md`
- `packages/core/domain/src/safety/entities.ts`
- `packages/core/db/src/bootstrap.ts`
- `packages/core/db/src/repositories/sql-safety-repository.ts`
- `lib/services/safety/config-service.ts`
- `lib/services/safety/audit-service.ts`
- `app/api/safety/config/route.ts`
- `app/api/safety/audit/route.ts`
- `components/features/safety/layout/SafetyWorkspace.tsx`
- `components/features/safety/signal/SignalDetailPanel.tsx`

</canonical_refs>

---

## <deferred>
- Bulk export across multiple signals
- Dedicated standalone admin app or route tree
- Notification workflows beyond current operational diagnostics
- The tabbed Safety Agent shell and right-rail redesign (Phase 12)

</deferred>