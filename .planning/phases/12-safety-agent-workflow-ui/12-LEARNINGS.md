---
phase: 12
phase_name: "safety-agent-workflow-ui"
project: "Research Notebook Expansion & Hardening"
generated: "2026-05-10T00:00:00Z"
counts:
  decisions: 5
  lessons: 4
  patterns: 4
  surprises: 3
missing_artifacts:
  - "VERIFICATION.md"
  - "UAT.md"
---

# Phase 12 Learnings: safety-agent-workflow-ui

## Decisions

### Three-stage shell with Review as the default landing state
The Safety workspace was intentionally organized as three full-workspace stages, `Discovery`, `Review & Validate`, and `Reports`, with Review as the default landing state to preserve queue-first reviewer muscle memory while still making room for broader workflow surfaces.

**Rationale:** The phase needed a tab architecture that reduced cognitive load without breaking the existing reviewer flow.
**Source:** 12-CONTEXT.md; 12-01-PLAN.md

---

### Persistent signal context should survive stage switches
The active signal was treated as a durable piece of workspace state and surfaced in a persistent context bar so users could move between Discovery, Review, and Reports without losing focus.

**Rationale:** Cross-stage work only feels like one workflow if the selected case survives tab changes until the user intentionally releases it.
**Source:** 12-CONTEXT.md; 12-01-SUMMARY.md

---

### The right rail must be a shared slot, not duplicated per stage
Signal detail, agent commentary, and agent chat were routed through one shared right-side slot instead of separate per-tab sidebars.

**Rationale:** A shared slot avoided dual-panel complexity and kept evidence detail tightly coupled to agent assistance.
**Source:** 12-CONTEXT.md; 12-02-PLAN.md

---

### The Safety Agent must remain suggest-only
The agent contract was explicitly modeled as tab-aware but non-authoritative: it can surface quick actions, suggestions, drafts, and ambient status, but it cannot mutate signals or state transitions autonomously.

**Rationale:** Pharmacovigilance review requires explicit human approval before records, transitions, or exports are finalized.
**Source:** 12-CONTEXT.md; 12-02-SUMMARY.md

---

### AI activity must stay separate from the human audit chain
The reporting and audit surface was designed so human reviewer history remains readable in the standard audit panel while AI suggestions and scan activity are isolated in a separate admin-only audit view.

**Rationale:** Mixing AI and human audit entries would reduce reviewer clarity and weaken traceability expectations in regulated flows.
**Source:** 12-CONTEXT.md; 12-03-SUMMARY.md

---

## Lessons

### Only durable stage state should live in the URL
The tab itself was made URL-backed, but right-panel mode stayed local UI state.

**Context:** The phase learned that durable navigation state benefits from deep-linking, while ephemeral panel state becomes fragile if treated as route state.
**Source:** 12-01-PLAN.md

---

### A shell refactor works better when the old queue substrate is reused
Review & Validate kept the existing queue, filters, and funnel rather than replacing them during the shell transition.

**Context:** Reusing stable queue primitives preserved reviewer ergonomics while the surrounding stage model changed substantially.
**Source:** 12-02-PLAN.md; 12-02-SUMMARY.md

---

### Agent usability improves when quick actions lead and chat follows
The agent panel worked best when contextual quick actions were the primary interaction and free-form prompting remained a fallback.

**Context:** This reduced prompt-writing burden and made tab-aware assistance feel operational instead of chat-first.
**Source:** 12-CONTEXT.md; 12-02-SUMMARY.md

---

### Progressive disclosure needs a shell decision, not just fewer controls
Follow-on Elicit research showed that the main missing layer was not more or fewer widgets, but a workflow-shell decision model that chooses the right operating surface after submit.

**Context:** The later Safety Living Case spec clarified that progressive disclosure should delay shell expansion until the user commits, then reveal only the shell that advances the case.
**Source:** docs/elicit-end-to-end-workflow-report.md; docs/product/safety-living-case-workflow-spec.md

---

## Patterns

### Shared shell with persistent focus object
Use one workspace shell with a persistent focus bar when users need to carry the same case, signal, or artifact across multiple stages.

**When to use:** Multi-stage workflows where discovery, review, and output generation all act on the same object.
**Source:** 12-01-PLAN.md; 12-01-SUMMARY.md

---

### Multiplexed right rail
Treat the right rail as a shared context slot that can switch between detail, commentary, and chat rather than creating multiple competing side panels.

**When to use:** Workflows where evidence detail and agent guidance are tightly related and should remain mutually exclusive in the same layout slot.
**Source:** 12-CONTEXT.md; 12-02-PLAN.md

---

### Quick-action-first ambient agent
Lead the agent surface with a small set of context-aware actions and ambient status, then provide free-form chat as a secondary path.

**When to use:** Domain workflows where users need operational guidance but do not want to author every task as a prompt.
**Source:** 12-CONTEXT.md; 12-02-SUMMARY.md

---

### Living Case workflow pattern
Organize work as a durable case that moves through a quiet launcher, a direct investigation shell, an evidence workspace shell, and a dossier/report shell, with recent items reopening the last meaningful stage.

**When to use:** Investigation products that need start-or-resume behavior, stage continuity, and progressive disclosure based on evidence state rather than dashboard density.
**Source:** docs/elicit-end-to-end-workflow-report.md; docs/product/safety-living-case-workflow-spec.md

---

## Surprises

### Testability depended on tolerating isolated shell renders
The workspace-state hook needed to tolerate rendering outside the Next app router so existing Safety tests could keep rendering the shell directly.

**Impact:** The shell abstraction had to support both real route behavior and isolated test environments instead of assuming a live router at all times.
**Source:** 12-01-SUMMARY.md

---

### The Elicit research signal was strongest in home and review, not the agent page capture
The browser-grounded Elicit run confirmed the launcher and notebook/report patterns clearly, but the agent route itself stayed in a loading shell during the capture.

**Impact:** The strongest workflow evidence came from the start/resume launcher and the report notebook, which shifted the synthesis toward shell structure instead of a literal agent-page clone.
**Source:** docs/elicit-end-to-end-workflow-report.md

---

### The real gap was workflow selection, not missing chrome
The follow-on Safety spec identified the core product gap as the absence of a workflow-shell decision model, not merely a lack of controls or panels.

**Impact:** Future work should focus on choosing the correct shell after commit rather than layering more always-on UI into a single surface.
**Source:** docs/product/safety-living-case-workflow-spec.md