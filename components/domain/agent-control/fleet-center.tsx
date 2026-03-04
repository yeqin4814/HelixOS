"use client"

import React, { useState, useEffect } from "react"
import {
    Bot, Activity, Zap, Shield, Search,
    BarChart3, GitBranch, MessageSquare,
    Terminal, Play, Settings2, Sliders,
    ShieldCheck, AlertCircle, Clock
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface SubAgent {
    name: string
    purpose: string
    status?: 'active' | 'idle' | 'working'
}

interface AgentFleetMetadata {
    id: string
    name: string
    purpose: string
    version?: string
    toolCount: number
    subAgentCount: number
    subAgents: SubAgent[]
    status: 'active' | 'idle' | 'warning'
}

export function FleetCenter() {
    const [fleet, setFleet] = useState<AgentFleetMetadata[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchFleet = async () => {
            try {
                const res = await fetch('/api/agents')
                const data = await res.json()
                setFleet(data.agents.map((a: any) => ({
                    ...a,
                    status: Math.random() > 0.1 ? 'active' : 'warning'
                })))
            } catch (e) {
                console.error("Failed to fetch fleet:", e)
            } finally {
                setLoading(false)
            }
        }
        fetchFleet()
    }, [])

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-muted/5">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-mono text-muted-foreground animate-pulse uppercase tracking-widest">Initialising Agent Swarm...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex-1 overflow-y-auto bg-muted/5 p-6 space-y-8 no-scrollbar">
            <div className="h-10 border-b border-border flex items-center px-4 bg-muted/20 shrink-0 mb-4 justify-between -mx-6 -mt-6">
                <h2 className="text-xs font-bold tracking-wider text-muted-foreground flex items-center gap-2">
                    <span className="text-primary">›</span> FLEET OVERWATCH
                </h2>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-7 text-[9px] font-bold uppercase tracking-widest bg-card">
                        <Activity className="h-3 w-3 mr-2" />
                        Health: 98%
                    </Button>
                    <Button variant="outline" size="sm" className="h-7 text-[9px] font-bold uppercase tracking-widest bg-card">
                        <ShieldCheck className="h-3 w-3 mr-2 text-emerald-500" />
                        Guardrails: Active
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {fleet.map((agent) => (
                    <FleetAgentCard key={agent.id} agent={agent} />
                ))}
            </div>

            {/* Live Neural Feed */}
            <div className="border border-border rounded-2xl bg-black/90 text-white p-6 overflow-hidden shadow-2xl relative">
                <div className="absolute top-0 right-0 p-4">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black tracking-widest uppercase text-emerald-500/80">Syncing...</span>
                    </div>
                </div>

                <div className="flex items-center gap-4 mb-6">
                    <Terminal className="h-5 w-5 text-primary" />
                    <div>
                        <h3 className="text-sm font-black tracking-widest uppercase">Real-Time Neural Feed</h3>
                        <p className="text-[10px] text-muted-foreground font-mono">FRAMEWORK LOGS • AGENTIC STREAM</p>
                    </div>
                </div>

                <div className="space-y-2 h-44 overflow-y-auto font-mono text-[11px] no-scrollbar">
                    {LOG_MESSAGES.map((log, i) => (
                        <div key={i} className="flex gap-4 items-start py-1 border-b border-white/5 last:border-0 hover:bg-white dark:bg-slate-900/5 transition-colors px-2 rounded">
                            <span className="text-muted-foreground whitespace-nowrap">[{log.time}]</span>
                            <span className={cn(
                                "font-bold whitespace-nowrap",
                                log.type === 'ROUTING' ? 'text-blue-400' :
                                    log.type === 'QUALITY' ? 'text-emerald-400' :
                                        log.type === 'SECURITY' ? 'text-amber-400' : 'text-primary'
                            )}>[{log.type}]</span>
                            <span className="text-white/80">{log.msg}</span>
                        </div>
                    ))}
                    <div className="animate-pulse text-primary flex items-center gap-2 mt-2">
                        <span>_</span>
                        <div className="h-3 w-1 bg-primary" />
                    </div>
                </div>
            </div>
        </div>
    )
}

const LOG_MESSAGES = [
    { time: '17:48:02', type: 'ROUTING', msg: 'Orchestrator dispatched "Compliance Audit" to The Sentinel' },
    { time: '17:48:05', type: 'QUALITY', msg: 'The Auditor verified checksums for dataset "CLINICAL_ALPHA_V3"' },
    { time: '17:48:10', type: 'SECURITY', msg: 'Gatekeeper flagged anomalous access pattern in EU-WEST region' },
    { time: '17:48:12', type: 'SYSTEM', msg: 'KPI Agent generated storage projection for Q3 2026' },
    { time: '17:48:15', type: 'SEARCH', msg: 'Indexer completed semantic mapping for 452 new assets' },
    { time: '17:48:20', type: 'ROUTING', msg: 'Policy Engine activated "The Enforcer" for GDPR violation remediation' },
    { time: '17:48:22', type: 'SYSTEM', msg: 'Agent Swarm health check passed. Latency nominal (142ms)' },
]

