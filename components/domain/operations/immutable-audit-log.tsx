"use client"

import { FileDigit, Lock, Search, Filter, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export function ImmutableAuditLog() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-8 px-6 pt-4">
                <h2 className="text-xl font-heading font-black tracking-tight flex items-center gap-3">
                    <FileDigit className="h-6 w-6 text-emerald-500 animate-pulse" />
                    Compliance Audit Ledger
                </h2>
                <p className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider opacity-70"> Cryptographically verifiable lineage of all compliance actions and access grants.</p>
            </div>

            <div className="px-6 mb-6 flex gap-3">
                <div className="flex-1 relative group">
                    <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search cryptographic hash, user, or asset ID…"
                        className="w-full pl-11 pr-4 py-3 bg-card/40 border border-border/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all font-mono placeholder:text-muted-foreground/30"
                    />
                </div>
                <button className="px-6 py-3 bg-card/40 border border-border/50 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-card/60 flex items-center gap-2.5 transition-all shadow-premium">
                    <Filter className="h-3.5 w-3.5" />
                    Filters
                </button>
            </div>

            <div className="grid grid-cols-12 gap-4 px-10 py-4 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em] border-y border-border/30 bg-muted/20 backdrop-blur-sm">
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
        <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center rounded-2xl hover:bg-card/60 border border-transparent hover:border-border/50 transition-all duration-300 group cursor-default">
            <div className="col-span-2 text-xs text-muted-foreground/60 font-mono tracking-tighter group-hover:text-foreground transition-colors">{timestamp}</div>
            <div className="col-span-4">
                <span className="font-bold text-foreground text-sm tracking-tight group-hover:text-emerald-500 transition-colors">{event}</span>
            </div>
            <div className="col-span-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{origin}</span>
            </div>
            <div className="col-span-4 flex justify-end items-center gap-3">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-[10px] font-mono text-emerald-500/80 font-bold">{txHash}</span>
                </div>
            </div>
        </div>
    )
}
