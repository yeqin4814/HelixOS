"use client"

import { ActivitySquare, AlertTriangle, AlertCircle, CheckCircle2, ChevronRight, Clock, Info } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type MetricEvent, METRIC_EVENTS } from "@/lib/observability-data"

export function MetricStream() {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm flex flex-col h-full">
            <div className="flex items-center justify-between p-4 border-b border-border bg-slate-50/50">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                        <ActivitySquare className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold font-heading">Continuous Monitoring & Alerting</h3>
                        <p className="text-[10px] text-muted-foreground">Real-time DQM metric stream and threshold alerts</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2 mr-1">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Live Stream</span>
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
            "group flex flex-col p-4 rounded-xl border transition-all duration-200 hover:shadow-md cursor-pointer",
            isCritical ? "border-red-200 bg-red-50/30 hover:bg-red-50/50" :
                isWarning ? "border-amber-200 bg-amber-50/30 hover:bg-amber-50/50" :
                    "border-border bg-background hover:bg-muted/50"
        )}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    {isCritical ? <AlertCircle className="h-4 w-4 text-red-600" /> :
                        isWarning ? <AlertTriangle className="h-4 w-4 text-amber-600" /> :
                            <Info className="h-4 w-4 text-blue-600" />}
                    <h4 className={cn("text-sm font-bold", isCritical && "text-red-900", isWarning && "text-amber-900")}>
                        {event.title}
                    </h4>
                </div>
                <Badge variant="outline" className={cn(
                    "text-[9px] uppercase tracking-wider font-bold",
                    event.status === "alerting" && "border-red-500/30 text-red-600 bg-red-500/5 animate-pulse",
                    event.status === "monitoring" && "border-amber-500/30 text-amber-600 bg-amber-500/5",
                    event.status === "resolved" && "border-emerald-500/30 text-emerald-600 bg-emerald-500/5",
                )}>
                    {event.status}
                </Badge>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="bg-white/60 rounded-lg p-2 border border-slate-100 flex flex-col justify-center items-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 text-center truncate w-full">{event.metricName}</p>
                    <p className={cn("text-lg font-black font-mono", isCritical ? "text-red-600" : isWarning ? "text-amber-600" : "text-slate-700")}>
                        {event.actualValue}
                    </p>
                </div>
                <div className="bg-white/60 rounded-lg p-2 border border-slate-100 flex flex-col justify-center items-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 text-center">Threshold</p>
                    <p className="text-sm font-bold font-mono text-slate-500">
                        {event.thresholdValue}
                    </p>
                </div>
                <div className="bg-white/60 rounded-lg p-2 border border-slate-100 flex flex-col justify-center items-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 text-center">Pipeline</p>
                    <p className="text-xs font-bold text-slate-700 text-center truncate w-full px-1">
                        {event.pipeline}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span className="text-[10px]">{event.timestamp}</span>
                    <span className="text-[10px] mx-1">•</span>
                    <span className="text-[10px] font-mono">{event.id}</span>
                </div>

                {event.status === "alerting" && (
                    <button className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-700 transition-colors">
                        View Details <ChevronRight className="h-3 w-3" />
                    </button>
                )}
            </div>
        </div>
    )
}
