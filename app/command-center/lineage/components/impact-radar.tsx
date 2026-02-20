"use client"

import { Badge } from "@/components/ui/badge"
import { Radar, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { type ImpactEvent } from "../lineage-data"

interface ImpactRadarProps {
    events: ImpactEvent[]
}

export function ImpactRadar({ events }: ImpactRadarProps) {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                        <Radar className="h-4 w-4 text-red-600" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold font-heading">Impact Radar</h3>
                        <p className="text-[10px] text-muted-foreground">Upstream change events → downstream blast radius</p>
                    </div>
                </div>
                <Badge variant="outline" className="text-[10px] border-red-500/20 text-red-600 bg-red-500/5">
                    {events.length} Active
                </Badge>
            </div>
            <div className="divide-y divide-border">
                {events.map((event) => (
                    <div key={event.id} className="p-4 hover:bg-muted/30 transition-colors group cursor-pointer">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10px] font-mono text-muted-foreground">{event.id}</span>
                                    <SeverityBadge severity={event.severity} />
                                    <StatusBadge status={event.status} />
                                </div>
                                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                                    {event.event}
                                </p>
                                <p className="text-[11px] text-muted-foreground mt-0.5">
                                    Source: {event.source}
                                </p>
                            </div>
                            <div className="flex items-center gap-4 shrink-0">
                                <MetricCell value={event.affectedAssets} label="Assets" />
                                <MetricCell value={event.affectedModels} label="Models" />
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    <span className="text-[10px]">{event.timestamp}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

/* ─── Small, focused sub-components ─── */

function SeverityBadge({ severity }: { severity: ImpactEvent["severity"] }) {
    return (
        <Badge
            variant="outline"
            className={cn(
                "text-[9px] uppercase tracking-wider",
                severity === "critical" && "border-red-500/30 text-red-600 bg-red-500/5",
                severity === "high" && "border-amber-500/30 text-amber-600 bg-amber-500/5",
                severity === "medium" && "border-blue-500/30 text-blue-600 bg-blue-500/5",
            )}
        >
            {severity}
        </Badge>
    )
}

function StatusBadge({ status }: { status: ImpactEvent["status"] }) {
    return (
        <Badge
            variant="outline"
            className={cn(
                "text-[9px] uppercase tracking-wider",
                status === "action-required" && "border-red-500/30 text-red-600 bg-red-500/5 animate-pulse",
                status === "investigating" && "border-amber-500/30 text-amber-600 bg-amber-500/5",
                status === "mitigated" && "border-emerald-500/30 text-emerald-600 bg-emerald-500/5",
            )}
        >
            {status}
        </Badge>
    )
}

function MetricCell({ value, label }: { value: number; label: string }) {
    return (
        <div className="text-center">
            <p className="text-lg font-black font-heading text-foreground">{value}</p>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
    )
}
