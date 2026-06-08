"use client"

import React, { useState, useEffect } from "react"
import { Bot, ShieldCheck, Activity, Terminal, Zap, AlertTriangle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface FleetOverwatchProps {
    fleet: any[]
    fleetStatus?: "idle" | "loading" | "ready" | "error"
    fleetError?: string | null
    onRetry?: () => void
}

export function FleetOverwatch({ fleet, fleetStatus = "ready", fleetError = null, onRetry }: FleetOverwatchProps) {
    return (
        <div className="flex-1 flex flex-col gap-6 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
                <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2 uppercase">
                    <Bot className="h-6 w-6 text-blue-600 dark:text-blue-400" /> Fleet Overwatch
                </h2>
                <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/50 rounded-lg text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest shadow-sm">
                        <ShieldCheck className="h-4 w-4" /> Guardrails: Active
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-800/50 rounded-lg text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest shadow-sm">
                        <Activity className="h-4 w-4" /> Health: 99.4%
                    </div>
                </div>
            </div>

            {fleetStatus === "loading" && (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 gap-3 py-16">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400" />
                    <p className="text-[11px] font-black uppercase tracking-widest">Polling /api/agents…</p>
                </div>
            )}

            {fleetStatus === "error" && (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <AlertTriangle className="h-8 w-8 text-amber-500" />
                    <p className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest">
                        Fleet API unreachable
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono max-w-md break-words">
                        {fleetError || "GET /api/agents failed. Check container logs and auth config (NEXT_PUBLIC_DEMO_MODE, NODE_ENV)."}
                    </p>
                    {onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="mt-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px] font-black uppercase tracking-widest hover:opacity-80 transition-opacity"
                        >
                            Retry
                        </button>
                    )}
                </div>
            )}

            {fleetStatus === "ready" && fleet.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <Bot className="h-8 w-8 text-slate-400 dark:text-slate-600" />
                    <p className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest">
                        Fleet is empty
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                        /api/agents returned no agents. This usually means the agent registry has not been seeded for this environment.
                    </p>
                </div>
            )}

            {fleet.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto no-scrollbar pb-10">
                    {fleet.map((agent) => (
                        <FleetAgentCard key={agent.id} agent={agent} />
                    ))}
                </div>
            )}
        </div>
    )
}

function FleetAgentCard({ agent }: { agent: any }) {
    const [expanded, setExpanded] = useState(false)
    const [perf, setPerf] = useState({ latency: 0, throughput: 0 })

    useEffect(() => {
        setPerf({
            latency: Math.floor(Math.random() * 500) + 200,
            throughput: Math.floor(Math.random() * 50) + 10
        })
    }, [])

    return (
        <div className={cn(
            "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-6 flex flex-col hover:shadow-xl hover:shadow-slate-200 dark:shadow-slate-900/50 transition-all hover:border-blue-500/30 group",
            agent.status === 'warning' && "border-amber-200 dark:border-amber-800/50 bg-amber-50/10 shadow-[0_0_15px_rgba(245,158,11,0.05)]"
        )}>
            <div className="flex items-start justify-between mb-4">
                <div className="h-12 w-12 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-800/50 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                    <BotIcon className="h-6 w-6" />
                </div>
                <div className="flex flex-col items-end gap-1.5">
                    <div className={cn(
                        "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                        agent.status === 'active' ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/50" : "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800/50"
                    )}>
                        {agent.status}
                    </div>
                    {agent.id === 'semantic-agent' && (
                        <div className="px-2 py-0.5 rounded bg-blue-600 text-[8px] font-black text-white uppercase tracking-tighter shadow-sm animate-pulse">
                            Lead Agent
                        </div>
                    )}
                    <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
                        LATENCY: <span className="text-slate-900 dark:text-slate-100 font-bold">{perf.latency}ms</span>
                    </span>
                </div>
            </div>

            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight mb-2 uppercase group-hover:text-blue-600 dark:text-blue-400 transition-colors uppercase">
                {agent.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 font-medium leading-relaxed mb-6 flex-1 line-clamp-2">{agent.purpose}</p>

            {/* Performance Mini-Chart */}
            <div className="mb-6 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                    <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                        <Activity className="h-3 w-3" /> THROUGHPUT
                    </div>
                    <div className="text-sm font-black text-slate-900 dark:text-slate-100 leading-none">{perf.throughput} req/m</div>
                </div>
                <div className="h-8 w-16 flex items-end gap-1">
                    {[3, 5, 8, 4, 6, 9, 3, 5].map((v, i) => (
                        <div key={i} className="flex-1 bg-blue-500/20 rounded-[1px]" style={{ height: `${v * 10}%` }} />
                    ))}
                </div>
            </div>

            <div className="space-y-3">
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">Sub-Agent Fleet ({agent.subAgentCount})</div>
                <div className="grid grid-cols-1 gap-2">
                    {agent.subAgents?.slice(0, expanded ? undefined : 3).map((sub: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-white dark:bg-slate-900 hover:border-blue-200 transition-all cursor-help group/sub">
                            <div className="h-2 w-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.3)]" />
                            <div className="flex-1">
                                <div className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{sub.name}</div>
                                <div className="text-[8px] text-slate-400 dark:text-slate-500 uppercase font-mono tracking-tighter">{sub.purpose}</div>
                            </div>
                        </div>
                    ))}
                    {!expanded && agent.subAgentCount > 3 && (
                        <button
                            onClick={() => setExpanded(true)}
                            className="text-[9px] text-blue-600 dark:text-blue-400 font-bold ml-1 uppercase hover:underline"
                        >
                            + View {agent.subAgentCount - 3} more
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-8 flex gap-2">
                <button className="flex-1 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 dark:bg-slate-800 text-slate-600 dark:text-slate-400 dark:text-slate-500 py-3 rounded-lg text-[10px] font-black tracking-widest transition-all uppercase border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center gap-2">
                    <Terminal className="h-3 w-3" /> Diagnostics
                </button>
                <button className="h-12 w-12 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 transition-all active:scale-95">
                    <Zap className="h-5 w-5" />
                </button>
            </div>
        </div>
    )
}

function BotIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 8V4H8" />
            <rect width="16" height="12" x="4" y="8" rx="2" />
            <path d="M2 14h2" />
            <path d="M20 14h2" />
            <path d="M15 13v2" />
            <path d="M9 13v2" />
        </svg>
    )
}
