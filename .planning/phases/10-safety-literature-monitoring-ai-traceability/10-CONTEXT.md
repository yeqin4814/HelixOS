# Phase 10: Literature Monitoring & AI Traceability — Context

**Status:** Context captured  
**Milestone:** 3 — Safety Signal Workspace MVP  
**Depends on:** Phase 09 (queue, assignment, workflow state model)

---

## Phase Goal

Attach product/event literature monitoring and citation-traceable AI summary drafting to the real Safety review workflow. Phase 10 introduces PubMed/PMC monitoring for configured signal pairs, persistent literature evidence records linked to candidate signals, and AI-authored summary drafts whose claims always resolve back to evidence references.

---

## <decisions>

### D-01. Monitoring sources — PubMed and PMC only
- Phase 10 monitors **PubMed and PMC only**.
- ClinicalTrials, Cochrane, and broader discovery feeds stay out of scope for this phase.
- This matches REQ-3.3.1 directly and avoids widening beyond the milestone contract.

### D-02. Monitoring scope — selected signal plus configured product-event pair
- Literature monitoring runs from the active Safety signal context, using the signal's **product + event** pair as the monitoring anchor.
- Phase 10 does not introduce portfolio-wide background surveillance across every monitored product-event pair yet.
- The signal detail flow remains the primary launch point.

### D-03. Query shape — product and event terms, not free-form only
- The baseline query is composed from the selected signal's **product name + event term**.
- Reviewers may later refine queries, but Phase 10 must always retain the canonical product-event query provenance.
- Monitoring should not rely on free-form text only.

### D-04. Literature dedupe — one linked record per signal and PMID/PMCID pair
- The same PubMed/PMC paper should not create duplicate literature links for the same signal.
- Re-runs update the existing linked record rather than inserting duplicates.
- Different signals may still link to the same paper independently.

### D-05. Evidence record shape — structured, reviewer-gradable
- Persist structured literature evidence with at least:
  - title
  - authors
  - publication date
  - PubMed ID and/or PMCID
  - relevance score
  - reviewer status (`pending`, `accepted`, `rejected`)
- A raw blob response is insufficient.

### D-06. Review model — literature links are triaged inside Safety
- Newly attached literature arrives as `pending` by default.
- Reviewers explicitly accept or reject linked literature within the Safety workflow.
- Phase 10 does not auto-accept literature into the evidence chain.

### D-07. AI draft separation — machine text and reviewer text stay distinct
- AI-generated summary draft text remains visibly separate from reviewer-authored rationale.
- Accepting an AI draft does not overwrite reviewer rationale.
- Phase 10 extends the existing `AiAssessmentCard` pattern rather than collapsing both voices into one field.

### D-08. Citation contract — every AI claim resolves to linked evidence
- Every AI-generated claim shown in the Safety summary must resolve to an explicit evidence reference.
- Citation markers must point to linked Safety evidence records, not to opaque free-text notes.
- Uncited AI claims are invalid for this phase.

### D-09. Draft source set — only linked signal evidence participates
- AI draft generation uses evidence already attached to the signal:
  - FAERS/source-version evidence already in the signal
  - linked literature records stored for the same signal
- Phase 10 does not let the AI cite evidence that is not present in the signal review context.

### D-10. Detail workflow — literature and draft stay in the existing signal review surface
- Literature monitoring and citation-backed draft generation remain inside the current queue-first review flow.
- Phase 10 does not introduce a separate full-screen literature workspace.
- The selected signal detail panel remains the main review surface until Phase 12 replaces the shell.

</decisions>

---

## <specifics>

### Existing Reusable Seams

| Surface | Current Path | Role in Phase 10 |
|---|---|---|
| PubMed search tools | `packages/core/agents/src/tools/pubmed.ts` | Existing PubMed search + details integration |
| Discovery route pattern | `app/api/protocol/discovery/search/route.ts` | Existing server-side orchestration pattern for PubMed lookups |
| Safety literature entity/repo | `packages/core/domain/src/safety/entities.ts`, `packages/core/db/src/repositories/sql-safety-repository.ts` | Existing persistence contract for linked literature evidence |
| Signal detail panel | `components/features/safety/signal/SignalDetailPanel.tsx` | Existing review surface to extend with literature triage + AI draft traceability |
| AI assessment rendering | `components/features/safety/signal/AiAssessmentCard.tsx` | Existing machine-vs-reviewer display pattern |
| Citation marker parsing | `lib/actions/research/citation-parser.ts` | Existing citation marker parsing pattern to adapt for Safety evidence references |

### Phase 10 Outcome Shape
- Reviewers can fetch PubMed/PMC matches for a selected signal's product-event pair
- Linked literature is persisted as structured Safety evidence records
- Reviewers can accept/reject linked literature inside the Safety review flow
- AI summary drafts render with explicit citations to linked signal evidence
- Reviewer-authored rationale remains separate from AI-authored text

### UX Direction
- Preserve the Phase 09 queue-first Safety workflow
- Extend the signal detail panel rather than splitting review into a new page
- Make citation provenance directly inspectable from the AI assessment surface
- Keep reviewer control explicit; no autonomous acceptance of literature or state transitions

</specifics>

---

## <canonical_refs>
- `.planning/ROADMAP.md`
- `.planning/REQUIREMENTS.md`
- `.planning/phases/09-safety-signal-queue-review-workflow/09-01-SUMMARY.md`
- `.planning/phases/09-safety-signal-queue-review-workflow/09-02-SUMMARY.md`
- `.planning/phases/09-safety-signal-queue-review-workflow/09-03-SUMMARY.md`
- `packages/core/agents/src/tools/pubmed.ts`
- `app/api/protocol/discovery/search/route.ts`
- `packages/core/domain/src/safety/entities.ts`
- `packages/core/db/src/repositories/sql-safety-repository.ts`
- `lib/services/safety/import-service.ts`
- `lib/services/safety/audit-service.ts`
- `components/features/safety/signal/AiAssessmentCard.tsx`
- `components/features/safety/signal/SignalDetailPanel.tsx`
- `lib/actions/research/citation-parser.ts`

</canonical_refs>

---

## <deferred>
- Portfolio-wide ambient literature scanning across all monitored products/events
- ClinicalTrials/Cochrane/FDA literature feeds in the Safety workflow
- Full tabbed Discovery workspace for Safety literature review (Phase 12)
- Autonomous acceptance/rejection of literature evidence

</deferred>