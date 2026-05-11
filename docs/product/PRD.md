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
  - Goal: Self-service analytics via parameterized stencils, live signal feeds, and zone-specific decision workspaces.
  - UI: **Emerald / Slate** palette for a "Decision Board" workspace with business, clinical, and memo-oriented investigation shells.
- **Scientist (Research Mode)**: 
  - Goal: Generate regulatory-grade evidence, optimize trial protocols, and conduct rapid exploratory research via agentic hypothesis labs.
  - UI: **Deep Purple / Indigo** palette with high-precision scientific visualizations and a bifurcated "Study Path" for speed vs. rigor.
- **PV Scientist (Safety Mode)**:
  - Goal: Detect, review, and triage post-market safety signals with evidence-linked AI assistance and full auditability.
  - UI: **Oxide Red / Graphite** palette with a living-case workflow: launchpad-first Discovery, notebook-like Review, dossier-oriented Report, evidence provenance panels, and stage-specific workflow controls.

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
- **Agent Orchestration**: Coordination layer managing agent dependencies and task routing using the **Mastra Orchestration Framework**. All agents inherit from a standardized `AbstractOrchestrator` shim, ensuring consistent application of global middleware, telemetry, and guardrails.
- **LLM Substrate**: Integrated with Blackwell-optimized **Ollama** (`v0.5.0+`) for high-performance model invocation (`gemma-4`, `qwen3.5`).
#### Hierarchical Multi-Agent Architecture
Helix OS employs a hierarchical multi-agent system where **11 Platform-Level Agents** orchestrate specialized **Sub-Agents** for domain-specific operations.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        HELIX OS AGENT ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │  POLICY  │ │ QUALITY  │ │  ACCESS  │ │   KPI    │ │  SEARCH  │ │ SEMANTIC │  │
│  │  AGENT   │ │  AGENT   │ │  AGENT   │ │  AGENT   │ │  AGENT   │ │  AGENT   │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│                                                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐         │
│  │ EVIDENCE │ │ INSIGHTS │ │ MARKETP. │ │ REGISTRY │ │    TEAM     │         │
│  │  AGENT   │ │  AGENT   │ │  AGENT   │ │  AGENT   │ │ORCHESTRATOR │         │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └─────────────┘         │
├──────────────────────────────────────────────────────────────────────────────┤
│               ENTERPRISE AGENTIC SEMANTIC LAYER (EASL)                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

##### Platform-Level Agent Overview

| Agent | Domain | Sub-Agents | Primary Responsibility |
|-------|--------|------------|------------------------|
| **Policy Agent** | Governance | Sentinel, Codifier | Policy lifecycle and compliance automation |
| **Evidence Agent** | Research | Researcher, Designer, Analyst, Supervisor, Scribe | RWE study lifecycle management, from agentic hypothesis generation to regulatory locking |
| **Quality Agent** | Data Quality | Watchman, Auditor, Investigator | Data observability and remediation |
| **Access Agent** | Access Control | Gatekeeper, Provisioner, Reviewer | JIT access and permission lifecycle |
| **KPI Agent** | BI/Metrics | Analyst, Forecaster, Alerter | Metrics tracking and ROI reporting |
| **Search Agent** | Discovery | Searcher, Indexer, Federated Runner | Semantic search and federation |
| **Insights Agent**| Self-Service | Concierge, Simulator, Artist | Intent mapping and simulation |
| **Marketplace Agent**| Procurement | Shopper, Broker, Analyst | Data brokerage and negotiation |
| **Registry Agent**| AI Management| Auditor, Benchmarker, Ethicist | Model lifecycle and compliance |
| **Semantic Agent**| Infrastructure| Modeling, Context, Memory | EASL orchestration (Lead Agent) |
| **Team Orchestrator**| Coordination| Decomposer, Executor, Synthesizer| Chief of Staff for multi-agent workflows |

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

### D. Quality Center
*Operated by the **Quality Agent** and its 5 sub-agents.*

- **Continuous Monitoring & Observability** (Sub-page): 
  - Automated monitoring of pipelines and CDEs.
  - Real-time SLA Tracking (e.g., Clinical trial ingestion lag).
  - Drift Detection for sudden data pattern shifts.
- **Automated Data Quality Management** (Sub-page):
  - Validation & Standardization Engine.
  - **"Fit Library"**: A use-case driven repository of datasets ranked by their fitness for specific business intents. Features a two-column interactive layout for searching use cases and viewing dynamically ranked data trust scores.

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

