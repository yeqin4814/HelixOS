# Phase 4: Discussion Log

**Date:** 2026-05-02
**Phase:** 4 — Synthesis Mission Intelligence (Validation)
**Duration:** Single session
**Areas discussed:** 5 of 5

---

## Area 1: Citation Display

| Question | Options Presented | Selection |
|---|---|---|
| How should users access source findings from a wiki section? | Inline badges / Footnote panel / Hover tooltip | Footnote panel (global Reference Panel) |
| What appears in the Sources drawer per finding? | Title + excerpt / Title + ingestion link / Full card | Title + link to raw ingestion record |
| Should citation enforcement block saves? | Yes (required) / Warn only / No enforcement | Yes — enforce ≥1 sourceId |
| Should [ID: xxx] markers become clickable anchors? | Yes (parse) / No (implicit only) | Yes — parse into anchor tags |
| Where does the Sources panel render? | Per card / Global rail / Modal | Global right-side rail |
| When clicking multiple [ID] badges? | Append / Replace | Append (stackable) |
| When should sources load from DB? | Lazy-load / Upfront / Configurable | Lazy-load on panel open |
| What context snippet in Reference Panel? | Raw excerpt / Summary sentence | Summary sentence from finding.findings |
| Citation enforcement mechanism? | TypeScript types / LLM prompt / Both | TypeScript types only |
| Export format? | Separate .bib file / Inline in card / Both | Inline in wiki card markdown |
| Which citation format? | BibTeX / Markdown list | BibTeX |

---

## Area 2: Scout Refinement Loop

| Question | Options Presented | Selection |
|---|---|---|
| AI-driven verification meaning? | Automatic re-scoring / Manual review / Both | Both (AI + user confirmation) |
| When in workflow? | Before adding to Foundry / Before synthesis / After synthesis | After synthesis |
| Detection method? | LLM check / Semantic similarity / Hybrid | Semantic similarity (embeddings) |
| Update confidence post-refinement? | Re-calculate / Keep original / Store both | Re-calculate confidenceScore |
| UI for verification status? | Badge per section / Re-verify button / Both | Verification status badge (Verified/Pending/Disputed) |
| User override? | Yes (Keep/Remove/Edit) / AI final / Override on Disputed only | Yes — full user override |
| Audit persistence? | SQLite verification_history / Transient / Separate table | SQLite (in notebook DB) |
| LLM for verification? | Blackwell reasoning / Cheaper model / Configurable | User-configurable |
| Run automatically or on-demand? | Auto on section update / On-request / First synthesis only | Auto on section update |
| Vectors pre-computed? | Embed-once + reuse / Ad-hoc / No embeddings | Embed-once, pre-computed |
| Redundancy action at threshold? | Disputed + block / Confidence downgrade / Tag for review | Disputed (blocks synthesis) |
| Explanation when Disputed? | Decision only / AI reasoning / Full reasoning + linked findings | AI reasoning |
| Verification status placement? | In card / Inline badge/tooltip / Metadata tab | Inline badge/tooltip on hover |

---

## Area 3: Confidence Scoring Display

| Question | Options Presented | Selection |
|---|---|---|
| How to display confidence? | Visual bar / Numeric score / Qualitative badges | Qualitative badges (High/Medium/Low) |
| Thresholds? | High≥80, Med 50-79, Low<50 / High≥70, Med 40-69 / Configurable | High ≥ 80, Medium 50–79, Low < 50 |
| Show numeric alongside badge? | Yes always / No / On hover tooltip | On hover/tooltip |
| What does badge measure? | Section's LLM score / Avg findings confidence / Both | Section's LLM-assigned confidenceScore |

---

## Area 4: Semantic Overlap Detection

| Question | Options Presented | Selection |
|---|---|---|
| When to run? | Pre-synthesis / Post-synthesis / Both | Pre-synthesis only |
| Action when >0.8 detected? | Ask user (Merge/Update/New) / Auto-skip / Auto-merge | Auto-merge (inject existing as context) |
| Threshold consistency? | Same 0.8 as refinement / Lower 0.6 / Configurable | Same 0.8 (unified constant) |

---

## Area 5: Synthesis Persistence

| Question | Options Presented | Selection |
|---|---|---|
| Migrate to SQLite? | Yes (Phase 4) / No (defer) / Partial (verification only) | Yes — full migration |
| Where in SQLite? | New table in notebook DB / Separate file / Columns on notebooks table | wiki_sections table in notebook DB |
| Use Phase 3 migration system? | Yes (version bump + auto-migrate) / Schema-less JSON / Manual seed | Yes — full schema migration |
| wiki_sections columns? | Full set / Minimal / Match TS type 1:1 | Full: id, notebookId, title, content, sourceIds, sectionType, confidenceScore, agentId, verificationStatus, verificationHistory, createdAt, updatedAt |

---

## Deferred Ideas
- Separate .bib download file (user chose inline instead)
- Hybrid LLM + semantic overlap (user chose semantic-only)
- Numeric confidence always visible (user chose tooltip-only)
- Lower 0.6 overlap threshold (kept at 0.8)
