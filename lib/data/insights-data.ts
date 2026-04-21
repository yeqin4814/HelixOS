export type FunctionalZone = 
    | "Clinical Development"
    | "Medical Affairs"
    | "Market Access"
    | "Commercial Insights"
    | "MedTech R&D"
    | "MedTech Commercial";

export interface Stencil {
    id: string;
    title: string;
    description: string;
    functionalZone: FunctionalZone;
    isCertified: boolean;
    parameters: {
        id: string;
        label: string;
        type: "select" | "range" | "text" | "boolean";
        options?: { label: string; value: string }[];
        defaultValue: string | number | boolean;
    }[];
    icon: string;
}

export const MOCK_STENCILS: Stencil[] = [
    {
        id: "ST-001",
        title: "Patient Recruitment Optimizer",
        description: "Analyze site-level enrollment speed vs. diversity targets.",
        functionalZone: "Clinical Development",
        isCertified: true,
        icon: "Users",
        parameters: [
            { id: "p1", label: "Study Phase", type: "select", options: [{ label: "Phase II", value: "2" }, { label: "Phase III", value: "3" }], defaultValue: "3" },
            { id: "p2", label: "Target ROI", type: "range", defaultValue: 80 }
        ]
    },
    {
        id: "ST-002",
        title: "Standard of Care Drift",
        description: "Identify regional deviations in treatment patterns for NSCLC.",
        functionalZone: "Medical Affairs",
        isCertified: true,
        icon: "Activity",
        parameters: [
            { id: "p3", label: "Geography", type: "text", defaultValue: "North America" }
        ]
    },
    {
        id: "ST-003",
        title: "Budget Impact Simulator",
        description: "Predict plan-level coverage impact for new product launch.",
        functionalZone: "Market Access",
        isCertified: true,
        icon: "Scale",
        parameters: [
            { id: "p4", label: "Plan Type", type: "select", options: [{ label: "Commercial", value: "comm" }, { label: "Medicare", value: "med" }], defaultValue: "comm" }
        ]
    },
    {
        id: "ST-004",
        title: "Switch Analysis Engine",
        description: "Analyze patient persistency and reasons for therapy switching.",
        functionalZone: "Commercial Insights",
        isCertified: false,
        icon: "RefreshCcw",
        parameters: [
            { id: "p5", label: "Window (Months)", type: "range", defaultValue: 12 }
        ]
    }
];