Current implementation emphasis:
- **Clinical Workspace**: lifecycle-oriented shell for planning, startup, enrollment, interim, and reporting decisions.
- **Business Workspace**: workflow rail for triage, watchlists, comparison sets, and weekly brief composition.
- **Insight Action Workbench**: evidence drill-in plus memo drafting with direct Evidence Center handoff.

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
5. **Interactive Reveal Logic**: To maintain focus, visualization elements in the Analyst Sandbox are hidden by default and only descend upon explicit user request (e.g., "show me the visual"), ensuring a clean, text-first verification flow.
6. **Heuristic UX Bypass**: For standard queries, the orchestrator triggers an ultra-fast (<50ms) planning bypass, providing immediate candidate results while a **Mastra Deep Analysis Workflow** runs background simulations for a comprehensive "Level 2" response.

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

### I. Safety Workspace (Pharmacovigilance Signal Detection)
*Operated by the **Safety Agent** for PV scientists and medical safety reviewers.*

- **Objective**: Provide a narrow, auditable human-in-the-loop workspace for post-market signal detection, literature review, triage, and reviewer-ready exports.
- **Core Capabilities**:
  - **Versioned Safety Ingestion**: Scheduled and on-demand FAERS imports with version tracking, operator-visible failures, and optional read-only pilot imports.
  - **Signal Detection Queue**: Configurable disproportionality thresholds, duplicate prevention, reviewer assignment, and queue-based triage workflows.
  - **Evidence-Linked AI Summaries**: Literature extraction and draft summaries where every machine-generated claim is traceable to source records or citations.
  - **Controlled Review Workflow**: Named-user transitions across `candidate`, `in_review`, `monitor`, `confirmed`, and `closed` states with immutable audit history.
  - **Reviewer Exports**: PDF or DOCX summaries that package metrics, citations, rationale, source versions, and timestamps for downstream governance.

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
- **Inference Engine**: Blackwell-optimized **Ollama** (`v0.5.0+`) with native `sm_121` kernel support, NVFP4 weighting, and heterogeneous attention routing.

---

### J. Blackwell Inference Infrastructure (DGX Spark)
*The high-fidelity compute substrate for sovereign life-sciences agents.*

#### 1. Hardware Architecture (Grace-Blackwell)
- **Node**: DGX Spark (NVIDIA GB10/GB200 architecture).
- **GPU Substrate**: `sm_121` (Blackwell Consumer/Hybrid).
- **Interconnect**: NVLink-C2C (900GB/s) between Grace CPU and Blackwell GPU.
- **Unified Memory**: 128GB LPDDR5X shared pool with hardware-accelerated coherency.

#### 2. Blackwell-Optimized Ollama Engine
- **Base Environment**: CUDA 12.6, Ollama Docker (NVIDIA L4/Blackwell optimized).
- **Native Kernel Target**: Explicitly configured for `12.0` architecture to enable Blackwell-specific FlashAttention-2 and Unified Memory optimizations.
- **Heterogeneous Attention Routing**: 
    - Ollama dynamically manages memory across the 128GB Unified Pool.
    - Optimized for **Gemma-4** and **Qwen-3.5-Opus** weights.
- **Model Quantization**: Support for `q4_k_m` and `q5_k_m` GGUF variants, providing 45-60 tok/s on DGX Spark.

#### 3. Performance & Quality Targets
- **Throughput**: 45-60 tokens/second for Gemma-4-26B (MoE).
- **Latency**: Sub-50ms TTFT (Time to First Token) through Eager Mode execution and warm-resident kernels.
- **Quantization**: Support for NVFP4 (4-bit floating point) expert weights with dequantization fused into the MoE router.
- **Reliability**: Hard-pinned `RAY_memory_usage_threshold=1.0` to account for Unified Memory address space transparency.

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

### I. Evidence Center (The Research Operating System)
*Operated by the **Evidence Agent** and the **Safety Agent**.*

- **Objective**: Transform raw clinical and real-world data into regulatory-grade evidence, virtualizing the clinical trial lifecycle to accelerate market access.

#### 1. Navigational Architecture: The Action-Hub
The Evidence Center follows an "Intent-First" architecture, replacing the blank workbench with a high-level **Portfolio Hub**.

- **Portfolio View (Default)**: A management-tier dashboard showing all active Explorations and Studies, prioritized by strategic impact (IEP alignment).
- **Primary Action**: High-visibility "New Study" trigger that launches the agentic design wizard.
- **Bifurcated Workflow Paths**:
    - **Track A: Exploratory (The Discovery Lab)**: An agile, conversation-first sandbox for non-regulatory hypothesis testing.
    - **Track B: Regulatory (The Evidence Studio)**: A structured, rigorous workbench for formal protocol pre-specification and evidence generation.

#### 2. The New Study Flow (Study Design Wizard)
*Orchestrated by the **Evidence Designer**.*

The New Study Flow is the unified entry point for all research. It utilizes an agent-led session to define PICO, endpoints, and study grade.

- **Agentic Hypothesis Lab**: Real-time collaboration with the Evidence Agent to refine the research question based on existing literature and strategy gaps.
- **Study Grade Selection**: Explicit choice between **Exploratory** (Agile) and **Regulatory** (Structured) grades.
- **Feasibility Gate**: Every study must pass a real-time "Patient Count" feasibility check against proxy data before proceeding.

