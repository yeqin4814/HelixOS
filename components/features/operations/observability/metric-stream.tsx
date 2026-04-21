"use client"

import { ActivitySquare, AlertTriangle, AlertCircle, CheckCircle2, ChevronRight, Clock, Info } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { type MetricEvent, METRIC_EVENTS } from "@/lib/data/observability-data"

export function MetricStream() {
    return (
        <div className="rounded-2xl border border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden shadow-premium flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-border/40 bg-muted/20">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <ActivitySquare className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-base font-black font-heading tracking-tight">Continuous Monitoring</h3>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] font-bold opacity-70">Real-time Telemetry & Threshold Orchestration</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-success/10 border border-success/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                    </span>
                    <span className="text-[9px] font-black text-success uppercase tracking-widest">Live Stream</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {METRIC_EVENTS.map((event) => (
                    <MetricCard key={event.id} event={event} />
                ))}
            </div>
        </div>
    )
}

function MetricCard({ event }: { event: MetricEvent }) {
    const isCritical = event.severity === "critical"
    const isWarning = event.severity === "warning"

    return (
        <div className={cn(
            "group flex flex-col p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.01] cursor-pointer",
            isCritical ? "border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 shadow-[0_0_20px_rgba(244,63,94,0.05)]" :
                isWarning ? "border-warning/30 bg-warning/5 hover:bg-warning/10 shadow-[0_0_20px_rgba(245,158,11,0.05)]" :
                    "border-border/40 bg-card hover:bg-muted/30 shadow-sm"
        )}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    {isCritical ? <AlertCircle className="h-4 w-4 text-rose-500 animate-pulse" aria-label="Critical severity" /> :
                        isWarning ? <AlertTriangle className="h-4 w-4 text-warning" aria-label="Warning severity" /> :
                            <Info className="h-4 w-4 text-indigo-500" aria-label="Info severity" />}
                    <h4 className={cn("text-sm font-bold tracking-tight", isCritical && "text-rose-500", isWarning && "text-warning")}>
                        {event.title}
                    </h4>
                </div>
                <Badge variant="outline" className={cn(
                    "text-[8px] uppercase tracking-widest font-black border-2",
                    event.status === "alerting" && "border-rose-500/50 text-rose-500 bg-rose-500/10 shadow-[0_0_10px_rgba(244,63,94,0.2)]",
                    event.status === "monitoring" && "border-warning/50 text-warning bg-warning/10",
                    event.status === "resolved" && "border-success/50 text-success bg-success/10",
                )}>
                    {event.status}
                </Badge>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="bg-muted/30 rounded-xl p-3 border border-border/30 flex flex-col justify-center items-center backdrop-blur-sm">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black mb-1.5 opacity-60">Metric</p>
                    <p className={cn("text-xl font-black font-mono tracking-tighter", isCritical ? "text-rose-500" : isWarning ? "text-warning" : "text-foreground")}>
                        {event.actualValue}
                    </p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3 border border-border/30 flex flex-col justify-center items-center backdrop-blur-sm">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black mb-1.5 opacity-60">Limit</p>
                    <p className="text-sm font-black font-mono text-muted-foreground/80">
                        {event.thresholdValue}
                    </p>
                </div>
                <div className="bg-muted/30 rounded-xl p-3 border border-border/30 flex flex-col justify-center items-center backdrop-blur-sm overflow-hidden">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-black mb-1.5 opacity-60">Origin</p>
                    <p className="text-[10px] font-black text-foreground truncate w-full px-1 text-center uppercase tracking-wider">
                        {event.pipeline}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-2 text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors">
                    <Clock className="h-3 w-3" />
                    <span className="text-[9px] font-bold uppercase tracking-widest">{event.timestamp}</span>
                    <span className="text-[9px] opacity-50">•</span>
                    <span className="text-[9px] font-mono font-bold tracking-tighter">{event.id}</span>
                </div>

                {event.status === "alerting" && (
                    <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-all group/btn">
                        Details <ChevronRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                )}
            </div>
        </div>
    )
}
