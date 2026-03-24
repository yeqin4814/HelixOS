export type IncidentSeverity = "Sev1" | "Sev2" | "Sev3" | "Info"
export type IncidentStatus = "Open" | "Acknowledged" | "Resolved"
export type AgentSource = "Watchman" | "Sentinel" | "Auditor" | "Broker"

export interface TriageIncident {
    id: string
    title: string
    description: string
    severity: IncidentSeverity
    status: IncidentStatus
    source: AgentSource
    timestamp: string
    impactedAssetId: string
    impactedAssetName: string
    metricName: string
    metricValue: string
    metricThreshold: string
    lineageNodeId?: string
}

export const MOCK_INCIDENTS: TriageIncident[] = [
    {
        id: "INC-2026-001",
        title: "Sudden Volume Drop Detected",
        description: "The daily batch ingestion for the Global Sales Dashboard fell below the expected 30-day moving average.",
        severity: "Sev1",
        status: "Open",
        source: "Watchman",
        timestamp: "5 mins ago",
        impactedAssetId: "asset-192",
        impactedAssetName: "Global Sales Aggregation",
        metricName: "Row Count",
        metricValue: "450,210",
        metricThreshold: "> 1,200,000",
        lineageNodeId: "node-sales-raw"
    },
    {
        id: "INC-2026-002",
        title: "Potential PII Exposure (Schema Drift)",
        description: "A new column 'patient_social_security' was detected in the raw clinical trials feed without proper masking tags.",
        severity: "Sev1",
        status: "Open",
        source: "Sentinel",
        timestamp: "12 mins ago",
        impactedAssetId: "asset-405",
        impactedAssetName: "Raw Clinical Feed (T45)",
        metricName: "Schema Enforcement",
        metricValue: "Failed (1 New Column)",
        metricThreshold: "Rigid Mode",
        lineageNodeId: "node-clinical-raw"
    },
    {
        id: "INC-2026-003",
        title: "Freshness SLA Danger",
        description: "The upstream CRM data has not refreshed in 4 hours. The downstream executive dashboard SLA is at risk.",
        severity: "Sev2",
        status: "Acknowledged",
        source: "Auditor",
        timestamp: "45 mins ago",
        impactedAssetId: "asset-99",
        impactedAssetName: "CRM Sync Job",
        metricName: "Time since last sync",
        metricValue: "4h 12m",
        metricThreshold: "< 2h 0m",
        lineageNodeId: "node-crm-sync"
    },
    {
        id: "INC-2026-004",
        title: "Broker Access Escalation",
        description: "User requested raw financial data (Tier 1 Sensitive). Broker Agent autoimmune policy forces human review.",
        severity: "Sev3",
        status: "Open",
        source: "Broker",
        timestamp: "2 hours ago",
        impactedAssetId: "asset-12",
        impactedAssetName: "Q3 Financials (Raw)",
        metricName: "Approval Confidence",
        metricValue: "45%",
        metricThreshold: "> 90% for Auto-Approve"
    },
    {
        id: "INC-2026-005",
        title: "High Null Concentration",
        description: "Null values in 'zip_code' column exceeded 15% in the latest marketing append.",
        severity: "Sev2",
        status: "Resolved",
        source: "Watchman",
        timestamp: "1 day ago",
        impactedAssetId: "asset-801",
        impactedAssetName: "Marketing Demographics",
        metricName: "Null Percentage",
        metricValue: "18.5%",
        metricThreshold: "< 5%"
    }
]
