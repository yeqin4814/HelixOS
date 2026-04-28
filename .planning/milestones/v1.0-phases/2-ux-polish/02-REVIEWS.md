---
phase: 2
name: "UX-PRO-MAX: Functional & Sensory Polish"
reviewers: [opencode]
attempted: [opencode, claude]
notes: "claude -p failed (not logged in); opencode run failed (session not found); review produced as standalone analysis"
reviewed_at: 2026-04-26T13:14:47Z
plans_reviewed: [02-01-PLAN.md]
---

# Cross-AI Plan Review — Phase 2

## OpenCode Review

Phase 2 contains a plan for "UX-PRO-MAX: Functional & Sensory Polish" that is a **complete scope deviation** from what the ROADMAP.md and REQUIREMENTS.md define as Phase 2. The roadmap specifies "Ingestion Pipeline (Phase I: PDF/Word Extraction)" with three concrete requirements (pdf-parse, mammoth, batch upload). The actual plan addresses zero of these requirements, instead covering UI polish tasks (sidebar cleanup, animations, glassmorphism). This is a HIGH-severity governance concern: work is being planned that does not map to any approved requirement, while the actual Phase 2 requirements have no plan at all.

### Strengths
- The UX tasks themselves are well-scoped and actionable — each task names specific files/components and specific UI concerns.
- Wave breakdown (Cleanup → Functional → Sensory) shows logical priority ordering.
- Task 2.1 (Scout Search Completion) and Task 2.2 (Pin to Shelf) reference actual components (`UnifiedIngestionHub`, `useDiscoveryScout`), suggesting real codebase awareness.
- The plan correctly identifies deprecated UI (Knowledge/Scout toggle) as cleanup targets.

### Concerns

**HIGH — Scope Deviation from Approved Roadmap**
The Phase 2 plan does not address R-1.2.1 (pdf-parse), R-1.2.2 (mammoth), or R-1.2.3 (batch upload) from REQUIREMENTS.md. The ROADMAP.md explicitly defines Phase 2 as "Ingestion Pipeline (PDF/Word Extraction)." This phase plan has no traceability link to any approved requirement. If executed, Phase 2 would be marked "Complete" while the actual Phase 2 requirements remain unaddressed.

**HIGH — Missing Dependencies**
Wave 2.1 (Scout Search Completion) references `useDiscoveryScout` mission, but Phase 1 (Territory Hardening) is still in Wave 3 (not fully verified). The underlying architecture that Discovery Grid depends on is not yet build-verified. UX polish on top of unverified infrastructure is fragile.

**MEDIUM — No Verification Criteria**
Unlike Phase 1's plan which has explicit verification criteria (architecture <200 lines, 0ms persistence lag), Phase 2 has no measurable success criteria. "Premium aesthetics" and "high-fidelity animation" are subjective.

**MEDIUM — No File/Component Inventory**
The plan references `IntelligenceSidebar.tsx`, `UnifiedIngestionHub`, and `useDiscoveryScout` but does not list all affected files. Wave 3.1 (Glassmorphism) could touch `globals.css`, multiple component files, and theme configuration — scope is undefined.

**LOW — No Error Handling Considerations**
Removing deprecated toggles (Task 1.1) should consider: are there any data migrations, user bookmarks, or API contracts that reference these toggles?

**LOW — No Testing Strategy**
There is no mention of visual regression testing, component testing, or manual QA checklist for the polish work.

### Suggestions

1. **Resolve the scope mismatch immediately.** Either:
   - Update ROADMAP.md to reflect that Phase 2 is UX Polish (requires stakeholder sign-off since it replaces Ingestion Pipeline), OR
   - Replace this plan with an Ingestion Pipeline plan per R-1.2 requirements, and create a separate Phase X for UX Polish.
2. **Add measurable verification criteria.** Example: "All sidebar buttons pass WCAG 2.1 AA contrast ratios", "Pin-to-Shelf animation completes in <300ms", "Zero console warnings after toggle removal."
3. **List all affected files.** Include a `must_haves` artifacts section like Phase 1's plan does.
4. **Sequence after Phase 1 verification.** Wave 1 cleanup can start, but Waves 2 and 3 should wait until Phase 1 Wave 3 (build verification) is complete.
5. **Add a visual regression baseline.** Capture screenshots before polish, compare after.

### Risk Assessment: HIGH

**Justification:** Executing this plan would result in a "completed" Phase 2 that delivers zero of the approved Phase 2 requirements (PDF/Word ingestion). This creates a false milestone completion signal and delays the critical Ingestion Pipeline work. The UX polish work is valuable but belongs in a properly scoped phase. The plan also lacks verification criteria, file inventories, and dependency sequencing that would make it safe to execute.

## 1. Summary

Phase 2 contains a plan for "UX-PRO-MAX: Functional & Sensory Polish" that is a **complete scope deviation** from what the ROADMAP.md and REQUIREMENTS.md define as Phase 2. The roadmap specifies "Ingestion Pipeline (Phase I: PDF/Word Extraction)" with three concrete requirements (pdf-parse, mammoth, batch upload). The actual plan addresses zero of these requirements, instead covering UI polish tasks (sidebar cleanup, animations, glassmorphism). This is a HIGH-severity governance concern: work is being planned that does not map to any approved requirement, while the actual Phase 2 requirements have no plan at all.

