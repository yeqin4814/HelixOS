
export interface DataSourceComparison {
    id: string
    rank: number
    title: string
    vendor: string
    domain: string
    type: string
    description: string
    trustScore: number
    freshness: string
    owner: string
    tier: string
    status: string
    source: string
    offering: string
    size: string
    rows: string
    patientsCount: string
    recordsHistory: string
    topIndications: string[]
    projectsUsed: number
    scores: {
        useCase: string
        completeness: number
        accuracy: number
        coverage: number
        overall: number
    }[]
}

export const COMPARISON_USE_CASES = ["General", "Oncology", "Cardiovascular", "Rare Disease", "Immunology"];


export const COMPARISON_SOURCES = [
    {
        id: "src-iqvia-claims",
        rank: 1,
        title: "IQVIA longitudinal Claims",
        vendor: "IQVIA",
        domain: "Commercial",
        type: "Claims",
        description: "Open and closed claims database covering 300M+ lives in the US with 10+ years of history.",
        trustScore: 98,
        freshness: "Weekly",
        owner: "Commercial Data Office",
        tier: "Gold",
        status: "Active",
        source: "IQVIA Core",
        offering: "Claims Plus",
        size: "45 TB",
        rows: "12B+",
        patientsCount: "320M",
        recordsHistory: "2012 - 2024",
        topIndications: ["Oncology", "Diabetes", "Cardiology"],
        projectsUsed: 145,
        scores: [
            { useCase: "General", completeness: 95, accuracy: 98, coverage: 92, overall: 95 },
            { useCase: "Oncology", completeness: 92, accuracy: 96, coverage: 88, overall: 92 },
            { useCase: "Cardiovascular", completeness: 96, accuracy: 98, coverage: 95, overall: 97 }
        ]
    },
    {
        id: "src-flatiron-onc",
        rank: 2,
        title: "Flatiron Health Oncology EHR",
        vendor: "Flatiron",
        domain: "R&D",
        type: "EHR",
        description: "Deep, clinician-annotated EHR data for oncology research and real-world evidence.",
        trustScore: 99,
        freshness: "Monthly",
        owner: "R&D Data Strategy",
        tier: "Gold",
        status: "Active",
        source: "Flatiron Network",
        offering: "Research-Grade EHR",
        size: "12 TB",
        rows: "800M+",
        patientsCount: "2.8M",
        recordsHistory: "2014 - 2024",
        topIndications: ["NSCLC", "Multiple Myeloma", "Breast Cancer"],
        projectsUsed: 89,
        scores: [
            { useCase: "General", completeness: 85, accuracy: 99, coverage: 45, overall: 75 },
            { useCase: "Oncology", completeness: 98, accuracy: 100, coverage: 99, overall: 99 },
            { useCase: "Rare Disease", completeness: 70, accuracy: 95, coverage: 30, overall: 65 }
        ]
    },
    {
        id: "src-optum-rwd",
        rank: 3,
        title: "Optum Integrated RWD",
        vendor: "Optum",
        domain: "R&D/Commercial",
        type: "Integrated",
        description: "Linked EHR and claims data for a comprehensive view of the patient journey.",
        trustScore: 96,
        freshness: "Quarterly",
        owner: "Enterprise Data Hub",
        tier: "Gold",
        status: "Active",
        source: "Optum Clinformatics",
        offering: "Integrated Data",
        size: "30 TB",
        rows: "5B+",
        patientsCount: "120M",
        recordsHistory: "2015 - 2024",
        topIndications: ["General Internal Medicine", "Infectious Disease"],
        projectsUsed: 210,
        scores: [
            { useCase: "General", completeness: 92, accuracy: 94, coverage: 85, overall: 90 },
            { useCase: "Oncology", completeness: 85, accuracy: 92, coverage: 78, overall: 85 },
            { useCase: "Immunology", completeness: 90, accuracy: 95, coverage: 88, overall: 91 }
        ]
    },
    {
        id: "src-tempus-gen",
        rank: 4,
        title: "Tempus Genomic/Clinical Data",
        vendor: "Tempus",
        domain: "R&D",
        type: "Genomic",
        description: "High-quality NGS data linked with longitudinal clinical EHR records.",
        trustScore: 94,
        freshness: "Monthly",
        owner: "Precision Medicine Hub",
        tier: "Silver",
        status: "Active",
        source: "Tempus NGS",
        offering: "Genomic Insights",
        size: "60 TB",
        rows: "2B+",
        patientsCount: "1.2M",
        recordsHistory: "2018 - 2024",
        topIndications: ["Oncology", "Rare Disease"],
        projectsUsed: 42,
        scores: [
            { useCase: "General", completeness: 70, accuracy: 98, coverage: 20, overall: 60 },
            { useCase: "Oncology", completeness: 95, accuracy: 99, coverage: 85, overall: 93 },
            { useCase: "Rare Disease", completeness: 88, accuracy: 96, coverage: 70, overall: 84 }
        ]
    }
];
