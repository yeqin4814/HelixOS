"use client"

import { Badge } from "@/components/ui/badge"
import { Radar, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"
import { type BlastRadiusScenario } from "../lineage-data"

interface ImpactRadarProps {
    scenarios: BlastRadiusScenario[]
}

export function ImpactRadar({ scenarios }: ImpactRadarProps) {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                        <Radar className="h-4 w-4 text-red-600" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold font-heading">Cross-Domain Blast Radius</h3>
                        <p className="text-[10px] text-muted-foreground">Executive view: Impact across domains & ROI</p>
                    </div>
                </div>
                <Badge variant="outline" className="text-[10px] border-red-500/20 text-red-600 bg-red-500/5">
                    {scenarios.length} Critical Impacts
                </Badge>
            </div>
            <div className="divide-y divide-border">
                {scenarios.map((scenario) => (
                    <div key={scenario.sourceNodeId} className="p-4 hover:bg-muted/30 transition-colors group cursor-pointer flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10px] font-mono font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 uppercase">SYSTEMIC RISK</span>
                                </div>
                                <p className="text-sm text-foreground mt-2 leading-relaxed">
                                    {scenario.summary}
                                </p>
                            </div>
                            <div className="flex items-center gap-6 shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <MetricCell value={scenario.impactMetrics.financialRisk} label="Capital at Risk" highlight={true} />
                                <MetricCell value={scenario.impactMetrics.modelsOffline.toString()} label="Models Offline" />
                                <MetricCell value={scenario.impactMetrics.policiesViolated.toString()} label="Policies Violated" />
                            </div>
                        </div>
                        <div className="flex justify-start">
                            <button className="text-[10px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5 hover:text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 transition-colors">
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
        <div className="text-center">
            <p className={cn("text-lg font-black font-heading", highlight ? "text-red-600" : "text-slate-700")}>{value}</p>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider px-2">{label}</p>
        </div>
    )
}
