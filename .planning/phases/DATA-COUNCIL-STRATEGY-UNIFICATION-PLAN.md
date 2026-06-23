# Data Council Strategy Tool Redesign — Implementation Plan
## Option A: Unified Sense → Decide → Action Flow

**Status**: Ready for execution  
**Date**: 2026-06-23  
**Scope**: Replace four separate tools (`strategy`, `heatmap`, `portfolio`, `coverage`) with one integrated experience  

---

## Overview

**Single tool ID**: `strategy`  
**Three sequential tabs**: SENSE → DECIDE → ACTION  
**State model**: URL-backed phases + local selections (need key, recommendation, decision)  
**Outcome**: Users complete entire workflow without bouncing between surfaces

---

## State Architecture

### URL Schema
```
/data-council?tool=strategy&phase=sense|decide|action&need=<ta>:<usecase>[&ta=<ta>&fn=<fn>]
```

**Parameters**:
- `tool=strategy` — Single unified tool
- `phase=sense|decide|action` — Current workflow phase (defaults to `sense`)
- `need=<ta>:<usecase>` — Selected need key (preserved across tabs)
- `ta=<ta>` — Optional: pre-select TA in heatmap
- `fn=<fn>` — Optional: pre-select pharmaFunction in heatmap

### Local State (React)
```typescript
// Selected need from SENSE phase
const [selectedNeed, setSelectedNeed] = useState<StrategyNeed | null>(null)

// Recommendation from AI (loaded in DECIDE)
const [recommendation, setRecommendation] = useState<DispositionRecommendation | null>(null)

// Portfolio audit context (loaded in DECIDE)
const [auditContext, setAuditContext] = useState<PortfolioAuditResult | null>(null)

// Recorded decision (in DECIDE)
const [decision, setDecision] = useState<StrategyDisposition | null>(null)

// Execution state (in ACTION)
const [executionArtifact, setExecutionArtifact] = useState<ExecutionArtifact | null>(null)
```

---

## Component Architecture

### File Structure
```
components/features/data-council/
├── strategy-tool.tsx              # Main orchestrator + tabs shell
├── phases/
│   ├── sense-phase.tsx            # Heatmap + ranked gaps + detail pane
│   ├── decide-phase.tsx           # Recommendation + audit context + decision buttons
│   ├── action-phase.tsx           # Execution flows per disposition
│   └── types.ts                   # Shared phase types
├── sense/
│   ├── heatmap-sidebar.tsx        # Collapsible heatmap grid (left)
│   ├── ranked-gaps-list.tsx       # Coverage board filtered to TA (main)
│   ├── need-detail-pane.tsx       # Selected need details (right sidebar)
│   └── heatmap-cell-menu.tsx      # TA/function selection menu
├── decide/
│   ├── recommendation-banner.tsx  # AI suggestion + rationale
│   ├── portfolio-audit-card.tsx   # Duplicate check + intercept risk
│   ├── disposition-action-buttons.tsx # Reuse / Source / Defer / Monitor
│   └── recommendation-engine.ts   # Call to AI service for disposition
├── action/
│   ├── reuse-flow.tsx            # Asset selector + confirmation
│   ├── source-flow.tsx           # RFP launcher + details
│   ├── defer-flow.tsx            # Review-date picker + notes
│   ├── monitor-flow.tsx          # Alert config
│   └── action-executor.ts        # Mutation service for action recording
└── shared/
    ├── phase-header.tsx          # Phase title + navigation buttons
    ├── need-breadcrumb.tsx       # Current need context trail
    └── loading-skeleton.tsx      # Shimmer for async data
```

### Key Type Contracts