#### 3. The Discovery Lab (Exploratory Research)
*Environment: The New Study Flow Sandbox.*

For exploratory research, the user never leaves the Flow.
- **In-Silico Simulation**: Rapid execution of TTE models against high-speed proxy datasets.
- **Result Output**: "Research Memo" - a decision-grade summary of findings, feasibility, and potential impact.
- **Governance**: Passive background logging; no data locking required.

#### 4. The Evidence Workbench (Regulatory Studio)
*Environment: The Evidence Workbench Studio.*

For regulatory studies, the Flow promotes the user to the Workbench after the Feasibility Gate is cleared.
- **Protocol Pre-specification**: Mandatory definition of all analysis parameters (PICO, covariates, subgroup logic) before data access.
- **The Protocol Lock**: A cryptographic "Point of No Return" that locks the study design and unblinds the production RWD (Synthea/Claims) for execution.
- **Clinical Integrity Dashboard**: Real-time monitoring of THEMIS conformance and OMOP conversion fidelity.

#### 5. Research Notebook (Evidence Discovery & Synthesis)
*Orchestrated by the **Evidence Agent** (Researcher, Scribe) and **Semantic Agent** (Retrieval).*

**Purpose**: Centralized workspace for scientists to discover, ingest, review, and synthesize research evidence using the **Liquid Glass** design system.

**Key Features**:
- **Liquid Glass Interface**: High-fidelity Obsidian-inspired three-column layout with premium glassmorphism (`bg-card/40`, `backdrop-blur-sm`).
- **Discover Tab** (Hardened Ingestion):
  - **FR 0.1 Conversational Search**: Natural language queries powered by **Mastra-orchestrated** scout missions.
  - **FR 0.2 Intent Parsing**: Agentic extraction of PICO elements and study design constraints.
  - **FR 0.3 Multi-Source Integration**: Verified integration with PubMed, ClinicalTrials.gov, Cochrane Library, and Semantic Scholar.
  - **FR 0.4 Perceived Performance**: High-fidelity skeleton screens and zero-layout-shift discovery grids.
- **Collection & Ingestion**:
  - **FR 0.5 Flexible URL Ingestion**: Support any URL (DOI, PubMed links, ClinicalTrials URLs, institutional pages, arbitrary web pages) with metadata extraction
  - **FR 0.6 Source-Specific Card Formatting**: 
    - PubMed cards: Title, Authors, Year, PMID, Abstract preview, Evidence level badge
    - ClinicalTrials cards: Title, NCT#, Status, Phase, Condition, Primary Outcome, Enrollment
    - Cochrane cards: Review title, Summary, DOI, Publication date
    - URL/Document cards: Title, Domain/Filename, Content preview, Fetch/Upload date
  - **FR 0.7 Deduplication**: Automatic detection of duplicate PMIDs, NCT#s, DOIs to prevent redundant collection
  - **FR 0.8 Add-to-Notebook**: One-click collection of findings into selected notebook with dropdown notebook selection, automatic deduplication check
- **Review Tab** (Evidence Evaluation):
  - **FR 0.9 Screening Surface**: Persisted screening decisions hydrate into the review workspace and can be manually overridden with server-side persistence.
  - **FR 0.10 Native Note Taking**: Create structured notes on collected findings with markdown support, PICO element tagging, evidence level assessment
  - **FR 0.11 Evidence Annotation**: Highlight key passages, link to source citations, flag contradictions or gaps
  - **FR 0.12 Knowledge Graph Linking**: Automatically identify and link related findings across the notebook (e.g., same drug, condition, or study design)
- **Synthesize Tab** (Evidence Integration):
  - **FR 0.13 Synthesis Agent**: Right-side conversational AI assistant (powered by Evidence Agent sub-agents) for hypothesis generation, study design optimization, and evidence gap identification
  - **FR 0.14 Regulatory Evidence Summary**: Auto-generate executive summaries of collected evidence aligned to eCTD Module 2.5 (Clinical Overview) templates
  - **FR 0.15 Contradiction Detection**: Automated scanning for conflicting results across collected evidence with flagging for resolution
  - **FR 0.16 PICO Matrix**: Tabular view of all findings mapped against Population/Intervention/Comparison/Outcome criteria
- **Notebook Persistence & Sharing**:
  - **FR 0.17 Multi-Notebook Support**: Create and manage multiple research notebooks for different studies, indications, or research questions
  - **FR 0.18 Collaboration**: Share notebooks with team members with role-based access (Viewer, Editor, Curator)
  - **FR 0.19 Version History**: Track changes to notebook content with rollback capability
  - **FR 0.20 Search History**: Maintain user's search history per notebook for quick re-execution of past queries

