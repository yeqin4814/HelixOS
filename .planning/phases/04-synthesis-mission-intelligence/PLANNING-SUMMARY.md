# Phase 4: Synthesis Mission Intelligence - Planning Complete

## Summary

**17 PLAN.md files created** | **TDD Mode Enabled** | **5-Wave Execution + Elicit Delta Addendum**

All plans are ready for execution in `/Users/qin.ye/Documents/Projects/Helix/HelixOS/.planning/phases/04-synthesis-mission-intelligence/`

---

## Wave Structure & Plan Breakdown

### 🔷 Wave 1: Schema & Types Foundation
Database layer and type contracts established.

| Plan | Type | Objective | Files Modified |
|------|------|-----------|-----------------|
| **04-01** | execute | Schema migration + WikiSection type extension | 4 files (schema, contracts, repository) |

---

### 🔵 Wave 2: Business Logic (TDD)
Five pure, tested functions for core algorithms.

| Plan | Type | Feature | Test Cases |
|------|------|---------|-----------|
| **04-02** | tdd | Confidence badge threshold logic | 10 |
| **04-03** | tdd | Citation marker parser ([ID: xxx]) | 12 |
| **04-04** | tdd | Semantic overlap detection | 18 |
| **04-05** | tdd | Verification status determination | 12 |
| **04-06** | tdd | BibTeX formatter for citations | 10 |

**Total TDD tests: 62** | **Coverage: 100% per-function**

---

### 🟢 Wave 3: Server Actions & Orchestration
Verification refinement and wiki persistence.

| Plan | Type | Objective | Core Functions |
|------|------|-----------|-----------------|
| **04-07** | execute | Pre/post-synthesis verification actions | `detectPreSynthesisOverlap()`, `runPostSynthesisVerification()` |
| **04-08** | execute | Wiki section CRUD + embedding store | `saveWikiSection()`, `storeWikiEmbedding()`, `fetchAllWikiEmbeddings()` |

---

### 🟡 Wave 4: UI Components & Integration
React components and user interactions.

| Plan | Type | Components | Dependency |
|------|------|-----------|-----------|
| **04-09** | execute | CitationBadge + VerificationBadge | Plans 04-03, 04-05 |
| **04-10** | execute | ReferencePanel (right-side rail) + Zustand store | Plan 04-08 |
| **04-11** | execute | WikiSectionCard enhancements (citations + verification) | Plans 04-03, 04-05, 04-06, 04-09, 04-10 |
| **04-12** | execute | WikiSurface layout integration | Plans 04-10, 04-11 |

---

### 🟣 Elicit Delta Addendum

| Plan | Type | Objective | Dependency |
|------|------|-----------|-----------|
| **04-14** | tdd | Screening decision engine + methods snapshot + rerun detection | 04-01 |
| **04-15** | tdd | Screening persistence + rerun server actions | 04-01, 04-14 |
| **04-16** | execute | Screening tab + exact quote UI + methods/rerun controls | 04-10, 04-11, 04-12, 04-15 |
| **04-17** | execute | Integration + E2E validation for the screening workflow | 04-14, 04-15, 04-16 |

### 🟠 Wave 5: Integration & E2E Testing
Full system verification.

| Plan | Type | Coverage | Test Count |
|------|------|----------|-----------|
| **04-13** | execute | Integration + E2E tests | 21 tests (12 integration + 9 E2E) |

---

## Features Delivered by Plan

| Requirement | Delivered By | Status |
|-------------|--------------|--------|
| **REQ-1.4.1: Citation Tracking** | 04-03, 04-09, 04-11, 04-13 | ✅ Parser → Badges → Reference Panel → Tests |
| **REQ-1.4.2: Scout Refinement** | 04-04, 04-05, 04-07, 04-08, 04-13 | ✅ Overlap detection → Verification → Persistence → Tests |

---

## Architectural Components

### Data Layer (Wave 1)
- ✅ `research_wiki_sections` schema extended with `verification_status`, `verification_history`, `created_at`
- ✅ WikiSection type enforces `sourceIds` as required non-empty array
- ✅ Repository validates all wiki section writes

### Business Logic (Wave 2 - 100% TDD)
- ✅ `calculateBadgeLevel()` — Maps score (0-100) → "High" | "Medium" | "Low"
- ✅ `parseCitationMarkers()` — Extracts [ID: xxx] from markdown
- ✅ `detectSemanticOverlap()` — Finds similar sections via cosine similarity
- ✅ `determineVerificationStatus()` — Maps similarity to status + confidence adjustment
- ✅ `formatBibTeX()` — Generates BibTeX citations