```typescript
// From existing code (no changes)
type StrategyNeed = {
  ta: string
  useCase: string
  tier: "critical" | "high" | "medium" | "low"
  ffpRaw: number        // 0-1
  demandScore: number   // 0-1
  band: UnmetNeedBand   // from coverage logic
}

// New: Recommendation engine output
type DispositionRecommendation = {
  action: "reuse" | "source" | "defer" | "monitor"
  rationale: string
  confidence: number    // 0-1
  relatedAssets?: string[] // for reuse suggestions
  estimatedDaysToSource?: number // for source
}

// New: Portfolio audit context
type PortfolioAuditResult = {
  relatedRequests: AuditQueueItem[]
  interceptRecommendation: "intercept" | "proceed"
  estimatedSavings?: number
  riskFactors: string[]
}

// Execution artifact (recorded after ACTION phase)
type ExecutionArtifact = {
  id: string
  needKey: string
  action: "reuse" | "source" | "defer" | "monitor"
  assetId?: string            // for reuse
  rfpId?: string              // for source
  dueDate?: string            // for defer
  createdAt: string
  status: "pending" | "completed"
}
```

---

## Implementation Phases

### Phase 1: Scaffold + State Machine (2 days)
**Goal**: Unified tool shell with tab navigation and state routing

**Slice 1.1: Create strategy-tool.tsx orchestrator**
- [ ] Extract launcher intent parsing (already works, reuse)
- [ ] Build three-tab shell (SENSE / DECIDE / ACTION)
- [ ] Implement phase state machine (transition logic)
- [ ] Wire URL state (?phase=sense|decide|action)
- [ ] Add "Previous" / "Next" navigation buttons
- [ ] Test: URL param changes switch tabs ✓

**Slice 1.2: Create shared SENSE/DECIDE/ACTION phase types**
- [ ] Export `StrategyNeed`, `DispositionRecommendation`, `PortfolioAuditResult`
- [ ] Wire `selectedNeed` context across phases
- [ ] Test: Phase-to-phase data flow ✓

**Slice 1.3: Migrate phase-neutral components**
- [ ] Move `phase-header.tsx`, `need-breadcrumb.tsx`, `loading-skeleton.tsx` to shared/
- [ ] Create phase header for each tab (shows "SENSE", "DECIDE", "ACTION")

---

### Phase 2: SENSE Tab — Discovery (3 days)
**Goal**: Heatmap + ranked gaps, with seamless selection flow

**Slice 2.1: Heatmap sidebar (left)**
- [ ] Extract `buildDemandHeatmap()` logic (already exists)
- [ ] Build collapsible sidebar (fixed 280px, collapsed 60px)
- [ ] Render heatmap grid (TA rows × pharmaFunction cols)
- [ ] Wire cell click → highlight + set `ta` URL param
- [ ] Test: Grid layout, cell interactions ✓

**Slice 2.2: Ranked gaps list (main area, filtered to selected TA)**
- [ ] Call `getCoverageBoardAction()` on mount
- [ ] Filter gaps by selected TA from heatmap
- [ ] Rank by unmet-need index (highest urgency first)
- [ ] Render as list of gap cards (tier badge, scores, needs label)
- [ ] Wire row click → set `selectedNeed` + update `need=` URL param
- [ ] Test: Filtering, ranking, selection ✓

**Slice 2.3: Need detail pane (right sidebar, 320px)**
- [ ] Show selected need: TA, use case, tier, FFP score, demand, existing assets
- [ ] Display gap rationale + why it matters
- [ ] Show related needs (other gaps in same TA)
- [ ] Add "Next" button → trigger SENSE → DECIDE transition
- [ ] Test: Detail panel loads & updates ✓

**Slice 2.4: Mobile/responsive for heatmap**
- [ ] Heatmap collapses to dropdown on mobile
- [ ] Gaps list becomes full-width
- [ ] Detail pane stacks below
- [ ] Test: Mobile layout ✓

---

### Phase 3: DECIDE Tab — Decision Making (3 days)
**Goal**: Recommendation + portfolio audit context + decision recording

