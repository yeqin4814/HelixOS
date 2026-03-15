"use client"

import { UserX, ShieldAlert, CheckCircle2, Clock, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function RightToBeForgottenQueue() {
    return (
        <div className="h-full flex flex-col pt-4">
            <div className="mb-6 px-4 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-black font-heading tracking-tight flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]">
                            <UserX className="h-6 w-6 text-rose-500" />
                        </div>
                        <span className="uppercase tracking-wider">Privacy & RTBF Deletion Queue</span>
                    </h2>
                    <p className="text-xs text-muted-foreground/60 font-bold uppercase tracking-tight mt-2 flex items-center gap-2">
                        <ShieldAlert className="h-3 w-3" />
                        Orchestrate cross-system data deletions for CCPA/GDPR compliance
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-4 px-6 py-4 text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest border-y border-border/50 bg-muted/20 backdrop-blur-sm">
                <div className="col-span-3">Entity ID / Signature</div>
                <div className="col-span-3">Request Origin</div>
                <div className="col-span-2">Deadline</div>
                <div className="col-span-2 text-center">Execution Confidence</div>
                <div className="col-span-2 text-right">Status</div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <RTBFRow
                    entityId="USR-892110"
                    origin="CCPA Portal - EU Region"
                    deadline="48 HOURS"
                    confidence={99.8}
                    status="Processing"
                />
                <RTBFRow
                    entityId="USR-110294"
                    origin="Customer Support Ticket"
                    deadline="12 HOURS"
                    confidence={85.4}
                    status="Manual Blocked"
                />
                <RTBFRow
                    entityId="USR-304911"
                    origin="GDPR Automation"
                    deadline="5 DAYS"
                    confidence={100}
                    status="Completed"
                />
            </div>
        </div>
    )
}

function RTBFRow({ entityId, origin, deadline, confidence, status }: any) {
    const isCompleted = status === "Completed"
    const isBlocked = status === "Manual Blocked"

    return (
        <div className={cn(
            "grid grid-cols-12 gap-4 px-4 py-4 items-center rounded-2xl border transition-all duration-300 group hover:shadow-premium",
            isBlocked 
                ? 'bg-amber-500/5 border-amber-500/20 hover:bg-amber-500/10' 
                : 'bg-card/40 border-border/50 hover:border-primary/30 hover:bg-card/60'
        )}>
            <div className="col-span-3">
                <div className="font-mono font-black text-foreground truncate pr-2 tracking-tighter">{entityId}</div>
                <div className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tight">SHA-256 Verified</div>
            </div>
            <div className="col-span-3 text-xs font-bold text-muted-foreground/70 truncate uppercase tracking-tight">{origin}</div>
            <div className="col-span-2 flex items-center gap-2 text-[11px] font-mono font-bold text-foreground/80 bg-muted/40 w-fit px-2 py-1 rounded-lg border border-border/50">
                <Clock className="h-3.5 w-3.5 opacity-40" />
                {deadline}
            </div>
            <div className="col-span-2 px-4">
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-muted-foreground/40 uppercase">Confidence</span>
                        <span className={cn("text-[10px] font-black font-mono", confidence >= 95 ? 'text-emerald-500' : 'text-amber-500')}>{confidence}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden border border-border/20">
                        <div
                            className={cn("h-full rounded-full transition-all duration-1000", confidence >= 95 ? 'bg-emerald-500' : 'bg-amber-500')}
                            style={{ width: `${confidence}%` }}
                        />
                    </div>
                </div>
            </div>
            <div className="col-span-2 flex justify-end items-center gap-3">
                {isCompleted ? (
                    <Badge variant="outline" className="text-[10px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1.5 px-3 py-1 uppercase tracking-widest rounded-full">
                        <CheckCircle2 className="h-3 w-3" /> Purged
                    </Badge>
                ) : isBlocked ? (
                    <Badge variant="outline" className="text-[10px] font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 gap-1.5 px-3 py-1 flex animate-pulse uppercase tracking-widest rounded-full">
                        <ShieldAlert className="h-3 w-3" /> Blocked
                    </Badge>
                ) : (
                    <button className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black rounded-xl transition-all hover:scale-105 shadow-lg shadow-rose-600/20 uppercase tracking-widest">
                        <Trash2 className="h-3.5 w-3.5" />
                        Execute
                    </button>
                )}
            </div>
        </div>
    )
}
