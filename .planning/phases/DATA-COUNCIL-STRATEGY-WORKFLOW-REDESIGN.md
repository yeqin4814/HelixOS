# Data Council Strategy Workflow Redesign
## Sense → Decide → Action Flow

**Status**: Design phase  
**Date**: 2026-06-23  
**Scope**: Redesign data strategy section (currently `strategy`, `heatmap`, `portfolio`, `coverage`)  

---

## The Current Mess

Today there are four independent surfaces fighting for the same workflow:

| Tool | Current Role | Problem |
|------|--------------|---------|
| **Heatmap** | TA × pharmaFunction grid discovery | Disconnected from ranking; hard to prioritize |
| **Coverage** | Ranked gaps by TA + FFP/demand scores | Redundant with heatmap; tries to do discovery AND triage |
| **Strategy Cockpit** | Disposition management (reuse/source/defer) | Isolated decision view; no context on why needs matter |
| **Portfolio Auditor** | Duplicate request detection | Context-free; forces manual correlation with strategy decisions |

**Root problem**: No sequential flow. Users bounce between surfaces without clear intent progression.

---

## Proposed Flow: Sense → Decide → Action

### 1. SENSE: "Which data gaps matter most?"
**Combined view**: Heatmap + Coverage in sequence  
**Goals**: 
- Discover gaps by browsing TA × pharmaFunction grid (heatmap)
- Land on a cell → see ranked gaps for that TA (coverage filtered to TA)
- Understand urgency via FFP + demand scores + business tier

**Output**: Selected data need with full context (TA, use case, criticality, FFP score, demand, existing assets)

**UI Pattern**: 
- Left: collapsible heatmap grid (quick navigation by TA/function)
- Right: ranked gap list filtered to selected TA (or all if heatmap cell clicked)
- Selecting a need → preview pane shows full need details (tier, scores, existing similar assets)

---

### 2. DECIDE: "What should we do about this need?"
**Combined view**: Strategy Cockpit + Portfolio Auditor in decision sequence  
**Goals**:
- Surface disposition recommendation (AI agent suggests reuse/source/defer based on FFP + demand)
- Check portfolio for duplicate requests (audit layer prevents redundant sourcing)
- Record decision with audit trail

**Output**: Disposition action (reuse asset X, source new data, defer, monitor) + audit clearance

**UI Pattern**:
- Top: "Recommended action" banner with rationale
- Middle: "Portfolio check" section showing:
  - Other pending requests for this TA/function (if any)
  - Audit recommendation (intercept duplicate or proceed)
  - Risk/savings estimates from portfolio
- Bottom: action buttons (Reuse Asset → select from library, Source New → initiate RFP, Defer, Monitor)

---

### 3. ACTION: "Execute the decision"
**Current state**: Users must navigate away to execute (no action tracking in Data Council)  
**Proposed**: 
- Quick-action cards for common dispositions
- "Source New" → mint RFP + link back to this need
- "Reuse Asset" → select from Evidence Center + mark need as satisfied
- "Defer" → set review date + archive
- Audit "Intercept" decision → block request in downstream system

**Output**: Execution artifact (RFP, asset link, archive record) + status update visible in sense/decide layers

---

## Data Flow & Leverage

### Current Element Reuse
- **Heatmap grid** (`buildDemandHeatmap()`): Keep as-is, now filters downstream
- **Coverage board** (`getCoverageBoardAction()`): Filter by selected TA (current logic works)
- **Strategy disposition** (`getDataStrategyBoardAction()` + actions): Reuse decision logic, embed in "DECIDE" phase
- **Portfolio audit** (`getAuditQueueAction()` + `recordAuditDecisionAction()`): Surface as context in "DECIDE" before strategy action

### New Integration Points
1. **Heatmap cell → Coverage filter**: When user clicks heatmap cell, filter coverage board to that TA
2. **Selected need → Strategy recommendation**: Pre-populate strategy view with the selected need's context (tier, FFP, demand)
3. **Strategy recommendation → Portfolio audit check**: Before user confirms disposition, surface related audit items
4. **Portfolio intercept decision → Blocks strategy action**: If audit says "intercept duplicate", prevent "source new"

---

## Proposed Menu & Tool Structure

### Option A: Three Unified Tabs (Clean, Recommended)
Replace the four separate tools with one integrated interface with three phases:

