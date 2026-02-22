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
    },
    {
        id: "LIN-003",
        source: "Lab Systems (HL7 v2)",
        transform: "HL7 → FHIR Converter",
        target: "Clinical Trial Recruitment Master",
        status: "healthy",
        depth: 5,
        lastScan: "5 min ago",
        dependents: 6,
    },
    {
        id: "LIN-004",
        source: "CRM Export (Veeva)",
        transform: "HCP Dedup & Enrichment",
        target: "HCP Universe 360",
        status: "broken",
        depth: 3,
        lastScan: "1 hr ago",
        dependents: 15,
    },
]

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
    },
    {
        id: "IMP-102",
        event: "Vendor feed interruption — Claims Clearinghouse",
        source: "IQVIA scheduled maintenance",
        affectedAssets: 8,
        affectedModels: 2,
        severity: "medium",
        timestamp: "45 min ago",
        status: "mitigated",
    },
    {
        id: "IMP-103",
        event: "Column deprecation in CRM Export",
        source: "Veeva CRM v38 migration",
        affectedAssets: 15,
        affectedModels: 4,
        severity: "critical",
        timestamp: "2 hr ago",
        status: "action-required",
    },
]

export const DAG_NODES: DagNode[] = [
    { id: "src-1", label: "Epic EHR", type: "source", x: 0, y: 0 },
    { id: "src-2", label: "IQVIA Claims", type: "source", x: 0, y: 1 },
    { id: "src-3", label: "Veeva CRM", type: "source", x: 0, y: 2 },
    { id: "tfm-1", label: "Clinical ETL", type: "transform", x: 1, y: 0 },
    { id: "tfm-2", label: "Claims Normalizer", type: "transform", x: 1, y: 1 },
    { id: "tfm-3", label: "HCP Enrichment", type: "transform", x: 1, y: 2 },
    { id: "out-1", label: "Oncology Gold", type: "consume", x: 2, y: 0 },
    { id: "out-2", label: "Claims Global", type: "consume", x: 2, y: 1 },
    { id: "out-3", label: "HCP Universe", type: "consume", x: 2, y: 2 },
    { id: "mod-1", label: "AI-001 Recruit", type: "model", x: 3, y: 0 },
    { id: "mod-2", label: "AI-007 DMPK", type: "model", x: 3, y: 1 },
]

export const CROSS_MODULE_LINKS = [
    { label: "3 assets flagged in Quality Center", module: "Quality", color: "text-emerald-600" },
    { label: "2 policies affected by schema drift", module: "Policy", color: "text-amber-600" },
    { label: "4 AI models pending retraining", module: "Registry", color: "text-blue-600" },
]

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
    "src-1": { // Epic EHR
        sourceNodeId: "src-1",
        affectedNodes: ["src-1", "tfm-1", "out-1", "mod-1"],
        impactMetrics: {
            financialRisk: "$1.2M",
            modelsOffline: 1,
            policiesViolated: 3,
            downtimeEst: "4-6 Hours"
        },
        summary: "An upstream schema change in Epic EHR will break the Clinical ETL pipeline, halting data flow to the Oncology Gold asset and taking the AI-001 Recruit model offline."
    },
    "src-2": { // IQVIA Claims
        sourceNodeId: "src-2",
        affectedNodes: ["src-2", "tfm-2", "out-2", "mod-2"],
        impactMetrics: {
            financialRisk: "$850K",
            modelsOffline: 1,
            policiesViolated: 1,
            downtimeEst: "12-24 Hours"
        },
        summary: "Vendor schema drift from IQVIA Claims will corrupt the Claims Normalizer. Out-of-bounds values will propagate to the Claims Global dataset, skewing the AI-007 DMPK predictions."
    },
    "src-3": { // Veeva CRM
        sourceNodeId: "src-3",
        affectedNodes: ["src-3", "tfm-3", "out-3"],
        impactMetrics: {
            financialRisk: "$400K",
            modelsOffline: 0,
            policiesViolated: 2,
            downtimeEst: "2 Hours"
        },
        summary: "A column deprecation in the Veeva CRM feed will sever the HCP Enrichment process. The HCP Universe downstream asset will become stale, violating data freshness policies."
    }
}
