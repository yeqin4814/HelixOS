# PRD: Helix OS - Unified CDO Operating System

## 1. Vision & Strategy
A holistic, persona-based "Operating System" for CDO teams in pharmaceutical companies to manage the lifecycle, quality, and governance of critical data assets (EHR, Claims, Clinical Trials, CRM). Helix OS follows a **"Signal" Architecture**—prioritizing high-density executive signals and automated verification loops. 

Helix OS treats **Governance as a Strategic Business Discipline**, transforming technical data management into an **AI Readiness Foundation** that drives enterprise trust and impact.

## 2. Personas & Experience
- **Management Team (Ops Mode)**: 
  - Goal: Program health and risk oversight.
  - UI: High-contrast "Modern Data Command" aesthetic with staggered cascades and glowing indicators.
- **Operations Lead (Triage Mode)**:
  - Goal: Daily execution of DQM, SLA monitoring, and incident triage via Lineage RCA.
  - UI: Action-oriented, high-density grids with split-pane investigation panels and severity badging.
- **Business User (Discovery Mode)**: 
  - Goal: Discover and request access to data assets using the standard marketplace or the advanced Brokerage Ecosystem.
  - UI: **Novartis Blue (#006A9E)** branded sidebar for a distinct "Product Lab" feel.
- **Business Analyst (Insights Mode)**:
  - Goal: Self-service analytics via parameterized stencils.
  - UI: **Emerald / Slate** palette for a "Decision Board" workspace.
- **Research Scientist (Communication Mode)**:
  - Goal: Synthesize discovered evidence into submission-grade dossiers and strategic briefings.
  - UI: **"Dossier"** workspace with side-by-side audit panels and a live-sync Data Room integration.

## 3. Core Functional Modules

### A. Executive Command Center
- **KPI Overview**: High-level signals for Quality, Risk, SLA, and Value.
- **Risk Heatmap**: Global view of data risk by domain (Clinical, Commercial, R&D).
- **Policy Score Card**: Tracks compliance coverage, access control automation, and codified policy adoption.
- **Business Value Realization**: Quantifies commercial impact (e.g., HCP segmentation accuracy, escalation reduction).
- **Rapid Issue Triage & Remediation** (Sub-page): 
  - Centralized Issue Log with Severity Classification (Sev1/Sev2).
  - Automated Alerting (SMS/Slack) for threshold breaches.
  - Root Cause Analysis via Lineage integration.
- **Operational Reporting (The Scorecard)** (Sub-page):
  - Domain-Specific Views (R&D, Commercial, Supply Chain).
  - Value Realization Tracker (Hours Saved, Risk Avoided).

### B. Data Marketplace
- **Asset Discovery**: Faceted search across Datasets, Products, and AI Models.
- **Dynamic Asset View**: Multi-layered details page (Overview, Schema, Usage, Governance) driven by dynamic path Parameters.
- **Commercial Alignment**: Assets categorized by lifecycle stage and business priority.

### C. AI Agent Panel (Mission Control)
- **Agent Oversight**: Real-time status and cost monitoring for all platform agents and their sub-agents.
- **Mission Queue**: Transparent visibility into automated background governance tasks.
- **Agent Orchestration**: Coordination layer managing agent dependencies and task routing using the **Qwen-Agent Framework** for robust instruction following and long-context reasoning.
- **LLM Substrate**: Integrated with **Clinivisa / Ollama** for locally-hosted, high-performance model invocation (`nemotron-cascade-2`, `qwen3.5:9b`).

#### Hierarchical Multi-Agent Architecture
Helix OS employs a hierarchical multi-agent system where **6 Platform-Level Agents** orchestrate specialized **Sub-Agents** for domain-specific operations.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        HELIX OS AGENT ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │
│  │   POLICY    │ │   QUALITY   │ │   ACCESS    │ │    KPI      │ │  BROKERAGE  │ │  SCIENTIFIC │ │
│  │   AGENT     │ │   AGENT     │ │   AGENT     │ │   AGENT     │ │   AGENT     │ │    AGENT    │ │
│  └─────┬───────┘ └─────┬───────┘ └─────┬───────┘ └─────┬───────┘ └─────┬───────┘ └─────┬───────┘ │
│        │               │               │               │               │          │
│  ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼─────┐   │
│  │ Sentinel  │   │ Watchman  │   │ Gatekeeper│   │ Analyst   │   │ Shopper   │   │   Scout   │   │
│  │ Codifier  │   │ Auditor   │   │ Provisioner│  │ Forecaster│   │ Broker    │   │ Appraiser │   │
│  │ Enforcer  │   │Investigator│  │ Reviewer  │   │ Alerter   │   │ Analyst   │   │  Scribe   │   │
│  │ Arbiter   │   │Diagnostician│ │ Auditor   │   │ Narrator  │   │ Guardian  │   │ Librarian │   │
│  │ Steward   │   │ Governor  │   │ Revoker   │   │ Optimizer │   │ Curator   │   │ Publisher │   │
│  │           │   │           │   │           │   │           │   │           │   │           │   │
│  └─────┬─────┘   └─────┬─────┘   └─────┬─────┘   └─────┬─────┘   └─────┬─────┘   └─────┬─────┘   │
│        │               │               │               │               │          │
├────────┴───────────────┴───────────────┴───────────────┴───────────────┴──────────┤
│                ENTERPRISE AGENTIC SEMANTIC LAYER (EASL)                           │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  │
│  │  Modeling   │ │   Context   │ │   Memory    │ │  Retrieval  │ │ Compliance  │  │
│  │   Agent     │ │    Agent    │ │    Agent    │ │    Agent    │ │   Agent     │  │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘  │
└───────────────────────────────────────────────────────────────────────────────────┘
```

##### Platform-Level Agent Overview

| Agent | Domain | Sub-Agents | Primary Responsibility |
|-------|--------|------------|------------------------|
| **Policy Agent** | Governance | Sentinel, Codifier, Enforcer, Arbiter, Steward | Policy lifecycle, compliance, and enforcement automation |
| **Quality Agent** | Data Quality | Watchman, Auditor, Investigator, Diagnostician, Governor | Data observability, validation, anomaly detection, and remediation |
| **Access Agent** | Access Control | Gatekeeper, Provisioner, Reviewer, Auditor, Revoker | Identity management, access requests, and permission lifecycle |
| **KPI Agent** | Business Intelligence | Analyst, Forecaster, Alerter, Narrator, Optimizer | Metrics tracking, trend analysis, and executive reporting |
| **Brokerage Agent**| Discovery & Fulfillment | Shopper, Broker, Analyst, Guardian, Curator | Asset recommendation, automated negotiation, in-situ value gen, and protective oversight |
| **Insights Agent**| Self-Service | Concierge, Simulator, Artist, Storyteller | Business intent mapping, scenario simulation, viz, and reporting |
| **Scientific Agent**| R&D / Evidence | Scout, Appraiser, Scribe, Librarian, Publisher | End-to-end evidence lifecycle: Discovery, Appraisal, Narrative Drafting, and Dossier Publishing |
| **Semantic Agent (EASL)**| Infrastructure | Modeling, Context, Memory, Retrieval, Compliance | Cognitive substrate, knowledge engineering, and regulatory memory |

---

#### Sub-Agent Panel (Module-Level Control Interface)
Each module (Quality Center, Policy Center, etc.) includes a **Sub-Agent Panel** providing unified oversight, orchestration, guardrails, and performance monitoring for its sub-agents.

##### Panel UI Components

| Component | Purpose | Display Elements |
|-----------|---------|------------------|
| **Agent Status Grid** | Real-time health overview | Agent cards with status indicators (🟢 Active, 🟡 Degraded, 🔴 Error, ⚪ Idle) |
| **Orchestration Timeline** | Visualize agent task execution | Gantt-style timeline showing sub-agent activities and dependencies |
| **Guardrails Dashboard** | Business rules enforcement | Active rules, override requests, violation counts |
| **Performance Metrics** | Operational KPIs | Latency, throughput, error rate, cost per execution |

##### FR: Sub-Agent Oversight
- **SP 1.1 Health Monitoring**: Display real-time status of each sub-agent with heartbeat checks and error counts.
- **SP 1.2 Task Queue Visibility**: Show pending, in-progress, and completed tasks for each sub-agent.
- **SP 1.3 Cost Tracking**: Track and display LLM token usage and compute costs per sub-agent.
- **SP 1.4 Version Control**: Display currently deployed agent version with rollback capability.

##### FR: Task Orchestration
- **SP 2.1 Manual Trigger**: Allow users to manually invoke specific sub-agents for ad-hoc tasks.
- **SP 2.2 Priority Override**: Enable task priority adjustment for urgent governance needs.
- **SP 2.3 Dependency Visualization**: Show sub-agent dependencies (e.g., Watchman gates Investigator).
- **SP 2.4 Batch Scheduling**: Configure scheduled batch runs with cron-like expressions.

##### FR: Business Rules & Guardrails
- **SP 3.1 Rule Configuration**: Define domain-specific rules that constrain agent behavior (e.g., max auto-approval threshold).
- **SP 3.2 Human-in-Loop Triggers**: Configure conditions requiring human approval before agent action.
- **SP 3.3 Scope Boundaries**: Limit agent scope to specific data domains, tables, or policies.
- **SP 3.4 Rate Limiting**: Set execution frequency limits to prevent runaway automation.
- **SP 3.5 Audit Logging**: Immutable log of all guardrail evaluations and overrides.

##### FR: Performance Monitoring
- **SP 4.1 Latency Tracking**: Measure and alert on sub-agent response times vs. SLA.
- **SP 4.2 Accuracy Metrics**: Track precision/recall for detection agents (Watchman, Investigator, Sentinel).
- **SP 4.3 Throughput Dashboard**: Visualize tasks processed per hour/day with trend analysis.
- **SP 4.4 Error Analysis**: Categorize and display failure reasons with drill-down capability.
- **SP 4.5 Comparison Mode**: Compare performance across time periods or between sub-agent versions.


#### Access Agent & Sub-Agents
*Domain: Identity and Access Management across data assets.*

##### Sub-Agent 1: The Gatekeeper (Request Intake)
- **FR 1.1 Request Validation**: Validate access requests against data classification and user role.
- **FR 1.2 Risk Scoring**: Calculate risk score for each request based on data sensitivity, user history, and access pattern.
- **FR 1.3 Auto-Approval**: Automatically approve low-risk requests matching pre-approved patterns.
- **FR 1.4 MFA Enforcement**: Trigger step-up authentication for high-sensitivity data access.

##### Sub-Agent 2: The Provisioner (Access Granting)
- **FR 2.1 Just-in-Time Access**: Grant temporary, time-bound access with automatic expiration.
- **FR 2.2 Platform Sync**: Push permissions to downstream systems (Snowflake, Databricks, S3, Azure AD).
- **FR 2.3 Role Mapping**: Map business roles to technical permissions across platforms.
- **FR 2.4 Bulk Provisioning**: Support batch access grants for team onboarding or project kickoffs.

##### Sub-Agent 3: The Reviewer (Periodic Review)
- **FR 3.1 Access Certification**: Generate periodic access review campaigns (quarterly, annually).
- **FR 3.2 Usage Analytics**: Present access usage data to managers during reviews (last access, frequency).
- **FR 3.3 Stale Access Detection**: Flag dormant permissions not used in 90+ days for revocation.
- **FR 3.4 Manager Delegation**: Route reviews to appropriate data owners or managers.

##### Sub-Agent 4: The Auditor (Compliance)
- **FR 4.1 Access Logging**: Maintain immutable audit logs of all access grants, denials, and revocations.
- **FR 4.2 Separation of Duties**: Detect and alert on SoD violations (e.g., same user with approve + execute).
- **FR 4.3 Privileged Access Monitoring**: Enhanced monitoring for admin/superuser access patterns.
- **FR 4.4 Regulatory Reporting**: Generate access reports for SOX, HIPAA, GDPR compliance audits.

##### Sub-Agent 5: The Revoker (Access Termination)
- **FR 5.1 Offboarding Automation**: Revoke all access upon employee termination signal from HR systems.
- **FR 5.2 Policy-Triggered Revocation**: Automatically revoke access when policy violations are detected.
- **FR 5.3 Expiration Enforcement**: Terminate time-bound access at scheduled expiration.
- **FR 5.4 Emergency Revocation**: Support immediate access termination for security incidents.

---

#### KPI Agent & Sub-Agents
*Domain: Business intelligence, metrics tracking, and executive reporting.*

##### Sub-Agent 1: The Analyst (Metrics Computation)
- **FR 1.1 KPI Calculation**: Compute governance KPIs (DQ Score, Policy Coverage, Access Compliance) on schedule.
- **FR 1.2 Dimensional Analysis**: Break down metrics by domain, team, data product, or time period.
- **FR 1.3 Benchmark Comparison**: Compare current performance against historical baselines and industry benchmarks.
- **FR 1.4 Trend Detection**: Identify improving or degrading metric trends over configurable windows.

##### Sub-Agent 2: The Forecaster (Predictive Analytics)
- **FR 2.1 Metric Forecasting**: Project future KPI values using time series models (ARIMA, Prophet).
- **FR 2.2 Capacity Planning**: Predict when storage, compute, or licensing thresholds will be exceeded.
- **FR 2.3 Risk Prediction**: Forecast probability of SLA breaches or quality degradation.
- **FR 2.4 What-If Simulation**: Model impact of proposed changes on projected metrics.

##### Sub-Agent 3: The Alerter (Threshold Management)
- **FR 3.1 Dynamic Thresholds**: Set adaptive alert thresholds based on historical variance.
- **FR 3.2 Alert Routing**: Route alerts to appropriate stakeholders based on metric domain and severity.
- **FR 3.3 Alert Fatigue Prevention**: Suppress repeated alerts for known issues; require acknowledgment for escalation.
- **FR 3.4 Incident Correlation**: Link metric anomalies to upstream issues (pipeline failures, policy changes).

##### Sub-Agent 4: The Narrator (Report Generation)
- **FR 4.1 Executive Summaries**: Generate natural language summaries of governance health for leadership.
- **FR 4.2 Scheduled Reports**: Produce daily/weekly/monthly reports with configurable content.
- **FR 4.3 Custom Dashboards**: Generate persona-specific views (CDO, Data Steward, Compliance Officer).
- **FR 4.4 Audit Packages**: Compile regulatory-ready documentation with supporting evidence.

##### Sub-Agent 5: The Optimizer (Recommendation Engine)
- **FR 5.1 Improvement Suggestions**: Recommend actions to improve underperforming metrics.
- **FR 5.2 Resource Optimization**: Suggest cost-saving opportunities (unused access, redundant pipelines).
- **FR 5.3 Priority Ranking**: Rank remediation actions by impact and effort for resource allocation.
- **FR 5.4 ROI Tracking**: Measure and report value delivered by governance investments.

---

#### Brokerage Agent & Sub-Agents
*Domain: Asset brokerage, proactive discovery, and automated fulfillment.*

##### Sub-Agent 1: The Personal Shopper (Proactive Discovery)
- **FR 1.1 Intent Synthesis**: Map natural language business goals to specific data products and analytical stencils.
- **FR 1.2 Proactive Recommendation**: Push relevant assets to users based on project lifecycle stage and peer activity.
- **FR 1.3 Contextual Search**: Rank discovery results based on user domain (e.g., Clinical vs. Commercial) and historical successful access paths.
- **FR 1.4 Gap Identification**: Alert data stewards when user intent exists but no matching high-quality asset is available.
- **FR 1.5 Source-to-Catalog Reconciliation**: Proactive identification of "Ungoverned" assets in source systems (e.g., Snowflake) missing from the enterprise catalog (e.g., Collibra).

##### Sub-Agent 2: The Autonomous Broker (Negotiation & Fulfillment)
- **FR 2.1 Automated Negotiation**: Facilitate "Request vs. Policy" negotiation, suggesting alternative access windows or masking levels.
- **FR 2.2 Just-in-Time Provisioning**: Automate technical access granting upon policy alignment and DUA signature.
- **FR 2.3 Terms Enforcement**: Ensure users agree to specific contractual obligations (e.g., No re-identification) before fulfillment.
- **FR 2.4 Ephemeral Access Lifecycle**: Manage the automatic sunsetting of temporary investigative permissions.

##### Sub-Agent 3: The In-Situ Analyst (Value Generation)
- **FR 3.1 Live Data Scratchpad**: Provide temporary compute environment for users to preview data utility.
- **FR 3.2 SQL/NL Generation**: Convert business questions into executable queries against catalog samples.
- **FR 3.3 Dynamic Visualization**: Render decision-grade charts directly on asset details page to prove "fitness-for-purpose".
- **FR 3.4 Metric Validation**: Allow users to calculate core KPIs (e.g., Patient Count) before requesting full dataset access.

##### Sub-Agent 4: The Guardian (Protective Oversight)
- **FR 4.1 Real-time Masking**: Apply dynamic column/row-level security on all asset previews.
- **FR 4.2 Differential Privacy**: Inject noise or aggregate results to prevent individual re-identification during "try-before-you-buy" sessions.
- **FR 4.3 Output Sanitization**: Filter agent-generated summaries or visualizations to ensure no PHI/PII leak.
- **FR 4.4 Audit Provenance**: Link every agent-assisted discovery action back to a specific policy and persona identity.

##### Sub-Agent 5: The Curator (Knowledge & Federation)
- **FR 5.1 Asset Lifecycle Management**: Automatically track and update asset status (Certified, Deprecated, Experimental).
- **FR 5.2 Cross-Catalog Federation**: Search and aggregate metadata from external sources (Alation, Collibra) into the unified Helix OS view.
- **FR 5.3 Automated Tagging**: Apply business glossary terms to new assets via semantic analysis.
- **FR 5.4 Duplicate Discovery**: Identify and flag redundant datasets to streamline the brokerage experience.

---

#### Scientific Agent & Sub-Agents
*Domain: End-to-end evidence lifecycle, scientific discovery, and regulatory synthesis.*

##### Sub-Agent 1: The Scout (Autonomous Discovery)
- **FR 1.1 Multi-Source Search**: Execute deep-web and database searches (PubMed, ArXiv, ClinicalTrials.gov) based on PICO parameters.
- **FR 1.2 Trend Intelligence**: Identify emerging scientific clusters and notify the scientist of shifts in the "Evidence Mesh."
- **FR 1.3 Adaptive Filtering**: Filter search results based on the "Dossier Context" to ensure high-density relevance.

##### Sub-Agent 2: The Appraiser (Evidence Grading)
- **FR 2.1 PICO Extraction**: Automatically parse unstructured papers into structured Patient, Intervention, Comparison, and Outcome cards.
- **FR 2.2 GRADE/RoB Scoring**: Assign automated quality scores (Risk of Bias, Certainty of Evidence) with reasoning explanations.
- **FR 2.3 Semantic Reconciliation**: Identify contradictions across different studies and flag them for "Deep Audit."

##### Sub-Agent 3: The Scribe (Narrative Drafting)
- **FR 3.1 Template-First Generation**: Generate clinical efficacy and safety narratives following ICH-E3 and STROBE templates.
- **FR 3.2 Citation Injection**: Automatically link every claim in a draft to a specific Source Card UID or Data Room Asset.
- **FR 3.3 Tone Adaptation**: Adjust narrative tone between "Academic Protocol," "Regulatory Submission," and "Executive Briefing."

##### Sub-Agent 4: The Librarian (Asset Management)
- **FR 4.1 Data Room Orchestration**: Automatically ingest and version-control all figures and tables extracted by the Appraiser.
- **FR 4.2 Cross-Dossier Sync**: Ensure that an update to a core trial table in the Data Room propagates to all linked Dossiers.
- **FR 4.3 Integrity Verification**: Maintain 1:1 traceability between a visual asset and its source snippet.

##### Sub-Agent 5: The Publisher (Submission & Lock)
- **FR 5.1 Version Snapshots**: Create immutable, cryptographically signed versions of a Dossier for regulatory submission.
- **FR 5.2 Format Transformation**: Export Dossiers to PDF, DocX, and interactive "Review-Ready" HTML.
- **FR 5.3 Submission Gatekeeping**: Verify that all mandatory sections (per FDA/EMA requirements) are complete and cited before allowing "Lock."

### D. Quality Center
*Operated by the **Quality Agent** and its 5 sub-agents.*

- **Continuous Monitoring & Observability** (Sub-page): 
  - Automated monitoring of pipelines and CDEs.
  - Real-time SLA Tracking (e.g., Clinical trial ingestion lag).
  - Drift Detection for sudden data pattern shifts.
- **Automated Data Quality Management** (Sub-page):
  - Validation & Standardization Engine.
  - **"Fit Library"**: A use-case driven repository of datasets ranked by their fitness for specific business intents. Features a two-column interactive layout for searching use cases and viewing dynamically ranked data trust scores.
- **Evidence Center (The Research Operating System)** (Sub-page):
  - **Intent-First Action-Hub**: SURFACES all research Explorations and Regulatory Studies in a unified Portfolio View, ranked by IEP gap alignment.
  - **Bifurcated Workflow Architecture**:
    - **Track A: The Discovery Lab (Exploratory)**: Optimized for speed and hypothesis generation. Includes **Agentic Hypothesis Lab** (PICO refinement) and **In-Silico Simulation** against proxy datasets.
    - **Track B: The Evidence Studio (Regulatory)**: Optimized for submission-grade rigor. Features **Protocol Studio** with **Cognitive Anchoring** (ICH E3/STROBE), **Target Trial Emulation (TTE)** wizard, and **Multi-Path Scenario Planning (MPSP)**.
  - **Regulatory Guardrails**:
    - **The Feasibility Gate**: Mandatory patient count checks before promotion to the Evidence Workbench.
    - **The Protocol Lock**: Cryptographic "Point of No Return" that locks study design before RWD unblinding.
    - **Immutable Audit Trails**: Full inter-agent trace logs for every covariate selected and parameter shift.
  - **Automated Reporting**: Instant CSR and Safety Narrative drafting with citation-first editing (citations back to statistical tables).

#### Quality Agent & Sub-Agents
The Quality Agent orchestrates 5 specialized sub-agents for automated, intelligent data quality assurance.

##### SubAgent 1: The Watchman (Data Observability)
*Role: Lightweight surveillance of table metadata to ensure basic pipeline health.*
- **FR 1.1 Freshness Monitoring**: Continuously scan metadata to verify data arrives on time based on learned arrival patterns.
- **FR 1.2 Volume Anomaly Detection**: Use time series models to predict expected row counts and alert on significant deviations (zero rows or massive spikes).
- **FR 1.3 Schema Change Detection**: Snapshot table schemas daily and alert immediately on dropped columns or type changes that could break downstream dependencies.
- **FR 1.4 Gating Mechanism**: Serve as a dependency for other agents; if freshness/volume checks fail, deep ML checks are paused to prevent false positives.

##### Sub-Agent 2: The Auditor (Rules & Metrics)
*Role: Enforcement of business-specific constraints and KPI tracking.*
- **FR 2.1 Validation Rules Engine**: SQL-based rules for deterministic checks (e.g., `WHERE price < 0`).
- **FR 2.2 Key Metric Tracking**: Compute and log custom metrics (% of NULLs, mean values) over time.
- **FR 2.3 Dynamic Thresholding**: Utilize time series models (ARIMA, Prophet) to automatically set confidence intervals for metrics, alerting only when values fall outside predicted range.
- **FR 2.4 Priority Configuration**: Allow users to set check priority (High, Normal, Low) to control alerting behavior (e.g., "High" alerts every failure; "Normal" alerts only after 3 consecutive failures).

##### Sub-Agent 3: The Investigator (ML & Anomaly Detection)
*Role: Deep, unsupervised analysis to find unknown data quality issues.*
- **FR 3.1 Automated Sampling**: Efficiently query random samples (e.g., 10,000 rows) from DW daily, utilizing partition filtering to minimize compute costs.
- **FR 3.2 Feature Engineering**: Automatically encode data into ML features (numeric, frequency, null-indicators, one-hot encoding for categorical strings).
- **FR 3.3 Anomaly Detection Model**: Train Gradient Boosted Decision Tree (XGBoost) daily to distinguish "today's data" from "historical data".
- **FR 3.4 Continuous Retraining**: Retrain models daily to accept the previous day's anomalies as the "new normal" if they persist, preventing repeated alerts for known issues.
- **FR 3.5 Chaos Engineering Integration**: Support a "Chaos Library" (ColumnNull, ColumnGrow) to inject synthetic errors into benchmarks for model testing and calibration.

##### SubAgent 4: The Diagnostician (Root Cause Analysis)
*Role: Contextualizing issues to speed up resolution.*
- **FR 4.1 Explainability (SHAP)**: Calculate SHAP values to assign anomaly scores to specific columns and rows, determining why the model flagged a dataset.
- **FR 4.2 Segment Analysis**: Automatically identify and visualize which data segments (e.g., `State = 'NY'`) contain a disproportionate amount of "bad" rows.
- **FR 4.3 Alert Clustering**: Group related anomalies (freshness failure causing downstream nulls, multiple columns failing simultaneously) into a single incident to reduce noise.
- **FR 4.4 Sample Generation**: Provide downloadable samples of "good" vs. "bad" rows to aid manual investigation.

##### SubAgent 5: The Governor (Reporting & Orchestration)
*Role: Managing the interface between the system and humans/tools.*
- **FR 5.1 Smart Routing**: Route notifications to specific Slack channels or emails based on table ownership or domain (Finance vs. Marketing).
- **FR 5.2 Triage Workflow**: UI for users to mark alerts as "Acknowledged," "Fixed," "Expected," or "False Positive".
- **FR 5.3 Catalog Sync**: Push data health scores (Certified, Warning, Deprecated) to data catalogs (Alation, Atlan) so consumers know data trust levels.
- **FR 5.4 Executive Scorecards**: Generate high-level dashboards showing coverage %, time-to-resolution, and most problematic tables.

#### Quality Center NFRs
- **Scalability**: Support monitoring warehouses with 10,000+ tables using metadata checks for the majority and deep ML checks for the top 5-10% of critical tables.
- **Security**: Fully in-VPC deployment to ensure data never leaves the customer's environment. Read-only access credentials required.
- **Performance**: Unsupervised ML checks must complete within <1 hour for daily batches.

#### Quality Center Integrations
- **Data Warehouses**: Native connectors for Snowflake, BigQuery, Databricks, and Redshift.
- **Orchestration**: Airflow operators to trigger checks and block downstream jobs ("Circuit Breakers") if critical quality checks fail.
- **Notification Channels**: Webhooks, Slack, Microsoft Teams, PagerDuty, and Jira.

#### Quality Center Success Metrics
- **Time to Detection (TTD)**: Reduction in time between issue occurrence and discovery.
- **Time to Resolution (TTR)**: Speed at which teams triage and fix issues.
- **Precision/Recall**: High percentage of alerts that are actionable (Precision) vs. total real issues caught (Recall), validated via chaos testing.
- **Coverage**: Percentage of "Key" and "Critical" tables monitored by at least one agent.

### E. Policy Center (The Governance Library)
*Operated by the **Policy Agent** and its 5 sub-agents.*

- **Objective**: Centralize creation, management, and automated enforcement of data policies, ensuring rules are version-controlled and executable code.
- **Core Functional Capabilities**:
    - **Centralized Policy Repository**: Digital library for Data Policies (PII, Encryption), Standards (ISO 8601), Contractual Terms, and Regulatory Requirements (GDPR/CCPA).
        - *Search & Discovery*: "Shopping-like" experience via metadata tags (Type, Keyboards, Status, Enforcement Type).
    - **Full Lifecycle Management**: Collaborative drafting (Data Stewards/Legal), Automated Approval workflows (Enterprise Data Council), Version Control (v1.0/v1.1) with audit logs, and formal retirement process.
    - **"Policy as Code" Engine**: Translates text-based requirements into technical rules (e.g., Email validation -> DQ Rule).
        - *Automated Deployment*: Push rules to platforms (Snowflake/Databricks) as DQ validations or IAM access controls.
        - *Automation Status Icons*: 🟢 Automated, 🟡 Hybrid, ⚪ Manual.
    - **Compliance & Enforcement Dashboard**: Integrated with Command Center monitoring.
        - *Health Checks*: Pass/Fail rates for automated policies.
        - *Breach Alerts*: Sev1 notifications for critical violations (e.g., Unencrypted PII).
        - *Traceability*: Lineage linking code back to the original policy and approver.

#### Policy Agent Sub-Agents
The Policy Agent orchestrates 5 specialized sub-agents for automated, intelligent policy management and enforcement.

##### Agent 1: The Sentinel (Compliance Monitoring)
*Role: Continuous surveillance of policy compliance across data assets and systems.*
- **FR 1.1 Policy Coverage Scanning**: Continuously audit all data assets to identify gaps where policies should apply but are not enforced.
- **FR 1.2 Drift Detection**: Monitor deployed policy rules against their source definitions; alert when technical implementations diverge from approved policy text.
- **FR 1.3 Regulatory Change Tracking**: Subscribe to regulatory feeds (FDA, EMA, GDPR updates) and flag policies that may require revision.
- **FR 1.4 Expiration Alerts**: Proactively notify stakeholders 30/60/90 days before policy review deadlines or contractual term expirations.
- **FR 1.5 Cross-Reference Validation**: Detect conflicting policies (e.g., retention policy conflicts with legal hold requirements) and escalate for human review.

##### Agent 2: The Codifier (Policy-to-Code Translation)
*Role: Intelligent translation of natural language policies into executable technical rules.*
- **FR 2.1 NLP Policy Parsing**: Use LLM to extract enforceable clauses from policy documents (PDFs, Word, Confluence).
- **FR 2.2 Rule Generation**: Auto-generate SQL validation rules, IAM policies, or DQ checks from parsed requirements.
- **FR 2.3 Multi-Platform Targeting**: Generate platform-specific code (Snowflake Masking Policies, Databricks Unity Catalog rules, BigQuery Column-Level Security).
- **FR 2.4 Confidence Scoring**: Assign confidence levels to generated rules; require human approval for low-confidence translations.
- **FR 2.5 Test Case Generation**: Automatically create positive/negative test cases to validate rule correctness before deployment.

##### Agent 3: The Enforcer (Automated Enforcement)
*Role: Real-time policy enforcement and violation response.*
- **FR 3.1 Preventive Controls**: Block non-compliant data writes at ingestion (e.g., reject records with unmasked SSN).
- **FR 3.2 Detective Controls**: Scan existing data for retroactive violations (e.g., PII in legacy tables without encryption).
- **FR 3.3 Auto-Remediation**: Execute predefined remediation actions (mask, encrypt, quarantine) when violations are detected.
- **FR 3.4 Escalation Workflow**: Route violations to appropriate owners based on severity (Sev1 → Security Team, Sev2 → Data Steward).
- **FR 3.5 Circuit Breaker Integration**: Block downstream pipeline execution when critical policy violations are detected, preventing data propagation.

##### Agent 4: The Arbiter (Impact Analysis)
*Role: Analyzing policy changes and their downstream effects.*
- **FR 4.1 Impact Simulation**: Before policy deployment, simulate effects on existing data assets and report potential violations.
- **FR 4.2 Lineage-Aware Analysis**: Use data lineage to identify all downstream consumers affected by a policy change.
- **FR 4.3 Cost Estimation**: Estimate compute/storage costs of enforcement (e.g., full-table encryption vs. column-level masking).
- **FR 4.4 Stakeholder Mapping**: Automatically identify and notify all stakeholders (data owners, consumers, compliance officers) affected by policy changes.
- **FR 4.5 Rollback Planning**: Generate rollback procedures for every policy deployment, enabling safe recovery from unintended consequences.

##### Agent 5: The Steward (Lifecycle Orchestration)
*Role: Managing policy lifecycle from drafting to retirement.*
- **FR 5.1 Intelligent Drafting**: Suggest policy templates based on asset type, data classification, and regulatory domain.
- **FR 5.2 Approval Workflow Automation**: Route policies through configurable approval chains (Legal → Compliance → Data Council) with SLA tracking.
- **FR 5.3 Version Diffing**: Provide side-by-side comparison of policy versions with highlighted changes for reviewers.
- **FR 5.4 Sunset Management**: Automatically archive deprecated policies, migrate dependent assets, and notify affected users.
- **FR 5.5 Compliance Reporting**: Generate audit-ready reports showing policy lineage, approval history, and enforcement status for regulators.

#### Policy Center NFRs
- **Scalability**: Support 1,000+ active policies with real-time enforcement across 10,000+ data assets.
- **Security**: All policy documents encrypted at rest; RBAC for policy creation/approval based on data domain.
- **Auditability**: Complete audit trail for every policy action (create, approve, deploy, modify, retire) with tamper-evident logging.
- **Multi-Jurisdiction**: Support for region-specific policy variants (GDPR EU vs. CCPA California vs. LGPD Brazil).

#### Policy Center Integrations
- **Data Catalogs**: Bidirectional sync with Alation, Collibra, Atlan for policy-asset linking.
- **IAM Systems**: Push access policies to Okta, Azure AD, AWS IAM for automated access control.
- **Data Platforms**: Native enforcement on Snowflake, Databricks, BigQuery, Redshift.
- **CI/CD Pipelines**: Policy-as-Code deployment via GitHub Actions, GitLab CI, or Terraform.
- **GRC Systems**: Integration with ServiceNow GRC, Archer for enterprise risk management.

#### Policy Center Success Metrics
- **Policy Coverage**: Percentage of critical data assets with at least one enforced policy.
- **Time to Enforce (TTE)**: Time from policy approval to active enforcement in production.
- **Violation Detection Rate**: Percentage of policy violations detected before data consumption.
- **False Positive Rate**: Percentage of flagged violations that are actually compliant (target <5%).
- **Regulatory Audit Time**: Reduction in time required to respond to regulatory inquiries.

### F. Insights Center (Business Self-Service)
*The democratization of RWD through interactive business logic.*

#### 1. Vision & Philosophy
The Insights Center enables business users to generate dynamic insights via **"Stencil-Based" Intelligence**. It provides a governed, self-service environment where users generate decisions, not just data.
- **Stencils**: Pre-validated, parameterized analytical templates (e.g., "Time-to-Discontinuation").
- **Guardrails**: Commercial users cannot redefine core metrics; they can only adjust approved parameters (drug, time horizon, segment).

#### 2. User Experience: The Decision Board
A curated marketplace of questions organized into **Four Functional Zones**:
1. **Clinical Development Zone**: Recruitment Simulator (Heatmaps of eligible patients vs. competing trials).
2. **Medical Affairs Zone**: Patient Journey Mapper (Sankey diagrams of therapy lines and drop-offs).
3. **Market Access / Payer Zone**: Value Dossier Generator (ICER proxies and resource utilization).
4. **Commercial Insights Zone**: Switch-Source Analyzer (Inflow/outflow of patients from competitors).

#### 3. Agentic Architecture (The Insights Team)
Operated by the **Insights Agent** (Orchestrator) and specialized sub-agents:
- **Sub-Agent 1: The Concierge** (Insight Agent): Front-end concierge that maps business intent to stencils and verifies data permissions.
- **Sub-Agent 2: The Simulator** (Simulation Agent): Runs "What-If" scenarios and Monte Carlo simulations on top of data products.
- **Sub-Agent 3: The Artist** (Visualization Agent): Renders decision-grade interactive Plotly/D3 charts with "Smart Tooltips".
- **Sub-Agent 4: The Storyteller** (Report Agent): Auto-generates slide decks (PPT/PDF) with headlines and data citations.

#### 4. Data & Library Integration
- **Data Selector**: Direct integration with Marketplace "Data Products" (e.g., Oncology EMR - Gold Standard).
- **Stencil Library**: 
    - **Certified**: Created by Data Science, locked for editing.
    - **Ad-Hoc**: Draft sandbox analyses for rapid prototyping.
- **RBAC & Security**: Automatic filtering by AD role; implicit Row-Level Security (e.g., regional leads restricted to their geography).

### G. Agentic Marketplace (Brokerage Ecosystem)
The Agentic Marketplace is an advanced, autonomous environment designed for high-velocity data acquisition. It leverages the 4-Agent Framework to minimize friction in discovery and fulfillment.

#### 1. The 4-Agent Brokerage Framework
- **The Personal Shopper (Discovery Agent)**: Proactive recommendation and intent mapping.
- **The Autonomous Broker (Fulfillment Agent)**: Automated policy-driven negotiation and provisioning.
- **The In-Situ Analyst (Value Generation Agent)**: "Try-before-you-buy" interactive analytics and SQL generation.
- **The Guardian (Governance Agent)**: Real-time privacy shielding and differential privacy enforcement.

#### 2. User Flow: Agentic Brokerage
1. **Intent Declaration**: User describes their business problem in natural language.
2. **Shopper Alignment**: Agent identifies matching assets and gaps.
3. **Analyst Validation**: User interacts with a "Safe Preview" of the data to verify utility.
4. **Broker Negotiation**: Agent automatically clears the request against governance policies and provisions access.

#### 3. Screen Requirements & Component Design

##### A. The Intent Canvas (The Shopper Interface)
*Goal: Capture business objective and map to data products.*
- **Persona Context Component**: Small interactive chip showing user's current project/role context (e.g., "Project: Site Rescue | Role: Study Lead").
- **Intent Entry**: A large, centered natural language input area with AI-powered auto-suggestions based on organizational success patterns (e.g., "Find sites with high screen failures like Project Alpha").
- **Asset Match Cards**: Dynamic result cards featuring:
    - **Relevance Score**: Highlighting *why* the Shopper recommended it.
    - **Contextual Summary**: AI-generated summary focused on the user's specific intent.
    - **Agent Quick-Action**: "Ask Analyst" or "Negotiate Access" buttons.

##### B. The Safe Preview Playground (The Analyst Interface)
*Goal: Validate data utility without moving data.*
- **In-Situ Analytical SQL/NL Chat**: A side-panel interface where users can ask questions directly about the dataset (e.g., "What is the average age of patients in the Spanish sites?").
- **Live Viz Sandbox**: A flexible area using Plotly/D3 to render instant charts based on Analyst Agent outputs.
- **Metric Verification Board**: A grid of core KPIs automatically calculated by the agent from data samples (e.g., Patient Count, Missing Value %, Date Range).
- **Guardian Badge**: A status indicator showing the current level of "Privacy Shielding" (e.g., "Dynamic Masking Active", "Noisy Aggregation Enabled").

##### C. The Negotiation Sidebar (The Broker Interface)
*Goal: Fast-track access through automated policy alignment.*
- **Policy Comparison View**: A split-screen or overlay showing "Your Profile" vs. "Asset Requirements" (e.g., "Required: GXP Training | Your Status: ✅ Completed").
- **Broker Negotiation Chat**: Interactive interface where the agent explains roadblocks and suggests alternatives (e.g., "I can't grant full access today, but I can grant 'Anonymized Preview' for 48 hours immediately").
- **DUA Generator**: Real-time generation of a machine-readable Data Use Agreement for one-click signing.
- **Access SLA Countdown**: Real-time ticker showing expected time-to-full-provisioning based on current Broker throughput.

##### D. The Oversight Shield (The Guardian Interface)
*Goal: Ensure safety and compliance during discovery.*
- **Sensitivity Heatmap**: Visual indicators on specific columns/fields showing sensitivity levels (PII, IP, PHI).
- **Leakage Prevention Pulse**: Subtle animation or status bar indicating active monitoring of the Analyst's output.
- **Privacy Legend**: Clear definitions of the masking/obfuscation techniques currently applied (e.g., "K-Anonymity (k=5) applied").

---

### H. Enterprise Agentic Semantic Layer (EASL)
*The unified cognitive and memory substrate for autonomous life sciences agents.*

- **Target Users**: Autonomous AI Agents, Data Operations (DataOps) Teams, and Business/Technical Data Stewards.
- **Objective**: To build a unified data, context, and memory infrastructure utilizing Distributed SQL and Agentic Process Orchestration. Provides AI agents with the exact rules, definitions, patient ontologies, historical context, and deterministic guardrails required to perceive, reason, act, and learn autonomously across the life sciences data ecosystem without hallucinations.

#### 1. Context Engineering Tier
To prevent agents from hallucinating, context must be engineered as a core infrastructure asset. This tier transforms raw data into machine-readable instructions, utilizing a "Collections, Teams, and Themes" scaffolding.
- **FR 1.1 Endorsed Statuses**: Visual and programmatic tags (e.g., "Certified", "Blessed") that dictate which projects, components, and data connections are trusted. Agents prioritize these endorsed schemas over ungoverned data.
- **FR 1.2 Warehouse Descriptions**: Foundational context ensuring tables and columns have clear descriptions, enabling an agent to understand data semantically.
- **FR 1.3 Workspace Guides**: Tribal knowledge layer that teaches business terminology, metric selection criteria, and workflow preferences that do not live in the database.
- **FR 1.4 Semantic Models & Ontologies**: Rigid rules for high-stakes metrics (like revenue or clinical trial enrollment). Enforces exact table relationships, calculations, and dimensions.
    - **Standard Adoption**: **Human Disease Ontology (HDO/DO)** for etiology-based disease hierarchies; **IMO Health** for interface-centric clinical normalization; **SNOMED CT** for clinical findings; **CDISC** for trial-to-submission mapping.
    - **Normalization Pipeline**: **IMO Health** (Future Phase) for extracting clinical intent from unstructured physician notes and cross-mapping entries to SNOMED/ICD-10/HDO.
    - **Bridging RWD & Genomics**: Uses HDO cross-mappings (ICD/MeSH/OMIM) to unify Real-World Data (RWD) with molecular research.

#### 2. Agentic Memory Infrastructure (Distributed SQL Foundation)
Agents require continuity across tasks and systems. Built on a Distributed SQL architecture (combining relational reliability with cloud elasticity), the EASL utilizes four memory mechanisms:
- **FR 2.1 Short-Term (Working) Memory**: Holds information within the scope of a single task or dialogue turn, preventing the agent on resetting context at every interaction.
- **FR 2.2 Episodic Memory (Session-Bound)**: Captures the sequence of events, actions, and outcomes tied to a specific session. Allows the agent to reflect and avoid repeating errors.
- **FR 2.3 Long-Term Memory (LTM)**: Persists meaningful information across user sessions using heuristics, scoring, and forgetting rules.
- **FR 2.4 Multiagent Shared Memory**: A coordinated memory layer where distributed SQL tables hold structured facts, semantic embeddings, and inter-agent commitments.

#### 3. Unified Retrieval Patterns
Fusing structured facts (SQL) with unstructured context (Vectors) using advanced retrieval strategies:
- **FR 3.1 Semantic-Transactional Joins**: Combines vector similarity search with relational filters (e.g., retrieving semantically similar adverse events WHERE status='active').
- **FR 3.2 Contextual Fact Augmentation**: Enriches unstructured embeddings (like trial protocols) with structured data attributes (e.g., trial phase, renewal dates) to reduce hallucinations.
- **FR 3.3 Probabilistic Joins**: Expands traditional SQL joins with fuzzy matching for tasks like entity resolution, using graded confidence scores.
- **FR 3.4 Temporal Consistency Retrieval**: Utilizes temporal tables for reasoning AS OF TIMESTAMP, ensuring historically faithful reasoning during audits.

#### 4. Agentic Process Orchestration & Guardrails
Ensuring agents do not act unpredictably by blending deterministic and dynamic execution.
- **FR 4.1 Deterministic + Dynamic Blending**: Models parts of a process requiring high predictability (BPMN) while leveraging agents for proactive decision-making.
- **FR 4.2 Collaboration Points**: Tracks process steps to ensure agents know when to invoke other technologies and when to flag a human for help.

#### 5. Operationalizing the Data Substrate
Operationalizing the retrieval layer to handle volatile agentic workloads.
- **FR 5.1 Mixed Workloads (HTAP)**: Blends OLTP and OLAP processing with Microbatch Refresh to process data increments frequently.
- **FR 5.2 Incremental Fact Synchronization**: Uses Change Data Capture (CDC) to incrementally update embeddings as transactional data changes.
- **FR 5.3 Embedded Governance**: Enforces Layer-Level RBAC and generates immutable audit logs detailing data requests, access decisions, and timing.
- **FR 5.4 Living Indexing**: System-level feedback loops capturing user corrections to continuously adjust ranking weights and retrieval accuracy.

#### 6. Life Sciences Compliance & Regulatory Guardrails
- **FR 6.1 HIPAA & Privacy Enforcement**: Enforced access controls at the retrieval boundary with dynamic tokenization for PHI.
- **FR 6.2 FDA 21 CFR Part 11 & GxP**: Immutable audit logs and Temporal Consistency Retrieval guarantee reproducibility of clinical insights for audits.
- **FR 6.3 CDISC Standards Integration**: Maps raw clinical data to standard CDISC formats (SDTM/ADaM), forcing the Modeling Agent to reason over strictly approved terminology.

---

### I. Research Notebook (Scientific Intelligence Core)
*The centralized workspace for scientific discovery, resource ingestion, and intelligent synthesis.*

- **Dashboard: Scientific Collection**: High-fidelity workspace for managing research sessions, resources, and synthesized findings.
- **Core Functional Capabilities**:
    - **Discovery Engine (Deep Research)**: 
        - Multi-Source search (PubMed, ArXiv, Web) with PICO-driven parameter suggestions.
        - **Auto-Aggregation**: Results saved as semantically tagged "Source Cards".
    - **Open Notebook MCP Integration**: 
        - Persistent storage in the `lfnovo/open-notebook` server.
        - Semantic memory using vector indexing for cross-resource discovery.
    - **Multi-Format Ingestion Workflow**:
        - Drag-and-drop zone for PDF, Word, and URLs.
        - **Markup Conversion**: Backend service (MarkItDown) converts all docs to clean Markdown for agentic reasoning.
        - **Citation Manager**: Automated DOI extraction and metadata tagging during ingestion.
    - **Synthesis & Agentic Reasoning**:
        - **Thematic Mapping**: AI-led identification of scientific patterns across the collection.
        - **Drafting Canvas**: Live drafting of Solution Briefs or Protocol Outlines derived from discovery data.
        - **Synthesis Roundtable**: Multi-agent workflow to identify research gaps and validate claims.
- **The Integration Bridge (Seamless Export)**:
    - **Protocol Engine Export**: High-fidelity transfer of synthesized outlines to the Protocol Engine.
    - **Evidence Center Sync**: Pushing collections to the Evidence Center as "Study Context".
- **Verification & Guardrails**:
    - **Citation-First Synthesis**: Every claim must be linked to a specific "Source Card" to prevent hallucinations.
    - **Audit Trail**: Full logging of search queries, resource origins, and synthesis iterations.

### J. Dossier (The Scientific Communication Engine)
*The final-mile intelligence layer for regulatory and strategic synthesis.*

- **Vision**: To leverage the Helix OS data lifecycle (Discovery -> Appraisal -> Integration) to generate "Living Dossiers" that update in real-time as new evidence is discovered.
- **Core Functional Capabilities**:
    - **Live-Sync Asset Ingestion**: Deep integration with the **Data Room**; every table and figure in the Dossier is a pointer to a version-controlled scientific asset.
    - **Agentic Narrative Drafting**: 
        - Automated generation of clinical study narratives following ICH-E3, STROBE, and CONSORT standards.
        - **"Drafting with Authority"**: Agents draft sections based on the "Evidence Mesh" findings, requiring only executive review.
    - **The Deep Audit Interface**: 
        - Side-by-side "Trust View" where the Dossier text is pinned to the original source PDF snippet.
        - One-click verification of P-values and confidence intervals.
    - **Continuous Discovery Bridge**: 
        - Real-time "Scout" alerts within the Dossier when new data emerges that contradicts or strengthens a current claim.
    - **Interactive Evidence Mesh**:
        - A 3D visualization of the evidence chain supporting the dossier, allowing stakeholders to "fly through" the clinical logic.
- **Personas**: Primary tool for the **Research Scientist**; review interface for the **CDO**.
- **Guardrails**:
    - **The "Lock-for-Submission" Protocol**: Cryptographic freeze of a dossier version for regulatory filing.
    - **Provenance Tracking**: Every word generated by an agent is tagged with its source "Source Card" UID.

---

## 4. Operational Effectiveness & Automation
- **Automated Data Cleansing**: Rule-based correction of common errors (e.g., address standardization).
- **Self-Healing Pipelines**: Automated scripts to restart failed jobs or reprocessing queues.
- **Automated UX Audit Framework**: Persona-driven validation suite (`tests/full-ux-audit.py`) that executes cross-role acceptance tests, captures visual evidence, and verifies accessibility/UX baselines during development.

## 5. Non-Functional Requirements (Life Sciences Specific)
- **Compliance & Auditability**: Full audit log for FDA 21 CFR Part 11 and GDPR support.
- **Security**: IAM integration for PHI access control during remediation.
- **Scalability**: Support for doubling data volumes, genomic data, and real-time IoT streams.
- **LLM Residency (Warming)**: Background heartbeat service (`llm-warmer.ts`) to maintain GPU residency for mission-critical models, preventing cold-start latency penalties.

## 6. Success Metrics (KPIs)
1. **Time to Detect (TTD)**: Target <15 mins for Sev1.
2. **Time to Resolve (TTR)**: Target 50% reduction in manual effort.
3. **Data Quality Score**: % improvement in accuracy for "Certified" datasets.
4. **Operational Savings**: Hours saved via automation.

## 7. Technical Requirements & Deployment
- **Framework**: Next.js 14+ (App Router), Tailwind CSS v4, Lucide React.
- **Design System**: "Modern Data Command" — featuring staggered animations, semi-transparent overlays, and brand-specific persona palettes.
- **Authentication**: Better-Auth integrated with persona roles.
- **Demo Resilience**: "Demo Mode" using `localStorage` persistence to ensure role-switching functionality on DB-less serverless deployments (Vercel).
- **Deployment**: Automated Vercel production deployment pipeline.

---

# Module 8: J.A.R.V.I.S. — Voice Agent & Dynamic Modal Theater

## 1. Vision & Purpose

J.A.R.V.I.S. (Just A Rather Very Intelligent System) is the **CDO persona's overarching AI agent** — the orchestrator layer that sits on top of all platform agents and provides the CDO with a dynamic, LLM-orchestrated UI surface that goes **beyond traditional chatbot patterns**.

Unlike per-module concierge modals (which remain in-context for their specific domains), JARVIS is the **executive command interface** — a single, context-aware surface that:

- **Curates what matters today** — an LLM-generated daily briefing of alerts, insights, decisions, and metrics across all platform agents
- **Orchestrates platform agents on demand** — the CDO speaks or types a directive, and JARVIS routes it to the right agent(s)
- **Renders dynamic UI, not just text** — the Modal Theater displays structured cards, agent status panels, metric visualizations, and actionable decision surfaces

### Why Not a Chatbot?

Traditional chatbots force the CDO to read paragraphs of text. JARVIS instead renders **structured, actionable cards** — each with type badges, priority indicators, data chips, source attribution, and action buttons. The LLM decides **what to show and how to structure it**, not just what to say.

## 2. Scope & Boundaries

| In Scope | Out of Scope |
|----------|--------------|
| CDO module (`/CDO` route) only | Platform-wide availability |
| JARVIS core orb as trigger (No FAB) | Global widget / FAB |
| Hybrid Intelligence View (Voice + Cards) | Persistent sidebar mode |
| Daily briefing (Clinivisa LLM integration) | Voice output / TTS (Phase 4) |
| Agent roster & drill-down | Full agent-to-agent negotiation |
| Voice input via Web Speech API | Multi-language support |
| Keyboard shortcuts (⌘J) | |

## 3. Design Requirements

### 3.1 Trigger: JARVIS Core Orb

The existing **HelixCore** component (the orbital visualization at the center of the CDO HUD) serves as the activation trigger. No separate FAB is needed.

- **Idle State**: Concentric teal rings with slow rotation, ambient pulse, "Awaiting CDO Directive" label
- **Hover State**: Outer ring border appears, inner core scales up slightly, cursor becomes pointer
- **Active State (Theater Open)**: Core scales to 110%, glow intensifies, spin accelerates, label changes to "Theater Active", inner dot pulses with `animate-ping`
- **Click**: Toggles the Modal Theater open/closed
- **Keyboard**: `⌘J` (Cmd+J) toggles from anywhere on the CDO page

### 3.2 Modal Theater (Dynamic UI Surface)

A full-screen overlay modal that renders three views:

#### View 1: Briefing ("What's Important Today")

The primary view. LLM-curated cards sorted by priority:

- **Card Types**: Alert, Insight, Recommendation, Metric Summary, Decision Required
- **Priority Levels**: Critical (red, pulsing indicator), High (amber), Medium (blue), Low (muted)
- **Card Anatomy**:
  - Type badge with icon (e.g., ⚠️ Alert, 💡 Insight)
  - Priority badge
  - Source agent attribution (clickable → drills into that agent)
  - Title + narrative body
  - Structured data chips (key-value pairs from the card payload)
  - Timestamp
  - Optional action button
- **Critical items** are grouped at the top under "Requires Immediate Attention"
- **Remaining items** appear under "Agent Intelligence Feed"

#### View 2: Agent Drill-Down ("Platform Agents")

Two-level navigation:

1. **Agent Roster**: 2-column grid of 6 platform agent cards, each showing:
   - Agent icon with color-coded background
   - Name, domain, description
   - Quick status bar (active/warning sub-agent counts, task count)
2. **Agent Detail Panel** (on click): Shows:
   - Back navigation
   - Sub-agent status list with live indicators (Active/Idle/Warning)
   - Last action and task count per sub-agent
   - Quick queries (clickable prompts)

#### View 3: Hybrid Voice View
- **Integrated Intelligence**: Combines voice input with the Daily Briefing feed. Cards appear below the voice interface to provide immediate context for commands.
- **Dialog Flow Rules**:
  1. **Mic stops before speaking**: The microphone MUST be turned off before JARVIS speaks any response. This prevents audio feedback loops and stuttering.
  2. **Silence detection**: After 1.5 seconds of silence following finalized speech, the text is auto-submitted. A progress bar shows the countdown.
  3. **Greeting flow**: When the user says "Hi Jarvis" → mic stops → JARVIS responds "Hi, there" → after response finishes → mic auto-restarts for the next command.
  4. **Command flow**: When the user gives a command → mic stops → JARVIS acknowledges "Got it, let me put this list together for you" → LLM processes → Intelligence Cards appear.
  5. **No briefing recitation**: The system **must not** read aloud the generated briefing cards. Users read and process the visual items without additional dialog.
  6. **Voice profile**: US English female, gentle/professional tone (Samantha on macOS, Google US English on Chrome).
- **Auto-Activation**: Mic recording starts automatically when launched via the JARVIS Orb (with manual toggle support).
- **Mic toggle** with animated pulse ring when listening. Disabled while JARVIS is speaking.
- **Real-time waveform visualization** via Canvas + Web Audio API AnalyserNode.
- **Live transcript** with interim (gray italic) and final text.
- **Edit mode** — user can edit the transcript before submitting.
- **Compact UI**: Optimized vertical layout to ensure the "Contextual Briefing" is visible without excessive scrolling.
- **Teal color scheme** matching JARVIS brand.
- **Graceful fallback** for unsupported browsers (shows suggestion buttons for click-based interaction).

### 3.3 Visual Design

- **Glassmorphic shell**: `bg-background/95` with `glass` utility (backdrop-blur)
- **Max width**: `max-w-5xl`, height `85vh` (max 800px)
- **Border radius**: `rounded-3xl`
- **Z-index**: `z-[10000]` (above all other content)
- **Backdrop**: `bg-black/70 backdrop-blur-lg`
- **Header**: JARVIS identity + pill-style tab switcher + close button
- **Footer**: Keyboard shortcuts guide + agent status indicator
- **Transitions**: Framer Motion spring animations for open/close and view switching

## 4. Platform Agents (Orchestrated by JARVIS)

JARVIS orchestrates 6 platform agents, each with 5 specialized sub-agents:

| Agent | Domain | Color | Sub-Agents |
|-------|--------|-------|------------|
| **Quality Agent** | Data Quality | Emerald | Watchman, Auditor, Investigator, Diagnostician, Governor |
| **Policy Agent** | Governance | Blue | Sentinel, Codifier, Enforcer, Arbiter, Steward |
| **KPI Agent** | Business Intelligence | Purple | Analyst, Forecaster, Alerter, Narrator, Optimizer |
| **Brokerage Agent** | Discovery & Fulfillment | Amber | Shopper, Broker, In-Situ Analyst, Guardian, Curator |
| **Access Agent** | Access Control | Rose | Gatekeeper, Provisioner, Reviewer, Auditor, Revoker |
| **EASL Agent** | Semantic Infrastructure | Cyan | Modeling, Context, Memory, Retrieval, Compliance |

## 5. Technical Architecture

```
/CDO (page.tsx)
├── CDOTheaterProvider          (React Context — theater state)
├── HelixCommandHUDInner        (main HUD layout)
│   └── HelixCore               (JARVIS orb — trigger)
│       ├── onActivate → openTheater("briefing")
│       └── isTheaterOpen → visual state changes
├── ModalTheater                (overlay modal)
│   ├── BriefingView            (daily briefing cards)
│   ├── AgentDrillView          (agent roster + detail panels)
│   └── VoiceMode               (speech input + waveform)
└── Supporting Hooks
    ├── useCDOTheater           (context consumer)
    ├── useSpeechRecognition    (Web Speech API wrapper)
    └── WaveformVisualizer      (Canvas audio viz)
```

### File Map

| File | Purpose |
|------|---------|
| `components/voice-agent/voice-agent-context.tsx` | CDOTheaterProvider + useCDOTheater hook |
| `components/voice-agent/modal-theater.tsx` | Modal shell with view switching |
| `components/voice-agent/context-router.ts` | Platform agent definitions + briefing data |
| `components/voice-agent/modes/briefing-view.tsx` | Daily briefing card renderer |
| `components/voice-agent/modes/agent-drill-view.tsx` | Agent roster + detail panel |
| `components/voice-agent/modes/voice-mode.tsx` | Voice input with waveform |
| `components/voice-agent/use-speech-recognition.ts` | Web Speech API hook |
| `components/voice-agent/waveform-visualizer.tsx` | Canvas-based frequency viz |
| `types/speech-recognition.d.ts` | TypeScript declarations for Web Speech API |

## 6. Phased Delivery

### Phase 1: Foundation (Complete)
- [x] JARVIS core orb as trigger (exclusive to CDO HUD)
- [x] Modal Theater isolated to `/CDO` route (removed from global layout)
- [x] Hybrid Intelligence View (Voice + Cards integration)
- [x] Keyboard shortcut (⌘J) on CDO page
- [x] TypeScript declarations for Web Speech API
- [x] Waveform visualizer and canvas rendering

### Phase 2: LLM Integration (In Progress)
- [x] API Route integration (`/api/agents/jarvis`)
- [x] Clinivisa-driven structured card generation (Zod Schema)
- [x] Background briefing pre-fetching
- [ ] Real-time agent status from platform telemetry
- [ ] Contextual memory (JARVIS remembers CDO preferences)

### Phase 3: Dynamic UI Theater
- [ ] LLM-generated UI components (not just cards — charts, tables, flows)
- [ ] "Investigation Mode" — CDO asks a question, JARVIS renders a multi-panel analysis
- [ ] Agent collaboration view — show how multiple agents coordinate on a task
- [ ] Decision endorsement flow — CDO can approve/reject agent recommendations inline
- [ ] Timeline view — show agent activity over time

### Phase 4: Voice Intelligence
- [ ] Text-to-Speech (TTS) for JARVIS responses
- [ ] Wake word detection ("Hey JARVIS")
- [ ] Continuous listening mode with push-to-talk
- [ ] Voice-initiated navigation ("Take me to Quality Hub")
- [ ] Multi-language support

## 7. Success Metrics

1. **Activation Rate**: % of CDO sessions that open the Theater (target: >60%)
2. **Briefing Engagement**: % of briefing cards that receive an action (target: >40%)
3. **Voice Adoption**: % of interactions initiated via voice vs. click (track, no target)
4. **Time to Decision**: Reduction in time from alert → CDO action (target: 50% reduction)
5. **Agent Coverage**: % of platform agents that surface content in briefings (target: 100%)


### I. OMOP Conversion Hardening (Phase 2)
The next generation of the Helix OS OMOP ETL pipeline focuses on "Clinical Integrity"—ensuring that converted data is not only technically valid but clinically trustworthy and reproducible.

#### 1. Three-Stage Declarative Pipeline
- **Landing (Source Isolation)**: Immutable storage of raw source data with automated metadata extraction.
- **Transformation (Intermediate Staging)**: Manifest-driven mapping (YAML/JSON) for high-performance, auditable ETL execution.
- **Standardization (CDM 5.4)**: Final enforcement of OHDSI conventions with automated stable ID generation.

#### 2. Stable Identity & De-duplication
- **Deterministic ID Mapping**: Implementation of the `StableIdMapper` to ensure that source entities (Patients, Providers) retain consistent OMOP IDs across incremental loads.
- **Semantic De-duplication**: Context-aware merging of duplicate records using the `DeduplicationNode` to prevent inflated patient counts in RWE studies.

#### 3. Data Quality Dashboard (DQD) Integration
- **Automated Conformance Checks**: Real-time validation against **THEMIS** conventions (1000+ checks).
- **Consistency Verification**: Cross-table logical checks (e.g., death date after birth date).
- **Quality Badging**: Every OMOP dataset in the Marketplace receives a "DQD Certified" badge with a link to the full quality report.

#### 4. Evidence Discovery Optimization
- **Asynchronous Scout Missions**: Non-blocking background search for clinical evidence.
- **Resilient Discovery**: Graceful degradation logic to ensure local search remains functional if external Medical APIs (NCBI/NIH) are unavailable.

---

## 8. Reference Blueprints & Workflow Catalog (Automated Sync)

This section is automatically updated with recent design blueprints and workflow documents from the repository.

| Blueprint / Workflow | Title | Recent Sync Date | Summary |
| :--- | :--- | :--- | :--- |
| [2026-02-21-helix-v0-6-0.md](plans/2026-02-21-helix-v0-6-0.md) | Helix OS v0.6.0 Implementation Plan | 2026-04-23 | > **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.... |
| [2026-03-03-jarvis-cdo-canvas-design.md](plans/2026-03-03-jarvis-cdo-canvas-design.md) | Design Document: JARVIS CDO Mission Control Canvas | 2026-04-23 | **Date**: 2026-03-03... |
| [2026-03-03-jarvis-llm-ui-design.md](plans/2026-03-03-jarvis-llm-ui-design.md) | JARVIS LLM-Powered UI — Design Document | 2026-04-23 | > **Date**: March 3, 2026  ... |
| [2026-03-07-ralph-loop-ux-repair-design.md](plans/2026-03-07-ralph-loop-ux-repair-design.md) | Ralph Loop and UX Repair Design | 2026-04-23 | **Date:** 2026-03-07... |
| [2026-03-07-ralph-loop-ux-repair.md](plans/2026-03-07-ralph-loop-ux-repair.md) | Ralph Loop and UX Repair Implementation Plan | 2026-04-23 | > **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.... |
| [2026-03-12-omop-hardening.md](plans/2026-03-12-omop-hardening.md) | OMOP Hardening Implementation Plan | 2026-04-23 | > **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.... |
| [2026-03-18-vendor-metadata-integration-design.md](plans/2026-03-18-vendor-metadata-integration-design.md) | Design: Vendor & License Metadata Integration (Hybrid Reference Model) | 2026-04-23 | Helix OS needs to manage metadata for external data vendors (e.g., IQVIA, Clinivisa) who license multiple datasets to the platform. We need to support:... |
| [2026-03-23-socraticode-codex-team-design.md](plans/2026-03-23-socraticode-codex-team-design.md) | Design: SocratiCode Team-Wide Codex Deployment | 2026-04-23 | We want a reusable SocratiCode rollout for the team, with Codex as the day-one client. The team has a home server at `100.102.193.58` that can host shared infrastructure, but developers primarily work... |
| [2026-03-23-socraticode-codex-team-install.md](plans/2026-03-23-socraticode-codex-team-install.md) | SocratiCode Codex Team Install Implementation Plan | 2026-04-23 | > **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.... |
| [2026-03-23-socraticode-team-rollout-notes.md](plans/2026-03-23-socraticode-team-rollout-notes.md) | SocratiCode Team Rollout Notes | 2026-04-23 | This runbook standardizes a Codex-first SocratiCode installation for the team.... |
| [2026-03-25-evidence-center-rwe-lifecycle.md](plans/2026-03-25-evidence-center-rwe-lifecycle.md) | Evidence Center RWE Lifecycle Implementation Plan | 2026-04-23 | > **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.... |
| [2026-03-27-research-notebook-scout-design.md](plans/2026-03-27-research-notebook-scout-design.md) | Design Specification: Research Notebook "Agentic Scout" Implementation | 2026-04-23 | The Research Notebook transition from a simple note repository to a dynamic, agent-driven knowledge scout for RWE evidence synthesis. This document specifies the integration of autonomous discovery, i... |
| [2026-03-31-research-notebook-redesign.md](plans/2026-03-31-research-notebook-redesign.md) | Research Notebook UX Redesign (NotebookLM-style) Implementation Plan | 2026-04-23 | > **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.... |
| [2026-04-10-notebook-module-design.md](plans/2026-04-10-notebook-module-design.md) | Design: Research Notebook for Helix OS | 2026-04-23 | The **Research Notebook** module is a standalone Knowledge Management system for scientists, designed to bridge the gap between discovery, R&D, evidence generation, and strategic planning. It prioriti... |
| [2026-04-10-research-notebook-fixes.md](plans/2026-04-10-research-notebook-fixes.md) | Research Notebook Fixes Implementation Plan | 2026-04-23 | > **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.... |
| [2026-04-21-research-scouts-design.md](plans/2026-04-21-research-scouts-design.md) | Design Document: Research Scouts Orchestrator | 2026-04-23 | **Date**: 2026-04-21... |
| [IMO_HEALTH_INTEGRATION_PLAN.md](plans/IMO_HEALTH_INTEGRATION_PLAN.md) | Future Phase Plan: IMO Health Integration | 2026-04-23 | **Standard:** IMO Health (Clinical Terminology & Data Enablement)  ... |
| [RESTFUL_SCALABILITY_PLAN.md](plans/RESTFUL_SCALABILITY_PLAN.md) | Implementation Plan: Gentle Restful Scalability (v1.0.0) | 2026-04-23 | This plan outlines a "gentle" approach to improving DSDG OS scalability across Tablets and smaller desktop screens. The goal is to enhance responsiveness without disrupting the established "restful" v... |
| [omop-conversion-hardening.md](plans/omop-conversion-hardening.md) | Implementation Plan: OMOP Conversion Engine Hardening | 2026-04-23 | - [ ] Task 1.1: Create `lib/adapters/omop/quality-checker.ts`.... |
| [HELIX_OS_OVERVIEW.md](architecture/HELIX_OS_OVERVIEW.md) | Helix OS: Architectural Overview | 2026-04-23 | **Helix OS** is a unified, persona-driven "Operating System" designed for Chief Data Officers (CDOs) and their teams in pharmaceutical enterprises. It bridges the gap between fragmented data utilities... |
| [multi-agent-system.md](architecture/multi-agent-system.md) | Helix OS Multi-Agent Architecture | 2026-04-23 | This document defines the hierarchical multi-agent system architecture for Helix OS. It serves as the single source of truth for agent roles, sub-agent responsibilities, and orchestration logic.... |
| [solid-review.md](architecture/solid-review.md) | SOLID Review — Helix OS Codebase Hardening | 2026-04-23 | **Date:** 2026-02-11  ... |
| [quality-agentic-design-prd.md](product/quality-agentic-design-prd.md) | PRD: Agentic DQM Module (New) | 2026-04-23 | **Agentic DQM** is a new, standalone module designed for the **Management User** persona. Unlike the operational "Quality Center" which focuses on technical health (schema, freshness, volume), Agentic... |

*Last synced: 4/23/2026, 6:55:20 PM*
