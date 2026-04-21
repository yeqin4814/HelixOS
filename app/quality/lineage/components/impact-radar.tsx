"use client"

import { Badge } from "@/components/atomic/badge"
import { Radar, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"
import { type BlastRadiusScenario } from "../lineage-data"

interface ImpactRadarProps {
    scenarios: BlastRadiusScenario[]
}

export function ImpactRadar({ scenarios }: ImpactRadarProps) {
    return (
        <div className="rounded-2xl border border-border/50 bg-card/50 backdrop-blur-xl overflow-hidden shadow-premium">
            <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center border border-red-500/20">
                        <Radar className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black font-heading uppercase tracking-wider">Cross-Domain Blast Radius</h3>
                        <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-tight">Executive view • Impact across domains & ROI</p>
                    </div>
                </div>
                <Badge variant="outline" className="text-[10px] font-black border-red-500/30 text-red-600 dark:text-red-400 bg-red-500/10 uppercase tracking-widest px-3">
                    {scenarios.length} Critical Impacts
                </Badge>
            </div>
            <div className="divide-y divide-border/50">
                {scenarios.map((scenario) => (
                    <div key={scenario.sourceNodeId} className="p-4 hover:bg-muted/30 transition-all group cursor-pointer flex flex-col gap-4">
                        <div className="flex items-start justify-between gap-6">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-[10px] font-mono font-black text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20 uppercase tracking-widest">SYSTEMIC RISK</span>
                                </div>
                                <p className="text-sm text-foreground/90 mt-2 leading-relaxed font-medium line-clamp-2 italic">
                                    "{scenario.summary}"
                                </p>
                            </div>
                            <div className="flex items-center gap-8 shrink-0 bg-muted/40 p-4 px-6 rounded-2xl border border-border/50 shadow-sm backdrop-blur-md">
                                <MetricCell value={scenario.impactMetrics.financialRisk} label="Capital at Risk" highlight={true} />
                                <MetricCell value={scenario.impactMetrics.modelsOffline.toString()} label="Models Offline" />
                                <MetricCell value={scenario.impactMetrics.policiesViolated.toString()} label="Policies Violated" />
                            </div>
                        </div>
                        <div className="flex justify-start">
                            <button className="text-[9px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 flex items-center gap-2 hover:text-amber-700 dark:hover:text-amber-300 bg-amber-500/10 px-4 py-1.5 rounded-full border border-amber-500/30 transition-all hover:scale-105 shadow-sm">
                                <AlertTriangle className="h-3 w-3" />
                                Escalate to Operations
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

/* ─── Small, focused sub-components ─── */

function MetricCell({ value, label, highlight = false }: { value: string; label: string; highlight?: boolean }) {
    return (
        <div className="text-center group/metric">
            <p className={cn(
                "text-xl font-black font-mono tracking-tighter transition-all group-hover/metric:scale-110", 
                highlight ? "text-red-600 dark:text-red-400" : "text-foreground"
            )}>{value}</p>
            <p className="text-[9px] text-muted-foreground/60 uppercase tracking-widest px-2 font-bold whitespace-nowrap">{label}</p>
        </div>
    )
}
