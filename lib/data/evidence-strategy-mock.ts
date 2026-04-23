import { IntegratedEvidencePlan } from "@/lib/evidence-center/iep-types";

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
                    ]
                }
            ]
        },
        {
            id: "pillar-2",
            name: "Resistance & Sequencing",
            description: "Defining position relative to CAR-T and Bispecifics in the treatment algorithm.",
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
                    ]
                }
            ]
        },
        {
            id: "pillar-3",
            name: "Real-World Effectiveness",
            description: "Validating clinical trial performance in unselected community patient populations.",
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
                    ]
                }
            ]
        },
        {
            id: "pillar-4",
            name: "Operational Efficiency",
            description: "Differentiating based on holistic value and infusion center throughput.",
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
