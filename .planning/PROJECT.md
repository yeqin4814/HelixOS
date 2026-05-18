# Research Notebook Expansion & Hardening (v1.1)

**Status:** Initializing
**Objective:** Transition the Research Notebook from a high-fidelity prototype to an enterprise-grade "Evidence Synthesis Hub" with robust document ingestion and regulatory-grade validation.

## Milestone 1: Evidence Synthesis Hub (Hardening & Ingestion)
Goal: Stabilize the native SQLite "Territories" and implement the document ingestion pipeline for PDF/Word files.

- **Phase 1: Territory Hardening (SOLID Refactor)**
  - Decouple `app/research-notebook/page.tsx` into domain-specific components.
  - Implement standardized Error Boundaries and loading patterns for the Discovery Grid.
  - Centralize `Finding` and `Collection` domain types.

- **Phase 2: Ingestion Pipeline (Phase I: PDF/Word Extraction)**
  - Integrate `pdf-parse` for scientific literature ingestion.
  - Implement `mammoth` based Word document extraction.
  - Extend `FileIngestionZone` UI to handle batch uploads and progress tracking.

- **Phase 3: Native Persistence Upgrade (Territory Mobility)**
  - Implement "Mission Sync" to export/import localized SQLite territories.
  - Add schema versioning for `better-sqlite3` research databases.

- **Phase 4: Synthesis Mission Intelligence (Validation)**
  - Implement the "Evidence Scouter" refinement loop (AI-driven verification).
  - Add "Reference Validation" - linking synthesized insights back to source document citations.

## Milestone 2: Enterprise Discovery & Scalable Scouts
Goal: Enhance autonomous discovery and governance for multi-user research ecosystems.

- **Phase 5: Scalable Scout Orchestration**
  - Implement multi-agent parallel scouting for concurrent research missions.
  - Add state-managed "Discovery Sessions" in Zustand.

- **Phase 6: Data Governance & Multi-Tenancy**
  - Implement user-level isolation for local territories.
  - Add audit logging for AI-generated findings and synthesis results.

- **Phase 7: Production Release & Performance Audit**
  - Final end-to-end Ralph-loop validation across all ingestion and synthesis pipelines.
  - Stress test with 100+ document batch ingestion missions.

## Success Criteria (v1.1)
1. **0ms Latency Perception:** All local workbench modifications persist to SQLite in <50ms.
2. **Regulatory Traceability:** All synthesized findings must contain a valid citation to the source file or scout result.
3. **Enterprise Ingestion:** Successfully ingest 50+ page PDFs with high-fidelity text/table extraction.
4. **Resilience:** The system maintains 100% data integrity across page refreshes and session restarts via native persistence.


## Milestone 3: Safety Signal Workspace MVP ✅ COMPLETE
Goal: Launch a production-ready pharmacovigilance signal detection workspace by reusing Helix evidence, audit, and governance substrate.

**Status:** ✅ **COMPLETE** (2026-05-08)

- **Phase 8:** Safety Foundation & Data Contracts ✅
- **Phase 9:** Candidate Signal Queue & Review Workflow ✅
- **Phase 10:** Literature Monitoring & AI Traceability ✅
- **Phase 11:** Exports, Administration & Pilot Hardening ✅
- **Phase 12:** Safety Agent & Tab-Based Workflow UI ✅

**Delivered:** FAERS-driven candidate queue, literature monitoring, citation-backed AI drafting, exports with audit trails, 3-tab workspace with Safety Agent. All tests passing (61/61).

**Reference:** See `.planning/milestones/M3-AUDIT-REPORT.md` and `.planning/milestones/M3-TO-M2-HANDOFF.md` for audit findings and handoff guidance.

---

## Milestone 4: Insight Center Expansion (Business & Clinical Development)
**Status:** Planned (reserved for after M2 phases 5–7)

Goal: Expand Insight Center from static cards into connected workflow environments with watchlists, evidence drill-in, comparison sets, decision memos, and the Clinical Development lifecycle model.
