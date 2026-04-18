"use client"

import { HeartPulse, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { type HealthScorecard, HEALTH_SCORECARDS } from "@/lib/observability-data"

export function HealthScorecard() {
    return (
        <div className="rounded-[32px] border border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden shadow-premium flex flex-col h-full">
            <div className="flex items-center gap-4 p-8 border-b border-border/40 bg-muted/20">
                <div className="h-12 w-12 rounded-2xl bg-fuchsia-500/10 flex items-center justify-center border border-fuchsia-500/20 shadow-[0_0_15px_rgba(217,70,239,0.1)]">
                    <HeartPulse className="h-6 w-6 text-fuchsia-500 animate-pulse" />
                </div>
                <div>
                    <h3 className="text-lg font-black font-heading tracking-tight uppercase">Health Scorecards</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-black opacity-50">Global Pipeline Resilience Index</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
                {HEALTH_SCORECARDS.map((scorecard) => (
                    <ScorecardRow key={scorecard.id} scorecard={scorecard} />
                ))}
            </div>
        </div>
    )
}

function ScorecardRow({ scorecard }: { scorecard: HealthScorecard }) {
    return (
        <div className="flex flex-col gap-3 p-4 rounded-xl border border-border/30 bg-card/40 hover:bg-muted/30 transition-all group scale-100 hover:scale-[1.02]">
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-foreground tracking-tight group-hover:text-fuchsia-500 transition-colors uppercase">{scorecard.pipelineName}</h4>
                <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-muted/50 border border-border/30">
                    {scorecard.trend === "up" ? (
                        <TrendingUp className="h-3 w-3 text-success" aria-label="Trending up" />
                    ) : scorecard.trend === "down" ? (
                        <TrendingDown className="h-3 w-3 text-rose-500" aria-label="Trending down" />
                    ) : (
                        <Minus className="h-3 w-3 text-muted-foreground/40" aria-label="No change" />
                    )}
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Trend</span>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
                <div>
                    <div className="text-[9px] text-muted-foreground uppercase tracking-widest font-black mb-1 opacity-60">Health</div>
                    <div className={cn(
                        "text-base font-black font-mono tracking-tighter",
                        scorecard.healthScore >= 98 ? "text-success" :
                            scorecard.healthScore >= 95 ? "text-warning" : "text-rose-500"
                    )}>
                        {scorecard.healthScore.toFixed(1)}%
                    </div>
                </div>
                <div>
                    <div className="text-[9px] text-muted-foreground uppercase tracking-widest font-black mb-1 opacity-60">Uptime</div>
                    <div className="text-base font-black font-mono text-muted-foreground/80 tracking-tighter">{scorecard.uptime.toFixed(1)}%</div>
                </div>
                <div>
                    <div className="text-[9px] text-muted-foreground uppercase tracking-widest font-black mb-1 opacity-60">Flow</div>
                    <div className="text-base font-black font-mono text-muted-foreground/80 tracking-tighter">{scorecard.rowsProcessed}</div>
                </div>
            </div>

            {/* Mini progress bar for health score */}
            <div className="h-1.5 w-full bg-muted/40 rounded-full overflow-hidden border border-border/20">
                <div
                    className={cn(
                        "h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(var(--primary),0.3)]",
                        scorecard.healthScore >= 98 ? "bg-success" :
                            scorecard.healthScore >= 95 ? "bg-warning" : "bg-rose-500"
                    )}
                    style={{ width: `${scorecard.healthScore}%` }}
                />
            </div>
        </div>
    )
}
