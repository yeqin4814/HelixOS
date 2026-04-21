export interface DataContract {
    id: string;
    title: string;
    description: string;
    type: "Freshness" | "Volume" | "Schema" | "Quality";
    status: "Active" | "Breached" | "Draft" | "Review";
    producerSystem: string;
    consumerSystem: string;
    adherenceScore: number;
    thresholds: string[];
    createdAt: string;
    lastValidatedAt: string;
}

export const MOCK_CONTRACTS: DataContract[] = [
    {
        id: "CON-771",
        title: "Patient Longitudinal Feed SLA",
        description: "Ensures patient records are ingested with less than 24h latency and 99.9% schema adherence.",
        type: "Freshness",
        status: "Active",
        producerSystem: "Epic EHR Hub",
        consumerSystem: "Research Data Warehouse",
        adherenceScore: 99.8,
        thresholds: [
            "Latency < 24h",
            "Null rate for PatientID < 0.01%",
            "Schema: FHIR R4 Compliant"
        ],
        createdAt: "2024-01-15",
        lastValidatedAt: "2 mins ago"
    },
    {
        id: "CON-882",
        title: "Commercial Sales Daily Drop",
        description: "Daily aggregation of script-level data for territory alignment and incentive comp.",
        type: "Volume",
        status: "Breached",
        producerSystem: "IQVIA Master Stream",
        consumerSystem: "Commercial Analytics 360",
        adherenceScore: 92.5,
        thresholds: [
            "Record count +/- 5% WoW",
            "Completion by 06:00 EST",
            "Field consistency: TerritoryCode exists"
        ],
        createdAt: "2024-02-01",
        lastValidatedAt: "1 hour ago"
    },
    {
        id: "CON-993",
        title: "Lab Results Integration Gate",
        description: "Validation gate for HL7 v2 to FHIR R4 transformation layer.",
        type: "Quality",
        status: "Active",
        adherenceScore: 99.1,
        producerSystem: "LabCorp Interface Engine",
        consumerSystem: "Clinical Insights API",
        thresholds: [
            "LOINC code mapping > 98%",
            "Standard units normalization",
            "Encryption at rest verified"
        ],
        createdAt: "2024-02-15",
        lastValidatedAt: "15 mins ago"
    },
    {
        id: "CON-004",
        title: "Marketing HCP Consent Audit",
        description: "Compliance contract for HCP digital engagement consent flags.",
        type: "Schema",
        status: "Draft",
        adherenceScore: 100,
        producerSystem: "Veeva CRM",
        consumerSystem: "Marketing Automation Hub",
        thresholds: [
            "Consent flag mandatory",
            "GDPR / CCPA fields non-null",
            "Daily differential sync only"
        ],
        createdAt: "2024-03-01",
        lastValidatedAt: "Just now"
    }
];
