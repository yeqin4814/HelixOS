
import { AssetProfile } from "../use-case-auditor-agent";

export const MOCK_CLAIMS_ASSET_PROFILE: AssetProfile = {
    name: "RWD_CLAIMS_2024",
    rowCount: 14500000,
    columns: ["claim_id", "patient_id", "diagnosis_code", "procedure_code", "service_date", "paid_amount", "provider_npi"],
    sampleData: [],
    metadata: {
        owner: "Commercial Analytics",
        tags: ["RWD", "Claims", "HCP"],
        lastUpdated: new Date().toISOString()
    },
    qualityStats: {
        nullRates: { "diagnosis_code": 0.15, "provider_npi": 0.02 },
        uniqueRates: { "claim_id": 1.0 }
    },
    lineage: {
        upstream: ["s3://landing/komodo_claims/", "s3://landing/symphony_claims/"],
        downstream: ["dm_commercial_effectiveness", "std_of_care_model"]
    }
};

export const MOCK_INGESTION_PAYLOAD = {
    tableName: "RWD_CLAIMS_INCR_2024_02_TEST",
    rowCount: 5000,
    columns: ["claim_id", "patient_id", "diagnosis_code"],
    sampleData: []
};

// Mock Datasets
export const MOCK_DATASETS = [
    {
        id: "ds-claims-2024",
        name: "Real-World Claims Data (Raw)",
        source: "Ingestion Pipeline",
        status: "Pending Review",
        riskLevel: "High",
        rowCount: 14500000,
        lastUpdated: "2024-02-13T08:00:00Z"
    },
    {
        id: "ds-patients-master",
        name: "Master Patient Index",
        source: "Marketplace",
        status: "Certified",
        riskLevel: "Low",
        rowCount: 2500000,
        lastUpdated: "2024-01-15T12:00:00Z"
    },
    {
        id: "ds-hcp-universe",
        name: "HCP Universe 360",
        source: "Marketplace",
        status: "Verified",
        riskLevel: "Medium",
        rowCount: 850000,
        lastUpdated: "2024-02-10T09:30:00Z"
    }
];

// Mock Governance Tasks
export const MOCK_TASKS = [
    {
        id: "task-1",
        title: "Review PHI Alerts in Claims Data",
        datasetId: "ds-claims-2024",
        type: "Review",
        priority: "High",
        dueDate: "Today"
    },
    {
        id: "task-2",
        title: "Approve 'HCP Universe' for Marketing Use",
        datasetId: "ds-hcp-universe",
        type: "Approve",
        priority: "Medium",
        dueDate: "Tomorrow"
    },
    {
        id: "task-3",
        title: "Investigate Schema Drift in Lab Results",
        datasetId: "ds-lab-results",
        type: "Fix",
        priority: "Critical",
        dueDate: "Overdue"
    }
];
