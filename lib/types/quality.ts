export interface CriticalIssue {
    id: string
    description: string
    criticality: "Critical" | "High" | "Medium"
    addressedBy: string // Date string
    owner: string
    impact: string
}

export interface Incident {
    id: string
    title: string
    asset: string
    type: "Freshness" | "Volume" | "Schema" | "Distribution"
    severity: "Critical" | "High" | "Medium" | "Low"
    status: "Open" | "Investigating" | "Resolved"
    detectedAt: string
    owner: string
}

export interface QualityRule {
    id: string
    name: string
    assetName: string
    type: "Completeness" | "Accuracy" | "Validity" | "Timeliness"
    lastRun: string
    status: "Pass" | "Warning" | "Fail"
    score: number
    threshold: number
}
