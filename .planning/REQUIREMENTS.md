# Requirements Specification - Research Notebook Expansion

## 🎯 High-Level Vision
Build an enterprise-grade evidence synthesis hub with high-fidelity document ingestion and robust regulatory validation.

## 🚀 Milestone 1: Evidence Synthesis Hub (Hardening & Ingestion)

### R-1.1: Territory Hardening (SOLID Refactor)
- **REQ-1.1.1:** Decouple `DiscoveryGrid` UI from domain logic into specialized hooks and sub-components. (⚪️ Pending)
- **REQ-1.1.2:** Single source of truth for `Finding` and `Collection` domain types. (⚪️ Pending)
- **REQ-1.1.3:** Standardize Error Boundaries for async data grid rendering. (⚪️ Pending)

### R-1.2: Ingestion Pipeline (PDF/Word Extraction)
- **REQ-1.2.1:** Implement `pdf-parse` based extraction for clinical/scientific literature. (⚪️ Pending)
- **REQ-1.2.2:** Implement `mammoth` based extraction for clinical reports in Word format. (⚪️ Pending)
- **REQ-1.2.3:** Implement batch upload and asynchronous processing for ingestion missions. (⚪️ Pending)

### R-1.3: Native Persistence Upgrade (Territory Mobility)
- **REQ-1.3.1:** Implement SQLite-backed "Mission Sync" (Archive/Restore of local DBs). (⚪️ Pending)
- **REQ-1.3.2:** Migration system for local SQLite schemas within the workbench. (⚪️ Pending)

### R-1.4: Synthesis Mission Intelligence (Validation)
- **REQ-1.4.1:** Automated citation tracking between findings and original document segments. (⚪️ Pending)
- **REQ-1.4.2:** "Scout Refinement" - AI-driven verification of discovered findings. (⚪️ Pending)

## 🚀 Milestone 2: Enterprise Discovery & Scalable Scouts

### R-2.1: Scalable Scout Orchestration
- **REQ-2.1.1:** Concurrent multi-agent missions for heterogeneous data sources. (⚪️ Pending)
- **REQ-2.1.2:** Stateful session management for long-running discovery missions. (⚪️ Pending)

### R-2.2: Data Governance & Multi-Tenancy
- **REQ-2.2.1:** Persona-based isolation for research territories in sharing contexts. (⚪️ Pending)
- **REQ-2.2.2:** Cryptographically verifiable audit logging for AI-generated synthesis. (⚪️ Pending)

## 🧪 Success Measures (v1.1)
- Ingest a 100-page clinical study report PDF in <30s.
- Synthesize findings across 10 sources with 100% trace-to-source citation accuracy.
- Zero data loss on session restart (Verified via native SQLite persistence).


## 🚀 Milestone 3: Safety Workspace MVP

### R-3.1: Safety Foundation & Data Contracts
- **REQ-3.1.1:** Introduce Safety domain entities and repository contracts for imports, source versions, candidate signals, transitions, literature links, and export artifacts. (⚪️ Pending)
- **REQ-3.1.2:** Create persistence schema and repository support for the Safety bounded context in the shared core DB package. (⚪️ Pending)
- **REQ-3.1.3:** Extend the auth and shared API role model to support `pv_admin`, `pv_reviewer`, and `pv_read_only`. (⚪️ Pending)
- **REQ-3.1.4:** Provide role-gated API scaffolding for safety imports, config, signals, signal detail, transitions, and audit retrieval. (⚪️ Pending)
- **REQ-3.1.5:** Emit immutable Safety audit events for imports, assignments, transitions, and future exports. (⚪️ Pending)
- **REQ-3.1.6:** Deliver a queue-first Safety route shell wired to seeded or empty-state data contracts. (⚪️ Pending)

### R-3.2: Candidate Signal Queue & Review Workflow
- **REQ-3.2.1:** Ingest FAERS data on scheduled and on-demand runs with versioned import tracking. (⚪️ Pending)
- **REQ-3.2.2:** Compute configurable disproportionality metrics and create candidate signals linked to source versions. (⚪️ Pending)
- **REQ-3.2.3:** Prevent duplicate open signals for the same configured product and event pair unless a new review cycle is explicitly created. (⚪️ Pending)
- **REQ-3.2.4:** Support reviewer assignment, queue filtering, and controlled transitions across `candidate`, `in_review`, `monitor`, `confirmed`, and `closed`. (⚪️ Pending)

### R-3.3: Literature Monitoring & AI Traceability
- **REQ-3.3.1:** Monitor PubMed and PMC for configured product and event queries. (⚪️ Pending)
- **REQ-3.3.2:** Persist structured literature evidence records linked to candidate signals. (⚪️ Pending)
- **REQ-3.3.3:** Generate AI-assisted summary drafts that clearly separate machine-authored and reviewer-authored text. (⚪️ Pending)
- **REQ-3.3.4:** Ensure every AI-generated summary claim resolves to source citations or evidence references. (⚪️ Pending)

### R-3.4: Exports, Administration & Pilot Hardening
- **REQ-3.4.1:** Generate reviewer-ready PDF and DOCX exports containing source version, metrics, citations, state, rationale, and export timestamp. (⚪️ Pending)
- **REQ-3.4.2:** Provide configuration screens for monitored products, events, thresholds, cadence, and access control. (⚪️ Pending)
- **REQ-3.4.3:** Preserve complete audit trail coverage for imports, transitions, reviewer edits, configuration changes, and exports. (⚪️ Pending)
- **REQ-3.4.4:** Provide operational diagnostics for failed imports, failed extractions, and missing citations. (⚪️ Pending)
