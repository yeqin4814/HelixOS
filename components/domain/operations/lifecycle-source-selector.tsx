
"use client"

import React from "react"
import {
    Layers,
    Database,
    CircleCheck,
    CircleAlert,
    CircleX,
    ChevronDown,
    ChevronRight,
    Activity,
    Thermometer
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface Source {
    id: string
    name: string
    status: "healthy" | "warning" | "error"
    healthScore: number
}

interface LifecycleStage {
    id: string
    name: string
    sources: Source[]
}

const LIFECYCLE_STAGES: LifecycleStage[] = [
    {
        id: "raw",
        name: "Raw Ingestion",
        sources: [
            { id: "s1", name: "SAP_Commercial_Raw", status: "healthy", healthScore: 98 },
            { id: "s2", name: "Patient_App_Events", status: "error", healthScore: 12 },
            { id: "s3", name: "LabCorp_API_Stream", status: "warning", healthScore: 65 },
        ]
    },
    {
        id: "harmonized",
        name: "Harmonized (Silver)",
        sources: [
            { id: "s4", name: "Global_Oncology_Clean", status: "healthy", healthScore: 94 },
            { id: "s5", name: "Master_Claims_Index", status: "healthy", healthScore: 92 },
            { id: "s6", name: "EMR_Patient_Identity", status: "warning", healthScore: 78 },
        ]
    },
    {
        id: "analytical",
        name: "Analytical (Gold)",
        sources: [
            { id: "s7", name: "Oncology_Standard", status: "healthy", healthScore: 91 },
            { id: "s8", name: "Payer_Analytics_Base", status: "healthy", healthScore: 89 },
        ]
    },
    {
        id: "platinum",
        name: "Data Product",
        sources: [
            { id: "s9", name: "Commercial_Optim_v1", status: "healthy", healthScore: 99 },
            { id: "s10", name: "Outcomes_Explorer", status: "healthy", healthScore: 96 },
        ]
    }
]

export function LifecycleSourceSelector({
    onSelectSource,
    activeId
}: {
    onSelectSource: (id: string) => void
    activeId?: string | null
}) {
    const [expandedStages, setExpandedStages] = React.useState<string[]>(["raw", "platinum"])

    const toggleStage = (id: string) => {
        setExpandedStages(prev =>
            prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
        )
    }

    const getStatusIcon = (status: Source["status"], isActive: boolean) => {
        switch (status) {
            case "healthy": return <CircleCheck className={cn("h-3 w-3", isActive ? "text-white" : "text-emerald-500")} />
            case "warning": return <CircleAlert className={cn("h-3 w-3", isActive ? "text-white" : "text-amber-500")} />
            case "error": return <CircleX className={cn("h-3 w-3", isActive ? "text-white" : "text-rose-500")} />
        }
    }

    return (
        <div className="flex flex-col gap-1">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 px-2 flex items-center gap-2">
                <Layers className="h-3 w-3" />
                Lifecycle Inventory
            </h3>

            <div className="space-y-1">
                {LIFECYCLE_STAGES.map((stage) => {
                    const isExpanded = expandedStages.includes(stage.id)
                    const issuesCount = stage.sources.filter(s => s.status !== "healthy").length

                    return (
                        <div key={stage.id} className="flex flex-col gap-1">
                            <button
                                type="button"
                                onClick={() => toggleStage(stage.id)}
                                className={cn(
                                    "w-full flex items-center justify-between p-2 rounded-lg text-left transition-all focus-visible:ring-2 focus-visible:ring-indigo-500 outline-none",
                                    isExpanded ? "bg-slate-50 text-slate-900" : "text-slate-500 hover:bg-slate-50"
                                )}
                            >
                                <div className="flex items-center gap-2">
                                    {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                                    <span className="text-[11px] font-bold">{stage.name}</span>
                                </div>
                                {issuesCount > 0 && (
                                    <Badge className="bg-rose-50 text-rose-600 border-rose-100 text-[8px] h-4 px-1">
                                        {issuesCount} Issues
                                    </Badge>
                                )}
                            </button>

                            {isExpanded && (
                                <div className="pl-5 pr-2 py-1 flex flex-col gap-1 border-l-2 border-slate-100 ml-3.5 mb-2">
                                    {stage.sources.map((source) => {
                                        const isActive = activeId === source.id;
                                        return (
                                            <button
                                                key={source.id}
                                                type="button"
                                                data-testid={`source-item-${source.id}`}
                                                onClick={() => onSelectSource(source.id)}
                                                className={cn(
                                                    "group flex items-center justify-between p-1.5 rounded-md transition-all text-left w-full focus-visible:ring-2 focus-visible:ring-indigo-500 outline-none",
                                                    isActive
                                                        ? "bg-indigo-600 text-white"
                                                        : "hover:bg-slate-50 text-slate-600"
                                                )}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {getStatusIcon(source.status, isActive)}
                                                    <span className={cn(
                                                        "text-[10px] font-medium truncate max-w-[120px]",
                                                        isActive ? "text-white" : "text-slate-600"
                                                    )}>
                                                        {source.name}
                                                    </span>
                                                </div>
                                                <div className={cn(
                                                    "flex items-center gap-1.5",
                                                    isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                                )}>
                                                    <div className={cn(
                                                        "flex items-center gap-0.5 text-[9px] font-bold tabular-nums",
                                                        isActive ? "text-indigo-100" : "text-slate-400"
                                                    )}>
                                                        <Activity className="h-2.5 w-2.5" />
                                                        {source.healthScore}%
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
