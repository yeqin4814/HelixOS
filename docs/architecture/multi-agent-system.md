# Helix OS Multi-Agent Architecture

This document defines the hierarchical multi-agent system architecture for Helix OS. It serves as the single source of truth for agent roles, sub-agent responsibilities, and orchestration logic.

## 1. Core Architecture Strategy
Helix OS leverages the **Mastra Orchestration Framework** for **Workflow-based Orchestration**. The system is built on a "Specialized Shim" pattern where **Platform-Level Agents** inherit from a standardized `AbstractOrchestrator`, managing domain-specific sub-agents through asynchronous execution graphs (Workflows) and shared state.

### Orchestration Principles
- **State-Centric**: Every execution maintains a unified `AgentState` for full traceability.
- **Intent-Driven**: Requests are classified by a Reasoning Node before task delegation.
- **Deterministic Edges**: Handoffs between agents are controlled by explicit logic, not zero-shot guessing.
- **Telemetry-Native**: Built-in tracking for token usage, latency, and agent health.

### High-Level Diagram
```mermaid
graph TD
    User[User / Mission Control] -- Intent --> Router[Mastra Orchestrator]
    
    Router -- Dispatch --> Policy[Policy Orchestrator]
    Router -- Dispatch --> Quality[Quality Orchestrator]
    Router -- Dispatch --> Access[Access Orchestrator]
    Router -- Dispatch --> KPI[KPI Orchestrator]
    Router -- Dispatch --> Search[Search Orchestrator]
    Router -- Dispatch --> Insights[Insights Orchestrator]
    Router -- Dispatch --> Evidence[Evidence Orchestrator]
    Router -- Dispatch --> Marketplace[Marketplace Orchestrator]
    Router -- Dispatch --> Registry[Registry Orchestrator]
    Router -- Dispatch --> Semantic[Semantic Orchestrator]
    Router -- Dispatch --> Team[Team Orchestrator]

    subgraph "Governance Domain"
        Policy --> Sentinel
        Policy --> Codifier
    end

    subgraph "Quality Domain"
        Quality --> Watchman
        Quality --> Auditor
        Quality --> Investigator
    end

    subgraph "Evidence Domain"
        Evidence --> Researcher
        Evidence --> Designer
        Evidence --> AnalystEv[Analyst]
        Evidence --> Supervisor
        Evidence --> Scribe
    end

    subgraph "Team Orchestration"
        Team --> Decomposer
        Team --> Executor
        Team --> Synthesizer
    end
```

## 2. Platform-Level Agents

| Agent | Domain | Orchestration Role | Responsibilities |
|-------|--------|------|------------------|
| **Policy Agent** | Governance | *Supervisor* | Lifecycle management of data policies and compliance. |
| **Quality Agent** | Data Quality | *Supervisor* | Real-time monitoring and anomaly remediation. |
| **Access Agent** | Identity | *Supervisor* | Access request validation and JIT provisioning. |
| **KPI Agent** | BI/Metrics | *Supervisor* | Computing governance metrics and ROI signals. |
| **Search Agent** | Discovery | *Supervisor* | Indexing assets and cross-catalog federation. |
| **Insights Agent**| Analytics | *Supervisor* | Scenario simulation and visualization stencils. |
| **Evidence Agent**| Research | *Supervisor* | RWE studies (TTE) and regulatory synthesis. |
| **Marketplace Agent**| Procurement| *Supervisor* | Automated data brokerage and negotiation. |
| **Registry Agent**| AI Management| *Supervisor* | Model lifecycle and benchmark orchestration. |
| **Semantic Agent**| Infrastructure| *Lead Agent* | Cognitive substrate and EASL orchestration. |
| **Team Orchestrator**| Coordination| *Executive* | Chief of Staff for multi-agent workflows. |

---

## 3. Sub-Agent Specifications

