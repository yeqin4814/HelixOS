"use client"

import React from "react"
import { Users, Pill, GitCompare, Activity, ArrowUpRight, Binary, LayoutDashboard } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/ui/page-header"
import { PicoCard } from "@/components/domain/evidence-center"
import { StakeholderType } from "@/lib/evidence-center/types"

interface StudyCanvasProps {
    stakeholderMode: StakeholderType
    config: any
    setActiveWorkflowElement: (element: any) => void
    prePopulatedPico?: {
        population?: string | null
        intervention?: string | null
        comparator?: string | null
        outcome?: string | null
        source?: string | null
    }
}

export function StudyCanvas({
    stakeholderMode,
    config,
    setActiveWorkflowElement,
    prePopulatedPico
}: StudyCanvasProps) {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500 pb-20">
            <PageHeader
                title="Study"
                secondaryTitle="Canvas"
                description={stakeholderMode === 'regulator'
                    ? "Interactive environment for specifying target-trial emulation parameters and PICO definitions aligned with ICH-E9 standards."
                    : stakeholderMode === 'payer'
                        ? "Design value-based evidence studies and comparative effectiveness analysis for reimbursement submission."
                        : "Define clinical investigation parameters for HCP-led observational studies and retrospective analysis."
                }
                badge={config.objectiveTitle}
                badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
                icon={LayoutDashboard}
                className="pb-0"
                size="compact"
            >
                <div className="flex items-center gap-3">
                    <div className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-muted/30 text-muted-foreground/60 border border-border/50 shadow-sm">
                        Protocol ID: EVD-001-A
                    </div>
                    {prePopulatedPico?.source && (
                        <div className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-500 border border-blue-200 shadow-sm">
                            Source: {prePopulatedPico.source}
                        </div>
                    )}
                </div>
            </PageHeader>

            <div className="rounded-2xl bg-card border border-border p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Lifecycle Manifest</h3>
                        <p className="text-xs text-muted-foreground mt-1">Operational Blueprint Tracker</p>
                    </div>
                    <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-medium text-emerald-700">Phase 1 Active</span>
                    </div>
                </div>
                
                <div className="flex gap-4 overflow-x-auto pb-2">
                    <PhaseCard title="Protocol Design" phase="Phase 01" active />
                    <PhaseCard title="Data Feasibility" phase="Phase 02" />
                    <PhaseCard title="Analytic Model" phase="Phase 03" />
                    <PhaseCard title="Evidence Output" phase="Phase 04" />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <PicoCard
                    icon={Users}
                    title="Population"
                    description={prePopulatedPico?.population || (stakeholderMode === 'regulator'
                        ? "Oncology MM Cohort"
                        : stakeholderMode === 'payer'
                            ? "High-Risk Cost Cohort"
                            : stakeholderMode === 'hcp'
                                ? "Multi-morbid Elderly"
                                : "Cross-stakeholder Discovery Cohort")}
                    color="indigo-600"
                    standards={["OMOP", "RxNorm", "SNOMED"]}
                    onClick={() => setActiveWorkflowElement("population")}
                    testId="pico-population-card"
                />
                <PicoCard
                    icon={Pill}
                    title="Intervention"
                    description={prePopulatedPico?.intervention || "Daratumumab + SoC"}
                    color="emerald-600"
                    standards={["RxNorm", "NDC", "CVX"]}
                    onClick={() => setActiveWorkflowElement("intervention")}
                    testId="pico-intervention-card"
                />
                <PicoCard
                    icon={GitCompare}
                    title="Comparator"
                    description={prePopulatedPico?.comparator || "Standard of Care"}
                    color="amber-600"
                    standards={["ATC", "RxNorm", "LOINC"]}
                    onClick={() => setActiveWorkflowElement("comparator")}
                    testId="pico-comparator-card"
                />
                <PicoCard
                    icon={Activity}
                    title="Outcome"
                    description={prePopulatedPico?.outcome || "Overall Survival (OS)"}
                    color="violet-600"
                    standards={["ICD-10", "MedDRA", "CPT4"]}
                    onClick={() => setActiveWorkflowElement("outcome")}
                    testId="pico-outcome-card"
                />
            </div>
            
            <div className="rounded-2xl bg-primary text-primary-foreground p-6 flex items-center justify-between border-b-4 border-primary/80">
                <div className="flex gap-4 items-center">
                    <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Binary className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold">Inference Pipeline Primed</p>
                        <p className="text-xs text-primary-foreground/70">4 Validated Components</p>
                    </div>
                </div>
                <div className="h-10 w-10 bg-white text-primary rounded-full flex items-center justify-center">
                    <ArrowUpRight className="h-5 w-5" />
                </div>
            </div>
        </div>
    )
}

function PhaseCard({ title, phase, active = false }: { title: string; phase: string; active?: boolean }) {
    return (
        <div className={cn(
            "flex-1 min-w-[140px] rounded-xl p-4 text-center border transition-all",
            active 
                ? "bg-primary border-primary text-primary-foreground shadow-sm" 
                : "bg-muted/30 border-border text-muted-foreground hover:bg-muted/50"
        )}>
            <div className={cn("text-[10px] font-semibold uppercase tracking-wider mb-2", active ? "text-primary-foreground/70" : "text-muted-foreground")}>{phase}</div>
            <div className={cn("text-sm font-semibold", active ? "text-primary-foreground" : "text-foreground")}>
                {title}
            </div>
        </div>
    )
}
