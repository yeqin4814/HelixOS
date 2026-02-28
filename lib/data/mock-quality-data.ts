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
