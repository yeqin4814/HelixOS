# Phase 4: Synthesis Mission Intelligence (Validation) - Context

**Gathered:** 2026-05-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver AI-driven validation and citation traceability for synthesized wiki sections. This phase hardens the existing synthesis loop with: (1) semantic overlap detection before LLM calls, (2) post-synthesis verification refinement via embeddings + user override, (3) citation traceability from wiki sections back to raw ingestion records via a global Reference Panel, (4) confidence score display, and (5) full SQLite persistence for wiki sections and verification history.

**Not in scope:** New scout data sources, parallel multi-agent orchestration, export to external systems, user-level access control on notebooks.

</domain>

<decisions>
## Implementation Decisions

### Citation Display & Traceability
- **D-01:** Wiki sections surface citations via a **global Reference Panel** — a right-side rail shared across the Synthesize tab. Clicking any `[ID: xxx]` badge in section text appends that finding's record to the Reference Panel (stackable, not replacing).
- **D-02:** The `WikiSectionCard` renderer must parse `[ID: xxx]` markers in markdown content and convert them to clickable anchor elements that trigger the Reference Panel.
- **D-03:** Reference Panel shows: finding title + link to **raw ingestion record** (filename, extraction text, page range) — not the FindingCard metadata.
- **D-04:** Sources are **lazy-loaded** from SQLite only when the Reference Panel is opened (not on wiki section mount).
- **D-05:** The Reference Panel shows a **summary sentence** extracted from `finding.findings` as context snippet (not raw excerpt).
- **D-06:** **Enforcement rule:** every `WikiSection.sourceIds` must be a non-empty array — enforced via TypeScript type (required field, not optional). Sections with no sourceIds cannot be saved.
- **D-07:** Citation export format: **BibTeX** (.bib), rendered inline as part of the wiki card markdown content export (not a separate download).

### Confidence Scoring Display
- **D-08:** Display confidence as **qualitative badges** (High / Medium / Low) on each wiki section card.
- **D-09:** Thresholds: **High ≥ 80**, Medium 50–79, **Low < 50** (maps to the 1–100 confidenceScore from `generateSynthesis()`).
- **D-10:** Numeric score visible on **hover/tooltip** only (not always-visible).
- **D-11:** Badge measures the **section's LLM-assigned `confidenceScore`** from `generateSynthesis()`, not the aggregate of constituent findings.

### Scout Refinement Loop (AI-Driven Verification)
- **D-12:** Verification runs **automatically whenever a wiki section is updated** (not on-demand).
- **D-13:** Refinement runs **after synthesis** — on findings that already made it into wiki sections.
- **D-14:** Detection mechanism: **semantic similarity via pre-computed embeddings** (embed-once pattern, reuse for subsequent refinement checks). Embeddings are computed for both findings and wiki sections.
- **D-15:** **Redundancy threshold:** >0.8 cosine similarity = `Disputed` status, which **blocks synthesis** until resolved.
- **D-16:** When `Disputed`, the UI shows **inline badge/tooltip on hover** with `verificationStatus` = "Disputed" + **reasoning from the AI verification** (why it was flagged).
- **D-17:** Post-refinement: **re-calculate `confidenceScore`** for the finding/section.
- **D-18:** **User override options:** Keep this finding / Remove it / Edit confidence — available for any finding flagged by the refinement loop.
- **D-19:** **Audit trail:** verification decisions stored in SQLite notebook DB as `verification_history` (timestamp + decision + reasoning).
- **D-20:** **LLM for verification:** user-configurable (model selection follows the existing `getModel()` config pattern — researcher/planner should reference `voltagent-config.ts` `getModel()` API).

### Semantic Overlap Detection
- **D-21:** Overlap detection runs **pre-synthesis** — before the LLM call for a new wiki section.
- **D-22:** When pre-synthesis overlap >0.8 is detected: **auto-merge mode** — inject the existing section's text into the LLM synthesis prompt as "existing section context" for update rather than creating a duplicate.
- **D-23:** Uses the **same 0.8 threshold** as the refinement loop (unified constant, not duplicated).

### Synthesis Persistence
- **D-24:** Migrate `synthesis-actions.ts` in-memory Map to **SQLite** — using `better-sqlite3`, extending the existing notebook DB schema (same DB as findings/collections from Phase 3).
- **D-25:** New table: **`wiki_sections`** — co-located in the notebook SQLite DB (not a separate file).
- **D-26:** `wiki_sections` table columns: `id`, `notebookId`, `title`, `content`, `sourceIds` (JSON), `sectionType`, `confidenceScore`, `agentId`, `verificationStatus`, `verificationHistory` (JSON), `createdAt`, `updatedAt`.
- **D-27:** Use the **Phase 3 schema versioning / migration system** — version bump + auto-migration on startup.

