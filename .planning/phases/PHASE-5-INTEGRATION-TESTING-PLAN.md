# Phase 5: Integration & E2E Testing
**Goal**: Ship Phase 4 (ACTION Tab) with complete E2E test coverage, dark theme verification, and performance validation.

**Timeline**: 2 days (6/23-6/24)  
**Status**: PLANNED

## Phases Overview

### Slice 5.1: E2E Test Scaffolding (Slice 1/3)
**Goal**: Create comprehensive Playwright E2E tests covering all three phases (SENSE → DECIDE → ACTION)

**Test Structure**:
```
tests/e2e/data-council-strategy-tool.test.ts
├── Suite: "Data Council Strategy Tool - SENSE Phase"
│   ├── Test: should load heatmap with demand data
│   ├── Test: should filter gaps by therapeutic area
│   ├── Test: should select a gap and show details
│   └── Test: should enable Next button when need selected
├── Suite: "Data Council Strategy Tool - DECIDE Phase"
│   ├── Test: should navigate to DECIDE when Next clicked
│   ├── Test: should show recommendation engine results
│   ├── Test: should display portfolio audit context
│   ├── Test: should enable Execute button when decision made
│   └── Test: should persist decision state across navigation
└── Suite: "Data Council Strategy Tool - ACTION Phase"
    ├── Test: should navigate to ACTION when Next clicked
    ├── Test: should display execution timeline for selected action
    ├── Test: should show review section with decision summary
    ├── Test: should execute action and show success confirmation
    ├── Test: should handle execution errors gracefully
    └── Test: should preserve artifact after successful execution
```

**Test Fixtures**:
- Authenticated user with data council access
- Mock coverage board data (5 TAs, 3 gaps each)
- Mock recommendation engine output
- Mock execution backend responses

**Success Criteria**:
✅ All 15+ test cases pass in chromium  
✅ No flaky tests (3 consecutive passes)  
✅ Full phase workflow E2E execution (SENSE → DECIDE → ACTION)  
✅ URL state changes verified (@phase=sense|decide|action)  
✅ Error handling tested (network failure, validation)  

---

### Slice 5.2: Dark Theme Verification (Slice 2/3)
**Goal**: Verify light/dark mode consistent styling across all UI components

**Coverage**:
1. **SENSE Phase**:
   - Heatmap sidebar (light/dark backgrounds, tier colors)
   - Gaps list (hover states, selection highlight)
   - Detail pane (text contrast, border colors)

2. **DECIDE Phase**:
   - Recommendation card (tier badges, confidence display)
   - Portfolio audit section (background colors, icons)
   - Decision buttons (hover/active states)

3. **ACTION Phase**:
   - Execution timeline (numbered steps, connecting lines)
   - Success/error banners (semantic colors)
   - Confirmation buttons (primary/secondary variants)

**Test Method**:
- Visual regression snapshots (light mode baseline)
- Programmatic color contrast checks (WCAG AA)
- Dark mode screenshots comparison
- Hover/focus states verification

**Success Criteria**:
✅ All snapshots match light mode baseline  
✅ Dark mode snapshots generated and verified  
✅ Zero color contrast violations (WCAG AA)  
✅ No visual regressions in component library  
✅ All Tailwind dark: classes working  

---

### Slice 5.3: Performance Audit (Slice 3/3)
**Goal**: Validate bundle size, Core Web Vitals, and runtime performance

**Measurements**:
1. **Bundle Size**:
   - Initial JS bundle: target <150KB (gzip)
   - CSS bundle: target <30KB (gzip)
   - Component tree: max 3 level nesting

2. **Core Web Vitals** (on dev server):
   - LCP (Largest Contentful Paint): <2.5s
   - INP (Interaction to Next Paint): <200ms
   - CLS (Cumulative Layout Shift): <0.1

3. **Runtime Performance**:
   - Phase transitions: <100ms
   - Gap selection render: <50ms
   - Decision submission: <2s (backend call)

**Tools**:
- Lighthouse CI for bundle analysis
- Chromium DevTools Protocol for metrics
- Playwright performance observer hooks

**Success Criteria**:
✅ Bundle size within targets  
✅ All Core Web Vitals meet thresholds  
✅ Phase transitions smooth (60fps)  
✅ No memory leaks in long sessions  
✅ Network waterfall optimized  

---

## Execution Plan

### Day 1 (6/23): Slices 5.1 + 5.2
- **Morning**: Scaffold E2E tests (Slice 5.1)
  - Create test file structure
  - Write fixture setup (auth, mock data)
  - Implement SENSE phase tests
  - First test run
  
- **Afternoon**: Complete E2E tests + Dark theme
  - Finish DECIDE phase tests
  - Complete ACTION phase tests
  - Add dark mode visual snapshots (Slice 5.2)
  - Run full test suite

### Day 2 (6/24): Slice 5.3 + Ship
- **Morning**: Performance audit (Slice 5.3)
  - Measure bundle size
  - Capture Core Web Vitals
  - Profile phase transitions
  - Generate performance report
  
- **Afternoon**: Final verification & ship
  - Fix any discovered issues
  - Verify all tests green
  - Create clean PR branch
  - Ship to main

---

## Expected Artifacts

1. **tests/e2e/data-council-strategy-tool.test.ts** (500+ lines)
2. **tests/fixtures/strategy-tool-data.ts** (auth, mocks)
3. **tests/snapshots/strategy-tool-light.json** (visual baseline)
4. **tests/snapshots/strategy-tool-dark.json** (dark mode)
5. **PERFORMANCE-AUDIT.md** (bundle size + metrics)
6. **git commit**: "Phase 5: E2E tests + dark theme + performance audit"

---

## Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| Flaky network tests | Use mock server, retry logic, timeouts |
| Dark mode color mismatches | Automated contrast checker, visual regression |
| Performance regression | Bundle size CI gate, Lighthouse threshold |
| Long test runtime | Parallel execution, fixture caching, headless |

---

## Success Gate

**BLOCKED until**:
- ✅ All 15+ E2E tests passing (3x consecutive runs)
- ✅ Dark mode verified (zero contrast violations)
- ✅ Performance report shows acceptable metrics
- ✅ Code review approval on PR

**READY TO SHIP when all above met** → Create PR → Merge → Deploy
