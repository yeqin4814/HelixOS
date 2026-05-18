# Phase 12: Safety Agent & Tab-Based Workflow UI — Context

**Status:** Context captured  
**Milestone:** 3 — Safety Signal Workspace MVP  
**Depends on:** Phase 8 (Safety Foundation), Phases 9–11 (signal queue, literature, exports)

---

## Phase Goal

Transform the Safety module from a static single-view dashboard into an AI-assisted, tab-based PV workflow platform. Introduce the Safety Agent as a persistent, context-aware assistant alongside a 3-tab workspace architecture covering Discovery, Review & Validation, and Reporting.

**Design References:**  
- [arisglobal.com](https://arisglobal.com) — modular PV platform, tab/step-based workflow structure  
- [elicit.com](https://elicit.com) — research agent UX, ambient agent status, structured action palette  

---

## <decisions>

### D-01. Tab Architecture — 3 tabs, full-replacement layout

- **3 top-level tabs:** Discovery / Review & Validate / Reports
- **Discovery tab** combines literature search + incoming signal surfacing (not a separate Literature tab)
- **Review & Validate tab** is the default landing tab — consistent with current queue-first behavior; preserves scientist muscle memory
- **Reports tab** covers export, narrative drafting, and regulatory output
- **Full workspace replacement on tab switch** — each tab renders as its own full-screen view; no partial-view splits or nested tabs
- Rationale: Fewer tabs reduces cognitive load; queue-first landing maintains continuity with existing workflow; fullscreen per tab lets each workflow stage breathe

### D-02. Right Panel — Toggled slot shared by Signal Detail and Safety Agent

- The right panel slot is **shared** between Signal Detail and the Safety Agent
- Default state when a signal is selected: **Signal Detail with agent commentary appended below** (auto-switch on signal selection)
- Scientist can **toggle** the panel between "Signal Detail + Agent Commentary" and "Agent Chat" modes via a header toggle
- No floating drawers, no resizable panels — simple toggle preserves layout stability
- Rationale: Avoids dual-panel complexity; agent and signal detail are tightly related; one toggle is enough friction to prevent accidental chat-only mode

### D-03. Agent Context Awareness — Tab-driven, always on

- Agent **always knows which tab is active** and primes its suggestions/questions accordingly
  - Discovery tab active → agent offers literature search assistance, signal pattern queries
  - Review & Validate active → agent offers signal summarization, evidence gap detection, comparator signals
  - Reports active → agent offers narrative drafting, citation completion, regulatory format assistance
- No manual "pin signal" required — agent tracks focus automatically
- When no signal is selected: agent shows tab-level ambient insights (e.g., "5 new FAERS signals this week matching your monitored products")

### D-04. Persistent Context Bar — Survives tab switches

- A **persistent context bar** runs below the tab strip (above tab content)
- Shows: active signal name + state badge + agent 1-line summary (or "No signal selected")
- Switching tabs does not clear the active signal — scientist can cross-reference evidence in Discovery while the signal is "locked" from Review & Validate
- Context bar has a single "Release signal" action to clear selection intentionally

### D-05. Agent Autonomy — Suggest-only with proactive ambient scanning

- **Default permission level: suggest-only** — agent never writes to any record without explicit scientist approval
- This applies to: evidence attachments, draft text, state transitions, export content
- **Proactive ambient mode:** agent scans in the background (new FAERS imports, new literature matches for monitored products) and surfaces a status indicator in the agent panel header: "Scanning 14 new papers…" / "3 new signal candidates detected"
- Agent activates proactively when scientist opens the workspace (not just on explicit query)
- **No autonomous state transitions ever** — every transition requires a human action

### D-06. Agent Interaction Model — Structured action palette + free-form fallback

- Primary interaction: **contextual quick-action buttons** that appear in the agent panel based on current context
  - Signal selected: `Summarize Signal` / `Find Supporting Evidence` / `Draft Assessment` / `Flag for Review`
  - Literature tab: `Search PubMed` / `Rank by Relevance` / `Extract Key Findings`
  - Reports tab: `Draft Narrative` / `Complete Citations` / `Preview CIOMS Format`
- Secondary interaction: **free-form chat input** always available below the quick-action buttons
- Scientist can combine: click `Summarize Signal` → then ask "What's the PRR trend over the last 4 quarters?" in the chat
- No slash-command system — action palette covers 90% of use cases without syntax memorization

### D-07. AI Audit Trail — Separate admin-only log

- **Human audit trail** (existing `SignalAuditPanel`) remains unchanged — shows only human-initiated actions
- **AI audit log** is a separate, admin-only view recording:
  - All agent suggestions surfaced (whether accepted or not)
  - Which suggestions were accepted (linked to the resulting record change)
  - Agent scan events (when it scanned, what data it processed)
- Regulatory rationale: keeps the primary audit chain clean for reviewer/inspector view; gives admins full AI observability without cluttering the signal review record
- AI-authored content that enters the record is stamped with `source: "ai-suggested, accepted by [user] at [timestamp]"`

</decisions>

---

## <specifics>

### Existing Safety Components to Reuse

| Component | Current Path | Role in Phase 12 |
|---|---|---|
| `SignalQueue` | `components/features/safety/queue/` | Becomes the primary content of Review & Validate tab |
| `SafetyQueueFilters` | `components/features/safety/queue/` | Stays within Review & Validate tab header |
| `SignalDetailPanel` | `components/features/safety/signal/` | Moves into right panel slot, auto-shown on signal select |
| `SignalEvidencePanel` | `components/features/safety/evidence/` | Becomes the Evidence sub-section within the Signal Detail panel |
| `SignalAuditPanel` | `components/features/safety/audit/` | Stays as human audit in signal detail; AI audit is new separate view |
| `SignalPipelineFunnel` | `components/features/safety/pipeline/` | Demoted — becomes a collapsible summary card inside Review & Validate, not a full header widget |
| `AiAssessmentCard` | `components/features/safety/signal/` | Evolves into agent commentary block in the right panel |
| `SafetyWorkspace` | `components/features/safety/layout/` | Replaced by new tabbed layout container |

### New Components Required

- `SafetyTabWorkspace` — top-level layout container with 3-tab strip + persistent context bar + right panel slot
- `SafetyContextBar` — persistent bar showing active signal + agent 1-line status
- `SafetyAgentPanel` — agent sidebar: ambient status header + quick-action palette + free-form chat
- `DiscoveryTab` — literature search + incoming signal surface (Discovery tab content)
- `ReviewValidateTab` — signal queue, filters, funnel summary (Review & Validate content)
- `ReportsTab` — export, narrative drafting, regulatory format preview (Reports content)

### Route

Existing: `app/safety/page.tsx → SafetyWorkspace`  
Phase 12 target: `app/safety/page.tsx → SafetyTabWorkspace` (drop-in replacement)

### Tech Constraints

- All components `"use client"` — Safety workspace is fully client-side
- Agent panel uses a new `useSafetyAgent()` hook (streaming responses from Safety AI API endpoint to be implemented in Phase 12)
- Tab state managed in URL search params (`?tab=review`) so tab is bookmarkable and survives refresh
- Right panel toggle state is local UI state only (not persisted)

</specifics>

---

## <canonical_refs>

- `.planning/ROADMAP.md` — Phase 12 must be added after Phase 11 in Milestone 3
- `.planning/REQUIREMENTS.md` — Phase 12 touches REQ-3.3 (Literature Monitoring & AI Traceability), partially REQ-3.2, REQ-3.4
- `components/features/safety/` — all existing Safety UI components
- `components/features/safety/layout/SafetyWorkspace.tsx` — the component being replaced
- `app/safety/page.tsx` — the entry point being updated
- `packages/core/auth/src/auth-context.tsx` — `isPVScientist` flag, `pv_admin` role
- `packages/core/shell/src/sidebar-config.ts` — Safety nav item with `visibleTo: ["pv_admin"]`
- [arisglobal.com](https://arisglobal.com) — design inspiration for modular PV platform
- [elicit.com](https://elicit.com) — design inspiration for AI research agent UX

</canonical_refs>

---

## <deferred>

Ideas raised during discussion that are out of scope for Phase 12:

- **Reporting output format (MedWatch/CIOMS)** — deferred to Phase 11 (Exports, Administration & Pilot Hardening) which already covers export formats
- **Literature search detail (PubMed query builder vs. free-form)** — deferred; Phase 10 (Literature Monitoring & AI Traceability) owns this
- **Agent permission tiers** — may be revisited in Phase 11 (Administration) when admin config screens are built

</deferred>
