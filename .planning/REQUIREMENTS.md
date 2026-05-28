# Requirements Specification - Research Notebook Expansion

## 🎯 High-Level Vision
Build an enterprise-grade evidence synthesis hub with high-fidelity document ingestion and robust regulatory validation.

## 🚀 Milestone 1: Evidence Synthesis Hub (Hardening & Ingestion)

### R-1.1: Territory Hardening (SOLID Refactor)
- **REQ-1.1.1:** Decouple `DiscoveryGrid` UI from domain logic into specialized hooks and sub-components. (✅ Complete)
- **REQ-1.1.2:** Single source of truth for `Finding` and `Collection` domain types. (✅ Complete)
- **REQ-1.1.3:** Standardize Error Boundaries for async data grid rendering. (✅ Complete)

### R-1.2: Ingestion Pipeline (PDF/Word Extraction)
- **REQ-1.2.1:** Implement `pdf-parse` based extraction for clinical/scientific literature. (✅ Complete)
- **REQ-1.2.2:** Implement `mammoth` based extraction for clinical reports in Word format. (✅ Complete)
- **REQ-1.2.3:** Implement batch upload and asynchronous processing for ingestion missions. (✅ Complete)

### R-1.3: Native Persistence Upgrade (Territory Mobility)
- **REQ-1.3.1:** Implement SQLite-backed "Mission Sync" (Archive/Restore of local DBs). (✅ Complete)
- **REQ-1.3.2:** Migration system for local SQLite schemas within the workbench. (✅ Complete)

### R-1.4: Synthesis Mission Intelligence (Validation)
- **REQ-1.4.1:** Automated citation tracking between findings and original document segments. (✅ Complete)
- **REQ-1.4.2:** "Scout Refinement" - AI-driven verification of discovered findings. (✅ Complete)

## 🚀 Milestone 2: Enterprise Discovery & Scalable Scouts

### R-2.1: Scalable Scout Orchestration
- **REQ-2.1.1:** Concurrent multi-agent missions for heterogeneous data sources. (✅ Complete)
- **REQ-2.1.2:** Stateful session management for long-running discovery missions. (✅ Complete)

### R-2.2: Data Governance & Multi-Tenancy
- **REQ-2.2.1:** Persona-based isolation for research territories in sharing contexts. (✅ Complete)
- **REQ-2.2.2:** Cryptographically verifiable audit logging for AI-generated synthesis. (✅ Complete)

## 🧪 Success Measures (v1.1)
- Ingest a 100-page clinical study report PDF in <30s.
- Synthesize findings across 10 sources with 100% trace-to-source citation accuracy.
- Zero data loss on session restart (Verified via native SQLite persistence).


## 🚀 Milestone 3: Safety Workspace MVP

### R-3.1: Safety Foundation & Data Contracts
- **REQ-3.1.1:** Introduce Safety domain entities and repository contracts for imports, source versions, candidate signals, transitions, literature links, and export artifacts. (✅ Complete)
- **REQ-3.1.2:** Create persistence schema and repository support for the Safety bounded context in the shared core DB package. (✅ Complete)
- **REQ-3.1.3:** Extend the auth and shared API role model to support `pv_admin`, `pv_reviewer`, and `pv_read_only`. (✅ Complete)
- **REQ-3.1.4:** Provide role-gated API scaffolding for safety imports, config, signals, signal detail, transitions, and audit retrieval. (✅ Complete)
- **REQ-3.1.5:** Emit immutable Safety audit events for imports, assignments, transitions, and future exports. (✅ Complete)
- **REQ-3.1.6:** Deliver a queue-first Safety route shell wired to seeded or empty-state data contracts. (✅ Complete)

