import { LucideIcon, Beaker, Users, ShieldAlert, Truck, TrendingUp } from "lucide-react"

export interface UseCaseData {
    id: string
    title: string
    category: "Clinical Development" | "Commercial" | "Safety" | "RWE" | "Ops"
    description: string
    volume: number // Number of analytics projects
    dataSources: string[]
    rank: number
    isExtracted?: boolean
}

export const MOCK_USE_CASES: UseCaseData[] = [
    // Clinical Development and Research
    {
        id: "uc-1",
        title: "Patient Identification for Trials",
        category: "Clinical Development",
        description: "Utilizing EHR data to identify eligible patients for clinical trials, accelerating recruitment.",
        volume: 45,
        dataSources: ["EHR", "Patient Registry", "Claims"],
        rank: 1
    },
    {
        id: "uc-2",
        title: "Protocol Optimization",
        category: "Clinical Development",
        description: "Analyzing real-world patient characteristics to design more realistic inclusion/exclusion criteria.",
        volume: 32,
        dataSources: ["RWD", "Historical Trials", "EHR"],
        rank: 2
    },
    {
        id: "uc-3",
        title: "Synthetic Control Arms",
        category: "Clinical Development",
        description: "Using historical patient data to create control groups, reducing the need for placebo patients.",
        volume: 18,
        dataSources: ["Historical Trials", "RWD"],
        rank: 3
    },
    {
        id: "uc-4",
        title: "Drug Repurposing",
        category: "Clinical Development",
        description: "Analyzing patient data to find new indications for existing drugs.",
        volume: 24,
        dataSources: ["Genomic Data", "Claims", "Literature"],
        rank: 4,
        isExtracted: true
    },

    // Commercial and Marketing Strategy
    {
        id: "uc-5",
        title: "Patient Journey Analysis",
        category: "Commercial",
        description: "Mapping the patient's path from diagnosis to treatment, identifying gaps in care.",
        volume: 120,
        dataSources: ["Claims", "EHR", "Pharmacy Logs"],
        rank: 1
    },
    {
        id: "uc-6",
        title: "Patient Segmentation",
        category: "Commercial",
        description: "Segmenting populations by disease severity, behavior, or genotype for targeted marketing.",
        volume: 85,
        dataSources: ["Claims", "Genomic Data", "CRM"],
        rank: 2
    },
    {
        id: "uc-7",
        title: "Physician Targeting",
        category: "Commercial",
        description: "Identifying high-prescribing physicians for specific patient profiles.",
        volume: 64,
        dataSources: ["Script Volume", "Claims", "KOL Data"],
        rank: 3
    },

    // Safety and Pharmacovigilance
    {
        id: "uc-8",
        title: "Adverse Event Detection",
        category: "Safety",
        description: "Identifying safety signals in real-time post-market.",
        volume: 55,
        dataSources: ["FAERS", "Social Media", "EHR"],
        rank: 1
    },
    {
        id: "uc-9",
        title: "Post-Authorization Safety Studies (PASS)",
        category: "Safety",
        description: "Conducting observational studies to monitor long-term safety.",
        volume: 28,
        dataSources: ["Claims", "EHR", "Registries"],
        rank: 2
    },

    // Real-World Evidence (RWE) and Medical Affairs
    {
        id: "uc-10",
        title: "Comparative Effectiveness Research",
        category: "RWE",
        description: "Evaluating how treatments perform in real-world settings compared to clinical trials.",
        volume: 92,
        dataSources: ["EHR", "Claims", "Registries"],
        rank: 1
    },
    {
        id: "uc-11",
        title: "Patient-Reported Outcomes (PROs)",
        category: "RWE",
        description: "Analyzing quality of life and patient-reported symptoms.",
        volume: 42,
        dataSources: ["App Data", "Surveys", "EHR"],
        rank: 2
    },

    // Operational Efficiency
    {
        id: "uc-12",
        title: "Supply Chain/Demand Forecasting",
        category: "Ops",
        description: "Predicting drug demand to optimize inventory.",
        volume: 78,
        dataSources: ["Sales Data", "IoT Logs", "Market Trends"],
        rank: 1
    }
]

export const CATEGORY_METADATA: Record<string, { icon: LucideIcon, color: string }> = {
    "Clinical Development": { icon: Beaker, color: "text-blue-500" },
    "Commercial": { icon: TrendingUp, color: "text-emerald-500" },
    "Safety": { icon: ShieldAlert, color: "text-rose-500" },
    "RWE": { icon: Users, color: "text-purple-500" },
    "Ops": { icon: Truck, color: "text-amber-500" }
}
