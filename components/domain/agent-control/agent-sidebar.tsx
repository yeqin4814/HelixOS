"use client"

import { Button } from "@/components/ui/button"
import { Shield, Key, Activity, BarChart3, Zap, Search, GitBranch } from "lucide-react"

const AGENTS = [
    { id: 1, name: "Policy Agent", role: "Governance & Compliance", status: "WORKING", icon: Shield, color: "text-amber-600", star: true },
    { id: 2, name: "Access Agent", role: "Security & Permissions", status: "STANDBY", icon: Key, color: "text-blue-600", star: false },
    { id: 3, name: "Quality Agent", role: "Data Integrity & Profiling", status: "WORKING", icon: Activity, color: "text-emerald-600", star: false },
    { id: 4, name: "KPI Agent", role: "Metrics & Reporting", status: "STANDBY", icon: BarChart3, color: "text-purple-600", star: false },
    { id: 5, name: "Search Agent", role: "Discovery & Metadata", status: "STANDBY", icon: Search, color: "text-muted-foreground", star: false },
    { id: 6, name: "Lineage Agent", role: "Traceability & Impact", status: "WORKING", icon: GitBranch, color: "text-cyan-600", star: false },
]

export function AgentSidebar() {
    return (
        <aside className="w-64 flex flex-col border-r border-border bg-card text-card-foreground">
            <div className="p-4 border-b border-border">
                <h2 className="text-xs font-bold tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                    <span className="text-primary">›</span> CDO AGENTS <span className="ml-auto bg-muted px-1.5 py-0.5 rounded text-[10px] text-muted-foreground">6</span>
                </h2>
                <div className="flex gap-1">
                    <Button size="sm" variant="secondary" className="h-7 text-[10px] flex-1 focus-visible:ring-offset-1">ALL</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-[10px] flex-1 focus-visible:ring-offset-1">WORKING</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-[10px] flex-1 focus-visible:ring-offset-1">STANDBY</Button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {AGENTS.map((agent) => (
                    <button
                        key={agent.id}
                        onClick={() => console.log("Select agent:", agent.name)}
                        className="group w-full flex items-center gap-3 p-3 rounded-md hover:bg-muted/50 transition-colors border border-transparent hover:border-border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary"
                    >
                        <div className="relative">
                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                                <agent.icon aria-hidden="true" className={`h-4 w-4 ${agent.color}`} />
                            </div>
                            <div className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card ${agent.status === "WORKING" ? "bg-emerald-500" : "bg-muted-foreground"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="font-medium text-sm text-foreground">{agent.name}</span>
                                {agent.star && <span className="text-[10px] text-amber-500">★</span>}
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate">{agent.role}</p>
                        </div>
                        <span className={`text-[9px] font-mono ${agent.status === "WORKING" ? "text-emerald-600" : "text-muted-foreground"}`}>
                            {agent.status}
                        </span>
                    </button>
                ))}

                <div className="p-2 mt-2">
                    <Button variant="outline" className="w-full justify-start gap-2 h-9 text-xs">
                        <Zap aria-hidden="true" className="h-3 w-3" />
                        Connect to Agent Network
                    </Button>
                </div>
            </div>
        </aside>
    )
}
