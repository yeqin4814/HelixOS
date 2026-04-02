# Project Backlog (Consolidated)

This document contains pending tasks consolidated from `TODO.md`, `TODOS.md`, and `UXTODO.md` before the GSD migration.

## Infrastructure & Data Connectors
- [ ] **Expand CPT4 Vocabulary**: Once the UMLS API key is available, run the expansion utility.
  - `java -Dumls-apikey=<UMLS_API_KEY> -jar cpt4.jar 5`
  - Re-run PostgreSQL data copy and trigger Solr re-index.
- [ ] **DICOM Linking**: Multi-Modal Evidence Integration - link imaging metadata to OMOP measurement rows.
- [ ] **OpenMetadata AI Registry Integration**:
  - Extend schema for Foundation Models.
  - Track Prompt IDs, LoRA adapters, and fine-tuning lineage.
  - Bridge Model-to-Dataset lineage.

## Enterprise Vision & Architecture
- [ ] **EASL Temporal Consistency**: "Time Machine" retrieval UI and DB logic for 100% audit reproducibility.
- [ ] **EASL Garbage Collection**: "Semantic Garbage Collection" for agent memory decay and fact invalidation.
- [ ] **Differential Privacy**: 'Guardian' circuit breaker (K-anonymity, noisy aggregation).
- [ ] **Adversarial Policy Arbiter**: Agent to attack Policy-as-Code for compliance loopholes.
- [ ] **Policy Shadow Mode**: 7-day shadow audit pipeline (False Positive < 0.1%).
- [ ] **Clinical Fitness Engine**: Algorithm evaluating dataset features against PICO criteria.
- [ ] **Demographic Bias Gate**: Mandatory sub-population distribution checks.
- [ ] **Chaos Engineering**: Synthetic error/bias injection framework for stress-testing.

## Evidence Center Improvements
- [ ] Refactor `StudyCanvas` into smaller components (SRP).
- [ ] Centralize `MOCK_CERTIFICATE_DATA` (DIP).
- [ ] Implement `useStudyCanvas` hook for complex UI state.
- [ ] Define `WorkflowPhaseMap` constant for phase transitions.
- [ ] Standardize Analytics Baseline service for safety score calculation.
- [ ] Transition hardcoded competitive mock data to `useCompetitiveIntelligence` hook.
- [ ] Refactor `AgenticKPIConciergeModal` to use `useKPIAgent` hook.
- [ ] Handle `tempQuery` in `ai-model-registry/page.tsx` without global re-renders.

## UX Polish
- [ ] `causal-inference-engine.tsx` - Simplify complex visualization.
- [ ] `gap-hub.tsx` - Streamline gap analysis UI.
- [ ] `logic-terminal.tsx` - Cleanup script comparison UI.
- [ ] `reporting-hub.tsx` - Simplify report viewing/exporting.
- [ ] `stakeholder-portal.tsx` - Simplify selection UI.
- [ ] Review remaining modules: `jarvis`, `agentic-dqm`, `access-request`, `semantic`, `kpi`.
- [ ] Ensure consistent responsive behavior and accessibility (contrast, focus states).

## Diagnostics & Testing
- [ ] Create `command-center-ralph-loop.test.ts` for KPI agent interactions.
- [ ] Create `ai-registry-governance-loop.test.ts` for Access Request wizard timeouts.