### A. Quality Agent & Sub-Agents
*Orchestrates automated, intelligent data quality assurance.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Watchman** | **Data Observability** | • **Freshness**: Monitors data arrival SLAs.<br>• **Volume**: Detects row count anomalies.<br>• **Unified DQ Integration**: Triggers and retrieves results from the Enterprise DQ API (Soda/GE). |
| **The Auditor** | **Rules & Metrics** | • **Validation**: Runs deterministic SQL rules (e.g., `price > 0`).<br>• **Metrics**: Tracks custom KPIs over time.<br>• **Thresholding**: Dynamic confidence intervals for metric alerts. |
| **The Investigator** | **ML Detection** | • **Anomaly Detection**: Unsupervised ML (Isolation Forest/XGBoost) on data samples.<br>• **Feature Eng**: Auto-encoding of data for model training.<br>• **Retraining**: Continuous learning from false positives. |
| **The Diagnostician**| **Root Cause Analysis** | • **Explainability**: SHAP values for anomaly scores.<br>• **Segment Analysis**: Identifies "bad" data segments (e.g., `State=NY`).<br>• **Clustering**: Groups related alerts into incidents. |
| **The Governor** | **Reporting** | • **Routing**: Smart alert routing to Slack/Teams.<br>• **Triage**: User feedback loop (Fixed/Expected).<br>• **Sync**: Pushes health scores to Data Catalogs. |

### B. Policy Agent & Sub-Agents
*Orchestrates policy lifecycle and compliance enforcement.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Sentinel** | **Compliance Monitoring** | • **Coverage**: Scans for assets missing required policies.<br>• **Drift**: Detects divergence between policy text and technical rules.<br>• **Regulatory**: Tracks external regulatory changes. |
| **The Codifier** | **Policy-to-Code** | • **Translation**: LLM-based parsing of text policy to SQL/Rez.<br>• **Generation**: Creates platform-specific rules (Snowflake, Databricks).<br>• **Testing**: Auto-generates test cases for rules. |
| **The Enforcer** | **Automated Action** | • **Prevention**: Blocks non-compliant writes.<br>• **Remediation**: Auto-masks or encrypts sensitive data.<br>• **Circuit Breaker**: Stops pipelines on Sev1 violations. |
| **The Arbiter** | **Impact Analysis** | • **Simulation**: Simulates policy impact before deployment.<br>• **Cost**: Estimates compliance costs.<br>• **Rollback**: Manages safe reversal of policy changes. |
| **The Steward** | **Lifecycle** | • **Drafting**: AI-assisted policy drafting.<br>• **Approval**: Manages sign-off workflows.<br>• **Versioning**: Tracks full policy history and diffs. |

### C. Access Agent & Sub-Agents
*Orchestrates identity and access management.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Gatekeeper** | **Request Intake** | • **Validation**: Checks user role vs. asset classification.<br>• **Risk Scoring**: Calculates risk score for requests.<br>• **Auto-Approval**: Approves low-risk requests automatically. |
| **The Provisioner**| **Granting** | • **JIT Access**: Grants temporary, time-bound access.<br>• **Adapter Sync**: Pushes permissions via Snowflake and Databricks SQL adapters.<br>• **Cloud IAM**: Synchronizes with Azure AD and Okta. |
| **The Reviewer** | **Certification** | • **Campaigns**: Generates access review campaigns.<br>• **Usage Analytics**: Flags dormant access for removal.<br>• **Delegation**: Routes reviews to owners. |
| **The Access Auditor**| **Compliance** | • **Logging**: Immutable audit trails of all access capability.<br>• **SoD**: Detects Separation of Duties violations.<br>• **Reporting**: Generates SOX/HIPAA reports. |
| **The Revoker** | **Termination** | • **Offboarding**: Revokes access on employee exit.<br>• **Expiration**: Enforces time-bound access limits.<br>• **Emergency**: Kill-switch for security incidents. |

### D. Insights Agent & Sub-Agents
*Orchestrates business self-service and decision support.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Concierge** | **Intent Mapping** | • **Conversation**: Maps natural language to analytic "Stencils".<br>• **Context**: Verifies user permissions and context. |
| **The Simulator** | **What-If Analysis** | • **Monte Carlo**: Runs probabilistic simulations.<br>• **Scenarios**: Models outcomes based on variable parameters. |
| **The Artist** | **Visualization** | • **Rendering**: Generates interactive D3/Plotly charts.<br>• **Design**: Applies best-practice visual encodings. |
| **The Storyteller**| **Narrative** | • **Reporting**: Auto-generates slide decks and summaries.<br>• **Citations**: Links insights back to source data products. |

