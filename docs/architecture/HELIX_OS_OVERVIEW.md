# Helix OS: Architectural Overview

**Helix OS** is a unified, persona-driven "Operating System" designed for Chief Data Officers (CDOs) and their teams in pharmaceutical enterprises. It bridges the gap between fragmented data utilities and executive decision-making through a proactive **"Signal" Architecture**.

---

## 1. Architectural Philosophy: The "Signal" Strategy

Unlike traditional data platforms that focus on raw table accessibility, Helix OS prioritizes **High-Density Signal Production**. 
- **Proactive Governance**: Governance is not a manual checkpoint but an automated background process.
- **Verification Loops**: Every action (access, quality check, policy update) is part of a continuous loop of automated validation and human-AI collaboration.
- **Persona Centricity**: The interface adapts its density and aesthetics based on the user's mission (Ops vs. Discovery vs. Insights).

---

## 2. The 4-Layer Foundation

Helix OS is structured into four distinct layers that define how users interact with and govern data assets.

### Layer 1: Human Interface (The "Liquid Glass" Experience)
Persona-based dashboards providing a unified high-fidelity experience across all modules. 
- **Ops Mode**: High-contrast, executive-level "Liquid Glass" Command Center.
- **Discovery Mode**: Commercial/Blue branded "Marketplace" with premium glassmorphism.
- **Insights Mode**: "Decision Board" workspace for analysts with emerald/slate glass tokens.
- **Research Mode**: Deep purple/indigo palette with high-precision scientific visualizations.

### Layer 2: Agentic Intelligence (The "Brain")
A hierarchical multi-agent ecosystem powered by the **Mastra-based Orchestration Pipeline**. This layer uses standardized `AbstractOrchestrator` shims to manage a fleet of 11 platform agents and 30+ specialized sub-agents.

### Layer 3: Semantic Middleware (The "Context")
The platform's knowledge base, containing:
- **Policy-as-Code**: Executable governance rules.
- **Business Metadata**: Semantic mapping of technical assets to business domains.
- **Use-Case Registry**: Contextual framing for "Fit-for-Purpose" data.

### Layer 4: Utility Integration (The "Grip")
Bi-directional connectors to underlying enterprise infrastructure, managed via the **Helix Connector SDK**:
- **Structured Warehouses**: Snowflake, Databricks, BigQuery, Redshift (via unified SQL Adapters).
- **Semantic Catalogs**: Alation, Collibra, Unity Catalog (bi-directional sync for "Endorsed" tagging).
- **Regulatory & GRC**: ServiceNow GRC, Veeva Vault, and Microsoft Purview.
- **Security & IAM**: Okta, Azure AD, and better-auth (Persona-based RBAC/ABAC).

---

## 3. The Multi-Agent Ecosystem (Hybrid Reasoning)

Helix OS utilizes a dual-engine architecture to balance ultra-fast UX with regulatory-grade deep reasoning.

### 3.1 Orchestration Frameworks
- **Mastra Orchestrator**: The primary reasoning engine for both real-time interactions and deep-analysis workflows. It provides a unified middleware pipeline (Guardrails -> Dispatch -> Synthesis) for all agents.
- **Agentic Middleware Pipeline**: Every execution passes through Input Guardrails (PII Shield), Governance Gates (Approval Workflows), and Reasoning Trace Emitters for live UI step-streaming.

### 3.2 Decision Flow: "Intent-to-Asset"
```mermaid
sequenceDiagram
    participant U as User (JARVIS/Notebook)
    participant O as Mastra Orchestrator
    participant H as Heuristic Bypass (<50ms)
    participant G as Input Guardrails
    participant M as Agentic Middleware
    participant A as Domain Specialists

    U->>O: Natural Language Intent
    O->>G: Input Guardrail Check (PII/Scope)
    G->>H: Check Heuristic Cache
    alt Cache Hit
        H-->>U: Instant Results (L1)
    else Cache Miss
        H->>M: Execution Workflow
        M->>A: Specialist Tool Calling
        A-->>U: Synthesized Response (L2)
    end
    
    M->>M: Emit Discovery Traces (Live)
```

### 3.3 Platform Agent Summary

```mermaid
graph TD
    User[User Interface] --> Orchestrator[Mastra Orchestrator]
    
    Orchestrator --> Policy[Policy Agent]
    Orchestrator --> Quality[Quality Agent]
    Orchestrator --> Access[Access Agent]
    Orchestrator --> KPI[KPI Agent]
    Orchestrator --> Search[Search Agent]
    Orchestrator --> Semantic[Semantic Agent]
    Orchestrator --> Evidence[Evidence Agent]
    Orchestrator --> Insights[Insights Agent]
    Orchestrator --> Marketplace[Marketplace Agent]
    Orchestrator --> Registry[Registry Agent]
    Orchestrator --> Team[Team Orchestrator]

    subgraph "Domain Specialist Fleet"
        Policy --- Sentinel --- Codifier
        Quality --- Watchman --- Auditor
        Access --- Gatekeeper --- Provisioner
        Evidence --- Researcher --- Designer --- Analyst --- Supervisor --- Scribe
        Team --- Decomposer --- Executor --- Synthesizer
    end
```