**Technology**:
- **Search Orchestration**: `ResearchDiscoverAgent` server action leveraging `gemma4:31b` for intent parsing
- **Multi-Source APIs**: PubMed (NLM), ClinicalTrials.gov (AACT), Cochrane (scrape/API), Semantic Scholar Graph API
- **Document Processing**: Hybrid extraction (smart layout detection) + optional Claude-based PICO parsing
- **Storage**: SQLite tables for ingestion sources, segments, native notes, screening decisions, with full-text search index
- **UI**: React components with Obsidian-inspired layout, Framer Motion animations, TailwindCSS styling

**Success Metrics**:
1. **Evidence Ingestion Rate**: Number of findings collected per research session (target: 50+ unique findings per session)
2. **Search Efficiency**: Time from research question to collected evidence (target: <5 minutes for typical query)
3. **Search Accuracy**: % of returned results matching user's research intent (target: >85% relevance)
4. **Collaboration Index**: % of research notebooks with 2+ team members (target: 30%+)
5. **Evidence Reuse**: % of findings re-used across multiple studies (target: 20%+ of total findings)

---

#### 1. Cohort Simulator (Digital Twin Arm)
*Orchestrated by the **Scenario Architect** (Evidence Sub-agent).*
- **FR 1.1 Synthetic Substrate Generation**: Create high-fidelity "Digital Twin" patient cohorts from historical RWD (OMOP) to serve as counterfactual control arms.
- **FR 1.2 Counterfactual Projection**: Use generative AI to project patient outcomes under "No Treatment" vs. "Standard of Care" vs. "Intervention" scenarios.
- **FR 1.3 Trial Success Predictor**: Perform Monte Carlo simulations to predict the probability of meeting primary endpoints based on simulated cohorts.

#### 2. Submission Workspace (Regulatory Autopilot)
*Orchestrated by the **Medical Writer** and **Integrity Auditor** (Evidence Sub-agents).*
- **FR 2.1 eCTD Section Drafting**: Automatically generate initial drafts for eCTD Modules 2.5 (Clinical Overview) and 2.7 (Clinical Summary) using validated study results.
- **FR 2.2 Consistency Validator**: Cross-reference facts across CSRs, patient narratives, and summary tables to flag contradictions before submission.
- **FR 2.3 Regulatory Alignment**: Benchmark drafts against agency-specific "Style Guides" and internal tools (e.g., FDA Elsa patterns).

#### 3. Signal Watchtower (Safety Signal Hunter)
*Orchestrated by the **Safety Agent** (New).*
- **FR 3.1 Passive-to-Active Surveillance**: Transition from reactive reporting to proactive signal "hunting" by scanning FAERS, social signals, and internal EMR feeds in real-time.
- **FR 3.2 Automated Case Triage**: Summarize dense narrative reports and perform disproportionality analysis to filter noise and flag emerging risks.
- **FR 3.3 Label Impact Analysis**: Predict how a new safety signal might necessitate a Label Change or Risk Evaluation and Mitigation Strategy (REMS).

#### 5. The Safety Oracle (SAR-Safety Bridge)
*Orchestrated by the **Toxicologist** and **Molecular Analyst** (Safety Sub-agents).*
- **FR 5.1 Molecular Toxicity Prediction**: Use RDKit/Datomol featurization to analyze the molecular structure (SMILES) and predict potential off-target binding or reactive metabolite formation.
- **FR 5.2 Therapeutic Class Benchmarking**: Cross-reference the candidate molecule against the **ChEMBL** and **PubChem** databases to identify known "Black Box" warnings or Class-wide adverse events associated with similar scaffolds.
- **FR 5.3 ADR Hotspot Mapping**: Visualize the 3D molecular structure with color-coded "Toxicity Hotspots"—identifying specific functional groups or fragments contributing to simulated safety risks (e.g., hERG inhibition, hepatotoxicity).
- **FR 5.4 Pre-Clinical to Clinical Bridge**: Link predicted molecular risks to real-world patient outcomes in the Signal Watchtower, allowing scientists to see if "predicted" risks are manifesting in early-access EMR data.

#### 6. Regulatory Red Team (Adversarial Adjudication)
*Orchestrated by **The Skeptic** (Regulator Persona) and **The Advocate** (Sponsor Persona).*
- **FR 6.1 Adversarial Narrative Simulation**: Launch a "Deep Debate" mode where two agents review the drafted eCTD package. The **Skeptic** attempts to find methodological gaps (e.g., "improper handling of missing data in the primary endpoint"), while the **Advocate** defends with evidence citations.
- **FR 6.2 Evidence Fragility Score**: Calculate a quantitative "Fragility Index" for key trial results—identifying how many patient outcomes would need to shift to flip a p-value from significant to non-significant.
- **FR 6.3 Critical Gap Matrix**: Generate a prioritized table of "Regulatory Landmines"—ranked by their potential to trigger a Refusal to File (RTF) or a Complete Response Letter (CRL).
- **FR 6.4 Adjudication Report**: Auto-generate a "Pre-Submission Risk Assessment" summarize the debate, listing the top 5 questions a human regulator is likely to ask, along with recommended evidence reinforcements.

