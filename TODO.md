# Helix OS - CDO Operating System TODOs

## Data Connectors & Infrastructure

### OHDSI Athena Connector
- [ ] **Expand CPT4 Vocabulary**: Once the UMLS API key is approved and provided, run the CPT4 expansion utility.
  - **Command**: `java -Dumls-apikey=<UMLS_API_KEY> -jar cpt4.jar 5`
  - **Location**: Expands the `CONCEPT_CPT4.csv` into the full `CONCEPT.csv` payload.
  - **Follow-up**: After expansion, re-run the PostgreSQL data copy script to index into the `athena_cdm_v5` database, and trigger a Solr re-index so the CPT4 concepts appear in the Helix Search UI.

## Features & Enhancements
- [x] Hardening Pass 1: SQL safety, SQLite batching, Schema provisioning (Completed)
- [x] Hardening Pass 2: Transactional Integrity, N+1 Query Consolidation, Bulk Approvals (Completed)
- [x] Hardening Pass 3: Evidence Center Enterprise Persistence & Agent Activation (Completed)
- [x] Hardening Pass 4: Access, Quality, and KPI agents migrated to LangGraph + Nexus Mesh (Completed)
- [ ] Multi-Modal Evidence Integration: Link imaging metadata (DICOM) to OMOP measurement rows.
- [x] **Agent Performance Optimization**: (Completed)
  - Parallelize tool execution for multi-hop RAG. (Completed)
  - Refactor Orchestrator to StateGraph for persistence. (Completed)
- [x] **Code Quality**: (Completed)
  - Deprecate and remove imperative PipelineEngine. (Completed)

## Enterprise Grade Evidence Center Strategy (Research Derived)
- [x] **RAG-Driven Terminology Broker**:
  - [x] Implement a Vector Database Abstraction (Memory/Pinecone).
  - [x] Transition Arborist agent to RAG-based lookup for context-aware grounding.
- [x] **Provenance & Auditability**:
  - [x] Extend `concept_rationale` to include `model_version`, `prompt_id`, and `audit_link`.
  - [x] Implement a "Lineage Explorer" logic to trace any OMOP row back to source CSV and rationale.
- [x] **Enterprise Governance Firewall**:
  - [x] Implement prespecification locking for research protocols.
  - [x] Restrict clinical outcome data access to 'Locked' studies in RWE APIs.
- [x] **High-Throughput ETL**: (Completed)
  - Transition transformation logic to a declarative YAML framework for multi-site scalability. (Completed)
  - Implement parallel batch processing for datasets exceeding 10M+ records. (Completed)
- [x] **Semantic HITL Enhancement**: (Completed)
  - Add "Automated Suggestion" logic based on RL memory matches with >98% confidence. (Completed)
- [x] **Phase 4: Nexus (NeMo-Claw) Integration**: (Completed)
  - [x] Implement `NexusProvider` abstraction in `AgentHarness`. (Completed)
  - [x] Draft Librarian & Screener Blueprints with Landlock egress rules. (Completed)
  - [x] Stream OpenShell policy logs to the "Methods Log" UI. (Completed)
  - [x] Implement "Provisioning" state for sandboxed agent launches. (Completed)
- [x] **RWE Feasibility Integration**:
  - [x] Integrated Marketplace Concierge for dataset matching/ranking. (Completed)
  - [x] Automated transition to Causal Inference Engine for feasibility simulation. (Completed)
  - [x] Implemented "Generate Report" bridging analytic results to study dossiers. (Completed)
- [x] **Production Stabilization & CI**:
  - [x] Resolved NPM peer dependency conflicts in Vercel build worker. (Completed)
  - [x] Achieved 100% test pass on Causal Inference Engine logic via Vitest. (Completed)
  - [x] Production site aliased and verified with automated Playwright loop. (Completed)

## Future: AI Governance & Registry
- [ ] **OpenMetadata AI Registry Integration**:
  - [ ] Extend existing OpenMetadata schema to registry Foundation Models.
  - [ ] Implement metadata tracking for Prompt IDs, LoRA adapters, and fine-tuning lineage.
  - [ ] Bridge Model-to-Dataset lineage (which dataset was used for fine-tuning/RAG).

## Medical Intelligence & Connectors
- [x] **Medical-MCP Integration**:
  - [x] Integrated `medical-mcp` connectors for Cochrane, ClinicalTrials.gov, and WHO. (Done)
  - [x] Provision `medical.clinivisa.com` on Nexus Host (100.102.193.58) via Cloudflare Tunnel. (Done)
  - [x] Update `NexusProvider` to handle multi-source RAG feedback. (Done)
