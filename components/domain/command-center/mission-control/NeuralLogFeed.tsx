"use client"

import React from "react"
import { Terminal } from "lucide-react"
import { cn } from "@/lib/utils"

const LOG_MESSAGES = [
    { time: '17:48:02', type: 'ROUTING', msg: 'Orchestrator dispatched "Compliance Audit" to The Sentinel' },
    { time: '17:48:05', type: 'QUALITY', msg: 'The Auditor verified checksums for dataset "PHARMA_CORE_V4"' },
    { time: '17:48:10', type: 'SECURITY', msg: 'Gatekeeper flagged anomalous join-path in oncology patient cohort' },
    { time: '17:48:12', type: 'SYSTEM', msg: 'KPI Agent identified latent risk in metadata expiration policies' },
    { time: '17:48:15', type: 'SEARCH', msg: 'Indexer completed semantic vector mapping for 452 new assets' },
    { time: '17:48:20', type: 'ROUTING', msg: 'Policy Engine activated "The Enforcer" for GDPR remediation' },
    { time: '17:48:22', type: 'SYSTEM', msg: 'Agent Swarm health check passed. Mesh latency 142ms' },
]

export function NeuralLogFeed() {
    return (
        <div className="md:col-span-2 lg:col-span-3 border border-slate-900 bg-[#0F1117] text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden h-72 group">
            <div className="absolute top-0 right-0 p-4">
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-black tracking-widest uppercase text-emerald-500/80">
                        Swarm Stream Live
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-4 mb-6">
                <div className="h-10 w-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Terminal className="h-5 w-5" />
                </div>
                <div>
                    <h3 className="text-sm font-black tracking-widest uppercase text-slate-100">Neural Log Ingest</h3>
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 dark:text-slate-500 font-mono">FRAMEWORK_LOGS • RC.6 • GLOBAL_MESH</p>
                </div>
            </div>

            <div className="space-y-2 h-40 overflow-y-auto font-mono text-[11px] no-scrollbar scroll-smooth">
                {LOG_MESSAGES.map((log, i) => (
                    <div key={i} className="flex gap-4 items-start py-1 border-b border-white/5 last:border-0 hover:bg-white dark:bg-slate-900/5 transition-colors px-2 rounded">
                        <span className="text-slate-500 dark:text-slate-400 dark:text-slate-500 whitespace-nowrap">[{log.time}]</span>
                        <span className={cn(
                            "font-bold whitespace-nowrap",
                            log.type === 'ROUTING' ? 'text-blue-400' :
                                log.type === 'QUALITY' ? 'text-emerald-400' :
                                    log.type === 'SECURITY' ? 'text-rose-400' : 'text-blue-500'
                        )}>
                            [{log.type}]
                        </span>
                        <span className="text-slate-300">{log.msg}</span>
                    </div>
                ))}
                <div className="animate-pulse text-blue-500 flex items-center gap-2 mt-2">
                    <span>_</span>
                    <div className="h-3 w-1 bg-blue-500" />
                </div>
            </div>
        </div>
    )
}