**Slice 3.1: Fetch and display recommendation**
- [ ] Create `recommendation-engine.ts` service
  - Input: selected need (TA, use case, FFP, demand, tier)
  - Output: `DispositionRecommendation` (action + rationale)
  - Strategy: Deterministic rules (e.g., FFP < 40% + demand high → "source")
- [ ] Build `recommendation-banner.tsx` (shows action + rationale + confidence icon)
- [ ] Wire data loading + error state
- [ ] Test: Recommendation engine accuracy ✓

**Slice 3.2: Portfolio audit context**
- [ ] Call `getAuditQueueAction()` filtered to related requests (same TA)
- [ ] Extract intercept recommendation from audit
- [ ] Build `portfolio-audit-card.tsx` showing:
  - Related pending requests
  - Intercept recommendation + rationale
  - Estimated savings / risk factors
- [ ] Test: Audit data loads & displays ✓

**Slice 3.3: Disposition action buttons**
- [ ] Reuse / Source / Defer / Monitor buttons
- [ ] Disable "Source New" if intercept recommended (with explanation)
- [ ] On click → call `recordStrategyDispositionAction()`
- [ ] Update board + navigate to ACTION
- [ ] Test: Button state logic, mutations ✓

**Slice 3.4: Portfolio intercept integration**
- [ ] If intercept recommended, show warning banner above decision buttons
- [ ] Allow override with "Proceed anyway" + audit note
- [ ] Test: Intercept flow ✓

---

### Phase 4: ACTION Tab — Execution (2 days)
**Goal**: Per-disposition execution flows

**Slice 4.1: Reuse Asset flow**
- [ ] Show asset search/selector (query Evidence Center)
- [ ] Display selected asset details
- [ ] Confirmation button → link asset to need + mark need satisfied
- [ ] Test: Asset lookup, confirmation ✓

**Slice 4.2: Source New RFP flow**
- [ ] RFP launcher form: data type, scope, timeline, budget
- [ ] Mint RFP + capture TA/useCase metadata
- [ ] Link RFP to original need (for downstream tracking)
- [ ] Confirmation → record action + show RFP ID
- [ ] Test: RFP creation, linking ✓

**Slice 4.3: Defer flow**
- [ ] Date picker for review date (future date only)
- [ ] Optional notes field
- [ ] Confirmation → archive need with due date
- [ ] Test: Date validation, archiving ✓

**Slice 4.4: Monitor flow**
- [ ] Alert configuration (e.g., "notify if FFP drops below 50%")
- [ ] Save alert rules + wire to monitoring service
- [ ] Confirmation → activate monitoring
- [ ] Test: Alert logic ✓

---

### Phase 5: Integration & Polish (2 days)
**Goal**: End-to-end flow, error handling, dark theme, E2E tests

**Slice 5.1: End-to-end happy path**
- [ ] SENSE: select need via heatmap
- [ ] DECIDE: see recommendation, portfolio context
- [ ] ACTION: execute disposition
- [ ] Verify: need status updates across phases
- [ ] Test: Full loop ✓

**Slice 5.2: Error handling & edge cases**
- [ ] Network errors during recommendation fetch
- [ ] Empty results (no gaps, no audit items)
- [ ] Intercept decision prevents source action
- [ ] User navigates back mid-flow → preserve state
- [ ] Test: All error paths ✓

**Slice 5.3: Dark theme verification**
- [ ] Review color contrast (badges, buttons, text)
- [ ] Test heatmap grid in both themes
- [ ] Ensure shadows/borders readable
- [ ] Test: Dark theme throughout ✓

**Slice 5.4: Playwright E2E test**
- [ ] Test sense → decide → action → confirmation flow
- [ ] Verify URL state persists across navigation
- [ ] Test recommendation accuracy for known inputs
- [ ] Test: E2E script ✓

**Slice 5.5: Lighthouse + performance audit**
- [ ] Check LCP (target: <2s)
- [ ] Check CLS (target: <0.1)
- [ ] Minimize heatmap grid re-renders
- [ ] Test: Performance metrics ✓

---

## API & Mutation Changes

