# PRD: Helix OS - Unified CDO Operating System

## 1. Vision & Strategy
A holistic, persona-based "Operating System" for CDO teams in pharmaceutical companies to manage the lifecycle, quality, and governance of critical data assets (EHR, Claims, Clinical Trials, CRM). Helix OS follows a **"Signal" Architecture**—prioritizing high-density executive signals and automated verification loops.

## 2. Personas & Experience
- **Management Team (Ops Mode)**: 
  - Goal: Program health and risk oversight.
  - UI: High-contrast "Modern Data Command" aesthetic with staggered cascades and glowing indicators.
- **Business User (Discovery Mode)**: 
  - Goal: Discover and request access to data assets.
  - UI: **Novartis Blue (#006A9E)** branded sidebar for a distinct "Product Lab" feel.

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

### C. AI Agent Control (Mission Control)
- **Agent Oversight**: Real-time status and cost monitoring for the Governance Copilot and Quality Agents.
- **Mission Queue**: Transparent visibility into automated background governance tasks.

### D. Quality Center
- **Continuous Monitoring & Observability** (Sub-page): 
  - Automated monitoring of pipelines and CDEs.
  - Real-time SLA Tracking (e.g., Clinical trial ingestion lag).
  - Drift Detection for sudden data pattern shifts.
- **Automated Data Quality Management** (Sub-page):
  - Validation & Standardization Engine.
  - "Trust Score" Dashboard with "Certified" asset indicators.

## 4. Operational Effectiveness & Automation
- **Automated Data Cleansing**: Rule-based correction of common errors (e.g., address standardization).
- **Self-Healing Pipelines**: Automated scripts to restart failed jobs or reprocessing queues.

## 5. Non-Functional Requirements (Life Sciences Specific)
- **Compliance & Auditability**: Full audit log for FDA 21 CFR Part 11 and GDPR support.
- **Security**: IAM integration for PHI access control during remediation.
- **Scalability**: Support for doubling data volumes, genomic data, and real-time IoT streams.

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
