"use client"

import React, { useState, useEffect } from "react"
import { Network, Server, Play, Pause, Activity, Timer, Zap, ShieldAlert, Cpu } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { motion, AnimatePresence } from "framer-motion"

interface FleetAgent {
    id: string;
    name: string;
    role: string;
    status: "Online" | "Paused" | "Offline" | "Error";
    uptime: string;
    tasks: number;
    cpu: number;
    latency: number;
    color: string;
}

const INITIAL_AGENTS: FleetAgent[] = [
    {
        id: "agt-1",
        name: "Watchman",
        role: "Data Quality Monitor",
        status: "Online",
        uptime: "14d 2h",
        tasks: 142,
        cpu: 12,
        latency: 450,
        color: "emerald"
    },
    {
        id: "agt-2",
        name: "Sentinel",
        role: "Schema Drift Detector",
        status: "Online",
        uptime: "4d 11h",
        tasks: 38,
        cpu: 89,
        latency: 1200,
        color: "amber"
    },
    {
        id: "agt-3",
        name: "Broker",
        role: "Marketplace Approvals",
        status: "Paused",
        uptime: "0d 0h",
        tasks: 0,
        cpu: 0,
        latency: 0,
        color: "slate"
    },
    {
        id: "agt-4",
        name: "Auditor",
        role: "Compliance Analyzer",
        status: "Online",
        uptime: "22d 4h",
        tasks: 8,
        cpu: 45,
        latency: 310,
        color: "indigo"
    },
    {
        id: "agt-5",
        name: "Cortex",
        role: "Knowledge Mesh Orchestrator",
        status: "Online",
        uptime: "1h 12m",
        tasks: 890,
        cpu: 62,
        latency: 95,
        color: "violet"
    }
]

export function AgentFleetMap() {
    const [agents, setAgents] = useState<FleetAgent[]>(INITIAL_AGENTS)
    const { feedback, setSuccess, setError } = useFeedback()

    const toggleAgent = (id: string) => {
        setAgents(prev => prev.map(agent => {
            if (agent.id === id) {
                const isOnline = agent.status === "Online"
                if (isOnline) {
                    setError(`${agent.name} signal killed`)
                } else {
                    setSuccess(`${agent.name} initializing in cluster…`)
                }
                return { ...agent, status: isOnline ? "Paused" : "Online" }
            }
            return agent
        }))
    }

    return (
        <div className="h-full flex flex-col bg-transparent">
            <div className="p-8 border-b border-border bg-card/30 backdrop-blur-xl flex justify-between items-end relative z-10">
                <div className="space-y-2">
                    <h2 className="text-3xl font-heading font-black tracking-tighter text-foreground flex items-center gap-3">
                        <Network className="h-7 w-7 text-primary shadow-[0_0_15px_rgba(99,102,241,0.4)]" />
                        Autonomous Fleet Topology
                    </h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">Live Sub-Agent Coordination & Kill-Switch Orchestration</p>
                </div>
                <div className="flex gap-8 items-center">
                    <InlineStatus feedback={feedback} />
                    <div className="text-right">
                        <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Active Threads</div>
                        <div className="text-2xl font-black text-foreground tracking-tighter mt-1">1,240 <span className="text-[10px] text-success font-bold ml-1 animate-pulse">LIVE</span></div>
                    </div>
                    <div className="h-10 w-[1px] bg-border mx-2" />
                    <div className="text-right">
                        <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Fleet Health</div>
                        <div className="text-2xl font-black text-success tracking-tighter mt-1 uppercase">Optimal</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-12 overflow-y-auto custom-scrollbar pb-32 flex-1 min-h-0">
                <AnimatePresence>
                    {agents.map((agent) => (
                        <FleetAgentCard
                            key={agent.id}
                            agent={agent}
                            onToggle={() => toggleAgent(agent.id)}
                        />
                    ))}
                </AnimatePresence>
            </div>
        </div>
    )
}

