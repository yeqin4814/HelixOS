"use client"

import { UserX, ShieldAlert, CheckCircle2, Clock, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function RightToBeForgottenQueue() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <UserX className="h-5 w-5 text-rose-500" />
                    Privacy & RTBF Deletion Queue
                </h2>
                <p className="text-sm text-slate-500 font-medium">Orchestrate cross-system data deletions for CCPA/GDPR compliance.</p>
            </div>

            <div className="grid grid-cols-12 gap-4 px-8 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-t border-slate-100 bg-slate-50">
                <div className="col-span-3">Entity ID</div>
                <div className="col-span-3">Request Origin</div>
                <div className="col-span-2">Deadline</div>
                <div className="col-span-2">Execution Confidence</div>
                <div className="col-span-2 text-right">Status</div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <RTBFRow
                    entityId="USR-892110"
                    origin="CCPA Portal - EU Region"
                    deadline="48 hours"
                    confidence={99.8}
                    status="Processing"
                />
                <RTBFRow
                    entityId="USR-110294"
                    origin="Customer Support Ticket"
                    deadline="12 hours"
                    confidence={85.4}
                    status="Manual Blocked"
                />
                <RTBFRow
                    entityId="USR-304911"
                    origin="GDPR Automation"
                    deadline="5 days"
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
        <div className={`grid grid-cols-12 gap-4 px-4 py-3 items-center rounded-xl border transition-all duration-200 ${isBlocked ? 'bg-amber-50/30 border-amber-100 hover:bg-amber-50' : 'bg-white border-transparent hover:border-slate-200 hover:bg-slate-50'}`}>
            <div className="col-span-3 font-mono font-bold text-slate-900 truncate pr-2">{entityId}</div>
            <div className="col-span-3 text-sm font-medium text-slate-600 truncate">{origin}</div>
            <div className="col-span-2 flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {deadline}
            </div>
            <div className="col-span-2">
                <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full ${confidence >= 95 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                            style={{ width: `${confidence}%` }}
                        />
                    </div>
                    <span className="text-[10px] font-bold font-mono text-slate-500">{confidence}%</span>
                </div>
            </div>
            <div className="col-span-2 flex justify-end items-center gap-2">
                {isCompleted ? (
                    <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-200 gap-1 px-1.5 py-0">
                        <CheckCircle2 className="h-2.5 w-2.5" /> Purged
                    </Badge>
                ) : isBlocked ? (
                    <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-600 border-amber-200 gap-1 px-1.5 py-0 flex animate-pulse">
                        <ShieldAlert className="h-2.5 w-2.5" /> Blocked
                    </Badge>
                ) : (
                    <button className="flex items-center gap-1.5 px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-md transition-colors shadow-sm">
                        <Trash2 className="h-3 w-3" />
                        Execute
                    </button>
                )}
            </div>
        </div>
    )
}
