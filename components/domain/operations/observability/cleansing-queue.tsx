"use client"

import { CheckCircle2, ListFilter, AlertCircle, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type CleansingTask, CLEANSING_TASKS } from "@/lib/observability-data"

export function CleansingQueue() {
    return (
        <div className="rounded-2xl border border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden shadow-premium flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-border/40 bg-muted/20">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <ListFilter className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                        <h3 className="text-base font-black font-heading tracking-tight">Automated Cleansing</h3>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] font-bold opacity-70">Fuzzy Matching & Normalization Engine</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-0">
                <div className="divide-y divide-border/30">
                    {CLEANSING_TASKS.map((task) => (
                        <div key={task.id} className="p-5 hover:bg-muted/30 transition-all group">
                            <div className="flex items-start justify-between mb-3">
                                <div className="space-y-1">
                                    <h4 className="text-sm font-bold tracking-tight text-foreground group-hover:text-emerald-500 transition-colors">{task.pipeline}</h4>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 font-mono">{task.ruleApplied}</p>
                                </div>
                                <TaskStatusBadge status={task.status} />
                            </div>
                            <div className="flex items-center justify-between mt-4">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1.5 text-[9px]">
                                        <span className="text-muted-foreground/40 font-black uppercase tracking-widest">Rows</span>
                                        <span className="font-black font-mono text-foreground bg-muted/50 px-2 py-0.5 rounded-md border border-border/30">{task.rowsAffected.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[9px]">
                                        <span className="text-muted-foreground/40 font-black uppercase tracking-widest">Execution</span>
                                        <span className="font-black text-muted-foreground/80">{task.timeOfExecution}</span>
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
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/50 text-[8px] font-black uppercase tracking-widest gap-1.5 px-2 py-0.5 shadow-[0_0_10px_rgba(16,185,129,0.15)]">
                <CheckCircle2 className="h-2.5 w-2.5" /> Done
            </Badge>
        )
    }
    if (status === "processing") {
        return (
            <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/50 text-[8px] font-black uppercase tracking-widest gap-1.5 px-2 py-0.5">
                <Loader2 className="h-2.5 w-2.5 animate-spin" /> Running
            </Badge>
        )
    }
    return (
        <Badge variant="outline" className="bg-rose-500/10 text-rose-500 border-rose-500/50 text-[8px] font-black uppercase tracking-widest gap-1.5 px-2 py-0.5 shadow-[0_0_10px_rgba(244,63,94,0.15)]">
            <AlertCircle className="h-2.5 w-2.5" /> Failed
        </Badge>
    )
}
