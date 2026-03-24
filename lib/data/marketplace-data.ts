// Re-export types from domain module for backward compatibility
export {
    type BaseAsset,
    type AssetDetails,
    type AssetContract,
    type AssetStakeholders,
    type ColumnSchema,

    type DataTier,
    hasDetails,
    isDataset,
} from "../domain/asset-types"

import type { AssetDetails } from "../domain/asset-types"

export const MOCK_DATASETS: AssetDetails[] = [
    {
        id: "1",
        title: "Global Oncology Clinical Trials (Phase III)",
        domain: "Clinical",
        type: "Dataset",
        description: "Historical patient outcomes from 15 global sites for oncology treatments 2020-2024. Anonymized per HIPAA/GDPR. Includes detailed patient demographics, treatment protocols, and adverse event reporting.",
        trustScore: 98,
        freshness: "Daily",
        owner: "R&D Data Stewards",
        tier: "Gold",
        standards: ["CDISC", "SDTM", "Controlled Terminology"],
        status: "Active",
        source: "Internal R&D / Clinical Data Warehouse",
        offering: "Clinical Trials Data Mart",
        size: "2.4 TB",
        rows: "15M+",
        contract: {
            id: "INT-RD-2024",
            type: "Internal Data Product",
            renewal: "N/A"
        },
        stakeholders: {
            owner: "R&D Data Stewards",
            steward: "Dr. Emily Chen",
            tech: "Clinical Engineering Team"
        },
        columns: [
            { name: "patient_id", type: "string", description: "Anonymized unique identifier" },
            { name: "treatment_arm", type: "categorical", description: "Control vs Experimental" },
            { name: "outcome_primary", type: "float", description: "Primary endpoint measure 30d" },
            { name: "adverse_events", type: "json", description: "List of adverse events recorded" },
        ]
    },
    {
        id: "2",
        title: "North America Payer Claims (Commercial)",
        domain: "Commercial",
        type: "Dataset",
        description: "Aggregated claims data for cardiovascular segment across major commercial payers. Includes formulary status, copay tiers, and denial rates.",
        trustScore: 85,
        freshness: "Weekly",
        owner: "Commercial Analytics",
        tier: "Silver",
        standards: ["OMOP"],
        status: "Active",
        source: "External Vendor / Payer Aggregator",
        offering: "Market Access Intelligence",
        size: "850 GB",
        rows: "4.2M",
        contract: {
            id: "EXT-PAY-2024",
            type: "Annual License",
            renewal: "2025-12-31"
        },
        stakeholders: {
            owner: "VP Commercial Ops",
            steward: "Mark Johnson",
            tech: "Data Engineering"
        },
        columns: [
            { name: "claim_id", type: "string", description: "Unique claim identifier" },
            { name: "payer_org", type: "string", description: "Payer organization name" },
            { name: "drug_code", type: "string", description: "NDC code" },
            { name: "approval_status", type: "boolean", description: "Approved/Denied" },
        ]
    },
    {
        id: "3",
        title: "Manufacturing Sensor Logs (Site B)",
        domain: "Operations",
        type: "Stream",
        description: "Real-time humidity, temperature, and pressure logs from formulation lines at Frankfurt facility. Used for predictive maintenance and quality assurance.",
        trustScore: 92,
        freshness: "Real-time",
        owner: "Supply Chain Ops",
        tier: "Gold",
        status: "Active",
        source: "IoT Gateway / Frankfurt Plant",
        offering: "Smart Factory Data Lake",
        size: "15 TB",
        rows: "Stream",
        contract: {
            id: "INT-OPS-2024",
            type: "Internal",
            renewal: "N/A"
        },
        stakeholders: {
            owner: "Plant Manager",
            steward: "Klaus Weber",
            tech: "IoT Ops Team"
        },
        columns: [
            { name: "timestamp", type: "timestamp", description: "UTC timestamp of reading" },
            { name: "sensor_id", type: "string", description: "Hardware ID of sensor" },
            { name: "value", type: "float", description: "Normalized reading" },
            { name: "unit", type: "string", description: "Measurement unit (C, %, bar)" },
        ]
    },
    {
        id: "4",
        title: "Consumer Script Volume (Retail)",
        domain: "Commercial",
        type: "Dataset",
        description: "Weekly prescription volumes for key competitors in the metabolic space. Sourced from major pharmacy chains.",
        trustScore: 78,
        freshness: "Weekly",
        owner: "Commercial Analytics",
        tier: "Bronze",
        status: "Active",
        source: "External Vendor / Retail Data Corp",
        offering: "Competitive Intelligence Pack",
        size: "120 GB",
        rows: "800k",
        contract: {
            id: "EXT-RET-2024",
            type: "Subscription",
            renewal: "2025-06-30"
        },
        stakeholders: {
            owner: "Brand Lead",
            steward: "Sarah Smith",
            tech: "Vendor Mgmt"
        },
        columns: [
            { name: "week_ending", type: "date", description: "Week ending date" },
            { name: "product_name", type: "string", description: "Competitor product name" },
            { name: "trx", type: "integer", description: "Total prescriptions" },
            { name: "nrx", type: "integer", description: "New prescriptions" },
        ]
    },
    {
        id: "5",
        title: "Patient Registry (Rare Disease)",
        domain: "Clinical",
        type: "Registry",
        description: "Multi-center longitudinal study data for rare genetic disorder cohort. Key for orphan drug development.",
        trustScore: 95,
        freshness: "Monthly",
        owner: "Clinical Operations",
        tier: "Gold",
        standards: ["CDISC", "ADaM"],
        status: "Active",
        source: "Global Clinical Sites",
        offering: "Rare Disease Registry",
        size: "45 GB",
        rows: "12k",
        contract: {
            id: "INT-CLIN-2023",
            type: "Internal Study",
            renewal: "N/A"
        },
        stakeholders: {
            owner: "Medical Director",
            steward: "Dr. James Wilson",
            tech: "Clinical Data Mgmt"
        },
        columns: [
            { name: "subject_id", type: "string", description: "De-identified subject ID" },
            { name: "enrollment_date", type: "date", description: "Date of enrollment" },
            { name: "phenotype_score", type: "float", description: "Disease severity score" },
            { name: "genotype_variant", type: "string", description: "Confirmed variant" },
        ]
    },
    {
        id: "synthea-rwe-001",
        title: "Synthea Real-World Evidence (RWE) Dataset",
        domain: "Clinical",
        type: "Dataset",
        description: "Comprehensive synthetic patient dataset based on FHIR standards. Includes demographics, encounters, and conditions for 100+ patient lives. Ideal for RWE study simulations and logic mapping.",
        trustScore: 100,
        freshness: "Static / Test Data",
        owner: "DataOps Team",
        tier: "Gold",
        standards: ["OMOP", "FHIR"],
        status: "Active",
        source: "MITRE Synthea (Synthetic Health Data)",
        offering: "RWE Simulation Sandbox",
        size: "2 MB (Ingested)",
        rows: "100 Patients",
        contract: {
            id: "SYN-RWE-2026",
            type: "Open Source / Synthetic",
            renewal: "N/A"
        },
        stakeholders: {
            owner: "Helix DataOps",
            steward: "System Architect",
            tech: "Core Infrastructure"
        },
        columns: [
            { name: "id", type: "string", description: "Patient UUID" },
            { name: "given", type: "string", description: "Given name(s)" },
            { name: "family", type: "string", description: "Family name" },
            { name: "gender", type: "string", description: "Biological sex" },
            { name: "birth_date", type: "date", description: "Date of birth" },
            { name: "city", type: "string", description: "Resident city" },
            { name: "state", type: "string", description: "Resident state" },
        ]
    }
]
