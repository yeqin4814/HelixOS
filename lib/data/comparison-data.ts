import type { AssetDetails } from "../domain/asset-types"

export interface ComparisonScore {
    useCase: string;
    completeness: number;
    accuracy: number;
    coverage: number;
    overall: number;
}

export interface DataSourceComparison extends AssetDetails {
    vendor: string;
    patientsCount: string;
    recordsHistory: string;
    topIndications: string[];
    projectsUsed: number;
    rank: number;
    scores: ComparisonScore[];
}

export const COMPARISON_SOURCES: DataSourceComparison[] = [
    {
        id: "comp-1",
        rank: 1,
        title: "OmniHealth EHR Master",
        vendor: "IQVIA",
        domain: "Clinical",
        type: "EHR",
        description: "Comprehensive EHR data covering 120M+ longitudinal patient records across 50 states.",
        trustScore: 96,
        freshness: "Daily",
        owner: "Vendor Operations",
        tier: "Gold",
        status: "Active",
        source: "IQVIA Health Map",
        offering: "EHR Master Suite",
        size: "450 TB",
        rows: "12B+",
        patientsCount: "120M",
        recordsHistory: "15 Years",
        topIndications: ["Oncology", "Cardiology", "Diabetes"],
        projectsUsed: 450,
        contract: { id: "IQ-C-2024", type: "Enterprise", renewal: "2025-12-31" },
        stakeholders: { owner: "IQVIA", steward: "Data Mgmt Team", tech: "API Support" },
        columns: [],
        scores: [
            {
                useCase: "General",
                completeness: 92,
                accuracy: 94,
                coverage: 95,
                overall: 94
            },
            {
                useCase: "Oncology R&D",
                completeness: 95,
                accuracy: 96,
                coverage: 88,
                overall: 93
            },
            {
                useCase: "Commercial Targeting",
                completeness: 88,
                accuracy: 92,
                coverage: 98,
                overall: 93
            }
        ]
    },
    {
        id: "comp-2",
        rank: 2,
        title: "PayerClaims Insights",
        vendor: "Optum",
        domain: "Commercial",
        type: "Claims",
        description: "Closed-loop claims data with integrated pharmacy and medical benefits for 85M lives.",
        trustScore: 92,
        freshness: "Weekly",
        owner: "Vendor Operations",
        tier: "Gold",
        status: "Active",
        source: "Optum Claims Engine",
        offering: "Claims Insights Pack",
        size: "180 TB",
        rows: "5B+",
        patientsCount: "85M",
        recordsHistory: "10 Years",
        topIndications: ["Infectious Disease", "Autoimmune", "Respiratory"],
        projectsUsed: 320,
        contract: { id: "OP-C-2023", type: "Annual", renewal: "2024-11-15" },
        stakeholders: { owner: "Optum", steward: "Claims Team", tech: "Feed Support" },
        columns: [],
        scores: [
            {
                useCase: "General",
                completeness: 88,
                accuracy: 90,
                coverage: 92,
                overall: 90
            },
            {
                useCase: "Oncology R&D",
                completeness: 75,
                accuracy: 85,
                coverage: 80,
                overall: 80
            },
            {
                useCase: "Commercial Targeting",
                completeness: 95,
                accuracy: 94,
                coverage: 96,
                overall: 95
            }
        ]
    },
    {
        id: "comp-3",
        rank: 3,
        title: "RareGenomics Registry",
        vendor: "TriNetX",
        domain: "R&D",
        type: "Registry",
        description: "Deep phenotypic and genotypic data for rare disease cohorts globally.",
        trustScore: 98,
        freshness: "Monthly",
        owner: "Vendor Operations",
        tier: "Gold",
        status: "Active",
        source: "Global RareNet",
        offering: "Genomic Registry",
        size: "12 TB",
        rows: "850M",
        patientsCount: "1.2M",
        recordsHistory: "8 Years",
        topIndications: ["Genetic Disorders", "Orphan Diseases", "Rare Cancers"],
        projectsUsed: 180,
        contract: { id: "TN-C-2024", type: "Research", renewal: "2026-01-01" },
        stakeholders: { owner: "TriNetX", steward: "Genomics Team", tech: "Registry Support" },
        columns: [],
        scores: [
            {
                useCase: "General",
                completeness: 96,
                accuracy: 98,
                coverage: 70,
                overall: 88
            },
            {
                useCase: "Oncology R&D",
                completeness: 98,
                accuracy: 99,
                coverage: 85,
                overall: 94
            },
            {
                useCase: "Commercial Targeting",
                completeness: 60,
                accuracy: 80,
                coverage: 40,
                overall: 60
            }
        ]
    },
    {
        id: "comp-4",
        rank: 4,
        title: "HCP-Link Master",
        vendor: "Komodo Health",
        domain: "Commercial",
        type: "HCP Data",
        description: "Granular HCP interaction data linked to patient journeys for tactical targeting.",
        trustScore: 88,
        freshness: "Daily",
        owner: "Vendor Operations",
        tier: "Silver",
        status: "Active",
        source: "Komodo Map",
        offering: "HCP Link",
        size: "5 TB",
        rows: "120M",
        patientsCount: "2.4M (HCPs)",
        recordsHistory: "5 Years",
        topIndications: ["Multi-specialty"],
        projectsUsed: 210,
        contract: { id: "KM-C-2024", type: "Standard", renewal: "2025-05-20" },
        stakeholders: { owner: "Komodo", steward: "HCP Team", tech: "App Support" },
        columns: [],
        scores: [
            {
                useCase: "General",
                completeness: 85,
                accuracy: 88,
                coverage: 82,
                overall: 85
            },
            {
                useCase: "Oncology R&D",
                completeness: 40,
                accuracy: 70,
                coverage: 30,
                overall: 47
            },
            {
                useCase: "Commercial Targeting",
                completeness: 98,
                accuracy: 96,
                coverage: 98,
                overall: 97
            }
        ]
    },
    {
        id: "comp-5",
        rank: 5,
        title: "LabValue Analytics",
        vendor: "LabCorp",
        domain: "Clinical",
        type: "Lab Results",
        description: "Structured laboratory test results and biomarkers for acute care populations.",
        trustScore: 94,
        freshness: "Daily",
        owner: "Vendor Operations",
        tier: "Gold",
        status: "Active",
        source: "LabCorp Clinical Data",
        offering: "Lab Insights",
        size: "95 TB",
        rows: "2.5B",
        patientsCount: "45M",
        recordsHistory: "12 Years",
        topIndications: ["Metabolic", "Hematology", "Virology"],
        projectsUsed: 150,
        contract: { id: "LC-C-2024", type: "SaaS", renewal: "2025-08-15" },
        stakeholders: { owner: "LabCorp", steward: "Clinical Team", tech: "Lab Support" },
        columns: [],
        scores: [
            {
                useCase: "General",
                completeness: 90,
                accuracy: 95,
                coverage: 85,
                overall: 90
            },
            {
                useCase: "Oncology R&D",
                completeness: 92,
                accuracy: 96,
                coverage: 78,
                overall: 89
            },
            {
                useCase: "Commercial Targeting",
                completeness: 70,
                accuracy: 85,
                coverage: 82,
                overall: 79
            }
        ]
    }
]

export const COMPARISON_USE_CASES = [
    "General",
    "Oncology R&D",
    "Commercial Targeting",
    "Safety Signal Detection",
    "Market Access"
]
