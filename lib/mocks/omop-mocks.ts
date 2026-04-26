
import { AssetProfile } from "@/packages/core/agents/src/agentic-dqm/use-case-auditor-agent";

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

// Mock Datasets with Lifecycle Stages and Use-Case Fit Scores
export const MOCK_DATASETS = [
    {
        id: "ds-sample-ehr",
        name: "Clinical EHR Sample (Synthetic)",
        source: "Generator v2",
        status: "Available",
        riskLevel: "Low",
        rowCount: 10000,
        lastUpdated: "2024-02-16T10:00:00Z",
        stage: "sample",
        fitScores: {
            "uc-1": 98,
            "uc-2": 95,
            "uc-3": 92,
            "uc-4": 85,
            "uc-5": 70,
            "uc-10": 88
        },
        reasoning: [
            "Synthetic data optimized for pattern testing.",
            "All core clinical entities mapped correctly.",
            "Minimal noise profile makes it ideal for sandbox validation."
        ],
        risks: [
            "May lack edge-case diversity from real-world clinic operations.",
            "Static distribution doesn't reflect seasonal trend variations."
        ]
    },
    {
        id: "ds-claims-sample",
        name: "2024 Claims Mini-Batch",
        source: "Vendor Extract",
        status: "Available",
        riskLevel: "Medium",
        rowCount: 50000,
        lastUpdated: "2024-02-15T14:30:00Z",
        stage: "sample",
        fitScores: {
            "uc-1": 85,
            "uc-5": 94,
            "uc-6": 88,
            "uc-7": 82,
            "uc-8": 65,
            "uc-10": 78
        },
        reasoning: [
            "Vendor-supplied subset covering 5 therapeutic areas.",
            "Good procedure code coverage for oncology cohort.",
            "High fidelity in provider NPI mappings."
        ],
        risks: [
            "Sample size may lead to underpowered subgroup analysis.",
            "Known delay in payer adjudication for recent 3 months."
        ]
    },
    {
        id: "ds-claims-2024",
        name: "Real-World Claims Data (Raw)",
        source: "Ingestion Pipeline",
        status: "Pending Review",
        riskLevel: "High",
        rowCount: 14500000,
        lastUpdated: "2024-02-13T08:00:00Z",
        stage: "ingestion",
        fitScores: {
            "uc-1": 65,
            "uc-5": 98,
            "uc-6": 92,
            "uc-7": 85,
            "uc-10": 70
        },
        reasoning: [
            "High null rates detected in critical diagnosis columns.",
            "Schema drift identified in service_date formatting.",
            "Duplicate claim_ids found in recent partitions."
        ],
        risks: [
            "Under-reporting of secondary conditions likely.",
            "Temporal analysis may be skewed by date-format inconsistencies."
        ]
    },
    {
        id: "ds-lab-feeds",
        name: "HL7 v2 Lab Results Feed",
        source: "System-A Ingest",
        status: "Active",
        riskLevel: "High",
        rowCount: 1200000,
        lastUpdated: "2024-02-16T12:00:00Z",
        stage: "ingestion",
        fitScores: {
            "uc-1": 82,
            "uc-8": 95,
            "uc-9": 88,
            "uc-10": 75
        },
        reasoning: [
            "Significant variations in unit-of-measure (UOM) across labs.",
            "LOINC code mapping coverage is below 70%.",
            "Latency issues observed in real-time push feed."
        ],
        risks: [
            "Patient safety risk if UOM conversions fail.",
            "Interoperability gaps for automated cohort building."
        ]
    },
    {
        id: "ds-hcp-universe",
        name: "HCP Universe 360",
        source: "Marketplace",
        status: "Verified",
        riskLevel: "Medium",
        rowCount: 850000,
        lastUpdated: "2024-02-10T09:30:00Z",
        stage: "staging",
        fitScores: {
            "uc-7": 98,
            "uc-6": 85,
            "uc-5": 70
        },
        reasoning: [
            "Validated against AMA master file.",
            "Consistent address normalization across all regions.",
            "High specialty classification accuracy."
        ],
        risks: [
            "Potential out-of-date license status for 15% of records.",
            "Incomplete digital identifier mapping."
        ]
    },
    {
        id: "ds-patients-master",
        name: "Master Patient Index",
        source: "Marketplace",
        status: "Certified",
        riskLevel: "Low",
        rowCount: 2500000,
        lastUpdated: "2024-01-15T12:00:00Z",
        stage: "staging",
        fitScores: {
            "uc-1": 95,
            "uc-5": 92,
            "uc-6": 88,
            "uc-11": 75
        },
        reasoning: [
            "Deduplication logic verified at 99.9% accuracy.",
            "Robust linkage to diverse data sources.",
            "SOC-2 Type II compliant management."
        ],
        risks: [
            "Sparse data for certain minority demographics.",
            "Legacy ID mapping requires periodic reconciliation."
        ]
    },
    {
        id: "ds-commercial-gold",
        name: "Commercial Insights (Gold)",
        source: "Warehouse",
        status: "Production",
        riskLevel: "Low",
        rowCount: 45000000,
        lastUpdated: "2024-02-16T08:00:00Z",
        stage: "production",
        fitScores: {
            "uc-5": 99,
            "uc-6": 95,
            "uc-7": 92,
            "uc-12": 88
        },
        reasoning: [
            "Production-grade ETL pipeline with 0 failures in 6 months.",
            "Fully curated and documented metadata.",
            "Integrated with real-time sales performance metrics."
        ],
        risks: [
            "Extremely large volume requires optimized query handling.",
            "Aggregated views may obscure granular event details."
        ]
    },
    {
        id: "ds-safety-monitor",
        name: "Safety Surveillance Prod",
        source: "PV Analytics",
        status: "Production",
        riskLevel: "Low",
        rowCount: 1800000,
        lastUpdated: "2024-02-14T11:00:00Z",
        stage: "production",
        fitScores: {
            "uc-8": 98,
            "uc-9": 95,
            "uc-10": 82
        },
        reasoning: [
            "Continuous monitoring for adverse event signals.",
            "High signal-to-noise ratio in toxicity reporting.",
            "Standardized mapping to MedDRA terminology."
        ],
        risks: [
            "Reporting bias towards more severe events.",
            "Dependencies on external regulatory reporting cycles."
        ]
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