```
┌─ Data Strategy Agent
│  └─ Single launcher entry "What data should we focus on?"
│
└─ Tool: "strategy" (route param)
   ├─ Tab 1: SENSE
   │  ├─ Heatmap grid (left sidebar, collapsible)
   │  ├─ Ranked gaps for selected TA (main area)
   │  └─ Selected need detail pane (right sidebar)
   │
   ├─ Tab 2: DECIDE
   │  ├─ Recommendation banner (AI + rationale)
   │  ├─ Portfolio audit context (duplicate check + intercept recommendation)
   │  ├─ Risk/savings from audit
   │  └─ Decision buttons (Reuse / Source / Defer / Monitor)
   │
   └─ Tab 3: ACTION
      ├─ Execution flow for selected disposition
      ├─ Asset selector (for Reuse)
      ├─ RFP quick-launch (for Source)
      └─ Review-date picker (for Defer)
```

**Advantages**:
- Single tool ID (`strategy`), no menu clutter
- Sequential tabs guide the workflow
- All context available in one place (no flipping between surfaces)
- URL state: `?tool=strategy&phase=sense|decide|action&need=<key>`

**Disadvantages**:
- Removes "heatmap", "portfolio", "coverage" from menu (power users might miss direct access)
- Tab state adds complexity

### Option B: Two-Tool Model (Backward compatible)
Keep `strategy` as the unified interface, but allow `heatmap` and `coverage` to remain accessible (read-only) for power users:

```
Menu category: Data Strategy
├─ strategy (integrated sense → decide → action)
├─ heatmap (discovery grid only, no actions)
└─ coverage (ranked gaps only, no actions)

Menu category: Portfolio
└─ portfolio (audit queue and intercept decisions)
```

**Advantages**:
- No URL-breaking changes; `?tool=heatmap` still works
- Power users get fast access to discovery
- Audit remains separate for its own workflow

**Disadvantages**:
- Menu still has four entries (less clean)
- Heatmap/coverage views are now view-only (confusing if user tries to record decisions)

---

## Implementation Roadmap

### Phase 1: Design & Contracts
- [ ] Finalize sense → decide → action tab structure
- [ ] Design new state machine for need selection + phase tracking
- [ ] Write ContextModel for shared data across phases (selected need, recommendation, audit check result)

### Phase 2: Sense Tab
- [ ] Extract heatmap into left sidebar (collapsible, full-height)
- [ ] Wire heatmap cell click → filter coverage board to TA
- [ ] Add need detail pane (right sidebar, 320px)
- [ ] Add "Next" button (sense → decide transition) + URL state update

### Phase 3: Decide Tab
- [ ] Fetch strategy recommendation (AI-augmented disposition suggestion)
- [ ] Wire portfolio audit context (fetch related audit items, show intercept recommendation)
- [ ] Render decision banner (recommendation + rationale + audit risk/savings)
- [ ] Implement decision buttons (Reuse / Source / Defer / Monitor)
- [ ] Add "Previous" / "Next" navigation

### Phase 4: Action Tab
- [ ] Build execution flows per disposition type
- [ ] Wire asset selector for Reuse → Evidence Center search
- [ ] Wire RFP launcher for Source
- [ ] Implement review-date picker for Defer
- [ ] Record action + close need

### Phase 5: Integration & Testing
- [ ] Wire all state transitions
- [ ] Add error handling (network, validation)
- [ ] E2E tests for sense → decide → action flow
- [ ] Dark/light theme validation

---

## Decision Checkpoints

### Q1: Which option? (A or B)
- **A (three unified tabs)**: Cleaner UX, breaks backward compatibility
- **B (two-tool model)**: Familiar structure, more menu clutter

### Q2: Portfolio auditor placement?
- **Inline in DECIDE tab** (recommended): User sees audit context before strategy decision
- **Separate tool**: Power user choice, but disconnects audit from strategy workflow

### Q3: Agent entry point?
- **Launcher intent** "focus on oncology data gaps" → routes to SENSE tab with TA pre-selected
- **Keep Agent separate**: Orchestration logic in agent panel, workflows in static tabs

---

## Success Criteria

- [ ] User completes sense → decide → action without leaving tool
- [ ] No bouncing between heatmap/coverage/strategy/portfolio
- [ ] Portfolio audit context surfaces before user commits to sourcing (prevents duplicates)
- [ ] Tab navigation is intuitive (forward/back buttons, URL state backup)
- [ ] Dark theme verified
- [ ] E2E browser test covers full flow (sense → select need → decide → record → action)

---

## Timeline
- **Design approval**: Next session
- **Implementation**: 1–2 weeks (5 focused slices)
- **QA + launch**: 3–5 days
