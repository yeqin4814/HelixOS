"use client"

import { FileWarning, CheckCircle2, MoreHorizontal, User } from "lucide-react"
import { Badge } from "@/components/atomic/badge"

export function ExceptionConsole() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <FileWarning className="h-5 w-5 text-indigo-500" />
                    Exception Console
                </h2>
                <p className="text-sm text-slate-500 font-medium">Manage known exceptions, data imputations, and accepted schema drift.</p>
            </div>

            <div className="grid grid-cols-12 gap-4 px-8 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-t border-slate-100 bg-slate-50">
                <div className="col-span-3">Exception Rule</div>
                <div className="col-span-3">Impacted Asset</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-2">Approved By</div>
                <div className="col-span-2 text-right">Status</div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <ExceptionRow
                    rule="Allow Nulls in 'middle_name'"
                    asset="HR Workday Export"
                    type="Schema Drift"
                    approver="Sarah Jenkins"
                    status="Active"
                />
                <ExceptionRow
                    rule="Impute missing 'zip_code' -> 00000"
                    asset="Marketing Demographics"
                    type="Data Imputation"
                    approver="Alex Chen"
                    status="Active"
                />
                <ExceptionRow
                    rule="Ignore SLA delay < 15 mins"
                    asset="CRM Sync Job"
                    type="SLA Override"
                    approver="System (Policy)"
                    status="Active"
                />
            </div>
        </div>
    )
}

function ExceptionRow({ rule, asset, type, approver, status }: { rule: string, asset: string, type: string, approver: string, status: string }) {
    return (
        <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all duration-200">
            <div className="col-span-3 font-semibold text-slate-900 truncate pr-2">{rule}</div>
            <div className="col-span-3 text-sm font-medium text-slate-700 truncate">{asset}</div>
            <div className="col-span-2">
                <Badge variant="outline" className="text-[10px] bg-slate-100 text-slate-600 border-slate-200">{type}</Badge>
            </div>
            <div className="col-span-2 flex items-center gap-2 text-xs text-slate-600 font-medium">
                <User className="h-3 w-3 text-slate-400" />
                <span className="truncate">{approver}</span>
            </div>
            <div className="col-span-2 flex justify-end items-center gap-2">
                <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-200 gap-1 px-1.5 py-0">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {status}
                </Badge>
                <button className="p-1.5 rounded hover:bg-slate-200 text-slate-400 transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                </button>
            </div>
        </div>
    )
}