#### 7. Molecular Lead Discovery (The Molecule Lab)
*Orchestrated by the **Lead Optimizer** (New Scientist Sub-agent).*
- **FR 7.1 3D Bio-Engine Sandbox**: Advanced 3D molecular visualization using `ngl` or `3Dmol.js` for protein-ligand interactions.
    - **Visual Feedback**: Real-time rendering of SMILES strings into 3D space with surface shading (Van der Waals, Hydrophobic).
- **FR 7.2 Affinity Prediction Engine**: Simulate protein-ligand binding poses and estimate binding affinities to candidate targets using **DiffDock** and **DeepChem** frameworks.
- **FR 7.3 Synthetic Path Discovery**: Suggest optimal synthetic routes for candidate molecules, cross-referenced with internal reagent availability and cost-of-goods models.
- **FR 7.4 Automated Docking Loops**: One-click docking simulations where the agent selects a target (e.g., HER2) and attempts to "fit" the candidate molecule, returning a fitness score.

#### 8. Strategic Intelligence (Competitive Foresight)
*Orchestrated by the **Market Oracle** and **Red-Team Analyst**.*
- **FR 8.1 Live Signal Hunter**: Real-time monitoring of ClinicalTrials.gov, PubMed, and USPTO (Patents) for competitor activity.
- **FR 8.2 Scenario War-Gaming**: Agent-driven simulation of "What if Competitor X launches 6 months early?" on internal portfolio value.
- **FR 8.3 KOL Sentiment Analysis**: Passive monitoring of medical congress chatter and social signals to predict physician adoption of rival therapies.

#### 9. Regulatory Automator (The Submission Factory)
*Orchestrated by the **Medical Writer** and **Submission Architect**.*
- **FR 9.1 PICO-to-Draft Pipeline**: Automatically convert Protocol Engine outcomes (PICO definitions) into structured eCTD document drafts.
- **FR 9.2 Submission Readiness Audit**: Automated checklist pass over the evidence package to ensure all required tables, figures, and listings (TFLs) are present.
- **FR 9.3 Agency-Specific "Talk-Track"**: LLM-driven adaptation of clinical summaries to match the specific "tone" and preference of different regulatory bodies (FDA vs. EMA vs. PMDA).

---

# Module 9: Safety - MVP Pharmacovigilance Signal Detection Workspace

## 1. Module Summary

Safety is a human-in-the-loop pharmacovigilance application for post-market safety teams. The MVP helps PV scientists ingest selected safety data sources, identify candidate drug-event signals, review supporting literature, triage signals through a controlled workflow, and export reviewer-ready summaries with full traceability.

The primary interaction model is a Living Case Workflow inspired by Elicit's signed-in research flow. Each signal investigation behaves like a durable case that progresses from Discovery to Review to Report, with progressive disclosure and cognitive zoning so users see only the controls that matter for the current stage.

The MVP is intentionally narrow. It focuses on post-market signal detection and review, not end-to-end safety operations.

## 2. Problem Statement

Current pharmacovigilance workflows are slow, fragmented, and review-heavy:

- Signal detection often lags meaningful exposure by weeks or months because source systems are reviewed on separate cadences.
- Analysts spend large amounts of time compiling tables, literature summaries, and evidence packets instead of interpreting risk.
- Safety evidence is split across spontaneous reporting systems, literature, and internal tracking tools.
- Review teams need auditable AI assistance, but cannot delegate decision authority to the model.

The product opportunity is to reduce time-to-triage for post-market signals while preserving expert review, auditability, and regulatory defensibility.

## 3. Product Goals

### Goals

- Reduce time from data refresh to candidate signal review.
- Centralize signal evidence from FAERS, literature, and one optional internal source in a single reviewer workflow.
- Produce AI-assisted signal summaries that are fully traceable to source evidence.
- Enforce human review before any signal is closed, confirmed, or escalated.
- Provide a deployment path suitable for regulated enterprise customers.
- Reduce cognitive switching by keeping start, synthesis, and report assembly inside one living case instead of scattering work across unrelated dashboards.

### Non-Goals for v1

- Full PSUR, PBRER, DSUR, or regulatory submission authoring.
- Pre-market or clinical trial safety workflows.
- System-of-record ownership for ICSRs or case processing.
- Autonomous causality assessment or autonomous regulatory action drafting.
- Social media surveillance.
- Federated EHR or claims analytics.
- Broad multi-source integrations beyond the explicitly approved v1 sources.

## 4. MVP Scope

### In Scope for v1

- FAERS ingestion and versioned refresh tracking, including selection of fit-for-purpose data from the agentic data marketplace into a governed sandbox.
- PubMed and PubMed Central literature monitoring for configured products and events.
- Candidate signal generation using configurable disproportionality thresholds.
- A signal review workspace with evidence, notes, assignments, and workflow state.
- AI-assisted literature extraction and signal summary drafting.
- Role-based access, audit trail, and export of reviewer-ready summaries.
- Optional read-only import from one internal customer-provided dataset if available during pilot.

