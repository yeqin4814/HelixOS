# Phase IC-02: Business Decision Zone Expansion — Context

**Status:** Completed
**Milestone:** 4 — Insight Center Expansion
**Depends on:** IC-01

---

## Phase Goal

Turn the Commercial Insights zone from a static card canvas into an operating workflow with a business signal queue, named watchlists, a comparison set, and an in-place brief composer.

---

## <decisions>

### D-01. Build on the live `/insights` route instead of creating a parallel route tree
- The existing `app/insights/page.tsx` remains the route entry.
- Zone-specific workspaces are composed inside the current route.

### D-02. Keep the first business workflow scoped to business-facing signals only
- The business workspace uses `Commercial Insights` and `Market Access` signals.
- Other zones remain out of scope for this phase.

### D-03. Preserve the existing executive briefing and Evidence Center handoff seams
- Business workflow state must remain compatible with the selected-signal briefing flow.
- No duplicate briefing or verification route is introduced here.

</decisions>

---

## <specifics>

- `components/features/insights/business-workspace.tsx` owns the workflow rail, watchlists, comparison set, and brief composer.
- `lib/insights/signals.ts` includes enough business-facing signals to make the comparison set real in the running app.
- Focused validation lives in `tests/insights-business-workspace.test.tsx`.
