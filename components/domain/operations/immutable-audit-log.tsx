"use client"

import { FileDigit, Lock, Search, Filter } from "lucide-react"

export function ImmutableAuditLog() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <FileDigit className="h-5 w-5 text-indigo-500" />
                    Compliance Audit Ledger
                </h2>
                <p className="text-sm text-slate-500 font-medium">Cryptographically verifiable lineage of all compliance actions and access grants.</p>
            </div>

            <div className="px-4 mb-4 flex gap-2">
                <div className="flex-1 relative">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search cryptographic hash, user, or asset ID…"
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                    />
                </div>
                <button className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-colors">
                    <Filter className="h-3.5 w-3.5" />
                    Filters
                </button>
            </div>

            <div className="grid grid-cols-12 gap-4 px-8 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-t border-slate-100 bg-slate-50">
                <div className="col-span-2">Timestamp</div>
                <div className="col-span-4">Event Identity</div>
                <div className="col-span-2">Origin</div>
                <div className="col-span-4 text-right">Cryptographic Hash</div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <AuditRow
                    timestamp="2026-02-20 14:32:11"
                    event="RTBF Deletion Execution (USR-304911)"
                    origin="Broker Agent"
                    txHash="0x8f2a...9c21"
                />
                <AuditRow
                    timestamp="2026-02-20 14:15:02"
                    event="Access Provisioned (Sarah Jenkins)"
                    origin="System Policy (Auto)"
                    txHash="0x4b1d...3f8a"
                />
                <AuditRow
                    timestamp="2026-02-20 12:44:59"
                    event="Data Contract Amended (CON-9021)"
                    origin="Operations Lead"
                    txHash="0x1a9e...7b4c"
                />
            </div>
        </div>
    )
}

function AuditRow({ timestamp, event, origin, txHash }: any) {
    return (
        <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all duration-200">
            <div className="col-span-2 text-xs text-slate-500 font-mono">{timestamp}</div>
            <div className="col-span-4 font-semibold text-slate-900 truncate pr-2">{event}</div>
            <div className="col-span-2 text-xs font-medium text-slate-700 truncate">{origin}</div>
            <div className="col-span-4 flex justify-end items-center gap-2">
                <Lock className="h-3 w-3 text-emerald-500" />
                <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{txHash}</span>
            </div>
        </div>
    )
}
