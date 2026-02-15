# PRD: Agentic DQM Module (New)
## "Quality is Relative" - Advanced Governance Layer

### 1. Module Overview
**Agentic DQM** is a new, standalone module designed for the **Management User** persona. Unlike the operational "Quality Center" which focuses on technical health (schema, freshness, volume), Agentic DQM focuses on **Semantic Suitability** and **Fit-for-Purpose** assessment.

It operates *alongside* the existing Quality Center, consuming its metadata but applying a higher order of reasoning.

#### Core Philosophy
Traditional DQM (Quality Center) assumes data is binary: "good" or "bad."
Agentic DQM assumes data is "fit" or "unfit" depending on the consumer's intent.

-   **Quality Center (Operational)**: Is the data compliant with schema and non-null constraints?
-   **Agentic DQM (Strategic)**: Is the data fit for the specific business use case (e.g., demographic analysis vs. financial reporting)?

### 2. The Agent Roster (The "Quality Squad")
Four specialized agents drive this lifecycle, moving beyond simple rule execution to semantic understanding and negotiation.

#### A. The Sentinel (Ingestion & Technical Hygiene)
*The Guard at the Gate.*
-   **Role**: Stationed at the entry point (Data Lake/Warehouse).
-   **Responsibility**: Advanced profiling (semantics, anomalies) and sensitive data detection (**PHI**/PII).
-   **Behavior**:
    -   **Refusal**: Blocks "toxic" data that violates hard constraints.
    -   **Quarantine**: Allows "messy" data into a staging zone for further analysis/remediation.
-   **Tooling**: Great Expectations, dbt tests, **PHI/PII scanners**.

#### B. The Semantic Architect (Context & Lineage)
*The Bridge to Meaning.*
-   **Role**: Connects technical metadata to business concepts.
-   **Responsibility**:
    -   Reads the business glossary.
    -   Maps technical columns to business entities.
    -   Maintains a Knowledge Graph of data relationships.
-   **Differentiation**: Understands that "Customer LTV" is a composite metric derived from specific tables and transformations.

#### C. The Use-Case Auditor (Fit-for-Purpose Assessment)
*The Judge.*
-   **Role**: Evaluates data against specific consumer intents.
-   **Responsibility**: Accepts a user prompt (e.g., "training a churn model") and assesses suitability.
-   **Logic Checks**:
    -   **Timeliness**: Is data recent enough for the specific prediction window?
    -   **Bias**: Is representation balanced for the target demographic?
    -   **Stability**: Have business definitions (e.g., "churn") changed recently?
-   **Verdict**: Declares data "Fit", "Unfit", or "Conditional".

#### D. The Insight Broker (Human-AI Interface)
*The Translator.*
-   **Role**: The interface for the business user.
-   **Responsibility**: Translates technical error logs into business confidence scores.
-   **Behavior**:
    -   **Confidence Scorecard**: "Confidence is Medium (70%) because exchange rate data is 24 hours old."
    -   **Selection Assistant**: Chat interface to guide users to the right dataset (e.g., "ERP_Sales_Raw" vs "Marketing_View_Clean").

### 3. The Workflow: From Ingestion to Insight

#### Step 1: Ingestion & Profiling (The Sentinel)
-   **Trigger**: New Point-of-Sale data batch.
-   **Observation**: "Transaction IDs unique. 5% 'Store_Location' empty."
-   **Action**: Flag data, allow proceed to raw layer.

#### Step 2: Contextualization (The Semantic Architect)
-   **Action**: Analyzes metadata.
-   **Observation**: "'Store_Location' maps to 'Geographic Segmentation' entity."
-   **Result**: Links dataset to "Regional Marketing" use cases in the catalog.

#### Step 3: The "Fit-for-Purpose" Trigger (The Use-Case Auditor)
-   **Trigger**: Data Scientist selects dataset for "Hyper-local Marketing" model.
-   **Analysis**: "5% missing locations is acceptable for global reporting, but CRITICAL FAILURE for hyper-local targeting."
-   **Verdict**: Unfit for Purpose.

#### Step 4: Remediation & Negotiation (Auditor <-> Sentinel)
-   **Auditor**: "Can we impute missing locations via IP Address?"
-   **Sentinel**: "Yes, reverse-IP lookup script available. Confidence: High."
-   **Result**: Autonomous patching for *this specific view* (raw data unchanged).

#### Step 5: Value Creation & Trust (The Insight Broker)
-   **Message**: "Dataset recommended for your model. Technical Quality: 95/100. Fit-for-Purpose: 90/100 (Imputed). Risk: Low."

### 4. User Interaction: The Selection Assistant
The Insight Broker provides a conversational interface to guide asset selection.

**Example Dialogue**:
-   **User**: "I need data to analyze Q3 sales trends."
-   **Broker**: "I have three datasets. Which fits your need?
    1.  **ERP_Sales_Raw**: Accurate, excludes returns. Best for Finance.
    2.  **Web_Analytics_Live**: Real-time, includes bot traffic. Best for Trend Spotting.
    3.  **Marketing_View_Clean**: Aggregated by region. Best for Strategy.
    -   **Recommendation**: Use ERP_Sales_Raw for financial precision."