### No new mutations — reuse existing

**Existing**:
- `getDataStrategyBoardAction()` → SENSE phase
- `getCoverageBoardAction()` → SENSE phase
- `recordStrategyDispositionAction()` → DECIDE phase
- `getAuditQueueAction()` → DECIDE phase
- `recordAuditDecisionAction()` → DECIDE phase (optional intercept override)

**New service** (client-side, no server):
- `generateDispositionRecommendation(need: StrategyNeed): DispositionRecommendation`
  - Rules engine (FFP + demand → action)
  - Deterministic, no AI call needed

---

## Success Criteria

### Functional
- [ ] User discovers need via heatmap + ranked gaps (SENSE)
- [ ] User sees AI recommendation + portfolio context (DECIDE)
- [ ] User executes disposition (reuse/source/defer/monitor) (ACTION)
- [ ] Workflow completes without leaving Data Council
- [ ] URL state preserves progress (back/forward work)

### UX
- [ ] No bouncing between four separate surfaces
- [ ] Tabs guide user through logical sequence
- [ ] Dark theme passes contrast audit
- [ ] Mobile layout functional
- [ ] Recommendation banner explains action clearly

### Technical
- [ ] No type errors (strictNullChecks)
- [ ] E2E test covers sense → decide → action
- [ ] LCP < 2s, CLS < 0.1
- [ ] All error states handled
- [ ] Code comments on phase state transitions

### Performance
- [ ] Heatmap grid renders < 100ms
- [ ] Recommendation generation < 50ms
- [ ] Tab switch < 300ms (no loading bar)

---

## Branch & Commit Strategy

**Branch**: `feature/data-council-strategy-unification`

**Commits by slice** (atomic, shippable):
1. `feat(data-council): scaffold strategy tool orchestrator + tabs`
2. `feat(data-council): implement SENSE phase with heatmap + ranked gaps`
3. `feat(data-council): implement DECIDE phase with recommendation + audit`
4. `feat(data-council): implement ACTION phase with execution flows`
5. `test(data-council): add E2E test for sense → decide → action`
6. `style(data-council): dark theme audit + contrast fixes`
7. `perf(data-council): optimize heatmap grid re-renders`
8. `docs(data-council): update CLAUDE.md with new tool routing`

**Final**: Squash to a single PR, merge to dev

---

## Timeline

| Phase | Duration | Start | End |
|-------|----------|-------|-----|
| 1: Scaffold | 2 days | Day 1 | Day 2 |
| 2: SENSE | 3 days | Day 3 | Day 5 |
| 3: DECIDE | 3 days | Day 6 | Day 8 |
| 4: ACTION | 2 days | Day 9 | Day 10 |
| 5: Integration | 2 days | Day 11 | Day 12 |
| **Total** | **12 days** | | |

---

## Known Risks

| Risk | Mitigation |
|------|-----------|
| State complexity (tab transitions) | State machine tests + URL param validation |
| Recommendation rules not accurate | Deterministic rules + domain expert review before launch |
| Heatmap rendering performance | React.memo() + useMemo() + virtualization if needed |
| Audit intercept logic interferes with strategy | Gate intercept check in separate card, allow override |
| Portfolio auditor becomes unused | Audit data still flows in DECIDE tab; power users can access via direct URL |

---

## Rollback Plan

If critical issue found:
1. Keep old four tools (`heatmap`, `coverage`, `strategy`, `portfolio`) in code
2. Route `?tool=strategy` to old StrategyCockpitPreview
3. New tool accessible via feature flag `data-council.strategy-unified=true`
4. Gather feedback, iterate in next cycle

---

## Next Steps

1. **Approve plan** ✓ (you've chosen Option A)
2. **Create Phase 1 slices** as GitHub issues (or .planning/phases/ tickets)
3. **Start Slice 1.1** (scaffold + tabs shell)
4. **Daily standup** on slice completion + blockers

Ready to begin execution?
