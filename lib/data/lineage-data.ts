/* ─── Lineage Module Mock Data ─── */

export type ChainStatus = "healthy" | "drift" | "broken"
export type EventSeverity = "critical" | "high" | "medium"
export type EventStatus = "action-required" | "investigating" | "mitigated"
export type NodeType = "source" | "transform" | "consume" | "model"

export interface LineageChain {
    id: string
    source: string
    transform: string
    target: string
    status: ChainStatus
    depth: number
    lastScan: string
    dependents: number
}

export interface ImpactEvent {
    id: string
    event: string
    source: string
    affectedAssets: number
    affectedModels: number
    severity: EventSeverity
    timestamp: string
    status: EventStatus
}

export interface DagNode {
    id: string
    label: string
    type: NodeType
    x: number
    y: number
}

// Added for LineageGrid
export interface AgenticLineageEvent {
    id: string;
    title: string;
    timestamp: string;
    targetAsset: string;
    actionType: "Impact Scan" | "Automated RCA" | "Risk Propagation" | "Connectivity Loss";
    severity: "Critical" | "High" | "Moderate" | "Low";
    automatedResolution: boolean;
    affectedDownstreamNodes: number;
    description: string;
    requiresHumanOverride: boolean;
    suggestedOverrideAction?: string;
}

export const LINEAGE_CHAINS: LineageChain[] = [
    {
        id: "LIN-001",
        source: "EMR Patient Feed (Epic)",
        transform: "Clinical ETL Pipeline",
        target: "Oncology EHR Gold v3",
        status: "healthy",
        depth: 4,
        lastScan: "2 min ago",
        dependents: 12,
    },
    {
        id: "LIN-002",
        source: "Claims Clearinghouse (IQVIA)",
        transform: "Claims Normalizer",
        target: "Claims Analysis - Global",
        status: "drift",
        depth: 3,
        lastScan: "18 min ago",
        dependents: 8,
    }
];

export const IMPACT_EVENTS: ImpactEvent[] = [
    {
        id: "IMP-101",
        event: "Schema change detected in EMR Patient Feed",
        source: "Epic EHR v24.2 upgrade",
        affectedAssets: 12,
        affectedModels: 3,
        severity: "high",
        timestamp: "12 min ago",
        status: "investigating",
    }
];

export const DAG_NODES: DagNode[] = [
    { id: "src-1", label: "Epic EHR", type: "source", x: 0, y: 0 },
    { id: "tfm-1", label: "Clinical ETL", type: "transform", x: 1, y: 0 },
    { id: "out-1", label: "Oncology Gold", type: "consume", x: 2, y: 0 }
];

export interface BlastRadiusScenario {
    sourceNodeId: string
    affectedNodes: string[]
    impactMetrics: {
        financialRisk: string
        modelsOffline: number
        policiesViolated: number
        downtimeEst: string
    }
    summary: string
}

export const BLAST_RADIUS_SCENARIOS: Record<string, BlastRadiusScenario> = {
    "src-1": {
        sourceNodeId: "src-1",
        affectedNodes: ["src-1", "tfm-1", "out-1", "mod-1"],
        impactMetrics: {
            financialRisk: "$1.2M",
            modelsOffline: 1,
            policiesViolated: 3,
            downtimeEst: "4-6 Hours"
        },
        summary: "An upstream schema change in Epic EHR will break the Clinical ETL pipeline."
    }
};

export const MOCK_LINEAGE_EVENTS: AgenticLineageEvent[] = [
    {
        id: "ALE-771",
        title: "Upstream Schema Drift Detected",
        timestamp: "4 mins ago",
        targetAsset: "Oncology_Trial_Feed_v4",
        actionType: "Impact Scan",
        severity: "High",
        automatedResolution: true,
        affectedDownstreamNodes: 4,
        description: "Watchman agent detected a change in the 'patient_id' column type (string -> number). Initiated impact assessment across the clinical data mesh.",
        requiresHumanOverride: false
    },
    {
        id: "ALE-772",
        title: "Systemic ROI Risk Propagation",
        timestamp: "12 mins ago",
        targetAsset: "HCP_Marketing_ROI_v2",
        actionType: "Risk Propagation",
        severity: "Critical",
        automatedResolution: false,
        affectedDownstreamNodes: 18,
        description: "Connectivity loss in upstream Snowflake billing table has compromised the Marketing ROI dataset. Sentinel agent has flagged this as a high-risk systemic event.",
        requiresHumanOverride: true,
        suggestedOverrideAction: "Acknowledge Exception"
    },
    {
        id: "ALE-773",
        title: "Automated Root Cause Resolved",
        timestamp: "1h ago",
        targetAsset: "Claims_Analysis_Global",
        actionType: "Automated RCA",
        severity: "Moderate",
        automatedResolution: true,
        affectedDownstreamNodes: 0,
        description: "Transient timeout in ETL pipeline (Job #892). Sentinel agent automatically triggered a restart and verified data integrity across downstream consumers.",
        requiresHumanOverride: false
    }
];