### E. Search Agent & Sub-Agents
*Orchestrates asset discovery and knowledge federation.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Indexer** | **Ingestion** | • **Extraction**: Pulls metadata and lineage.<br>• **Embedding**: Vectorizes content for semantic search. |
| **The Ranker** | **Relevance** | • **Hybrid Search**: Keyword + Vector + Metadata ranking.<br>• **Freshness**: Boosts recent and high-quality assets. |
| **The Recommender**| **Discovery** | • **Suggestions**: "Assets like this" or "Users also used".<br>• **Alerts**: Notifies on new relevant assets. |
| **The Curator** | **Organization** | • **Tagging**: AI-driven classification and glossary mapping.<br>• **Descriptions**: Auto-generates READMEs. |
| **The Federator** | **Connectivity** | • **Multi-Connector**: Native adapters for Collibra, Snowflake, and Unity Catalog.<br>• **Normalization**: Unifies disparate metadata schemas into EASL standards. |

### F. KPI Agent & Sub-Agents
*Orchestrates metrics tracking and business value reporting.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Analyst** | **Computation** | • **Calculation**: Computes DQ scores, SLA compliance.<br>• **Slicing**: Dimensions by domain/team. |
| **The Forecaster** | **Prediction** | • **Trending**: Forecasts future metric values (ARIMA).<br>• **Capacity**: Predicts resource breaches. |
| **The Alerter** | **Monitoring** | • **Thresholds**: Dynamic anomaly detection for metrics.<br>• **Routing**: Intelligent alert dispatch. |
| **The Narrator** | **Reporting** | • **Summaries**: Natural language executive briefs.<br>• **Dashboards**: Persona-specific views. |
| **The Optimizer** | **Improvement** | • **Recommendations**: Suggests actions to improve scores.<br>• **ROI**: Tracks value of governance interventions. |

### G. Evidence Center Agents & Sub-Agents
*Orchestrates Research, Evidence Generation, and Regulatory Reporting.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Researcher** | **Scout Missions** | • **Evidence Discovery**: Autonomous search across PubMed/Cochrane.<br>• **Gap Identification**: Identifies clusters and contradictions in knowledge base. |
| **The Designer** | **Study Design** | • **TTE Framework**: Designs Target Trial Emulation protocols.<br>• **Estimands**: Defines causal estimands aligned with ICH E9(R1). |
| **The Analyst** | **Statistical Execution**| • **Causal Inference**: Executes PSM, IPTW, and MSM workflows.<br>• **OMOP Ingestion**: Maps raw source data to Gold Lakehouse schemas. |
| **The Supervisor** | **Verification** | • **Guardrails**: Enforces Part 11 compliance and reproducibility.<br>• **Rigor Score**: Calculates scientific rigor of proposed designs. |
| **The Scribe** | **Synthesis** | • **CSR Generation**: Auto-drafts ICH-E3 compliant study reports.<br>• **Synthesis Hub**: Aggregates multi-source evidence into supported narratives. |

### H. Agentic DQM Agents (Advanced Governance)
*Orchestrates semantic quality, fit-for-purpose assessment, and human-AI negotiation.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Sentinel** | **Ingestion Hygiene** | • **Advanced Profiling**: Detects semantic anomalies (e.g., "Age" column has 40% "99").<br>• **PHI Detection**: Scans for sensitive health information.<br>• **Quarantine**: Routes toxic data to holding zones. |
| **The Semantic Architect**| **Context Mapping** | • **Business Glossary**: Maps technical schemas to business entities.<br>• **Knowledge Graph**: Maintains relationships between assets and concepts.<br>• **Lineage**: Traces data provenance. |
| **The Use-Case Auditor**| **Fit-for-Purpose** | • **Intent Analysis**: Evaluates data against specific user goals (e.g., "Churn Model").<br>• **Bias Detection**: Checks for demographic representation.<br>• **Timeliness**: Verifies data freshness against prediction windows. |
| **The Insight Broker** | **Negotiation** | • **Confidence Scorecard**: Translates technical quality to business confidence.<br>• **Selection Assistant**: Chat-based guidance for asset selection.<br>• **Remediation**: Negotiates fixes (e.g., imputation) between agents. |

---

## 4. Sub-Agent Panel (Control Interface)
Each module includes a **Sub-Agent Panel** for oversight and orchestration.

- **Status Grid**: Real-time health (Active/Degraded/Error).
- **Task Queue**: Visibility into pending and running agent tasks.
- **Cost Tracking**: Token usage and compute cost monitoring.
- **Version Control**: Rollback capability for agent logic.

### Orchestration Features
- **Manual Triggers**: Ad-hoc invocation of specific agents.
- **Dependency Graph**: Visualization of inter-agent blockers (e.g., Watchman blocks Investigator).
- **Guardrails**: Risk limits (e.g., Max daily auto-approvals).