### Out of Scope for v1

- VigiBase, EudraVigilance, Sentinel, DARWIN EU, or OMOP federated analytics.
- Risk management plan authoring, REMS workflows, or submission package generation.
- Real-time streaming ingestion.
- Multi-tenant marketplace or regulator-specific workflows.
- Electronic signatures intended to replace validated enterprise signing systems.

### Future Phases

- Additional post-market sources such as VigiBase and EudraVigilance.
- Internal safety system integrations such as Veeva Vault or Oracle Argus.
- Expanded reporting support for periodic aggregate reports.
- Advanced observational analytics and cohort-based validation.

## 5. Product Assumptions

- Target customers are pharma pharmacovigilance teams managing post-market safety review.
- Customers accept AI-generated drafts only when every output is linked to source evidence and remains subject to human review.
- Initial pilots can start with public or already licensed data sources without blocking on net-new regulatory agreements.
- Customers already have standard operating procedures for signal review and escalation.
- The MVP can coexist with existing safety systems rather than replacing them.

## 6. Users and Jobs To Be Done

### Primary Users

- PV Scientist / Signal Manager
- Medical Safety Reviewer

### Secondary Users

- PV Operations Lead
- Regulatory Affairs Reviewer
- IT / Data Integration Lead

### Core Jobs To Be Done

- Detect candidate signals from refreshed safety data without manually assembling first-pass tables.
- Start a new safety investigation or resume an in-progress one without rebuilding context.
- Review evidence for a drug-event pair in one place.
- Understand what the AI summarized and exactly which source records support it.
- Route a signal to review, confirmation, monitoring, or closure with an auditable decision trail.
- Export a reviewer-ready summary for downstream reporting or governance workflows.

## 6.1 Interaction Model: Living Case Workflow

Safety investigations shall be organized as living cases with three explicit stages:

- Discovery: a compact launchpad for starting or resuming work, choosing the workflow, and opening recent cases.
- Review: a synthesis-first evidence workspace where AI summaries, citations, source inspection, screening, extraction, and reviewer decisions coexist.
- Report: a structured dossier or notebook surface where the current case is converted into a reviewer-ready narrative with traceable evidence.

Each stage must use cognitive zoning. Discovery should privilege initiation and recovery. Review should privilege interpretation and evidence inspection. Report should privilege narrative assembly, provenance, and sharing. Information and controls should become more detailed only when the user advances the case or opens contextual panels.

## 7. Core User Workflows

### Workflow 1: Configure Monitoring

1. An admin or PV lead configures the product, monitored products, monitored events, refresh cadence, and alert thresholds.
2. The system validates data source connectivity and stores the configuration with version history.
3. The system schedules refresh jobs and exposes job status to authorized users.

### Workflow 2: Generate Candidate Signals

1. A scheduled or manual refresh ingests new FAERS data.
2. The system computes disproportionality metrics for configured drug-event combinations.
3. The system creates candidate signals when thresholds are met and links them to the specific data refresh version.
4. The system notifies assigned reviewers that new candidate signals are ready.

### Workflow 3: Launch or Resume a Living Case

1. A reviewer lands on Discovery after sign-in and sees a compact launchpad organized around workflows, tools, and recent cases.
2. The reviewer either starts a new investigation from a lightweight composer or reopens an existing living case from recents.
3. The system preserves the case identity, active signal context, and last meaningful stage so work can resume without rebuilding orientation.

### Workflow 4: Review Signal Evidence

1. The reviewer enters the Review stage of a living case.
2. The workspace leads with synthesis and decision support while keeping citations, source panels, literature screening, extraction, and prior notes adjacent to the active synthesis block.
3. The reviewer inspects evidence, accepts or rejects literature support, requests more review, confirms the signal for escalation, places it in monitor state, or closes it.
4. The system records every decision, rationale, and supporting evidence reference in the audit trail.

### Workflow 5: Assemble the Reviewer Report

1. The reviewer advances the living case into the Report stage once enough evidence has been reviewed.
2. The system renders a structured report surface with visible upstream evidence workflow steps, a narrative spine, citations, and current reviewer rationale.
3. The reviewer edits or approves the narrative, verifies provenance, and exports or shares the case for downstream review.

## 8. Functional Requirements

### 8.1 Data Ingestion

- FR-01: The system shall ingest FAERS data on a scheduled and on-demand basis.
- FR-02: The system shall version each completed import and preserve the source period, import timestamp, and import status.
- FR-03: The system shall reject incomplete or invalid imports with a visible error status and operator-readable reason.
- FR-04: The system shall support PubMed and PubMed Central monitoring for configured product and event queries.
- FR-05: The system shall support one optional read-only internal data import format defined during pilot onboarding.

