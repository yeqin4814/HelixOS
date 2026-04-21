# Helix OS: Architectural Overview

**Helix OS** is a unified, persona-driven "Operating System" designed for Chief Data Officers (CDOs) and their teams in pharmaceutical enterprises. It bridges the gap between fragmented data utilities and executive decision-making through a proactive **"Signal" Architecture**.

---

## 1. Architectural Philosophy: The "Signal" Strategy

Unlike traditional data platforms that focus on raw table accessibility, Helix OS prioritizes **High-Density Signal Production**. 
- **Proactive Governance**: Governance is not a manual checkpoint but an automated background process.
- **Verification Loops**: Every action (access, quality check, policy update) is part of a continuous loop of automated validation and human-AI collaboration.
- **Associative Intelligence**: Moving from simple search to a high-fidelity discovery engine that mimics scientific reasoning via hybrid retrieval.
- **Persona Centricity**: The interface adapts its density and aesthetics based on the user's mission (Ops vs. Discovery vs. Insights).

---

## 2. The 4-Layer Foundation

Helix OS is structured into four distinct layers that define how users interact with and govern data assets.

### Layer 1: Human Interface (The "Single Pane of Glass")
Persona-based dashboards providing a unified experience across all governance modules. 
- **Ops Mode**: High-contrast, executive-level "Command Center".
- **Discovery Mode**: Commercial/Blue branded "Data Marketplace".
- **Insights Mode**: "Decision Board" workspace for analysts.

### Layer 2: Agentic Intelligence (The "Brain")
A hierarchical multi-agent ecosystem powered by **VoltAgent**. 
- **Sandboxed Execution**: Agents operate in secure, isolated environments via **NVIDIA NeMo-Claw**.
- **Orchestration**: Specialized sub-agents manage data health, access, and compliance autonomously.

### Layer 3: Associative Intelligence Core (The "Context")
The platform's knowledge substrate, evolved from a simple middleware into a multi-dimensional retrieval engine:
- **Triple-Path Discovery**: Simultaneous querying of BM25 (Keyword), Vector (Semantic), and Knowledge Graph (Relationship) stores.
- **Reciprocal Rank Fusion (RRF)**: A consensus algorithm that weights findings across retrieval streams.
- **Policy-as-Code**: Executable governance rules integrated directly into agent reasoning.

### Layer 4: Utility Integration (The "Grip")
Bi-directional connectors and MCP (Model Context Protocol) servers:
- **Medical MCP**: Authoritative medical sources (PubMed, ClinicalTrials.gov).
- **Notebook MCP**: Project-specific research and study knowledge.
- **Enterprise Warehouses**: Snowflake, Databricks, and Turso (Edge SQLite).

---

## 3. The Multi-Agent Ecosystem (Hybrid Reasoning)

Helix OS utilizes a dual-engine architecture to balance ultra-fast UX with regulatory-grade deep reasoning.

### 3.1 Orchestration Frameworks
- **VoltAgent**: Primary real-time orchestrator for EASL and Platform Agents. Handles sub-agent planning and multi-tool execution.
- **Mastra**: Deep Analysis engine for background asynchronous workflows.
- **Nexus Provider**: The bridge to **NVIDIA Blackwell** compute nodes for high-scale agent execution and synthesis.

### 3.2 Triple-Path Retrieval Pattern
To ensure scientific rigor, the OS implements the **Triple-Path Retrieval** blueprint from LLM Wiki v2:

```mermaid
graph LR
    Query[Scientific Query] --> Split[Stream Splitter]
    Split --> BM25[BM25 Keyword Search]
    Split --> Vector[Vector Semantic Search]
    Split --> Graph[Knowledge Graph Traversal]
    
    BM25 --> RRF[Reciprocal Rank Fusion]
    Vector --> RRF
    Graph --> RRF
    
    RRF --> Weighted[Multi-Factor Weighted Scoring]
    Weighted --> Result[High-Fidelity Finding]
```

### 3.3 Platform Agent Summary

