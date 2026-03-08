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

### Layer 4: Utility Integration (The "Hub")
Bi-directional connectors to underlying infrastructure:
- **Warehouses**: Snowflake, Databricks, BigQuery.
- **Catalogs**: Alation, Collibra, Unity Catalog.
- **Security**: Okta, Azure AD, IAM.

---

## 3. The Multi-Agent Ecosystem (VoltAgent)

Helix OS employs a **6-Platform Agent** structure where each agent manages a domain and orchestrates its own team of specialized sub-agents.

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
- **Intelligence**: VoltAgent Multi-Agent framework with **Ultra-Fast Heuristic Bypass** (<50ms) and **Mastra Deep Analysis** background workflows.
- **Governance**: Integrated better-auth for persona-based access control.
- **Data Layer**: Hybrid SQLite (Local) and LibSQL (Turso Remote) with WAL persistence.

---

## 7. Physical Data Model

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