### R-3.2: Candidate Signal Queue & Review Workflow
- **REQ-3.2.1:** Ingest FAERS data on scheduled and on-demand runs with versioned import tracking. (✅ Complete)
- **REQ-3.2.2:** Compute configurable disproportionality metrics and create candidate signals linked to source versions. (✅ Complete)
- **REQ-3.2.3:** Prevent duplicate open signals for the same configured product and event pair unless a new review cycle is explicitly created. (✅ Complete)
- **REQ-3.2.4:** Support reviewer assignment, queue filtering, and controlled transitions across `candidate`, `in_review`, `monitor`, `confirmed`, and `closed`. (✅ Complete)

### R-3.3: Literature Monitoring & AI Traceability
- **REQ-3.3.1:** Monitor PubMed and PMC for configured product and event queries. (✅ Complete)
- **REQ-3.3.2:** Persist structured literature evidence records linked to candidate signals. (✅ Complete)
- **REQ-3.3.3:** Generate AI-assisted summary drafts that clearly separate machine-authored and reviewer-authored text. (✅ Complete)
- **REQ-3.3.4:** Ensure every AI-generated summary claim resolves to source citations or evidence references. (✅ Complete)

### R-3.4: Exports, Administration & Pilot Hardening
- **REQ-3.4.1:** Generate reviewer-ready PDF and DOCX exports containing source version, metrics, citations, state, rationale, and export timestamp. (✅ Complete)
- **REQ-3.4.2:** Provide configuration screens for monitored products, events, thresholds, cadence, and access control. (✅ Complete)
- **REQ-3.4.3:** Preserve complete audit trail coverage for imports, transitions, reviewer edits, configuration changes, and exports. (✅ Complete)
- **REQ-3.4.4:** Provide operational diagnostics for failed imports, failed extractions, and missing citations. (✅ Complete)

## 🚀 Milestone 5: Cohort Library Agentic Workflow Expansion

### R-5.1: Protocol + Code List Intake
- **REQ-5.1.1:** Accept protocol uploads and extract cohort-relevant concepts (population, index events, outcomes, washout, lookback, exclusions) into a normalized cohort-intent schema.
- **REQ-5.1.2:** Accept structured and semi-structured code lists, validate schema, and preserve original artifacts with immutable references.
- **REQ-5.1.3:** Ground candidate codes to standard vocabularies and retain mapping confidence plus fallback rationale when direct mappings are unavailable.

### R-5.2: Agentic Cohort Construction
- **REQ-5.2.1:** Generate executable cohort rule drafts from protocol and code-list inputs using deterministic control flow for classification and dispatch.
- **REQ-5.2.2:** Produce transparent rationale for each generated rule, including source snippets, mapping lineage, and applied assumptions.
- **REQ-5.2.3:** Support reviewer-in-the-loop approvals for inclusion, exclusion, and temporal logic before cohort lock.

### R-5.3: Feasibility Pre-Checks
- **REQ-5.3.1:** Run preflight checks for denominator size, expected attrition, and key field availability before expensive execution.
- **REQ-5.3.2:** Return structured feasibility diagnostics with pass/warn/fail outcomes and remediation suggestions.
- **REQ-5.3.3:** Persist feasibility snapshots with traceable ties to cohort draft versions.

### R-5.4: Iteration, Governance, and Traceability
- **REQ-5.4.1:** Version cohort drafts and expose semantic diffs between iterations.
- **REQ-5.4.2:** Enforce lock/amend controls so post-lock modifications require explicit amendment workflows.
- **REQ-5.4.3:** Guarantee end-to-end provenance from uploaded inputs through final executable cohort artifacts.

### R-5.5: Experience and Operational Readiness
- **REQ-5.5.1:** Provide a guided Evidence Center workflow for upload → extract → map → build → feasibility → publish.
- **REQ-5.5.2:** Surface uncertainty, confidence, and unresolved mappings directly in the cohort authoring UI.
- **REQ-5.5.3:** Add diagnostics for extraction failures, mapping dead-ends, and feasibility timeouts with operator-facing remediation hooks.
