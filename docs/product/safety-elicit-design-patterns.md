# Safety Module — Elicit-Inspired Design Patterns

**Date**: 2026-05-05  
**Reference**: https://elicit.com (research agent, systematic review, reports, pharma workflows)  
**Purpose**: Apply evidence synthesis UX patterns from Elicit to elevate the Safety module UI from a basic triage queue to a rigorous, auditable PV research workspace.

---

## 1. Core Insight

Elicit is fundamentally a **claim → evidence chain** product. Every AI-generated statement links back to the exact sentence in the source paper. The entire interface is built around making that chain transparent and overridable by a human expert.

The Helix Safety module has the same structural requirement:
- Every signal has a provenance (FAERS report ID, dataset version, import batch)
- Every AI assessment of a signal should cite specific data points from the source record
- Every reviewer decision must be traceable to a rationale + the evidence it was based on

The Elicit frame reframes the Safety module from "signal triage queue" to **evidence synthesis workspace for pharmacovigilance**.

---

## 2. Pattern Map: Elicit → Safety Module

### 2.1 Screening Criteria Panel → Signal Detection Configuration

| Elicit | Safety Module |
|---|---|
| Researcher defines inclusion/exclusion criteria | PV Admin configures `SignalDetectionRules` (product + event + threshold + cadence) |
| AI scores each paper against all criteria | System scores each `CandidateSignal` against configured thresholds |
| Criteria shown per-paper with rationale | Signal card shows which rules triggered + threshold values |
| Pilot set for criteria testing | Detection preview: "If this rule ran today, N signals would be generated" |
| Criteria can be refined after seeing results | Admin can update rules, re-run detection on existing imports |

**Design change**: Add a "Rule Breakdown" panel to each signal in the queue. Instead of just showing a state badge, show *why* this signal was detected — which rule, what threshold, what the observed value was.

```
┌─────────────────────────────────────────────────┐
│ Metformin + Lactic Acidosis                      │
│ Detected 2026-04-28 · FAERS Q1 2026              │
│                                                   │
│ Rule triggered: ROR > 2.0 (observed: 3.4)        │
│ PRR: 4.1 · IC: 1.2 · n=47 cases                 │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│ [Under Review]  Assigned: Dr. Chen               │
└─────────────────────────────────────────────────┘
```

### 2.2 Inclusion Rationale + Supporting Quote → Signal Evidence Panel

| Elicit | Safety Module |
|---|---|
| Each paper has an AI-generated inclusion recommendation | Each signal has an AI-generated preliminary assessment |
| Recommendation includes rationale + direct quote | Assessment cites specific case reports or data point from FAERS |
| Relevance score (e.g. 4.8/5) | Signal strength score (ROR, PRR, IC) displayed prominently |
| "Exclude instead" manual override button | "Dismiss" / "Escalate" with required rationale field |
| Every override is logged | Every reviewer decision emits `SafetyAuditEvent` |

**Design change**: The `SignalDetailPanel` should lead with the **AI assessment card** before showing raw data. The card must visually distinguish:
- `[AI]` badge on machine-generated text (grey/muted)
- `[Reviewer]` badge on human-annotated text (brand color)
- Inline citation markers `[1]` linking to specific FAERS case IDs

```
┌────────────────────────────────────────────────────┐
│ AI Preliminary Assessment  [AI] ← muted label       │
│                                                     │
│ "A disproportionate reporting signal was detected   │
│  for Metformin associated with Lactic Acidosis [1]. │
│  ROR 3.4 (95% CI: 2.1–5.5) exceeds the configured  │
│  threshold of 2.0 [2]. 47 case reports identified   │
│  in Q1 2026 FAERS data [3]."                        │
│                                                     │
│ [1] FAERS ID 12345678  [2] Rule: ROR_2.0_threshold  │
│ [3] Import: FAERS_Q1_2026_v2                        │
│                                                     │
│ ─────────────────────────────────────────────────  │
│ Reviewer Decision:                                  │
│ ○ Validate Signal   ○ Request More Info             │
│ ○ Dismiss           ○ Escalate to Committee         │
│                                                     │
│ Rationale (required): ___________________           │
└────────────────────────────────────────────────────┘
```

### 2.3 Dynamic Screening → Literature Relevance Judgment

| Elicit | Safety Module |
|---|---|
| Title + abstract screening with AI recommendation | PubMed/PMC paper screening for relevance to drug-event pair |
| Include / Exclude / Needs Full Text actions | Relevant / Not Relevant / Needs Review actions |
| Supporting quote shown for each decision | Sentence from abstract explaining why it's relevant |
| Criteria shown (which criteria triggered) | Drug-event pair that linked this paper |
| Refine in real-time | Reviewer can update match criteria and re-screen |

**Design change**: The `SignalEvidencePanel` should adopt Elicit's **card-per-paper** pattern for literature results:

```
┌──────────────────────────────────────────────────────┐
│ Lactic acidosis associated with metformin use...      │
│ Journal of Clinical Pharmacology · 2024 · Cited 34x  │
│                                                       │
│ Relevance: ████████░░ 4.1/5   [AI]                   │
│                                                       │
│ "...metformin-associated lactic acidosis (MALA)       │
│  occurred at a rate of 3.3 per 100,000 patient-years" │
│                      ↑ exact quote cited by AI        │
│                                                       │
│ [✓ Relevant]  [✗ Not Relevant]  [? Needs Review]     │
│ Linked to: Metformin + Lactic Acidosis (Drug-Event)   │
└──────────────────────────────────────────────────────┘
```

### 2.4 PRISMA Diagram → Signal Pipeline Funnel

| Elicit | Safety Module |
|---|---|
| Mini-PRISMA diagram in reports (Identification→Screening→Eligibility→Inclusion) | Signal pipeline funnel in workspace header |
| Paper counts at each stage | Signal counts at each workflow stage |
| Audit trail of who screened what | Audit trail of who reviewed which signals |

**Design change**: Add a **pipeline funnel strip** to the `SafetyWorkspace` header showing live counts:

```
Detected (142) → Under Review (28) → Committee (6) → Validated (3) · Dismissed (105)
```

Clicking each stage filters the queue to that state. This replaces a generic tab-based filter with a visually meaningful pipeline.

### 2.5 Living Reviews / Alerts → Literature Monitoring with Alerts

| Elicit | Safety Module |
|---|---|
| Alerts for new papers matching review criteria | Literature monitor: new PubMed results for configured drug-event pairs |
| "New papers since last review" summary | "N new papers since last literature scan" badge on signal |
| Re-run report with updated sources | Re-run literature scan on a signal |

**Design change**: Add a **"New Literature" alert badge** on each signal card that has unreviewed papers since the last scan. Clicking opens the `SignalEvidencePanel` scoped to new papers only.

### 2.6 Elicit Reports → AI Signal Summary Report

| Elicit | Safety Module |
|---|---|
| Structured report with Methods section | Signal Summary Export with data lineage section |
| PRISMA diagram embedded | Pipeline funnel snapshot at export time |
| Every claim sentence-level cited | Every summary statement cites FAERS case IDs or literature references |
| Machine text clearly labeled | AI-generated text labeled, reviewer annotations labeled differently |
| Configurable (which papers, what info) | Configurable (include literature, include audit trail, include transitions) |
| Shareable link with full audit trail | Exported PDF/DOCX with provenance manifest |

**Design change**: The Phase 11 export should produce a **Signal Dossier** with these sections, not a generic export:

```
1. Signal Summary [AI + Human]
   - Detection metadata (rule, threshold, dataset version)
   - Preliminary AI assessment with citations
   - Reviewer decision + rationale

2. Evidence Base
   - FAERS case list with key fields
   - Literature references (accepted only) with relevance scores
   - Any attached documents

3. Methods
   - Detection rule definition
   - Dataset: FAERS Q1 2026 (import ID, version, date)
   - Literature sources: PubMed query, scan date

4. Audit Trail
   - Full state transition log (who, when, what)
   - AI text generation events with model + prompt version
   - Reviewer annotations timestamped
```

### 2.7 Threaded Research Transcript → Living Case Workspace

| Elicit | Safety Module |
|---|---|
| A question opens a persistent workspace rather than a disposable chat turn | Discovery submit routes directly into a persistent Safety working case in Review |
| Follow-up questions continue inside the same research surface | Follow-up branches stay attached to the active case instead of resetting the workspace |
| The visible history shows how the answer evolved | The transcript distinguishes root analyses from threaded replies |
| Tooling and evidence extraction appear near the reasoning they support | Tool outputs, evidence extraction, and HITL checkpoints attach under the latest assistant branch when lineage exists |
| The researcher can keep working from the same center column | The continuation input remains available at the bottom of the case workspace |

**Design change**: The `SafetyWorkspace` transcript should behave like a **living case graph**, not a flat sequence of cards.

- The initial Discovery handoff becomes the root analysis for the case.
- Follow-up chips create replies to the active analysis instead of unrelated sibling blocks.
- Visible user and assistant chat turns are persisted into the transcript when they appear in Copilot chat state.
- Assistant replies can carry structured provenance blocks that are parsed into citation-visible source objects.
- Tool outputs and HITL checkpoints should render as replies beneath the assistant turn they belong to when parent lineage is available.
- Transcript summary copy and badges should distinguish root analyses from nested replies.

Example transcript structure:

```text
Analysis 1   Initial synthesis
   Reply 1    Reviewer follow-up
   Reply 2    Agent response
      Reply 3  Assessment ready
      Reply 4  Evidence extracted
   Reply 5    Narrow evidence branch
```

This is the Safety analogue to Elicit's persistent research workspace: the user should feel that the case is being deepened in place, not re-run from scratch on every continuation.

