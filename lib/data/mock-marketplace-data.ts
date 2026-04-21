import { DataProduct } from "@/lib/types/marketplace"

export const MOCK_PRODUCTS: DataProduct[] = [
    {
        id: "1",
        title: "Trial Design Cohort",
        domain: "R&D",
        description: "Optimized patient cohort definitions for oncology site selection, aggregating clinical trials and real-world data.",
        tier: "Gold",
        useCases: ["Site Selection", "Feasibility", "Protocol Design"],
        sourceCount: 5,
        certified: true,
        accessStatus: "None"
    },
    {
        id: "2",
        title: "Sales Planning Analytics",
        domain: "Commercial",
        description: "Comprehensive HCP targeting inputs combining script volumes, referral patterns, and affiliation networks.",
        tier: "Silver",
        useCases: ["Territory Planning", "Targeting", "Incentive Comp"],
        sourceCount: 3,
        certified: true,
        accessStatus: "None"
    },
    {
        id: "3",
        title: "Care Gaps Engine",
        domain: "Medical",
        description: "Identifies non-adherence patterns and care gaps in chronic disease populations using claims and EHR feeds.",
        tier: "Gold",
        useCases: ["Adherence", "Patient Support", "Outcomes Research"],
        sourceCount: 8,
        certified: true,
        accessStatus: "None"
    },
    {
        id: "4",
        title: "Precision Treatment Response",
        domain: "R&D",
        description: "Linked genomic and clinical response data for biomarker discovery and patient stratification.",
        tier: "Gold",
        useCases: ["Biomarker Discovery", "Stratification", "Safety"],
        sourceCount: 4,
        certified: false,
        accessStatus: "None"
    },
    {
        id: "5",
        title: "RWE Safety Signal Detection",
        domain: "Safety",
        description: "Post-market surveillance signals derived from social listening, spontaneous reporting, and EHR data.",
        tier: "Gold",
        useCases: ["Pharmacovigilance", "Signal Detection", "Risk Mgmt"],
        sourceCount: 12,
        certified: true,
        accessStatus: "None"
    },
    {
        id: "6",
        title: "Omnichannel Marketing 360",
        domain: "Commercial",
        description: "Unified HCP engagement scoring traversing digital, personal, and congress channels.",
        tier: "Platinum",
        useCases: ["Next Best Action", "Marketing Mix", "Engagement"],
        sourceCount: 15,
        certified: true,
        accessStatus: "None"
    },
    {
        id: "7",
        title: "KOL Influence Map",
        domain: "Medical",
        description: "Network analysis of Key Opinion Leaders based on publications, trials, and speaking engagements.",
        tier: "Silver",
        useCases: ["KOL Identification", "Scientific Exchange", "MSL Planning"],
        sourceCount: 6,
        certified: true,
        accessStatus: "None"
    },
    {
        id: "8",
        title: "Supply Chain Risk Monitor",
        domain: "Operations",
        description: "Predictive API shortage modeling using internal inventory and external geopolitical risk data.",
        tier: "Gold",
        useCases: ["Risk Mitigation", "Inventory Planning", "Sourcing"],
        sourceCount: 9,
        certified: false,
        accessStatus: "None"
    }
]

export const MOCK_DATASETS = MOCK_PRODUCTS.map(p => ({
    id: p.id,
    name: p.title,
    domain: p.domain,
    description: p.description,
    quality_score: 95,
    status: "active",
    owner: "System",
    created_at: new Date().toISOString()
}))
