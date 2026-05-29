import { IntegratedEvidencePlan } from './iep-types';

export const MOCK_IEPS: IntegratedEvidencePlan[] = [
    {
        id: "IEP-JEM-2026",
        therapeuticArea: "Oncology",
        product: "Jemperli",
        version: "v3.1",
        status: "Approved",
        approvedAt: "2026-02-10",
        pillars: [
            {
                id: "PIL-JEM-001",
                name: "Clinical Differentiation",
                description: "Establishing Jemperli as the foundational IO for dMMR/MSI-H tumors.",
                gaps: [
                    {
                        id: "GAP-JEM-001",
                        title: "Long-term Survival in Community Settings",
                        description: "Limited data on overall survival (OS) in non-academic oncology centers for dMMR endometrial cancer.",
                        category: "Effectiveness",
                        severity: "High",
                        stakeholderFocus: ["regulator", "hcp"],
                        questions: [
                            {
                                id: "RQ-JEM-1.1",
                                text: "What is the 3-year OS rate for Jemperli in patients with ECOG PS >= 2 in community practice?",
                                stakeholders: ["HCP", "Regulator"],
                                priority: "High",
                                status: "Open"
                             },
                             {
                                id: "RQ-JEM-1.2",
                                text: "Incidence of immune-related adverse events in elderly populations (>75 years).",
                                stakeholders: ["HCP"],
                                priority: "Med",
                                status: "In Progress"
                             }
                        ]
                    }
                ]
            },
            {
                id: "PIL-JEM-002",
                name: "Value & Access",
                description: "Demonstrating superior cost-effectiveness to secure broad reimbursement.",
                gaps: [
                    {
                        id: "GAP-JEM-002",
                        title: "Budget Impact in EU-5",
                        description: "Lack of comparative budget impact models vs standard chemotherapy in frontline endometrial cancer.",
                        category: "Care Gap",
                        severity: "Med",
                        stakeholderFocus: ["payer"],
                        questions: [
                            {
                                id: "RQ-JEM-2.1",
                                text: "Incremental cost-effectiveness ratio (ICER) vs Carboplatin/Paclitaxel in dMMR patients.",
                                stakeholders: ["Payer", "Guideline"],
                                priority: "High",
                                status: "Open"
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: "IEP-TRE-2026",
        therapeuticArea: "Respiratory, Immunology & Inflammation",
        product: "Trelegy",
        version: "v4.0",
        status: "Approved",
        approvedAt: "2026-01-20",
        pillars: [
            {
                id: "PIL-TRE-001",
                name: "Standard of Care Evolution",
                description: "Transitioning patients from dual to triple therapy earlier in the COPD care path.",
                gaps: [
                    {
                        id: "GAP-TRE-001",
                        title: "Early Intervention Outcomes",
                        description: "Impact of triple therapy on lung function decline in patients with <2 exacerbations/year.",
                        category: "Clinical Outcome",
                        severity: "High",
                        stakeholderFocus: ["hcp", "guideline"],
                        questions: [
                            {
                                id: "RQ-TRE-1.1",
                                text: "Rate of FEV1 decline over 24 months in early-switch triple therapy patients.",
                                stakeholders: ["HCP", "Guideline"],
                                priority: "High",
                                status: "Open"
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: "IEP-ZEJ-2026",
        therapeuticArea: "Oncology",
        product: "Zejula",
        version: "v2.8",
        status: "Approved",
        approvedAt: "2026-03-01",
        pillars: [
            {
                id: "PIL-ZEJ-001",
                name: "Maintenance Excellence",
                description: "Maximizing time without progression in first-line ovarian cancer.",
                gaps: [
                    {
                        id: "GAP-ZEJ-001",
                        title: "Dosing Optimization",
                        description: "Real-world adherence to weight/platelet-based individualized starting dose.",
                        category: "Safety",
                        severity: "Med",
                        stakeholderFocus: ["hcp"],
                        questions: [
                            {
                                id: "RQ-ZEJ-1.1",
                                text: "Impact of dose interruptions on PFS in BRCA-wildtype patients.",
                                stakeholders: ["HCP"],
                                priority: "Med",
                                status: "Open"
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: "IEP-YEZ-2026",
        therapeuticArea: "Virology",
        product: "Yeztugo (lenacapavir)",
        version: "v1.0",
        status: "Approved",
        approvedAt: "2026-05-20",
        pillars: [
            {
                id: "PIL-YEZ-001",
                name: "Long-acting Prevention Execution",
                description: "Translate efficacy confidence into durable prevention impact through high-persistence delivery pathways.",
                gaps: [
                    {
                        id: "GAP-YEZ-001",
                        title: "Persistence and Re-engagement",
                        description: "Limited evidence on persistence durability, missed-dose recovery, and re-engagement outcomes in routine care.",
                        category: "Clinical Outcome",
                        severity: "High",
                        stakeholderFocus: ["hcp", "payer"],
                        questions: [
                            {
                                id: "RQ-YEZ-1.1",
                                text: "What are 12-month persistence and re-engagement rates for Yeztugo across clinic and community delivery models?",
                                stakeholders: ["HCP", "Payer"],
                                priority: "High",
                                status: "Open"
                            }
                        ]
                    }
                ]
            },
            {
                id: "PIL-YEZ-002",
                name: "Resistance & Surveillance Readiness",
                description: "Operationalize early-warning monitoring and actionability for breakthrough and resistance signals.",
                gaps: [
                    {
                        id: "GAP-YEZ-002",
                        title: "Sentinel Signal Framework",
                        description: "Need harmonized surveillance trigger thresholds and response protocols for emergent resistance indicators.",
                        category: "Safety",
                        severity: "Med",
                        stakeholderFocus: ["regulator", "hcp"],
                        questions: [
                            {
                                id: "RQ-YEZ-2.1",
                                text: "Which sentinel thresholds should trigger confirmatory sequencing and protocol-level response actions?",
                                stakeholders: ["Regulator", "HCP"],
                                priority: "Med",
                                status: "In Progress"
                            }
                        ]
                    }
                ]
            }
        ]
    }
];

export function useIEPIntegration() {
    const pullIEP = async (ta: string, product: string): Promise<IntegratedEvidencePlan | null> => {
        // Simulate external API call to ZS Evidence Pro
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const iep = MOCK_IEPS.find(i => i.therapeuticArea === ta && i.product === product);
        return iep || null;
    };

    return {
        pullIEP,
        availableTAs: [
            "Oncology", 
            "Respiratory, Immunology & Inflammation", 
            "Virology",
            "Vaccines", 
            "HIV (ViiV)", 
            "Infectious Diseases"
        ],
        availableProducts: [
            "Jemperli", 
            "Zejula", 
            "Trelegy", 
            "Yeztugo (lenacapavir)",
            "Nucala", 
            "Shingrix", 
            "Arexvy", 
            "Dovato"
        ]
    };
}
