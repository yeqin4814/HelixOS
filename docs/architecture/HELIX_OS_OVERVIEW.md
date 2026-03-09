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

### Layer 1: Human Interface (The "Single Pane of Glass")
Persona-based dashboards providing a unified experience across all governance modules. 
- **Ops Mode**: High-contrast, executive-level "Command Center".
- **Discovery Mode**: Commercial/Blue branded "Data Marketplace".
- **Insights Mode**: "Decision Board" workspace for analysts.

### Layer 2: Agentic Intelligence (The "Brain")
A hierarchical multi-agent ecosystem powered by **VoltAgent**. This layer orchestrates specialized sub-agents to manage data health, access, and compliance autonomously.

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
- **VoltAgent**: Primary real-time orchestrator for EASL and Platform Agents. Handles sub-agent planning and multi-tool execution.
- **Mastra**: Deep Analysis engine for background asynchronous workflows (e.g., Parallel Compliance + ROI simulations).

### 3.2 Decision Flow: "Intent-to-Asset"
```mermaid
sequenceDiagram
    participant U as User (JARVIS/Marketplace)
    participant S as Semantic Orchestrator
    participant H as Heuristic Bypass (<50ms)
    participant V as VoltAgent (Planning)
    participant M as Mastra (Deep Analysis)
    participant A as Domain Agents

    U->>S: Natural Language Input
    S->>H: Check Heuristic Cache
    alt Match Found
        H-->>U: Instant Results (Level 1)
    else No Match
        H->>V: Dynamic Planning
        V->>A: Tool Execution
        A-->>U: Federated Results
    end
    
    S->>M: Trigger Background Workflow
    M->>M: Parallel ROI + Compliance Analysis
    M->>U: Stream Deep Reasoning (Level 2)
```

### 3.3 Platform Agent Summary

```mermaid
graph TD
    User[User Interface] --> Orchestrator[Agent Orchestrator]
    
    Orchestrator --> Policy[Policy Agent]
    Orchestrator --> Quality[Quality Agent]
    Orchestrator --> Access[Access Agent]
    Orchestrator --> KPI[KPI Agent]
    Orchestrator --> Search[Search Agent]
    Orchestrator --> Semantic[Semantic Agent]
    Orchestrator --> Evidence[Evidence Agent]

    subgraph "VoltAgent Platform Domain"
        Policy --- Sentinel --- Codifier --- Enforcer
        Quality --- Watchman --- Auditor --- Investigator
        Access --- Gatekeeper --- Provisioner --- Reviewer
        Semantic --- Lead --- Modeling --- Ontology --- Context --- Retrieval
        Evidence --- Researcher --- Scenario --- Feasibility --- Writer --- Auditor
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

| Mode | Target User | Aesthetic | Primary Objective |
| :--- | :--- | :--- | :--- |
| **Ops Mode** | CDO / Leadership | High-Contrast Dark | Risk heatmaps, KPI overviews, and issue triage. |
| **Discovery Mode** | Business User | Novartis Blue | Finding "Gold" standard datasets and requesting access. |
| **Insights Mode** | Data Analyst | Emerald / Slate | Parameterized simulation using "Insight Stencils". |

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
- **Framework**: Next.js 14+ (App Router).
- **Styling**: Tailwind CSS v4 featuring the "Modern Data Command" design system.
- **Intelligence**: Dual-framework (VoltAgent + Mastra) with Heuristic Bypass.
- **Governance**: Integrated better-auth with Persona-Guard.
- **Data Layer**: Hybrid SQLite (Local) and LibSQL (Turso Remote) with WAL persistence.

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
