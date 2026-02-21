"use client"

import { CheckCircle2, ListFilter, AlertCircle, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type CleansingTask, CLEANSING_TASKS } from "@/lib/observability-data"

export function CleansingQueue() {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm flex flex-col h-full mt-6">
            <div className="flex items-center justify-between p-4 border-b border-border bg-slate-50/50">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                        <ListFilter className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold font-heading">Automated Cleansing Queue</h3>
                        <p className="text-[10px] text-muted-foreground">Standardization & fuzzy matching in motion</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-0">
                <div className="divide-y divide-border">
                    {CLEANSING_TASKS.map((task) => (
                        <div key={task.id} className="p-4 hover:bg-muted/30 transition-colors">
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <h4 className="text-xs font-bold text-slate-800">{task.pipeline}</h4>
                                    <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">{task.ruleApplied}</p>
                                </div>
                                <TaskStatusBadge status={task.status} />
                            </div>
                            <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center gap-3">
                                    <div className="text-[10px]">
                                        <span className="text-muted-foreground uppercase tracking-wider mr-1">Rows:</span>
                                        <span className="font-bold font-mono text-slate-700">{task.rowsAffected.toLocaleString()}</span>
                                    </div>
                                    <div className="text-[10px]">
                                        <span className="text-muted-foreground uppercase tracking-wider mr-1">Time:</span>
                                        <span className="font-bold text-slate-700">{task.timeOfExecution}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

function TaskStatusBadge({ status }: { status: CleansingTask["status"] }) {
    if (status === "completed") {
        return (
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[9px] uppercase gap-1 px-1.5 py-0">
                <CheckCircle2 className="h-2.5 w-2.5" /> Done
            </Badge>
        )
    }
    if (status === "processing") {
        return (
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[9px] uppercase gap-1 px-1.5 py-0">
                <Loader2 className="h-2.5 w-2.5 animate-spin" /> Running
            </Badge>
        )
    }
    return (
        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[9px] uppercase gap-1 px-1.5 py-0">
            <AlertCircle className="h-2.5 w-2.5" /> Failed
        </Badge>
    )
}
