# Helix OS Multi-Agent Architecture

This document defines the hierarchical multi-agent system architecture for Helix OS. It serves as the single source of truth for agent roles, sub-agent responsibilities, and orchestration logic.

## 1. Core Architecture Strategy
Helix OS utilizes the **VoltAgent** framework for high-performance agent orchestration, integrated with **NVIDIA NeMo-Claw** for secure, sandboxed execution. The system is built on a "Supervisor/Router" pattern where **Platform-Level Agents** act as intelligent orchestrators, managing domain-specific sub-agents through deterministic execution graphs and an **Associative Intelligence Core**.

### Orchestration Principles
- **Sandboxed Execution**: All sensitive tool use occurs in isolated environments via **NVIDIA NeMo-Claw**.
- **Associative Retrieval**: Intent is resolved via the **Triple-Path Retrieval** pattern (BM25 + Vector + Knowledge Graph).
- **Consensus Logic**: Disparate findings are unified using **Reciprocal Rank Fusion (RRF)**.
- **Compute-Native**: High-scale data synthesis and reasoning are offloaded to **NVIDIA Blackwell** nodes via the **Nexus Provider**.

### High-Level Diagram
```mermaid
graph TD
    User[User / Mission Control] -- Intent --> Router[Platform Router]
    
    Router -- Dispatch --> Policy[Policy Orchestrator]
    Router -- Dispatch --> Quality[Quality Orchestrator]
    Router -- Dispatch --> Access[Access Orchestrator]
    Router -- Dispatch --> KPI[KPI Orchestrator]
    Router -- Dispatch --> Search[Search Orchestrator]
    Router -- Dispatch --> Semantic[Semantic Lead Agent]
    Router -- Dispatch --> Evidence[Evidence Orchestrator]

    subgraph "Associative Intelligence Core"
        Search --> TriplePath[Triple-Path Retrieval]
        TriplePath --> BM25
        TriplePath --> Vector
        TriplePath --> Graph
        BM25 --> RRF[RRF Consensus]
        Vector --> RRF
        Graph --> RRF
    end

    subgraph "Execution Layer (NVIDIA NeMo-Claw)"
        Evidence --> Blackwell[Blackwell Synthesis]
        Policy --> Code[Policy-as-Code Enforcer]
        Access --> JIT[JIT Provisioner]
    end
```

## 2. Platform-Level Agents

| Agent | Domain | Orchestration Role | Responsibilities |
|-------|--------|------|------------------|
| **Policy Agent** | Governance | *Supervisor* | Lifecycle management of data policies and automated enforcement via NeMo-Claw. |
| **Quality Agent** | Data Quality | *Supervisor* | Real-time observability, trust scoring, and automated anomaly remediation. |
| **Access Agent** | Identity | *Supervisor* | Just-in-Time (JIT) access validation and automated audit trails. |
| **KPI Agent** | BI/Metrics | *Supervisor* | Computing ROI signals and forecasting trends on the Blackwell substrate. |
| **Search Agent** | Discovery | *Supervisor* | Multi-factor weighted discovery using the Triple-Path Retrieval engine. |
| **Semantic Agent**| Infrastructure | *Lead Agent* | Maintaining the unified cognitive substrate and global Knowledge Graph. |
| **Evidence Agent**| Research | *Supervisor* | Orchestration of RWE studies, protocol design, and weighted finding capture. |

---

## 3. Sub-Agent Specifications

### A. Search Agent & Sub-Agents (Discovery)
*Orchestrates the Triple-Path Retrieval engine for high-fidelity discovery.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Indexer** | **Ingestion** | • **Triple-Store**: Manages elastic, vector, and graph indices simultaneously.<br>• **Lineage**: Pulls metadata and provenance during ingestion. |
| **The Ranker** | **Consensus** | • **RRF**: Executes Reciprocal Rank Fusion to unify keyword and semantic findings.<br>• **Weighted Multi-Factor**: Applies 35% Semantic / 30% Recency / 25% Authority / 10% Clinical. |
| **The Recommender**| **Associative Discovery** | • **Relationship Traversal**: Suggests "Nodes of Interest" based on graph distance.<br>• **Discovery Missions**: Proactive alerts on superseding evidence. |

### B. Evidence Agent & Sub-Agents (Research)
*Orchestrates Research, Evidence Generation, and Weighted Finding Capture.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **Pathway Architect** | **Biological Grounding** | • **Mechanism Mapping**: Defines signal paths and target-disease causality.<br>• **Protein-Interactions**: Analyzes PPI networks and downstream effects. |
| **Trial Forecaster** | **Clinical Strategy** | • **Success Probability**: Models Phase 2/3 outcomes based on legacy trial data.<br>• **Risk Profiling**: Predicts SAE clusters and biomarker stratifications. |
| **Trend Scouter** | **Market Intelligence** | • **Competitive Landscape**: Tracks drug pipelines and LOE (Loss of Exclusivity) risks.<br>• **Commercial Fit**: Evaluates first-to-market advantage and saturation. |
| **Gap Explorer** | **Scientific Investigation** | • **Whitespace Detection**: Identifies methodological flaws and conflicting evidence.<br>• **Hypothesis Testing**: Proposes novel synthesis from contradictory findings. |

### C. Semantic Agent (Lead Agent)
*Maintains the platform's knowledge substrate and cognitive memory.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Architect** | **Ontology** | • **Glossary Mapping**: Maps technical schemas to high-level clinical entities.<br>• **Graph Maintenance**: Manages node/edge updates across federated catalogs. |
| **The Contextualizer**| **Semantic Layer** | • **Memory Tiers**: Manages ShortTerm, Episodic, and LongTerm cognitive fragments.<br>• **Knowledge Synthesis**: Summarizes associative links and reasoning windows for the UI. |

---

## 4. Technical Guardrails & Infrastructure
The agentic layer is decoupled from the UI to ensure stability and security.

- **NVIDIA NeMo-Claw**: Used for sandboxing "Tool Use" (e.g., code execution, data writes).
- **NVIDIA Blackwell**: High-density compute used for the `Evidence Agent` and `KPI Agent` synthesis tasks.
- **MCP (Model Context Protocol)**: Standardized protocol used for agent-to-tool communication (Medical MCP, Notebook MCP).
- **Heuristic Bypass**: A <50ms layer that serves cached or deterministic results for common governance queries.
