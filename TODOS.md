# Project TODOs: Helix OS "Scientist" Persona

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
  - Complete "Molecule -> Biomarker -> Safety -> Red Team -> Simulator" workflow.

## 🛠️ Refactoring & Design
- [ ] Standardize `useToast` usage across all research modules (Done).
- [ ] Add "Study Status" badges to the Sidebar for the active campaign.
- [ ] Unified "Analytics Baseline" service for safety score calculation.

## 📓 Documentation
- [ ] Update `PRD.md` with the "Campaign Orchestration" vision (Done).
- [ ] Create `RESEARCH_ARCHITECTURE.md` for logic flow.
