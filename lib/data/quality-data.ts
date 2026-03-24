export interface QualityKPI {
    title: string;
    value: string;
    trend: string;
    trendUp: boolean;
    icon: string;
}

export interface CertifiedAsset {
    id: string;
    name: string;
    score: number;
    lastValidated: string;
    status: 'Certified' | 'Validation' | 'Degraded';
    domain: 'Oncology' | 'Claims' | 'HCP' | 'Production';
}

export interface RemediationAction {
    id: string;
    type: 'Schema Drift' | 'PII Exposure' | 'Latency' | 'Null Violation';
    assetName: string;
    severity: 'Critical' | 'Warning' | 'Info';
    suggestedFix: string;
    timestamp: string;
}

export const MOCK_CERTIFIED_ASSETS: CertifiedAsset[] = [
    { id: "A1", name: "OBU Oncology Clinical Data", score: 98.4, lastValidated: "2024-02-01", status: "Certified", domain: "Oncology" },
    { id: "A2", name: "US Claims Global Feed", score: 96.2, lastValidated: "2024-02-05", status: "Certified", domain: "Claims" },
    { id: "A3", name: "HCP Universe Master", score: 89.1, lastValidated: "2024-01-28", status: "Validation", domain: "HCP" },
    { id: "A4", name: "Patient Outcome Scorer", score: 92.5, lastValidated: "2024-02-10", status: "Certified", domain: "Production" },
    { id: "A5", name: "Clinical Trial Inventory", score: 74.8, lastValidated: "2024-02-12", status: "Degraded", domain: "Oncology" },
];

export const MOCK_REMEDIATIONS: RemediationAction[] = [
    {
        id: "R1",
        type: "Schema Drift",
        assetName: "OBU Oncology Clinical Data",
        severity: "Critical",
        suggestedFix: "Auto-map 3 new columns detected in source 'Trial-X'.",
        timestamp: "10m ago"
    },
    {
        id: "R2",
        type: "PII Exposure",
        assetName: "US Claims Global Feed",
        severity: "Critical",
        suggestedFix: "Mask column 'SocialSecurityNum_Hash' found in staging.",
        timestamp: "45m ago"
    },
    {
        id: "R3",
        type: "Null Violation",
        assetName: "HCP Universe Master",
        severity: "Warning",
        suggestedFix: "Impute 12 null specialty codes based on NPI records.",
        timestamp: "2h ago"
    }
];

export const MOCK_HEATMAP_DATA = [
    { domain: "Clinical", class: "US", score: 96 },
    { domain: "Clinical", class: "EU", score: 92 },
    { domain: "Clinical", class: "APEC", score: 88 },
    { domain: "Commercial", class: "US", score: 98 },
    { domain: "Commercial", class: "EU", score: 93 },
    { domain: "Commercial", class: "APEC", score: 85 },
    { domain: "Medical", class: "US", score: 95 },
    { domain: "Medical", class: "EU", score: 90 },
    { domain: "Medical", class: "APEC", score: 87 },
];
