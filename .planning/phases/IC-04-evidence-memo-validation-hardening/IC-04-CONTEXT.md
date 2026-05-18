# Phase IC-04: Evidence, Memo, And Validation Hardening — Context

**Status:** Completed
**Milestone:** 4 — Insight Center Expansion
**Depends on:** IC-02, IC-03

---

## Phase Goal

Add a reusable selected-signal workbench that supports evidence drill-in, memo drafting, and a visible end-to-end validation path into Evidence Center.

---

## <decisions>

### D-01. Make the workbench reusable across zones
- Evidence and memo surfaces are anchored to the selected signal, not to one specific zone.
- The workbench appears whenever a signal is selected.

### D-02. Reuse the existing Evidence Center verification seam
- The workbench calls the existing `handleVerifyRigor` path.
- No duplicate evidence-verification route is introduced.

</decisions>

---

## <specifics>

- `components/features/insights/action-workbench.tsx` owns the evidence and memo tabs plus validation state.
- `app/insights/page.tsx` renders the workbench below the active workspace when a signal is selected.
- Focused validation lives in `tests/insights-action-workbench.test.tsx`.