### 8.2 Candidate Signal Generation

- FR-06: The system shall compute configurable disproportionality metrics for configured drug-event combinations.
- FR-07: The system shall allow authorized users to define threshold rules used to create candidate signals.
- FR-08: The system shall create a new signal record only when a threshold rule is satisfied and link that record to the source data version.
- FR-09: The system shall prevent duplicate open signal records for the same configured product and event pair unless a user explicitly reopens or creates a new review cycle.

### 8.3 Living Case Workspace

- FR-10: The system shall provide a stage-based Safety workspace organized as a Living Case Workflow with `Discovery`, `Review`, and `Report` modes.
- FR-11: The system shall default to the Discovery stage for net-new sessions and shall reopen an existing case at its last meaningful stage when accessed from recents, alerts, or deep links.
- FR-12: The system shall support the workflow states `candidate`, `in_review`, `monitor`, `confirmed`, and `closed` within the living case lifecycle.
- FR-13: The system shall require a named user and rationale when a signal moves to `monitor`, `confirmed`, or `closed`.
- FR-14: The system shall allow reviewers to assign or reassign signal records and preserve the active case identity, signal context, and stage transitions as immutable audit events.
- FR-15: The system shall use progressive disclosure so Discovery emphasizes start and resume actions, Review emphasizes synthesis and evidence inspection, and Report emphasizes narrative assembly, provenance, sharing, and export.

### 8.4 AI-Assisted Evidence Summaries

- FR-16: The system shall generate AI-assisted literature extractions with structured fields including citation, study type, population, outcome, and conclusion when source text is available.
- FR-17: The system shall generate a draft signal summary that clearly distinguishes machine-generated text from reviewer-authored text and keeps the agent in suggest-only mode.
- FR-18: The system shall show the source citations and evidence references used to produce each AI-generated summary and reporting narrative.
- FR-19: The system shall not allow AI-generated content to finalize a signal state transition without explicit human action.

### 8.5 Search, Alerts, and Exports

- FR-20: The system shall provide filtering and search by product, event term, status, assignee, source period, and living case stage.
- FR-21: The system shall notify assigned reviewers when new candidate signals are created or when a monitored signal materially changes according to configured rules.
- FR-22: The system shall export a reviewer-ready summary in PDF or DOCX format.
- FR-23: The export shall include source version, key metrics, selected literature citations, signal status, reviewer rationale, and export timestamp.

### 8.6 Administration and Access Control

- FR-24: The system shall support role-based access control for at least `pv_admin`, `pv_reviewer`, and `pv_read_only` roles.
- FR-25: The system shall provide configuration screens for monitored products, event terms, thresholds, refresh cadence, and access control.
- FR-26: The system shall record configuration changes in an audit log and keep AI-originated events separate from the reviewer timeline.

## 9. Non-Functional and Compliance Requirements

- NFR-01: Every AI-generated output must be traceable to the underlying source records or citations used to create it.
- NFR-02: The system must preserve a complete audit trail for imports, configuration changes, workflow transitions, exports, and reviewer edits.
- NFR-03: The system must enforce authenticated access and role-based authorization.
- NFR-04: The system must support deployment patterns appropriate for enterprise security review, including cloud-hosted or customer-managed environments.
- NFR-05: The system must support data retention and deletion policies configurable per customer policy.
- NFR-06: The system must clearly identify AI-generated content in the user interface and exported artifacts.
- NFR-07: The system must provide operational logs sufficient to investigate failed imports, failed extractions, and missing citations.
- NFR-08: The system should make newly completed imports available for review within a pilot-agreed service window.
- NFR-09: The product must be designed so validation for 21 CFR Part 11, GVP expectations, and applicable privacy controls can be documented as an implementation workstream.

## 10. v1 Data Sources

| Source | Type | v1 Status | Notes |
| --- | --- | --- | --- |
| FAERS | Spontaneous safety reports | Required | Primary candidate signal source |
| PubMed / PMC | Literature | Required | Used for monitoring and evidence linking |
| Internal customer dataset | Internal safety context | Optional | Read-only import defined during pilot |

Deferred data sources: VigiBase, EudraVigilance, OMOP-based EHR or claims data, ClinicalTrials.gov, and social media sources.

## 11. UX Requirements

