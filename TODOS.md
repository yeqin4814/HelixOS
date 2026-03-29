# Project TODOs: Helix OS "Scientist" Persona

## 🏛️ Mega Plan: "The Cathedral" Vision (EXPANSION)
*10x Business Strategy & Architecture Roadmap*
- [ ] **EASL Temporal Consistency**: Implement "Time Machine" retrieval UI and DB logic for 100% audit reproducibility (query AS OF TIMESTAMP).
- [ ] **EASL Garbage Collection**: Develop "Semantic Garbage Collection" for an agent's working memory decay and manual Fact Invalidation.
- [ ] **Brokerage Differential Privacy**: Build the 'Guardian' circuit breaker to restrict query outputs dynamically (K-anonymity, noisy aggregation) during Try-Before-You-Buy.
- [ ] **Adversarial Policy Arbiter**: Construct an adversarial agent that attacks deployed Policy-as-Code to find compliance loopholes in a shadow environment.
- [ ] **Policy Shadow Mode**: Implement a 7-day "Shadow Audit" deployment pipeline for new policies to verify False Positive rates < 0.1% before enabling pipeline blocking.
- [ ] **Clinical Fitness Engine**: Build the mathematical "Fit Score" algorithm evaluating dataset features against specific PICO criteria.
- [ ] **Demographic Bias Gate**: Enforce mandatory sub-population distribution checks before a "Fit Score" can exceed 80%.
- [ ] **Chaos Engineering for Clinical Data**: Create a framework that injects synthetic data errors/bias into digital twins to stress-test clinical models.
- [x] **Unified Brain (Memory Graph) Integration**: Deployed persistent, relative memory and vector search across the EASL agent hierarchy (Memory, Retrieval, and Ontology Agents).

## 🧪 Advanced Research Workflow (Phased)
- [x] **Phase 1: Shared Campaign Context** (Done)
  - Create `context/campaign-provider.tsx` to hold the "Active Candidate" (SMILES, Affinity, Score).
- [x] **Phase 2: The Campaign Dashboard** (Done)
  - Build `app/research-lab/campaigns/page.tsx` as the "Mission Control" for a drug study.
- [x] **Phase 3: Module Interactivity (Handoffs)** (Done)
  - Integrate "Export to Safety Oracle" in `Molecule Lab`.
  - Integrate "Forward to Red Team" in `Safety Oracle`.
  - Integrate "Bridge Gaps with RWE" in `Red Team` -> `Cohort Simulator`.
- [x] **Phase 4: Persistence** (Done)
  - Implement `localStorage` synchronization for the active campaign.
- [x] **Phase 5: The Insight Nexus** (Done)
  - Create `Biomarker Explorer` for target-to-outcome mapping.
  - Create `Insight Book` for unified research synthesis.
- [x] **Phase 6: Strategic Intelligence Lifecycle** (Done)
  - [x] Reorganize `app/research-lab` by lifecycle pillars (Discovery, Clinical, Market, Intelligence).
  - [x] Create `Competitive Hub` (`app/research-lab/campaigns`) for market foresight and competitive stance.
  - [x] Add `Market Foresight` synthesis to `Insight Book`.
  - [x] Reorder Sidebar by lifecycle flow.
- [x] **Phase 7: Persistent Multi-Agent Memory** (Done)
  - [x] Integrate Unified Brain MCP server for semantic discovery.
  - [x] Refactor `MemoryService` for high-fidelity vector retrieval.
  - [x] Establish a shared memory graph for cross-agent coordination.

## Evidence Center Refinement
- [ ] Refactor `StudyCanvas` into smaller components (SRP).
- [ ] Move `MOCK_CERTIFICATE_DATA` to a centralized mock file (DIP).
- [ ] Implement `useStudyCanvas` hook to manage complex UI state (SRP/ISP).
- [ ] Define `WorkflowPhaseMap` constant for phase transitions (DRY/OCP).

## Recent Tasks
- [x] Relocate Toolkit button to top-right header.
- [x] Improve contrast for Evidence Gap button.
- [x] Clean up Study Canvas UI (remove phase subtitles and active labels).
- [x] Centralize PICO and Stakeholder types.

## 🛠️ Refactoring & Design
- [ ] Standardize `useToast` usage across all research modules (Done).
- [ ] Add "Study Status" badges to the Sidebar for the active campaign.
- [ ] Unified "Analytics Baseline" service for safety score calculation.
- [ ] Transition hardcoded competitive mock data in `campaigns/page.tsx` to a shared `useCompetitiveIntelligence` hook.
- [ ] Refactor `AgenticKPIConciergeModal` to use a `useKPIAgent` hook (SOLID: SRP).
- [ ] Refactor `ai-model-registry/page.tsx` to handle `tempQuery` without triggering global re-renders. 
- [ ] Create `command-center-ralph-loop.test.ts` to verify KPI agent interactions.
- [ ] Create `ai-registry-governance-loop.test.ts` for the Access Request wizard timeouts.

## 📓 Documentation
- [ ] Update `PRD.md` with the "Campaign Orchestration" vision (Done).
- [ ] Create `RESEARCH_ARCHITECTURE.md` for logic flow.
