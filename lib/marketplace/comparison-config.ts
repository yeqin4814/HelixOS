import { TrendingUp, Database, Users } from "lucide-react"
import { ComparisonCategory } from "@/components/features/marketplace/comparison-grid"

export const MARKETPLACE_COMPARISON_CONFIG: ComparisonCategory[] = [
    {
        name: "Fit-for-Purpose Scores",
        icon: TrendingUp,
        fields: [
            { label: "Overall Score", key: "overall", type: "score" },
            { label: "Completeness", key: "completeness", type: "score" },
            { label: "Accuracy", key: "accuracy", type: "score" },
            { label: "Coverage", key: "coverage", type: "score" },
        ]
    },
    {
        name: "Data Characteristics",
        icon: Database,
        fields: [
            { label: "Vendor", key: "vendor", type: "text" },
            { label: "Patients", key: "patientsCount", type: "text" },
            { label: "Hist. Records", key: "recordsHistory", type: "text" },
            { label: "Domain", key: "domain", type: "badge" },
            { label: "Tier", key: "tier", type: "badge" },
        ]
    },
    {
        name: "Market Presence",
        icon: Users,
        fields: [
            { label: "Projects Used", key: "projectsUsed", type: "badge" },
            { label: "Freshness", key: "freshness", type: "text" },
            { label: "Trust Score", key: "trustScore", type: "badge" },
        ]
    }
]
