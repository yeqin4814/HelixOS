"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Shield, Key, Activity, BarChart3, Zap,
    Search, GitBranch, Bot, Database
} from "lucide-react"

const ICON_MAP: Record<string, any> = {
    'Quality Agent': Activity,
    'Policy Agent': Shield,
    'Access Agent': Key,
    'KPI Agent': BarChart3,
    'Search Agent': Search,
    'Evidence Agent': Database,
    'Insights Agent': Zap
}

const COLOR_MAP: Record<string, string> = {
    'Quality Agent': 'text-emerald-600',
    'Policy Agent': 'text-amber-600',
    'Access Agent': 'text-blue-600',
    'KPI Agent': 'text-purple-600',
    'Search Agent': 'text-cyan-600',
    'Evidence Agent': 'text-indigo-600',
}

export function AgentSidebar() {
    const [agents, setAgents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch('/api/agents')
                const data = await res.json()
                setAgents(data.agents)
            } catch (e) {
                console.error("Sidebar load fail:", e)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    return (
        <aside className="w-64 flex flex-col border-r border-border bg-card text-card-foreground shrink-0 overflow-hidden">
            <div className="p-4 border-b border-border">
                <h2 className="text-xs font-bold tracking-wider text-muted-foreground mb-3 flex items-center gap-2 uppercase tracking-widest">
                    <span className="text-primary font-black">›</span> Live Fleet <span className="ml-auto bg-muted px-1.5 py-0.5 rounded text-[9px] text-muted-foreground">{agents.length}</span>
                </h2>
                <div className="flex gap-1">
                    <Button size="sm" variant="secondary" className="h-7 text-[9px] font-bold uppercase tracking-widest flex-1 focus-visible:ring-offset-1">ALL</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-[9px] font-bold uppercase tracking-widest flex-1 focus-visible:ring-offset-1">ACTIVE</Button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 no-scrollbar">
                {loading ? (
                    Array(5).fill(0).map((_, i) => (
                        <div key={i} className="h-14 bg-muted/20 animate-pulse rounded-md mb-1" />
                    ))
                ) : (
                    agents.map((agent) => {
                        const Icon = ICON_MAP[agent.name] || Bot
                        const colorClass = COLOR_MAP[agent.name] || 'text-muted-foreground'

                        return (
                            <button
                                key={agent.id}
                                className="group w-full flex items-center gap-3 p-3 rounded-md hover:bg-muted/50 transition-all border border-transparent hover:border-border text-left"
                            >
                                <div className="relative shrink-0">
                                    <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center border border-border group-hover:bg-card">
                                        <Icon className={`h-4 w-4 ${colorClass}`} />
                                    </div>
                                    <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-[11px] uppercase tracking-tight text-foreground">{agent.name}</span>
                                    </div>
                                    <p className="text-[9px] text-muted-foreground truncate uppercase font-medium tracking-tighter">{agent.purpose}</p>
                                </div>
                                <Activity className="h-3 w-3 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                        )
                    })
                )}

                <div className="px-2 pt-4 pb-2 border-t border-border/50 mt-4">
                    <Button variant="outline" className="w-full justify-start gap-3 h-10 text-[10px] font-black uppercase tracking-widest bg-muted/20">
                        <Zap className="h-3.5 w-3.5 text-primary fill-primary/10" />
                        Network Map
                    </Button>
                </div>
            </div>
        </aside>
    )
}
