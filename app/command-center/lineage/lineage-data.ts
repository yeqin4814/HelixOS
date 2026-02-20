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