function FleetAgentCard({ agent, onToggle }: { agent: FleetAgent, onToggle: () => void }) {
    const isOnline = agent.status === "Online"

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={cn(
                "group p-8 rounded-[2.5rem] border transition-all duration-500 flex flex-col relative overflow-hidden bg-card/60 glass backdrop-blur-md shadow-lg",
                isOnline
                    ? "border-border hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/5 bg-card/80"
                    : "border-border/50 opacity-40 grayscale blur-[1px] bg-muted/20"
            )}
        >
            {/* Background Accent */}
            <div className={cn(
                "absolute -right-12 -top-12 w-48 h-48 rounded-full blur-[80px] opacity-10 transition-all duration-700 group-hover:opacity-20",
                agent.color === "emerald" ? "bg-success" :
                    agent.color === "amber" ? "bg-warning" :
                        agent.color === "indigo" ? "bg-indigo-500" :
                            agent.color === "violet" ? "bg-violet-500" : "bg-slate-500"
            )} />

            <div className="flex items-center justify-between mb-8 relative z-10">
                <div className="flex items-center gap-5">
                    <div className={cn(
                        "h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-2xl transition-transform group-hover:scale-110 duration-500",
                        agent.color === "emerald" ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20" :
                            agent.color === "amber" ? "bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/20" :
                                agent.color === "indigo" ? "bg-gradient-to-br from-indigo-500 to-blue-600 shadow-indigo-500/20" :
                                    agent.color === "violet" ? "bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-500/20" : "bg-slate-600"
                    )}>
                        <Server className="h-7 w-7" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-foreground tracking-tighter">
                            {agent.name}
                        </h3>
                        <div className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.2em] mt-1">{agent.role}</div>
                    </div>
                </div>
                <div className={cn(
                    "px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border flex items-center gap-2 shadow-inner transition-all",
                    isOnline
                        ? "bg-success/10 text-success border-success/20"
                        : "bg-muted text-muted-foreground border-border"
                )}>
                    {isOnline && <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse shadow-[0_0_5px_rgba(16,185,129,0.8)]" aria-hidden="true" />}
                    <span aria-label={`Agent status: ${agent.status}`}>{agent.status}</span>
                </div>
            </div>

            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-border/50 to-transparent mb-8" />

            <div className="grid grid-cols-2 gap-8 mb-10 relative z-10">
                <div className="space-y-6">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                            <Timer className="h-3 w-3 text-primary/60" /> Uptime
                        </span>
                        <span className="text-xs font-mono font-black text-foreground mt-2">{agent.uptime}</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                            <Cpu className="h-3 w-3 text-indigo-500/60" /> CPU Load
                        </span>
                        <div className="flex items-center gap-3 mt-2.5">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden border border-border/50">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${agent.cpu}%` }}
                                    className={cn("h-full shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-all", agent.cpu > 80 ? "bg-rose-500" : "bg-indigo-500")}
                                />
                            </div>
                            <span className="text-[10px] font-black w-8 text-right font-mono">{agent.cpu}%</span>
                        </div>
                    </div>
                </div>
                <div className="space-y-6 text-right">
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                            <Activity className="h-3 w-3 text-success/60" /> Tasks/hr
                        </span>
                        <span className="text-xs font-mono font-black text-foreground mt-2">{agent.tasks} <span className="text-[8px] text-muted-foreground">req</span></span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                            <Zap className="h-3 w-3 text-warning/60" /> Latency
                        </span>
                        <span className={cn(
                            "text-xs font-mono font-black mt-2",
                            agent.latency > 500 ? "text-warning" : "text-success"
                        )}>{agent.latency > 0 ? `${agent.latency}ms` : "---"}</span>
                    </div>
                </div>
            </div>

            <div className="mt-auto flex gap-4 relative z-10">
                <Button
                    variant="ghost"
                    className="flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-muted/50 border border-border/50 text-foreground hover:bg-muted transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    <Activity className="h-4 w-4 mr-2 text-primary" />
                    Telemetry
                </Button>
                {isOnline ? (
                    <Button
                        onClick={onToggle}
                        className="flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-rose-500 hover:bg-rose-600 text-white shadow-xl shadow-rose-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all gap-2"
                    >
                        <ShieldAlert className="h-4 w-4" />
                        Kill Switch
                    </Button>
                ) : (
                    <Button
                        onClick={onToggle}
                        className="flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all gap-2"
                    >
                        <Play className="h-4 w-4" />
                        Initialize
                    </Button>
                )}
            </div>
        </motion.div>
    )
}

function Separator({ className, orientation = "horizontal" }: { className?: string, orientation?: "horizontal" | "vertical" }) {
    return (
        <div className={cn(
            "bg-border/50",
            orientation === "horizontal" ? "h-[1px] w-full" : "w-[1px] h-full",
            className
        )} />
    )
}
