# Completed History (Legacy)

This document contains completed tasks archived from `TODO.md`, `TODOS.md`, and `UXTODO.md` before the GSD migration.

## Data Connectors & Infrastructure
- [x] Hardening Pass 1: SQL safety, SQLite batching, Schema provisioning (Completed).
- [x] Hardening Pass 2: Transactional Integrity, N+1 Query Consolidation, Bulk Approvals (Completed).
- [x] Hardening Pass 3: Evidence Center Enterprise Persistence & Agent Activation (Completed).
- [x] Hardening Pass 4: Access, Quality, and KPI agents migrated to LangGraph + Nexus Mesh (Completed).
- [x] **Agent Performance Optimization**: (Completed)
  - Parallelize tool execution for multi-hop RAG.
  - Refactor Orchestrator to StateGraph for persistence.
- [x] **Code Quality**: Deprecated and removed imperative PipelineEngine. (Completed)
- [x] **Medical-MCP Integration**: Integrated `medical-mcp` connectors for Cochrane, ClinicalTrials.gov, and WHO. (Done)
- [x] **Nexus Host Provisioning**: `medical.clinivisa.com` on Nexus Host (100.102.193.58) via Cloudflare Tunnel. (Done)

## Enterprise Strategy & Memory
- [x] **RAG-Driven Terminology Broker**:
  - Vector Database Abstraction implemented.
  - Arborist agent transitioned to RAG-based lookup.
- [x] **Provenance & Auditability**:
  - Extended `concept_rationale` with metadata.
  - Implemented "Lineage Explorer" logic.
- [x] **Enterprise Governance firewall**:
  - Prespecification locking for research protocols.
  - RWE API restriction to 'Locked' studies.
- [x] **High-Throughput ETL**:
  - Declarative YAML framework for multi-site scalability.
  - Parallel batch processing for 10M+ records.
- [x] **Unified Brain (Memory Graph)**:
  - Deployed persistent memory and vector search cross-hierarchy.
  - Refactor `MemoryService` for high-fidelity retrieval.

## Advanced Research Workflow (Phased)
- [x] **Phase 1: Shared Campaign Context**: `context/campaign-provider.tsx` created.
- [x] **Phase 2: Campaign Dashboard**: `app/research-lab/campaigns/page.tsx` created.
- [x] **Phase 3: Module Interactivity**: Handoffs for Molecule Lab, Safety Oracle, and Red Team.
- [x] **Phase 4: Persistence**: `localStorage` synchronization implemented.
- [x] **Phase 5: Insight Nexus**: `Biomarker Explorer` and `Insight Book` created.
- [x] **Phase 6: Strategic Intelligence Lifecycle**: Reorganized `app/research-lab` by lifecycle pillars.

## UX Polish & Page Cleanup
- [x] `evidence-sidebar.tsx` - Simplified sidebar with clean card-based navigation.
- [x] `page-header.tsx` - Reduced header sizes and added accents.
- [x] `sidebar.tsx` - Gradient accent added.
- [x] `study-canvas.tsx` - Streamlined design, reduced typography.
- [x] `pico-card.tsx` - Visible action buttons.
- [x] `data-sandbox.tsx` - ClickUp-inspired redesign.
- [x] Operations Lead Persona Pages updated with PageHeader.
- [x] Business User Persona Pages updated with ClickUp design.
- [x] Standardized `useToast` usage.
- [x] Unified header styling via PageHeader across all pages.