### Claude's Discretion
- Embedding model selection (OpenAI text-embedding-3-small vs. Gemini text-embedding-004 — either is fine; pick based on existing provider config).
- Reference Panel UI layout details (width, collapsibility, animation) — follow existing design system patterns.
- Exact BibTeX field mapping (author, year, title, source, URL) — infer from `FindingCard` fields.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Synthesis Infrastructure
- `lib/actions/research/synthesis-agent-actions.ts` — Primary `generateSynthesis()` function with LLM prompt and confidenceScore assignment; **extend this for overlap detection + verification**
- `lib/actions/research/synthesis-actions.ts` — In-memory Map store with `TODO: migrate to DB` comment; **this is the migration target**
- `lib/domains/research/synthesis-engine.ts` — `SynthesisEngine.runRoundtable()` orchestrates 3 agents (Pathway_Architect, Trial_Forecaster, Gap_Explorer)
- `lib/actions/research/research-scoring.ts` — `calculateFindingConfidence()` and `applyRetentionDecay()` — existing confidence logic to integrate

### Scout Actions
- `lib/actions/research/scout-actions.ts` — `processScoutFinding()` with threshold routing (≥70 auto-ingest); **refinement loop hooks here**

### UI Components
- `components/features/research-notebook/synthesis/WikiSectionCard.tsx` — Existing card component; **extend with citation badges, confidence badge, verification status badge**
- `components/features/research-notebook/synthesis/WikiSurface.tsx` — Parent surface for wiki sections; **add global Reference Panel here**

### Data & Schema
- `lib/notebook/sqlite-notebook-repository.ts` — SQLite repository for notebook data; **add wiki_sections table migration here**
- `lib/notebook/research-notebook-contracts.ts` — Type contracts for notebook domain; **WikiSection type needs sourceIds as required non-empty array**
- `packages/core/agents/src/voltagent-config.ts` — `getModel()` API for configurable LLM selection (used by verification refinement)

### Ingestion Records
- `lib/services/ingestion/ingestion-worker.ts` — Ingestion records with filename, extraction text, page range; **linked from Reference Panel citations**
- `lib/actions/research/ingestion-actions.ts` — Ingestion action layer

### Phase 3 Schema Versioning
- `.planning/milestones/v1.1-phases/1-territory-hardening-solid-refactor/01-01-PLAN.md` — Prior phase plan for reference patterns

### Tests
- `tests/unit/__tests__/synthesis-agent.test.ts` — Existing synthesis tests; **extend with verification + citation tests**
- `tests/unit/lib/actions/research/scout-actions.test.ts` — Scout action tests

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `WikiSectionCard.tsx` — has `sourceIds?.length` display, reasoning toggle, `agentId` badge, and framer-motion animations; extend rather than replace
- `calculateFindingConfidence()` in `research-scoring.ts` — existing confidence calculation; re-use in post-verification re-scoring
- `getModel('reasoning')` in `voltagent-config.ts` — model routing; use `getModel('default')` vs `getModel('reasoning')` pattern for configurable verification model
- `instrumentedGenerateText()` — already wraps LLM calls with Langfuse observability; use for verification agent calls

### Established Patterns
- **Server Actions pattern:** All data mutations use `'use server'` actions (`synthesis-agent-actions.ts`, `native-notebook-actions.ts`) — follow this pattern for new verification actions
- **FindingCard type** (`types/research.ts`): has `id`, `title`, `findings`, `source`, `year`, `url`, `relevance`, `analytics` — use `findings` field for summary snippets in Reference Panel
- **notebookService** (`lib/services/research/notebook-service.ts`) — `getNotebook()` / `updateWikiSection()` abstraction; all DB access goes through this service
- **React client pattern:** UI components use `"use client"` with hooks; server data fetches via Server Actions

### Integration Points
- `WikiSurface.tsx` → needs a `<ReferencePanel>` sibling component added alongside the section list
- `synthesis-agent-actions.ts` `generateSynthesis()` → add pre-call overlap check before LLM invocation
- `sqlite-notebook-repository.ts` → add `wiki_sections` DDL and migration version bump
- `WikiSection` type → make `sourceIds: string[]` (non-optional, non-empty enforced at save layer)

</code_context>

<specifics>
## Specific Ideas

- The LLM in `generateSynthesis()` already outputs `"Cite [ID: xxx]"` in markdown content — use this existing format for anchor parsing rather than introducing a new citation syntax
- `synthesis-actions.ts` has an explicit `// TODO: migrate to database` comment — this is the target
- The existing `confidenceScore` field in `SynthesisSection` (1–100) maps directly to the badge thresholds without transformation

</specifics>

<deferred>
## Deferred Ideas

- **BibTeX export as separate download** — user requested inline export only; separate .bib file download is a future enhancement
- **Hybrid LLM + semantic for redundancy** — user chose semantic-only for now; LLM layer for interpretation deferred
- **Numeric confidence always visible** (not just tooltip) — deferred in favor of cleaner badge-only UI
- **Lower overlap threshold (0.6)** — deferred; keeping 0.8 to minimize false positives

</deferred>