function FleetAgentCard({ agent }: { agent: AgentFleetMetadata }) {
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
            "bg-card border border-border rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:border-primary/30 group flex flex-col h-full",
            agent.status === 'warning' && "border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/20 animate-pulse-subtle"
        )}>
            {/* Card Header */}
            <div className="p-5 border-b border-border bg-muted/10 relative overflow-hidden">
                <div className="flex items-start justify-between relative z-10">
                    <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                        <Bot className="h-8 w-8" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <Badge variant={agent.status === 'active' ? "success" : "warning"} className="px-2 py-0.5 text-[9px] font-black tracking-widest shadow-sm">
                            {agent.status.toUpperCase()}
                        </Badge>
                        <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">
                            LATENCY: <span className="text-foreground font-bold">{perf.latency}ms</span>
                        </span>
                    </div>
                </div>

                <div className="mt-4">
                    <h3 className="text-xl font-black text-foreground tracking-tight uppercase group-hover:text-primary transition-colors">{agent.name}</h3>
                    <p className="text-[11px] text-muted-foreground font-medium leading-relaxed mt-1 line-clamp-1 group-hover:line-clamp-none transition-all">{agent.purpose}</p>
                </div>

                {/* Status bar */}
                <div className="absolute bottom-0 left-0 h-1 bg-emerald-500/30 w-full">
                    <div className="h-full bg-emerald-500 w-[85%] animate-pulse" />
                </div>
            </div>

            {/* Performance Snapshot */}
            <div className="px-5 py-4 bg-muted/5 border-b border-border flex items-center justify-between">
                <div className="space-y-1">
                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                        <Activity className="h-3 w-3" /> System Throughput
                    </span>
                    <div className="text-lg font-black text-foreground leading-none">{perf.throughput} req/m</div>
                </div>
                <div className="h-12 w-24 bg-black/5 rounded-lg border border-border flex items-end p-1 gap-1">
                    {[3, 5, 8, 4, 6, 9, 3, 5, 7, 8].map((v, i) => (
                        <div key={i} className="flex-1 bg-primary/20 rounded-sm" style={{ height: `${v * 10}%` }} />
                    ))}
                </div>
            </div>

            {/* Sub-Agent Fleet Surface */}
            <div className="flex-1 p-5 space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                        <GitBranch className="h-3 w-3" /> Management Fleet
                    </span>
                    <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{agent.subAgentCount} Units</span>
                </div>

                <div className="space-y-2">
                    {agent.subAgents?.slice(0, expanded ? undefined : 3).map((sub, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-muted/40 p-2.5 rounded-xl border border-border hover:bg-muted/60 transition-colors cursor-help group/sub">
                            <div className="h-2 w-2 rounded-full bg-primary/60 shadow-[0_0_8px_rgba(59,130,246,0.3)] group-hover/sub:bg-primary transition-all" />
                            <div className="flex-1">
                                <div className="text-[10px] font-black tracking-tight uppercase text-foreground/80">{sub.name}</div>
                                <div className="text-[9px] text-muted-foreground line-clamp-1">{sub.purpose}</div>
                            </div>
                            <div className="h-1.5 w-8 bg-black/5 rounded-full overflow-hidden shrink-0">
                                <div className="h-full bg-primary/30 w-[60%]" />
                            </div>
                        </div>
                    ))}
                    {!expanded && agent.subAgentCount > 3 && (
                        <button
                            onClick={() => setExpanded(true)}
                            className="w-full text-center text-[9px] font-black text-muted-foreground uppercase tracking-widest hover:text-primary transition-colors py-1"
                        >
                            + View {agent.subAgentCount - 3} More
                        </button>
                    )}
                </div>
            </div>

            {/* Functional Footer */}
            <div className="p-4 bg-muted/10 flex gap-2 border-t border-border">
                <Button variant="outline" className="flex-1 h-10 text-[10px] font-black uppercase tracking-widest gap-2 bg-card">
                    <Terminal className="h-3.5 w-3.5" />
                    Diagnostics
                </Button>
                <Button className="flex-1 h-10 text-[10px] font-black uppercase tracking-widest gap-2">
                    <Zap className="h-3.5 w-3.5" />
                    Direct Hit
                </Button>
            </div>
        </div>
    )
}