### Platform Agent Summary

| Agent | Domain | Role | Key Output |
| :--- | :--- | :--- | :--- |
| **Policy Agent** | Governance | Enforcement | Deployed technical rules from natural language policies. |
| **Quality Agent** | Observability | Trust | Real-time "Trust Scores" and automated anomaly remediation. |
| **Access Agent** | Identity | Security | Just-in-Time (JIT) access and automated audit trails. |
| **Search Agent** | Discovery | Findability | Semantic ranking and cross-catalog federation of assets. |
| **KPI Agent** | Reporting | Value | Executive signals for ROI and operational health. |
| **Semantic Agent** | Infrastructure | Lead | Unified cognitive substrate and Knowledge Graph (Lead Agent). |
| **Evidence Agent**| Clinical | Rigor | Regulatory-grade RWE study design and CSR generation. |

---

## 4. Persona Experience Modes

| Mode | Target User | Aesthetic (Liquid Glass) | Primary Objective |
| :--- | :--- | :--- | :--- |
| **Ops Mode** | CDO / Leadership | High-Contrast (Dark Mode) | Risk heatmaps and global signals. |
| **Discovery Mode** | Business User | Novartis Blue (Glass) | Asset discovery and procurement. |
| **Insights Mode** | Data Analyst | Emerald / Slate (Glass) | Parameterized simulation boards. |
| **Research Mode** | Scientist | Deep Purple / Indigo | Evidence synthesis and protocol optimization. |

---

## 5. Module Ecosystem

Helix OS delivers its functionality through six integrated centers:
- **Executive Command Center**: Global risk and value oversight.
- **Data Marketplace**: The "Storefront" for governed data products.
- **Quality Center**: Automated observability and cleansing.
- **Policy Center**: Centralized "Policy-as-Code" library.
- **AI Registry**: Governance of models, lineage, and compliance.
- **Evidence Center**: Orchestration of RWE research and regulatory submissions.

---

## 6. Core Tech Stack
- **Framework**: Next.js 14+ (App Router) with high-fidelity React Server Components.
- **Styling**: Tailwind CSS v4 featuring the **Liquid Glass Design System** (Glassmorphism, Vibrant Gradients, 3D Layers).
- **Intelligence**: Unified Mastra Orchestration with Blackwell-optimized inference.
- **Hardware**: DGX Spark (NVIDIA Blackwell sm_121) with Ollama v0.5.0+.
- **Data Layer**: Turso (LibSQL) with WAL persistence and hierarchical OMOP mappings.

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

The platform utilizes a dual-database architecture to separate application state from identity management.

### 7.1 Application Database (`helix.db` / Turso)

Managed via the `UnifiedDatabase` adapter, this stores the core operational signals generated by users and agents.

```mermaid
classDiagram
    class AccessRequest {
        +String id (PK)
        +String asset_id
        +String asset_name
        +String requester
        +String status
        +String justification
        +JSON reasoning
        +DateTime timestamp
        +String issue_id
        +Int risk_score
        +String approved_duration
    }
```

| Table | Column | Type | Description |
| :--- | :--- | :--- | :--- |
| **access_requests** | `id` | TEXT (PK) | Unique identifier for the request. |
| | `asset_id` | TEXT | Reference to the targeted data asset. |
| | `asset_name` | TEXT | Human-readable name of the asset. |
| | `requester` | TEXT | Name or ID of the user seeking access. |
| | `status` | TEXT | Current lifecycle state: `PENDING`, `APPROVED`, etc. |
| | `reasoning` | TEXT (JSON) | Audit trail of AI agent evaluation steps. |
| | `risk_score` | INTEGER | Agentic calculation of request risk (0-100). |

### 7.2 Authentication Database (`auth.db`)

Managed via **better-auth** for persistent session and user management.

| Table | Purpose | Key Fields |
| :--- | :--- | :--- |
| **user** | Identity storage | `id`, `email`, `role`, `image` |
| **session** | Active user sessions | `id`, `token`, `userId`, `expiresAt` |
| **account** | OAuth/Credential linking | `providerId`, `accountId`, `userId`, `password` |
| **verification**| Temporary tokens | `identifier`, `value`, `expiresAt` |