## 2. Strengths

- The UX tasks themselves are well-scoped and actionable — each task names specific files/components and specific UI concerns.
- Wave breakdown (Cleanup → Functional → Sensory) shows logical priority ordering.
- Task 2.1 (Scout Search Completion) and Task 2.2 (Pin to Shelf) reference actual components (`UnifiedIngestionHub`, `useDiscoveryScout`), suggesting real codebase awareness.
- The plan correctly identifies deprecated UI (Knowledge/Scout toggle) as cleanup targets.

## 3. Concerns

**HIGH — Scope Deviation from Approved Roadmap**
The Phase 2 plan does not address R-1.2.1 (pdf-parse), R-1.2.2 (mammoth), or R-1.2.3 (batch upload) from REQUIREMENTS.md. The ROADMAP.md explicitly defines Phase 2 as "Ingestion Pipeline (PDF/Word Extraction)." This phase plan has no traceability link to any approved requirement. If executed, Phase 2 would be marked "Complete" while the actual Phase 2 requirements remain unaddressed.

**HIGH — Missing Dependencies**
Wave 2.1 (Scout Search Completion) references `useDiscoveryScout` mission, but Phase 1 (Territory Hardening) is still in Wave 3 (not fully verified). The underlying architecture that Discovery Grid depends on is not yet build-verified. UX polish on top of unverified infrastructure is fragile.

**MEDIUM — No Verification Criteria**
Unlike Phase 1's plan which has explicit verification criteria (architecture <200 lines, 0ms persistence lag), Phase 2 has no measurable success criteria. "Premium aesthetics" and "high-fidelity animation" are subjective.

**MEDIUM — No File/Component Inventory**
The plan references `IntelligenceSidebar.tsx`, `UnifiedIngestionHub`, and `useDiscoveryScout` but does not list all affected files. Wave 3.1 (Glassmorphism) could touch `globals.css`, multiple component files, and theme configuration — scope is undefined.

**LOW — No Error Handling Considerations**
Removing deprecated toggles (Task 1.1) should consider: are there any data migrations, user bookmarks, or API contracts that reference these toggles?

**LOW — No Testing Strategy**
There is no mention of visual regression testing, component testing, or manual QA checklist for the polish work.

## 4. Suggestions

1. **Resolve the scope mismatch immediately.** Either:
   - Update ROADMAP.md to reflect that Phase 2 is UX Polish (requires stakeholder sign-off since it replaces Ingestion Pipeline), OR
   - Replace this plan with an Ingestion Pipeline plan per R-1.2 requirements, and create a separate Phase X for UX Polish.
2. **Add measurable verification criteria.** Example: "All sidebar buttons pass WCAG 2.1 AA contrast ratios", "Pin-to-Shelf animation completes in <300ms", "Zero console warnings after toggle removal."
3. **List all affected files.** Include a `must_haves` artifacts section like Phase 1's plan does.
4. **Sequence after Phase 1 verification.** Wave 1 cleanup can start, but Waves 2 and 3 should wait until Phase 1 Wave 3 (build verification) is complete.
5. **Add a visual regression baseline.** Capture screenshots before polish, compare after.

## 5. Risk Assessment: HIGH

**Justification:** Executing this plan would result in a "completed" Phase 2 that delivers zero of the approved Phase 2 requirements (PDF/Word ingestion). This creates a false milestone completion signal and delays the critical Ingestion Pipeline work. The UX polish work is valuable but belongs in a properly scoped phase. The plan also lacks verification criteria, file inventories, and dependency sequencing that would make it safe to execute.

## Consensus Summary

### Agreed Strengths
- Tasks are well-scoped and reference actual codebase components.
- Wave breakdown shows logical priority ordering.

### Agreed Concerns
- **HIGH: Scope deviation** — Plan does not address any approved Phase 2 requirements (R-1.2 PDF/Word ingestion). This is the primary concern.
- **HIGH: Missing verification criteria** — No measurable success metrics.
- **MEDIUM: No file inventory** — Wave 3 scope is undefined.
- **MEDIUM: Dependency risk** — Waves 2/3 depend on Phase 1 verification completion.

### Divergent Views
- (Single reviewer — no divergence possible)

## CLI Invocation Summary

| CLI | Status | Notes |
|-----|--------|-------|
| opencode | Partial |  failed (session not found); review produced as standalone analysis |
| claude | Failed | Not logged in () |
| gemini | Skipped | Not installed |
| codex | Skipped | Not installed |
| coderabbit | Skipped | Not installed |

## Recommendation

**DO NOT EXECUTE** Phase 2 as-is. The scope mismatch between ROADMAP.md and the plan is a blocker. Two paths forward:

1. **Align plan to roadmap**: Replace UX Polish plan with Ingestion Pipeline plan per R-1.2 requirements.
2. **Align roadmap to plan**: Update ROADMAP.md to rename Phase 2 to "UX Polish" and move Ingestion Pipeline to a new phase (requires milestone renumbering).

Either way, the change needs explicit stakeholder sign-off before execution.
