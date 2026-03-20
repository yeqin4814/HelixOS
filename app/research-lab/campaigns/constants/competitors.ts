import { Users, Globe, Target, ShieldCheck } from "lucide-react"

export const COMPETITORS = [
    {
        name: "Abraxa-V",
        company: "MedTech Global",
        phase: "Phase III",
        efficacy: 82,
        safety: 91,
        marketShare: "12%",
        trend: "up",
        status: "Active"
    },
    {
        name: "Zenith-01",
        company: "NovaBiotech",
        phase: "Phase IIb",
        efficacy: 78,
        safety: 85,
        marketShare: "4%",
        trend: "down",
        status: "Recruiting"
    },
    {
        name: "OmniGraft",
        company: "Synapse Labs",
        phase: "Marketed",
        efficacy: 85,
        safety: 88,
        marketShare: "28%",
        trend: "stable",
        status: "Approved"
    }
]

export const QUICK_STATS = [
    { label: "Active Competitors", value: "32", detail: "+4 this month", icon: Users, color: "text-blue-500" },
    { label: "Market TAM", value: "$4.2B", detail: "8.2% CAGR", icon: Globe, color: "text-indigo-500" },
    { label: "Efficacy Gap", value: "+12%", detail: "Vs Industry Standard", icon: Target, color: "text-emerald-500" },
    { label: "Strategy Fragility", value: "Low", detail: "Resilient Positioning", icon: ShieldCheck, color: "text-orange-500" }
]