### 2.8 Transparency & Shareability → Audit-Ready Workspace

| Elicit | Safety Module |
|---|---|
| Every step is documented and auditable | Every API action emits `SafetyAuditEvent` (already built) |
| Shareable link to full process | Signal workspace URL is shareable; recipients with PV role see full context |
| Intermediate results are reviewable | Signal transitions and literature judgments are queryable via audit API |

**Design change**: Add a **"Share Signal" button** that copies a deep-link URL to the specific signal's workspace. Recipients with `pv_read_only` can view but not act. This is the minimal implementation of Elicit's transparency feature adapted for regulated PV context.

---

## 3. New UX Components to Build (Wave 3 → Phase 10)

### Priority 1: Signal Detection Breakdown (Wave 3 — update to 08-03)
- `SignalRuleBreakdown` component within `SignalDetailPanel`
- Shows: rule name, metric observed, threshold, triggered date
- Data from: `SafetyDetectionRule` join on `CandidateSignal`

### Priority 2: AI Assessment Card with Sentence Citations (Wave 3 — update to 08-03)
- Update `SignalDetailPanel` to render `AiAssessmentCard`
- `AiAssessmentCard` accepts `text: string` + `citations: Array<{id: string; sourceType: 'faers_case' | 'import_batch' | 'detection_rule'; label: string}>`
- Inline `[n]` markers rendered as tooltip-opening citation badges
- Machine text gated by `[AI]` badge; reviewer text by `[Reviewer]` badge

### Priority 3: Literature Screening Cards (Phase 10)
- `LiteratureScreeningCard` — adopts Elicit's card-per-paper layout
- Shows: relevance score, supporting quote, accept/reject/needs-review actions
- Actions POST to `/api/safety/signals/[signalId]/literature` (new endpoint)
- Accepted papers shown in Signal Detail Evidence tab; rejected shown dimmed

### Priority 4: Pipeline Funnel Header (Wave 3)
- Replace current tab-based status filter with `SignalPipelineFunnel` component
- Counts sourced from `/api/safety/signals?groupBy=state` response
- Each stage is clickable → filters queue

### Priority 5: Signal Dossier Export (Phase 11)
- PDF/DOCX export structured as the 4-section dossier above
- Must include: provenance manifest, AI generation metadata, reviewer decisions

---

## 4. API Changes Required

### New endpoints (Phase 10):
- `POST /api/safety/signals/[signalId]/literature` — accept/reject a literature link
- `GET /api/safety/signals/[signalId]/literature` — get literature links with relevance scores
- `POST /api/safety/signals/[signalId]/assessment` — store AI assessment with citation objects
- `GET /api/safety/signals?groupBy=state` — returns state counts for pipeline funnel

### Updated endpoints:
- `GET /api/safety/signals/[signalId]` — include detection rule breakdown + AI assessment in response

### New DB fields:
- `safety_literature_links.relevance_score` — float (already in table schema? check bootstrap.ts)
- `safety_literature_links.supporting_quote` — text (AI-extracted sentence)
- `safety_literature_links.reviewer_decision` — enum: accepted | rejected | needs_review
- `safety_candidate_signals.ai_assessment` — jsonb `{text: string, citations: Citation[]}`

---

## 5. Component Labels / Language Updates

Align language with evidence-synthesis framing rather than incident-management framing:

| Old | New |
|---|---|
| "Signals" tab | "Signal Queue" tab |
| "Status" column | "Review Stage" column |
| "Dismiss" action | "Dismiss (No Action Warranted)" + required rationale |
| "Assign" action | "Assign Reviewer" |
| "Import" tab | "Data Sources" tab |
| "Audit" tab | "Activity & Provenance" tab |
| Export button | "Generate Signal Dossier" |

---

## 6. Wave 3 Impact (08-03 Plan Updates)

The following are **additive changes** to what 08-03 already plans. The existing mock→API wiring plan still executes as-is; these are design requirements that should be incorporated into components as they are built:

1. `SignalDetailPanel` must render `AiAssessmentCard` (stub with hardcoded text is acceptable for Wave 3; real AI generation is Phase 10)
2. `SignalQueue` rows must show the triggering rule name and observed metric value (available from `SafetyDetectionRule` join already in schema)
3. `SafetyWorkspace` header must include `SignalPipelineFunnel` counts (from signal list API grouped by state)
4. All AI-generated text nodes must carry a visible `[AI]` label (CSS class `pv-ai-label`) to ensure Wave 3 UI sets the visual convention before Phase 10 adds real AI text

---

## 7. References
- Elicit: https://elicit.com/solutions/systematic-review
- Elicit Reports: https://elicit.com/solutions/reports  
- Elicit Pharma: https://elicit.com/industries/pharma
- Adverse effects example report: https://elicit.com/review/e4bbde5c-22d0-4088-a8a8-f70cde6f3272