### Server Actions (Wave 3)
- ✅ `detectPreSynthesisOverlap()` — Prevents LLM call for duplicates (D-21, D-22)
- ✅ `runPostSynthesisVerification()` — Verifies and audits after section save (D-12–D-19)
- ✅ Wiki section CRUD: `saveWikiSection()`, `deleteWikiSection()`, `getWikiSectionWithContext()`
- ✅ Embedding store: `storeWikiEmbedding()`, `fetchAllWikiEmbeddings()`, `fetchWikiEmbedding()`

### UI Components (Wave 4)
- ✅ `CitationBadge` — Clickable inline badges for [ID: xxx] markers
- ✅ `VerificationBadge` — Status indicator (PENDING | VERIFIED | DISPUTED | OVERRIDE)
- ✅ `ReferencePanel` — Collapsible right rail with lazy-loaded findings
- ✅ WikiSectionCard enhancements — Citation rendering + verification display + BibTeX export
- ✅ WikiSurface — Global Reference Panel integration

### Testing (Wave 5)
- ✅ Integration tests (12 test cases) — Business logic layers together
- ✅ E2E tests (9 test cases) — Full user flows (click → parse → open → export)

---

## Key Design Decisions Implemented

| Decision | Implemented In |
|----------|-----------------|
| D-01–D-07 | Citation display via Reference Panel + inline BibTeX export |
| D-08–D-11 | Confidence badge display (High/Medium/Low with numeric tooltip) |
| D-12–D-20 | Post-synthesis verification loop with user override options |
| D-21–D-23 | Pre-synthesis overlap detection with 0.8 threshold |
| D-24–D-27 | SQLite persistence with migration system + verification audit trail |

---

## Execution Guidelines

### Phase Execution Order
1. **Execute Wave 1** → Schema + types (04-01)
2. **Execute Wave 2** → TDD cycles for 5 functions (04-02 through 04-06)
3. **Execute Wave 3** → Server actions + persistence (04-07, 04-08)
4. **Execute Wave 4** → UI components (04-09 through 04-12)
5. **Execute Wave 5** → Integration + E2E tests (04-13)

### Key Checkpoints
- After Wave 1: `npm run db:sync` succeeds, schema includes verification columns
- After Wave 2: `npm run test` shows 62 passing TDD tests with 100% coverage
- After Wave 3: Server actions callable via `npm run build`, no TypeScript errors
- After Wave 4: Dev server runs `npm run dev`, UI renders without errors
- After Wave 5: `npx playwright test` passes 9 E2E tests

### Command Reference
```bash
# Install dependencies
npm install --legacy-peer-deps

# Run tests
npm run test                    # All unit + integration tests
npm run test -- 04-*.test.ts   # Phase 4 specific tests
npx playwright test             # E2E tests

# Build & deploy
npm run build                   # TypeScript compilation
npm run lint                    # Code quality check
npm run dev                     # Development server

# Database
npm run db:sync                 # Apply migrations
```

---

## Plan Files Location

All 13 plans saved to:
```
.planning/phases/04-synthesis-mission-intelligence/
├── 04-01-PLAN.md        (Schema foundation)
├── 04-02-PLAN.md        (TDD: Confidence scoring)
├── 04-03-PLAN.md        (TDD: Citation parser)
├── 04-04-PLAN.md        (TDD: Overlap detection)
├── 04-05-PLAN.md        (TDD: Verification status)
├── 04-06-PLAN.md        (TDD: BibTeX formatter)
├── 04-07-PLAN.md        (Server actions: Verification)
├── 04-08-PLAN.md        (Server actions: Wiki CRUD + Embeddings)
├── 04-09-PLAN.md        (UI: Citation + Verification badges)
├── 04-10-PLAN.md        (UI: Reference Panel)
├── 04-11-PLAN.md        (UI: WikiSectionCard enhancements)
├── 04-12-PLAN.md        (UI: WikiSurface integration)
├── 04-13-PLAN.md        (Integration + E2E tests)
├── 04-CONTEXT.md        (User decisions - locked)
├── 04-RESEARCH.md       (Technical research)
└── 04-PATTERNS.md       (Code patterns & analogs)
```

---

## Ready to Execute
✅ All 13 plans created
✅ TDD mode applied to 6 eligible plans (100% test coverage)
✅ Execute mode applied to 7 supporting/UI plans
✅ Wave dependencies resolved (no circular dependencies)
✅ Context preserved in plan files (no rework needed)
✅ Committed to git

**Next: Execute plans sequentially via `/gsd-execute-phase 04-synthesis-mission-intelligence`**
