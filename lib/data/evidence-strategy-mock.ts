import { IntegratedEvidencePlan } from "@helix/evidence-center";

export const MOCK_STRATEGY: IntegratedEvidencePlan = {
    id: "IEP-DARA-2024",
    therapeuticArea: "Oncology",
    product: "Daratumumab",
    version: "v4.2 (Strategic-Aligned)",
    status: "Approved",
    approvedAt: "2024-04-15",
    pillars: [
        {
            id: "pillar-1",
            name: "Frontline Curative Potential",
            description: "Establishing daratumumab-based quadruplets as the standard for curative intent in NDMM.",
            coverage: 92,
            gaps: [
                {
                    id: "gap-1",
                    title: "Optimal Duration & Functional Cure",
                    description: "Lack of data on safe treatment discontinuation guided by MRD-negativity.",
                    category: "Effectiveness",
                    severity: "High",
                    stakeholderFocus: ["regulator", "payer"],
                    questions: [
                        {
                            id: "Q1.1",
                            text: "Can MRD-negativity guide treatment discontinuation after 2 years without compromising OS?",
                            stakeholders: ["Regulator", "Payer"],
                            priority: "High",
                            status: "Open"
                        }
                    ],
                    proposals: [
                        {
                            id: "prop-1",
                            type: "Study Design",
                            title: "FIXED-DARA: Phase IV Discontinuation Study",
                            description: "Randomized study of 2-year fixed duration vs. treat-to-progression in MRD-negative patients.",
                            impact: "High",
                            effort: "High"
                        },
                        {
                            id: "prop-2",
                            type: "Meta-Analysis",
                            title: "MRD-Surrogacy Meta-analysis",
                            description: "Cross-trial analysis of PFS/OS correlation with sustained MRD negativity at 12 and 24 months.",
                            impact: "Critical",
                            effort: "Med"
                        }
                    ]
                }
            ]
        },
        {
            id: "pillar-2",
            name: "Resistance & Sequencing",
            description: "Defining position relative to CAR-T and Bispecifics in the treatment algorithm.",
            coverage: 78,
            gaps: [
                {
                    id: "gap-2",
                    title: "Post-CD38 Sequencing Impact",
                    description: "Whether CD38 antigen sink or T-cell exhaustion impacts downstream immunotherapies.",
                    category: "Clinical Outcome",
                    severity: "High",
                    stakeholderFocus: ["hcp", "guideline"],
                    questions: [
                        {
                            id: "Q2.1",
                            text: "How does prior daratumumab exposure affect the fitness of T-cells for CAR-T manufacturing?",
                            stakeholders: ["HCP"],
                            priority: "High",
                            status: "In Progress"
                        }
                    ],
                    proposals: [
                        {
                            id: "prop-3",
                            type: "RWD Analysis",
                            title: "SEQUEL-MM: Multi-center Retrospective Registry",
                            description: "Tracking outcomes of BCMA CAR-T patients who received Daratumumab in the immediate prior line.",
                            impact: "High",
                            effort: "Med"
                        }
                    ]
                }
            ]
        },
        {
            id: "pillar-3",
            name: "Real-World Effectiveness",
            description: "Validating clinical trial performance in unselected community patient populations.",
            coverage: 64,
            gaps: [
                {
                    id: "gap-3",
                    title: "The Efficacy-Effectiveness Gap",
                    description: "Performance in older, frailer patients and those with high-risk cytogenetics (Gain 1q).",
                    category: "Care Gap",
                    severity: "Med",
                    stakeholderFocus: ["hcp"],
                    questions: [
                        {
                            id: "Q3.1",
                            text: "Does daratumumab overcome the poor prognosis of Gain 1q in real-world settings?",
                            stakeholders: ["HCP"],
                            priority: "Med",
                            status: "Open"
                        }
                    ],
                    proposals: [
                        {
                            id: "prop-4",
                            type: "Evidence Enrichment",
                            title: "Cytogenetic Sub-group Enrichment",
                            description: "Targeted data collection for Gain 1q/Del 17p patients via partner community networks.",
                            impact: "Med",
                            effort: "Low"
                        }
                    ]
                }
            ]
        },
        {
            id: "pillar-4",
            name: "Operational Efficiency",
            description: "Differentiating based on holistic value and infusion center throughput.",
            coverage: 45,
            gaps: [
                {
                    id: "gap-4",
                    title: "Economic Burden of Long-Term Use",
                    description: "Budget impact of frontline quadruplets and cost-saving potential of SC formulation.",
                    category: "Unmet Need",
                    severity: "Med",
                    stakeholderFocus: ["payer"],
                    questions: [
                        {
                            id: "Q4.1",
                            text: "Does home-care SC administration reduce total cost of care vs hospital-based infusion?",
                            stakeholders: ["Payer"],
                            priority: "Med",
                            status: "Open"
                        }
                    ]
                }
            ]
        }
    ],
    agentInsights: [
        {
            id: "insight-1",
            text: "Market Access signals from EU5 indicate a rising pushback on 'Treat-to-Progression' costs. Prioritizing MRD-negativity discontinuation data is critical for 2025 HTA submissions.",
            priority: "Critical",
            module: "Market Access"
        },
        {
            id: "insight-2",
            text: "Emerging data from ASH 2024 suggests T-cell fitness is preserved better when CD38 wash-out exceeds 6 weeks. Linking to Research Notebook finding #NB-442.",
            priority: "High",
            module: "Early Research"
        }
    ]
};

export const TA_OPTIONS = [
    "Oncology",
    "Cardiovascular",
    "Immunology",
    "Neurology",
    "Rare Diseases"
];

export const PRODUCT_OPTIONS = [
    "Daratumumab",
    "Nivolumab",
    "Pembrolizumab",
    "Ibrutinib",
    "Apalutamide"
];
