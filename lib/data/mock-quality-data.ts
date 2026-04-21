import { CriticalIssue, Incident, QualityRule } from "@/lib/types/quality"

export const MOCK_CRITICAL_ISSUES: CriticalIssue[] = [
    {
        id: "CI-001",
        description: "Pharma Integrity (Volume) failure during data ingestion",
        criticality: "Critical",
        addressedBy: "Oct 25, 2024",
        owner: "Vendor (Acme Corp)",
        impact: "Downstream oncology analytics blocked"
    },
    {
        id: "CI-002",
        description: "Failed business check for intended use case",
        criticality: "High",
        addressedBy: "Oct 28, 2024",
        owner: "Data Steward",
        impact: "Commercial dashboard reporting inaccurate figures"
    },
    {
        id: "CI-003",
        description: "Significant loss of quality in data product",
        criticality: "Medium",
        addressedBy: "Nov 01, 2024",
        owner: "Engineering Team",
        impact: "Reduced confidence in ML model predictions"
    }
]

export const MOCK_INCIDENTS: Incident[] = [
    {
        id: "INC-2024-001",
        title: "Table update delayed by 4 hours",
        asset: "fact_sales_orders",
        type: "Freshness",
        severity: "Critical",
        status: "Open",
        detectedAt: "25 mins ago",
        owner: "Sales Data Engineering"
    },
    {
        id: "INC-2024-002",
        title: "Row count dropped by 45%",
        asset: "dim_customers_eu",
        type: "Volume",
        severity: "High",
        status: "Investigating",
        detectedAt: "1 hour ago",
        owner: "Customer 360 Team"
    },
    {
        id: "INC-2024-003",
        title: "Schema change detected: 'email' column dropped",
        asset: "raw_leads_sf",
        type: "Schema",
        severity: "High",
        status: "Open",
        detectedAt: "2 hours ago",
        owner: "Marketing Ops"
    },
    {
        id: "INC-2024-004",
        title: "Null rate spike in 'region' column",
        asset: "agg_daily_revenue",
        type: "Distribution",
        severity: "Medium",
        status: "Resolved",
        detectedAt: "5 hours ago",
        owner: "Finance Analytics"
    }
]

export const MOCK_RULES: QualityRule[] = [
    {
        id: "QR-001",
        name: "Patient ID Completeness",
        assetName: "Global Oncology Trials",
        type: "Completeness",
        lastRun: "10 mins ago",
        status: "Pass",
        score: 99.8,
        threshold: 98
    },
    {
        id: "QR-002",
        name: "Duplicate Claim Check",
        assetName: "North America Payer Claims",
        type: "Accuracy",
        lastRun: "1 hour ago",
        status: "Warning",
        score: 94.2,
        threshold: 95
    },
    {
        id: "QR-003",
        name: "Schema Validation (FHIR)",
        assetName: "EHR Integration Stream",
        type: "Validity",
        lastRun: "Real-time",
        status: "Pass",
        score: 100,
        threshold: 100
    },
    {
        id: "QR-004",
        name: "PII Masking Verification",
        assetName: "EU Commercial Sales",
        type: "Validity",
        lastRun: "3 hours ago",
        status: "Fail",
        score: 85,
        threshold: 100
    }
]

export interface Remediation {
    id: string
    assetName: string
    type: string
    severity: "Critical" | "High" | "Medium"
    suggestedFix: string
    timestamp: string
}

export const MOCK_REMEDIATIONS: Remediation[] = [
    {
        id: "REM-001",
        assetName: "fact_patient_visits",
        type: "Schema Alignment",
        severity: "Critical",
        suggestedFix: "Auto-cast patient_id to string and re-run ingestion.",
        timestamp: "5m ago"
    },
    {
        id: "REM-002",
        assetName: "dim_drug_catalog",
        type: "PII Leakage",
        severity: "High",
        suggestedFix: "Mask column 'physician_note' and rotate encryption keys.",
        timestamp: "18m ago"
    },
    {
        id: "REM-003",
        assetName: "agg_region_revenue",
        type: "Drift Correlation",
        severity: "Medium",
        suggestedFix: "Align fiscal calendar mapping with global master data.",
        timestamp: "1h ago"
    }
]

export interface CertifiedAsset {
    id: string
    name: string
    domain: string
    score: number
    status: 'Certified' | 'Degraded' | 'Pending'
    lastValidated: string
}

export const MOCK_CERTIFIED_ASSETS: CertifiedAsset[] = [
    {
        id: "ASSET-01",
        name: "Oncology Master Lab Feed",
        domain: "R&D",
        score: 98,
        status: "Certified",
        lastValidated: "18m ago"
    },
    {
        id: "ASSET-02",
        name: "Claims Global Normalizer",
        domain: "Commercial",
        score: 84,
        status: "Degraded",
        lastValidated: "4h ago"
    },
    {
        id: "ASSET-03",
        name: "HCP Affiliation Graph",
        domain: "Sales",
        score: 100,
        status: "Certified",
        lastValidated: "2m ago"
    }
]

export const MOCK_HEATMAP_DATA = [
    { domain: "R&D", class: "Clinical", score: 98 },
    { domain: "R&D", class: "Safety", score: 92 },
    { domain: "R&D", class: "Real World", score: 87 },
    { domain: "Commercial", class: "Clinical", score: 100 },
    { domain: "Commercial", class: "Safety", score: 95 },
    { domain: "Commercial", class: "Real World", score: 94 },
    { domain: "Medical", class: "Clinical", score: 89 },
    { domain: "Medical", class: "Safety", score: 82 },
    { domain: "Medical", class: "Real World", score: 96 },
    { domain: "Supply Chain", class: "Clinical", score: 94 },
    { domain: "Supply Chain", class: "Safety", score: 91 },
    { domain: "Supply Chain", class: "Real World", score: 99 }
]

