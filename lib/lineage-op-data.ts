export type LineageActionType = "Impact Scan" | "Automated RCA" | "Risk Propagation" | "Schema Mapping"
export type LineageSeverity = "Low" | "Moderate" | "High" | "Critical"

export interface AgenticLineageEvent {
    id: string
    title: string
    actionType: LineageActionType
    targetAsset: string
    timestamp: string
    severity: LineageSeverity
    description: string
    automatedResolution: boolean
    affectedDownstreamNodes: number
    requiresHumanOverride?: boolean
    suggestedOverrideAction?: string
}

export const MOCK_LINEAGE_EVENTS: AgenticLineageEvent[] = [
    {
        id: "LIN-8492",
        title: "Table Drop Prevented",
        actionType: "Impact Scan",
        targetAsset: "gold.sales_transactions_eu",
        timestamp: "10 mins ago",
        severity: "Critical",
        description: "Sentinel Agent intercepted a DROP TABLE execution. Impact scan detected 4 critical BI dashboards and 1 ML pipeline downstream.",
        automatedResolution: true,
        affectedDownstreamNodes: 5,
        requiresHumanOverride: false
    },
    {
        id: "LIN-8493",
        title: "PII Propagation Blocked",
        actionType: "Risk Propagation",
        targetAsset: "silver.customer_profiles",
        timestamp: "45 mins ago",
        severity: "High",
        description: "Unmasked Social Security Numbers detected flowing into the silver tier. Propagation halted to 12 downstream consumer endpoints.",
        automatedResolution: true,
        affectedDownstreamNodes: 12,
        requiresHumanOverride: false
    },
    {
        id: "LIN-8494",
        title: "Delayed Upstream Pipeline",
        actionType: "Automated RCA",
        targetAsset: "bronze.erp_inventory_raw",
        timestamp: "2 hours ago",
        severity: "Moderate",
        description: "Data freshness SLA breached. Automated RCA traced the root cause back 4 hops to a delayed CRON trigger in the SAP replication agent.",
        automatedResolution: false,
        affectedDownstreamNodes: 3,
        requiresHumanOverride: true,
        suggestedOverrideAction: "Force Pipeline Resume"
    },
    {
        id: "LIN-8495",
        title: "Column Type Cast Anomaly",
        actionType: "Schema Mapping",
        targetAsset: "silver.marketing_spend",
        timestamp: "6 hours ago",
        severity: "Low",
        description: "Agent successfully mapped 'cost_usd' STRING type to DECIMAL across 8 derived datasets autonomously.",
        automatedResolution: true,
        affectedDownstreamNodes: 8,
        requiresHumanOverride: false
    },
    {
        id: "LIN-8496",
        title: "Ghost Dataset Detected",
        actionType: "Impact Scan",
        targetAsset: "dev_sandbox.temp_reporting_v2",
        timestamp: "1 day ago",
        severity: "Low",
        description: "Identified a stale dataset untouched for 90 days with 0 active downstream consumers. Flagged for automated archival.",
        automatedResolution: false,
        affectedDownstreamNodes: 0,
        requiresHumanOverride: true,
        suggestedOverrideAction: "Approve Archival"
    }
]