| Agent | Domain | Role | Key Output |
| :--- | :--- | :--- | :--- |
| **Policy Agent** | Governance | Enforcement | Deployed technical rules from natural language policies. |
| **Quality Agent** | Observability | Trust | Real-time "Trust Scores" and automated anomaly remediation. |
| **Access Agent** | Identity | Security | Just-in-Time (JIT) access and automated audit trails. |
| **Search Agent** | Discovery | Findability | RRF-fused semantic ranking across federated catalogs. |
| **KPI Agent** | Reporting | Value | Executive signals for ROI and operational health. |
| **Semantic Agent** | Infrastructure | Lead | Unified cognitive substrate and Associative Knowledge Graph. |
| **Evidence Agent**| Clinical | Rigor | Multi-factor weighted RWE study design (Recency, Authority, Impact). |

### 3.4 Multi-Factor Relevance Scoring
Findings are prioritized using a weighted oracle engine:
- **Weighted Scoring**: Multi-factor breakdown (e.g., 35% Semantic, 30% Recency, 25% Authority, 10% Clinical Impact).
- **Confidence Curves**: Automated decay of evidence relevance as new clinical data emerges (Supersession Detection).

---

## 4. Persona Experience Modes

| Mode | Target User | Aesthetic | Primary Objective |
| :--- | :--- | :--- | :--- |
| **Ops Mode** | CDO / Leadership | High-Contrast Dark | Risk heatmaps, KPI overviews, and issue triage. |
| **Discovery Mode** | Business User | Helix Blue | Finding "Gold" standard datasets and requesting access. |
| **Insights Mode** | Research Scientist| Emerald / Slate | Associative research, finding capture, and study design. |

---

## 5. Module Ecosystem

- **Executive Command Center**: Global risk and value oversight.
- **Data Marketplace**: The "Storefront" for governed data products.
- **Quality Center**: Automated observability and cleansing.
- **Policy Center**: Centralized "Policy-as-Code" library.
- **AI Registry**: Governance of models, lineage, and Blackwell-scale compute.
- **Research Notebook**: Associative discovery and evidence capture for RWE.

---

## 6. Core Tech Stack
- **Framework**: Next.js 14+ (App Router).
- **Styling**: Tailwind CSS v4 featuring the "Modern Data Command" design system.
- **Intelligence**: Dual-framework (VoltAgent + Mastra) with NVIDIA NeMo-Claw sandboxing.
- **GPU Infrastructure**: **NVIDIA Blackwell** for high-density inference and synthesis.
- **Database**: Hybrid SQLite (WAL) and LibSQL (Turso) with vector extensions.
- **Protocols**: MCP (Model Context Protocol) for tool-centric agent extensibility.

---

## 7. API Ecosystem & Integration Pattern

The platform exposes a secure, standardized API layer designed for machine-to-machine trust.

### 7.1 Core API Routes
- **`/api/agents`**: The primary gateway for agent interaction. Supports `GET` (fleet status) and `POST` (intent execution).
- **`/api/marketplace`**: Handles discovery, fulfillment negotiations, and asset metadata retrieval.
- **`/api/auth`**: Persona-managed identity lifecycle via **better-auth**.
- **`/api/governance`**: Immutable audit logs and policy-as-code deployment triggers.

### 7.2 Security Strategy
- **Persona-Managed RBAC**: Logic-level enforcement of CDO vs. Analyst permissions.
- **JWT-Based Sessions**: Secure, encrypted tokens stored in HTTP-only cookies.
- **Circuit Breakers**: Automatic API throttling and failover if downstream warehouses (Snowflake/Turso) exhibit latency spikes.

---

## 8. Physical Data Model

### 8.1 Application Database (`helix.db` / Turso)

Managed via the `UnifiedDatabase` adapter, this stores operational signals and research associations.

```mermaid
classDiagram
    class Finding {
        +String id (PK)
        +String content
        +Float relevance
        +Float rrfScore
        +JSON metadata
        +DateTime timestamp
        +String collection_id
    }
```

### 8.2 Authentication Database (`auth.db`)
Managed via **better-auth** for persistent session and user management.
