# Design Specification: Research Notebook "Agentic Scout" Implementation

## Overview
The Research Notebook transition from a simple note repository to a dynamic, agent-driven knowledge scout for RWE evidence synthesis. This document specifies the integration of autonomous discovery, interactive correction, and structured evidence mapping.

---

## 1. Delineated Workflows

### Manual/Assisted Channel (User-Led)
- **Search & Add**: Direct keyword searches (PubMed/Web) results manually selected by users.
- **Organization**: Manual tagging and classification into research topics.
- **Correction**: Real-time feedback ("AI, improve this insight").

### Autonomous "Scout" Channel (Agent-Led)
- **"Research Mission"**: User sets a goal (e.g., "Analyze clinical rationale for P2RY12 inhibitor use in CKD").
- **Interactive Proposing**: AI proposes a `SearchPlan` (Queries + Predicted Output) before fetching sources.
- **Bulk Ingestion**: Continuous fetching of sources into the notebook with `PENDING_REVIEW` status.
- **Automated Mapping**: High-speed extraction of **Insight**, **Rationale**, and **Methodology** using the `open-notebook` transformation engine.

---

## 2. Research Organization Schema

Insights and source highlights are organized by **Research Topic Pillars** that directly drive study design:

1.  **Baseline & Cohort Characteristics**: Comorbidities, demographics, and screening criteria.
2.  **Endpoints & Outcomes**: Definitions, metrics (HR/OR/CI), and validation logic.
3.  **Analytics & Methodology**: Inclusion/Exclusion logic, propensity scoring, and time-to-event modeling.
4.  **Scientific Rationales**: Clinical justification for study design choices and endpoint selection.

---

## 3. The "Correction Loop" Strategy

To ensure data integrity, the system implements:
- **Status Staging**: All autonomous insights start as `AGENT INSIGHT` (Status: `PENDING`).
- **Inline Actions**: Each note card includes **[Verify]** and **[Reject]** buttons.
- **Verification Promotion**: Clicking **Verify** updates the status to `FINALIZED` and enables the note to be referenced in the Protocol Engine's automated content generation.

---

## 4. Implementation Checklist

- [ ] **Research Mode Toggle**: UI switch for "Assisted" (Manual) vs. "Automated" (Scout) modes.
- [ ] **"Research Mission" Modal**: Input for defining high-level research objectives.
- [ ] **Automated Note Status**: Implementation of color-coded `PENDING` vs. `FINALIZED` badges.
- [ ] **Verification Actions**: Backend logic for `verifyNote` and `rejectNote` operations.
- [ ] **Integration with Open Notebook**: Wiring search queries to the `notebook-agent` and fetching discovered `artifacts`.