- UX-01: The primary signal workspace must implement a Living Case Workflow with distinct `Discovery`, `Review`, and `Report` stages rather than a flat dashboard or unrelated tool surfaces.
- UX-02: Discovery must behave like a launchpad for starting and resuming work, using a lightweight composer, clear workflow choices, and recent cases as first-class entry points.
- UX-03: Review must be synthesis-first, with citations, evidence drawers, literature screening, extraction, and reviewer notes adjacent to the active synthesis block.
- UX-04: Report must behave like a structured dossier or notebook, with visible upstream evidence workflow steps, stable section navigation, and localized share or export actions.
- UX-05: The interface must use progressive disclosure and cognitive zoning so each stage emphasizes the decisions relevant to that stage and defers secondary controls until the user requests them.
- UX-06: Users must be able to distinguish machine-generated content from source evidence and reviewer notes at a glance.
- UX-07: A persistent case context layer must keep the active signal, workflow state, and current case summary visible as users move between stages.
- UX-08: Status, assignee, and next action must remain visible during review and report preparation.
- UX-09: Search and filtering must support the daily queue-review workflow while preserving the user's place in the current living case.
- UX-10: Human audit history must remain readable while AI activity is visible only in a separate admin-facing audit surface.

## 12. Success Metrics and Launch Criteria

### Pilot Success Metrics

- Time from completed import to candidate signal queue reduced by at least 50% versus current pilot workflow.
- Reviewer preparation time per signal reduced by at least 30% versus baseline.
- At least 95% of AI-generated summaries include usable source citations.
- 100% of state transitions and exports are captured in the audit trail.

### Launch Gates

- FAERS import jobs complete reliably across repeated test runs.
- Literature monitoring returns structured evidence linked to citations.
- Reviewers can complete the full workflow from candidate to closed or confirmed.
- Export artifacts contain the required evidence and audit metadata.
- Security, auditability, and deployment approach are accepted for pilot use by the initial customer.

## 13. Roadmap

### Phase 0: Pilot Readiness

- Finalize pilot customer, monitored products, event configuration, and approved data sources.
- Define optional internal import format.
- Confirm deployment and security review path.

### Phase 1: MVP Build

- FAERS ingestion and versioning.
- Candidate signal generation with configurable thresholds.
- Signal review workspace and workflow states.
- Literature monitoring and structured extraction.
- Audit trail and reviewer exports.

### Phase 2: Workflow Hardening

- Improved notifications, queue management, and review productivity features.
- Enterprise identity integration and tighter access controls.
- Additional export formats and report-ready evidence blocks.

### Phase 3: Expansion

- Additional post-market data sources.
- Internal safety system integrations.
- Broader reporting support and advanced analytics.

## 14. Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| AI summary includes unsupported claims | Medium | High | Require citations, show source evidence, and keep human approval mandatory |
| FAERS-only MVP misses customer-required sources | High | High | Validate source expectations during pilot selection and phase additional integrations deliberately |
| Literature extraction quality is inconsistent | Medium | Medium | Keep reviewer acceptance step and track extraction precision during pilot |
| Customers expect system-of-record behavior | Medium | High | State system boundary clearly and position product as a review workspace, not case master |
| Compliance expectations are interpreted as already validated | Medium | High | Treat compliance as explicit product requirements plus validation workstreams, not as a finished claim |

## 15. Dependencies

- Access to FAERS ingestion source and agreed refresh process.
- Access to PubMed and PMC retrieval endpoints.
- Initial monitored product and event taxonomy.
- Pilot customer agreement on reviewer roles, workflow states, and export format.
- Security and deployment review for the pilot environment.
- Optional internal dataset definition if customer-specific import is included.

## 16. Competitive Landscape and Product Positioning

Recent competitor research suggests the market is already crowded with broad pharmacovigilance suites, but there is still room for a sharper product position.

### Observed Market Pattern

- Veeva Safety positions around global adverse event management, case processing, submissions, and unified safety operations.
- Veeva Safety Signal positions around multi-source signal detection, configurable workflows, alerts, and traceability from signal to source.
- ArisGlobal positions around agentic AI across the PV lifecycle, with emphasis on accelerated time-to-insight, human-in-the-loop decision support, auditability, and rapid deployment.

### Positioning Implications for Safety

- Safety should not position itself as a full safety system-of-record replacement in v1.
- Safety should differentiate as an AI-native signal review workspace layered on top of existing PV operations.
- The first product narrative should focus on reviewer productivity, evidence synthesis, and transparent decision support rather than end-to-end safety operations.
- Integration-readiness matters because incumbent suites already emphasize unified workflows and enterprise oversight.

### Product Differentiation Principles

- Faster time-to-insight for signal reviewers, especially between refresh completion and first-pass triage.
- Clear separation between AI assistance and human decision authority.
- Evidence-linked summaries with visible citations and source provenance.
- Deployment and adoption path that does not require replacing incumbent Argus, Veeva, or ArisGlobal installations.
- Strong reviewer UX for queue management, evidence inspection, and exportable summaries.

### Competitor-Informed Expansion Areas

- Add a clearer pilot buyer narrative: PV leadership seeking faster signal review without replacing existing systems.
- Treat coexistence with incumbent safety platforms as a product requirement, not just a future integration idea.
- Prioritize configurable workflows, queueing, and reviewer assignment because these are baseline expectations in the category.
- Keep auditability, traceability, and inspection readiness framed as explicit requirements and validation workstreams.
