# Phase IC-03: Clinical Development Lifecycle Expansion — Context

**Status:** Completed
**Milestone:** 4 — Insight Center Expansion
**Depends on:** IC-01

---

## Phase Goal

Replace the generic clinical zone browse experience with a stage-driven lifecycle shell spanning planning, startup, enrollment, interim readout, and reporting.

---

## <decisions>

### D-01. Use lifecycle stages instead of lens-style exploration for the clinical zone
- The clinical workspace is organized by trial lifecycle stages.
- Each stage carries its own operating question and deliverables.

### D-02. Reuse the existing selected-signal model
- No new clinical-specific store is introduced in this phase.
- The lifecycle shell consumes the current selected signal and keeps it zone-correct.

</decisions>

---

## <specifics>

- `components/features/insights/clinical-workspace.tsx` owns the lifecycle shell.
- `app/insights/page.tsx` renders it when the active zone is `Clinical Development`.
- Focused validation lives in `tests/insights-clinical-workspace.test.tsx`.
