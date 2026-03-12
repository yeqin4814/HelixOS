"use client"

import React from "react"
import { Users, Pill, Target, GitCompare, Activity } from "lucide-react"
import { cn } from "@/lib/utils"
import { PicoCard } from "@/components/domain/evidence-center"
import { StakeholderType } from "@/lib/evidence-center/types"

interface StudyCanvasProps {
    stakeholderMode: StakeholderType
    config: any
    setActiveWorkflowElement: (element: any) => void
}

export function StudyCanvas({
    stakeholderMode,
    config,
    setActiveWorkflowElement
}: StudyCanvasProps) {
    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="space-y-3">
                <div className="flex items-center gap-2">
                    <div className={cn("px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest",
                        stakeholderMode === 'regulator' ? "bg-indigo-100 text-indigo-700 border border-indigo-200" :
                            stakeholderMode === 'payer' ? "bg-emerald-100 text-emerald-700 border border-emerald-200" :
                                stakeholderMode === 'hcp' ? "bg-violet-100 text-violet-700 border border-violet-200" :
                                    "bg-muted text-muted-foreground border border-border"
                    )}>
                        {config.objectiveTitle}
                    </div>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                    Evidence Design <span className="text-muted-foreground/40 font-medium">Canvas</span>
                </h2>
                <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
                    {stakeholderMode === 'regulator'
                        ? "Target Trial Emulation (TTE) workflow enabled. Mapping real-world data to a hypothetical trial protocol for causal inference."
                        : stakeholderMode === 'payer'
                            ? "Value-based assessment active. Benchmarking evidence against clinical endpoints and cost-effectiveness thresholds."
                            : stakeholderMode === 'hcp'
                                ? "High-integrity clinical research portal. Coordinating evidence generation for peer-reviewed medical communications."
                                : "General evidence workbench mode. Explore balanced hypotheses before specializing toward regulator, payer, or HCP priorities."}
                </p>
            </div>

            <div className="pt-2 pb-4 px-4 py-3 rounded-xl glass border border-white/40 shadow-sm">
                <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">E2E Lifecycle Tracking</h2>
                <div className="flex gap-2">
                    <PhaseCard title="Protocol Design" phase="Phase 1" active />
                    <Separator />
                    <PhaseCard title="Data Feasibility" phase="Phase 2" />
                    <Separator />
                    <PhaseCard title="Analytics" phase="Phase 3" />
                    <Separator />
                    <PhaseCard title="Communication" phase="Phase 4" />
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <PicoCard
                    icon={Users}
                    title="Population"
                    description={stakeholderMode === 'regulator'
                        ? "Oncology MM Cohort"
                        : stakeholderMode === 'payer'
                            ? "High-Risk Cost Cohort"
                            : stakeholderMode === 'hcp'
                                ? "Multi-morbid Elderly"
                                : "Cross-stakeholder Discovery Cohort"}
                    color="indigo-600"
                    standards={["OMOP", "RxNorm"]}
                    onClick={() => setActiveWorkflowElement("population")}
                    testId="pico-population-card"
                />
                <PicoCard
                    icon={Pill}
                    title="Intervention"
                    description="Daratumumab + SoC"
                    color="emerald-600"
                    standards={["RxNorm", "NDC"]}
                    onClick={() => setActiveWorkflowElement("intervention")}
                    testId="pico-intervention-card"
                />
                <PicoCard
                    icon={GitCompare}
                    title="Comparator"
                    description="Standard of Care"
                    color="amber-600"
                    standards={["ATC", "RxNorm"]}
                    onClick={() => setActiveWorkflowElement("comparator")}
                    testId="pico-comparator-card"
                />
                <PicoCard
                    icon={Activity}
                    title="Outcome"
                    description="Overall Survival (OS)"
                    color="violet-600"
                    standards={["ICD-10", "MedDRA"]}
                    onClick={() => setActiveWorkflowElement("outcome")}
                    testId="pico-outcome-card"
                />
            </div>
        </div>
    )
}

function PhaseCard({ title, phase, active = false }: { title: string; phase: string; active?: boolean }) {
    return (
        <div className={cn(
            "flex-1 rounded-xl p-3 text-center border transition-all",
            active ? "bg-indigo-50 border-indigo-200" : "bg-muted/50 border-border opacity-50"
        )}>
            <div className={cn("text-[8px] font-bold uppercase mb-1", active ? "text-indigo-500" : "text-muted-foreground")}>{phase}</div>
            <div className={cn("text-[10px] md:text-xs font-bold", active ? "text-indigo-700" : "text-foreground")}>{title}</div>
        </div>
    )
}

function Separator() {
    return (
        <div className="w-4 flex items-center justify-center opacity-50">
            <Target className="h-3 w-3 text-muted-foreground/40" />
        </div>
    )
}
