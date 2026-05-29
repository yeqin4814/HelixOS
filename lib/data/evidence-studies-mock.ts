export interface EvidenceStudy {
    id: string;
    title: string;
    description: string;
    status: 'Active' | 'Draft' | 'Completed' | 'Alert';
    progress: number;
    lastModified: string;
    therapeuticArea: string;
    product: string;
    type: 'Regulatory' | 'Exploratory' | 'Payer';
}

export const MOCK_STUDIES: EvidenceStudy[] = [
    {
        id: "STUDY-001",
        title: "Daratumumab Community Durability",
        description: "Comparative effectiveness of Daratumumab vs SOC in community settings.",
        status: 'Active',
        progress: 65,
        lastModified: "2h ago",
        therapeuticArea: "Oncology",
        product: "Daratumumab",
        type: 'Regulatory'
    },
    {
        id: "STUDY-002",
        title: "Elderly OS Meta-Analysis",
        description: "Synthesizing real-world evidence for patients >75 years.",
        status: 'Active',
        progress: 32,
        lastModified: "5h ago",
        therapeuticArea: "Oncology",
        product: "Daratumumab",
        type: 'Exploratory'
    },
    {
        id: "STUDY-003",
        title: "Payer Value Framework v2",
        description: "Cost-effectiveness modeling for community clinics.",
        status: 'Alert',
        progress: 88,
        lastModified: "12m ago",
        therapeuticArea: "Oncology",
        product: "Daratumumab",
        type: 'Payer'
    },
    {
        id: "STUDY-004",
        title: "Nivolumab IO Sequencing Review",
        description: "Sequence optimization for nivolumab after platinum doublet exposure.",
        status: 'Active',
        progress: 54,
        lastModified: "3h ago",
        therapeuticArea: "Oncology",
        product: "Nivolumab",
        type: 'Regulatory'
    },
    {
        id: "STUDY-005",
        title: "Nivolumab Long-tail Responder Scan",
        description: "Characterizing long-duration responders in community oncology networks.",
        status: 'Draft',
        progress: 18,
        lastModified: "1d ago",
        therapeuticArea: "Oncology",
        product: "Nivolumab",
        type: 'Exploratory'
    },
    {
        id: "STUDY-006",
        title: "Baxtrostat Resistant Hypertension Outcomes",
        description: "Real-world blood pressure control and renal safety outcomes after Baxtrostat initiation.",
        status: 'Active',
        progress: 41,
        lastModified: "4h ago",
        therapeuticArea: "Cardiometabolic",
        product: "Baxtrostat",
        type: 'Regulatory'
    },
    {
        id: "STUDY-007",
        title: "Baxtrostat Dose Escalation Persistence",
        description: "Dose-escalation persistence and discontinuation signals across resistant hypertension cohorts.",
        status: 'Draft',
        progress: 12,
        lastModified: "9h ago",
        therapeuticArea: "Cardiometabolic",
        product: "Baxtrostat",
        type: 'Exploratory'
    },
    {
        id: "STUDY-012",
        title: "Spironolactone Comparator Response Audit",
        description: "Comparator benchmark of blood pressure response and hyperkalemia burden under spironolactone.",
        status: 'Completed',
        progress: 100,
        lastModified: "1d ago",
        therapeuticArea: "Cardiometabolic",
        product: "Spironolactone",
        type: 'Payer'
    },
    {
        id: "STUDY-008",
        title: "Dupilumab Steroid Sparing Review",
        description: "Evaluating steroid burden reduction across refractory immunology patients.",
        status: 'Active',
        progress: 49,
        lastModified: "6h ago",
        therapeuticArea: "Immunology",
        product: "Dupilumab",
        type: 'Regulatory'
    },
    {
        id: "STUDY-009",
        title: "Dupilumab Biomarker Enrichment Scan",
        description: "Assessing eosinophil and IgE segmentation in refractory subgroups.",
        status: 'Completed',
        progress: 100,
        lastModified: "2d ago",
        therapeuticArea: "Immunology",
        product: "Dupilumab",
        type: 'Exploratory'
    },
    {
        id: "STUDY-010",
        title: "Ocrelizumab Disability Progression Audit",
        description: "Tracking progression-free intervals and relapse burden in MS registries.",
        status: 'Active',
        progress: 58,
        lastModified: "5h ago",
        therapeuticArea: "Neurology",
        product: "Ocrelizumab",
        type: 'Regulatory'
    },
    {
        id: "STUDY-011",
        title: "Eculizumab Access Evidence Memo",
        description: "Rare disease access evidence synthesis for payer and guideline stakeholders.",
        status: 'Alert',
        progress: 73,
        lastModified: "47m ago",
        therapeuticArea: "Rare Diseases",
        product: "Eculizumab",
        type: 'Payer'
    },
    {
        id: "STUDY-013",
        title: "Yeztugo PrEP Persistence in Priority Populations",
        description: "Evaluate persistence and visit cadence for long-acting lenacapavir prevention in real-world delivery settings.",
        status: 'Active',
        progress: 37,
        lastModified: "3h ago",
        therapeuticArea: "Virology",
        product: "Yeztugo (lenacapavir)",
        type: 'Regulatory'
    },
    {
        id: "STUDY-014",
        title: "Lenacapavir Resistance Signal Early Warning",
        description: "Surveillance framework for emergent resistance markers and breakthrough-risk patterns in prevention cohorts.",
        status: 'Draft',
        progress: 22,
        lastModified: "7h ago",
        therapeuticArea: "Virology",
        product: "Yeztugo (lenacapavir)",
        type: 'Exploratory'
    }
];
