# Project Roadmap - Research Notebook Expansion

## Milestone 1: Evidence Synthesis Hub (Hardening & Ingestion)
Goal: Stabilize "Territories" and implement PDF/Word ingestion.

| Phase | Description | Status |
|-------|-------------|--------|
| **1** | [Territory Hardening (SOLID Refactor)](./milestones/v1.1-phases/1-territory-hardening-solid-refactor) | ✅ Complete |
| **2** | [Ingestion Pipeline (Phase I: PDF/Word Extraction)](./phases/2-ingestion-pipeline-extraction) | ✅ Complete |
| **3** | [Native Persistence Upgrade (Territory Mobility)](./phases/3-native-persistence-upgrade) | 🔵 In Progress |
| **4** | [Synthesis Mission Intelligence (Validation)](./phases/4-synthesis-mission-intelligence) | 🔵 In Progress |

## Milestone 2: Enterprise Discovery & Scalable Scouts
Goal: Parallel scouting and data governance.

| Phase | Description | Status |
|-------|-------------|--------|
| **5** | [Scalable Scout Orchestration](./phases/5-scalable-scout-orchestration) | ⚪️ Pending |
| **6** | [Data Governance & Multi-Tenancy](./phases/6-data-governance) | ⚪️ Pending |
| **7** | [Production Release & Performance Audit](./phases/7-production-release) | ⚪️ Pending |


## Milestone 3: Safety Signal Workspace MVP
Goal: Launch a pharmacovigilance signal detection workspace by reusing Helix evidence, audit, and governance substrate while introducing a dedicated PV bounded context.

| Phase | Description | Status |
|-------|-------------|--------|
| **8** | [Safety Foundation & Data Contracts](./phases/08-safety-foundation-data-contracts) | ⚪️ Pending |
| **9** | [Candidate Signal Queue & Review Workflow](./phases/09-safety-signal-queue-review-workflow) | ⚪️ Pending |
| **10** | [Literature Monitoring & AI Traceability](./phases/10-safety-literature-monitoring-ai-traceability) | ⚪️ Pending |
| **11** | [Exports, Administration & Pilot Hardening](./phases/11-safety-exports-administration-pilot-hardening) | ⚪️ Pending |

---

## 📈 Global Progress
- **Milestone 1:** 18%
- **Milestone 2:** 0%
- **Milestone 3:** 0%
- **Total Completion:** 9%


---

### Phase 8: Safety Foundation & Data Contracts
Goal: Establish the Safety bounded context, PV roles, audit foundations, and queue-first route shell without yet implementing the full signal workflow.

**Requirements:** [REQ-3.1.1, REQ-3.1.2, REQ-3.1.3, REQ-3.1.4, REQ-3.1.5, REQ-3.1.6]
**Plans:** 3 plans

Plans:
- [ ] 08-01-PLAN.md — establish Safety domain contracts, persistence, and PV role support
- [ ] 08-02-PLAN.md — add role-gated Safety API scaffolding for imports, config, signals, transitions, and audit
- [ ] 08-03-PLAN.md — scaffold the /safety workspace with queue-first layout and provenance-ready side panels

### Phase 9: Candidate Signal Queue & Review Workflow
Goal: Move from foundation contracts to real FAERS-backed candidate queue creation, assignment, and controlled review transitions.

**Requirements:** [REQ-3.2.1, REQ-3.2.2, REQ-3.2.3, REQ-3.2.4]

### Phase 10: Literature Monitoring & AI Traceability
Goal: Attach product/event literature monitoring and citation-linked AI summary drafting to signal review.

**Requirements:** [REQ-3.3.1, REQ-3.3.2, REQ-3.3.3, REQ-3.3.4]

### Phase 11: Exports, Administration & Pilot Hardening
Goal: Make the Safety module exportable, administrable, diagnosable, and pilot-ready.

**Requirements:** [REQ-3.4.1, REQ-3.4.2, REQ-3.4.3, REQ-3.4.4]
