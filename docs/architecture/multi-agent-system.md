# Helix OS Multi-Agent Architecture

This document defines the hierarchical multi-agent system architecture for Helix OS. It serves as the single source of truth for agent roles, sub-agent responsibilities, and orchestration logic.

## 1. Core Architecture Strategy
Helix OS leverages the **Mastra Orchestration Framework** for **Workflow-based Orchestration**. The system is built on a "Specialized Shim" pattern where **Platform-Level Agents** inherit from a standardized `AbstractOrchestrator`, managing domain-specific sub-agents through asynchronous execution graphs (Workflows) and shared state.

### Orchestration Principles
- **Sandboxed Execution**: All sensitive tool use occurs in isolated environments via **NVIDIA NeMo-Claw**.
- **Associative Retrieval**: Intent is resolved via the **Triple-Path Retrieval** pattern (BM25 + Vector + Knowledge Graph).
- **Consensus Logic**: Disparate findings are unified using **Reciprocal Rank Fusion (RRF)**.
- **Compute-Native**: High-scale data synthesis and reasoning are offloaded to **NVIDIA Blackwell** nodes via the **Nexus Provider**.

### High-Level Diagram
```mermaid
graph TD
    User[User / Mission Control] -- Intent --> Router[Mastra Orchestrator]
    
    Router -- Dispatch --> Policy[Policy Orchestrator]
    Router -- Dispatch --> Quality[Quality Orchestrator]
    Router -- Dispatch --> Access[Access Orchestrator]
    Router -- Dispatch --> KPI[KPI Orchestrator]
    Router -- Dispatch --> Search[Search Orchestrator]
    Router -- Dispatch --> Semantic[Semantic Lead Agent]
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
| **Evidence Agent**| Research | *Supervisor* | Tiered RWE study lifecycle, from agentic hypothesis to regulatory evidence studio. |
| **Marketplace Agent**| Procurement| *Supervisor* | Automated data brokerage and negotiation. |
| **Registry Agent**| AI Management| *Supervisor* | Model lifecycle and benchmark orchestration. |
| **Semantic Agent**| Infrastructure| *Lead Agent* | Cognitive substrate and EASL orchestration. |
| **Team Orchestrator**| Coordination| *Executive* | Chief of Staff for multi-agent workflows. |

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
| **The Researcher** | **Exploration** | • **Scout Missions**: Autonomous search and synthesis in the **Discovery Lab**.<br>• **Hypothesis Lab**: Real-time conversational refinement of research intent. |
| **The Designer** | **Path Orchestration**| • **Action-Hub Routing**: Guides users between Exploratory and Regulatory tracks.<br>• **PICO Definition**: Collaborative capture of study intent and grade selection. |
| **The Analyst** | **Evidence Studio** | • **Regulatory Execution**: High-rigor statistical workflows (PSM, IPTW) in the locked studio.<br>• **OMOP Conformance**: Ensures evidence is derived from validated OHDSI standards. |
| **The Supervisor** | **Governance Gate** | • **Feasibility Gate**: Executes patient-count checks against proxy data.<br>• **Protocol Lock**: Cryptographically locks design before unblinding production RWD. |
| **The Scribe** | **Synthesis** | • **Decision Support**: Generates Research Memos (Exploratory) and CSR drafts (Regulatory).<br>• **Synthesis Hub**: Unifies multi-source evidence into eCTD-aligned narratives. |

### H. Agentic DQM Agents (Advanced Governance)
*Orchestrates semantic quality, fit-for-purpose assessment, and human-AI negotiation.*

| Sub-Agent | Role | Key Capabilities |
|-----------|------|------------------|
| **The Sentinel** | **Ingestion Hygiene** | • **Advanced Profiling**: Detects semantic anomalies (e.g., "Age" column has 40% "99").<br>• **PHI Detection**: Scans for sensitive health information.<br>• **Quarantine**: Routes toxic data to holding zones. |
| **The Semantic Architect**| **Context Mapping** | • **Business Glossary**: Maps technical schemas to business entities.<br>• **Knowledge Graph**: Maintains relationships between assets and concepts.<br>• **Lineage**: Traces data provenance. |
| **The Use-Case Auditor**| **Fit-for-Purpose** | • **Intent Analysis**: Evaluates data against specific user goals (e.g., "Churn Model").<br>• **Bias Detection**: Checks for demographic representation.<br>• **Timeliness**: Verifies data freshness against prediction windows. |
| **The Insight Broker** | **Negotiation** | • **Confidence Scorecard**: Translates technical quality to business confidence.<br>• **Selection Assistant**: Chat-based guidance for asset selection.<br>• **Remediation**: Negotiates fixes (e.g., imputation) between agents. |

---

## 4. Technical Guardrails & Infrastructure
The agentic layer is decoupled from the UI to ensure stability and security.

- **NVIDIA NeMo-Claw**: Used for sandboxing "Tool Use" (e.g., code execution, data writes).
- **NVIDIA Blackwell**: High-density compute used for the `Evidence Agent` and `KPI Agent` synthesis tasks.
- **MCP (Model Context Protocol)**: Standardized protocol used for agent-to-tool communication (Medical MCP, Notebook MCP).
- **Heuristic Bypass**: A <50ms layer that serves cached or deterministic results for common governance queries.
