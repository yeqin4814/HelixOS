"use client"

import { HeartPulse, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { type HealthScorecard, HEALTH_SCORECARDS } from "@/lib/observability-data"

export function HealthScorecard() {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm flex flex-col h-full">
            <div className="flex items-center gap-3 p-4 border-b border-border bg-slate-50/50">
                <div className="h-8 w-8 rounded-lg bg-fuchsia-500/10 flex items-center justify-center">
                    <HeartPulse className="h-4 w-4 text-fuchsia-600" />
                </div>
                <div>
                    <h3 className="text-sm font-bold font-heading">Data Health Scorecards</h3>
                    <p className="text-[10px] text-muted-foreground">Live pass/fail rates across active pipelines</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {HEALTH_SCORECARDS.map((scorecard) => (
                    <ScorecardRow key={scorecard.id} scorecard={scorecard} />
                ))}
            </div>
        </div>
    )
}

function ScorecardRow({ scorecard }: { scorecard: HealthScorecard }) {
    return (
        <div className="flex flex-col gap-2 p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 tracking-tight">{scorecard.pipelineName}</h4>
                <div className="flex items-center gap-1">
                    {scorecard.trend === "up" ? (
                        <TrendingUp className="h-3 w-3 text-emerald-500" />
                    ) : scorecard.trend === "down" ? (
                        <TrendingDown className="h-3 w-3 text-red-500" />
                    ) : (
                        <Minus className="h-3 w-3 text-slate-400" />
                    )}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-1">
                <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-0.5">Health</div>
                    <div className={cn(
                        "text-sm font-black font-mono",
                        scorecard.healthScore >= 98 ? "text-emerald-600" :
                            scorecard.healthScore >= 95 ? "text-amber-600" : "text-red-600"
                    )}>
                        {scorecard.healthScore.toFixed(1)}%
                    </div>
                </div>
                <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-0.5">Uptime</div>
                    <div className="text-sm font-bold font-mono text-slate-700">{scorecard.uptime.toFixed(1)}%</div>
                </div>
                <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-0.5">Processed</div>
                    <div className="text-sm font-bold font-mono text-slate-700">{scorecard.rowsProcessed}</div>
                </div>
            </div>

            {/* Mini progress bar for health score */}
            <div className="h-1.5 w-full bg-slate-200 rounded-full mt-1 overflow-hidden">
                <div
                    className={cn(
                        "h-full rounded-full",
                        scorecard.healthScore >= 98 ? "bg-emerald-500" :
                            scorecard.healthScore >= 95 ? "bg-amber-500" : "bg-red-500"
                    )}
                    style={{ width: `${scorecard.healthScore}%` }}
                />
            </div>
        </div>
    )
}
