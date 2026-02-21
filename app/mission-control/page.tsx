"use client"

import React, { useState, useEffect } from "react"
import {
    BrainCircuit, ShieldAlert, Sparkles, Activity, CheckCircle2,
    MessageSquare, AlertTriangle, GitBranch, ArrowRight,
    Microscope, Clock, Database, Eraser, MoveRight, Layers, Crosshair
} from "lucide-react"
import { cn } from "@/lib/utils"

export default function MissionControl2029() {
    const [currentTime, setCurrentTime] = useState("")
    const [intent, setIntent] = useState("")
    const [isExecuting, setIsExecuting] = useState(false)
    const [activeTab, setActiveTab] = useState<'control' | 'fleet' | 'diagnostics'>('control')
    const [fleet, setFleet] = useState<any[]>([])
    const [executionLog, setExecutionLog] = useState<{ agent: string, action: string, time: string, highlight?: boolean }[]>([
        {
            agent: "System",
            action: "Global Data Swarm initialized. Microsoft Agent Framework RC. All platform agents active.",
            time: "08:00 AM"
        }
    ])

    useEffect(() => {
        const fetchFleet = async () => {
            try {
                const res = await fetch('/api/agents')
                const data = await res.json()
                setFleet(data.agents)
            } catch (e) {
                console.error("Failed to fetch fleet:", e)
            }
        }
        fetchFleet()
    }, [])

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date()
            setCurrentTime(now.toLocaleString("en-US", { timeStyle: "medium", dateStyle: "short" }) + " SYS-TIME")
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    const handleExecute = async () => {
        if (!intent.trim() || isExecuting) return;

        setIsExecuting(true);
        // We simulate routing but we could call a generic "Gateway Agent" if it existed.
        // For POC, we'll hit the Quality Agent as the default "Router" since it has the orchestrator.
        try {
            const response = await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    agentId: 'quality-agent', // Using Quality as the primary router for Now
                    message: intent
                })
            });

            const data = await response.json();

            setExecutionLog(prev => [
                {
                    agent: data.agentId.split('-')[0].toUpperCase(),
                    action: data.response || "Operation completed successfully.",
                    time: "JUST NOW",
                    highlight: true
                },
                ...prev
            ]);
            setIntent("");
        } catch (error) {
            console.error("Execution failed:", error);
        } finally {
            setIsExecuting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#07090E] text-slate-300 font-sans selection:bg-blue-500/30 overflow-hidden">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] bg-blue-900/10 blur-[120px] rounded-full mix-blend-screen" />
                <div className="absolute bottom-1/4 right-1/4 w-[30vw] h-[30vw] bg-indigo-900/10 blur-[100px] rounded-full mix-blend-screen" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
            </div>

            <div className="relative z-10 flex flex-col h-screen p-6 gap-6 max-h-screen">

                {/* 1. Intent-Based Interaction (Top Bar) */}
                <header className="flex items-center gap-6 shrink-0 border border-white/10 bg-white/[0.02] backdrop-blur-xl p-4 rounded-3xl">
                    <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                        <BrainCircuit className="h-6 w-6" />
                    </div>

                    <div className="flex-1 relative group">
                        <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-400/50 group-focus-within:text-blue-400 transition-colors" />
                        <input
                            type="text"
                            value={intent}
                            onChange={(e) => setIntent(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleExecute()}
                            placeholder="e.g., 'Check table clinical_trials for freshness.' or 'Audit access for User #129...'"
                            className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-lg font-medium"
                            disabled={isExecuting}
                        />
                        <button
                            onClick={handleExecute}
                            disabled={isExecuting || !intent.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                        >
                            {isExecuting ? 'Routing...' : 'Execute Intent'} <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="flex items-center gap-2 border-l border-white/10 pl-6 mr-4">
                        <button
                            onClick={() => setActiveTab('control')}
                            className={cn("px-4 py-2 rounded-xl text-xs font-bold transition-all", activeTab === 'control' ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white")}
                        >
                            CONTROL
                        </button>
                        <button
                            onClick={() => setActiveTab('fleet')}
                            className={cn("px-4 py-2 rounded-xl text-xs font-bold transition-all", activeTab === 'fleet' ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white")}
                        >
                            FLEET
                        </button>
                    </div>

                    <div className="text-right ml-0">
                        <div className="text-sm font-mono font-bold text-blue-400 tracking-tight">{currentTime || "SYNCING..."}</div>
                        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-1">v0.6.0 AGENTIC-CORE</div>
                    </div>
                </header>

                {/* Main Content Grid */}
                <div className="flex-1 flex gap-6 min-h-0">
                    {activeTab === 'control' ? (
                        <>
                            {/* Left & Center: Digital Twin & Temporal Navigation */}
                            <div className="flex-[2] flex flex-col gap-6 min-h-0">

                                {/* Digital Twin Map / Self-Healing Topology */}
                                <div className="flex-1 border border-white/10 bg-white/[0.02] backdrop-blur-xl rounded-3xl p-6 flex flex-col relative overflow-hidden group">
                                    <div className="flex items-center justify-between mb-4 z-10">
                                        <div>
                                            <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                                                <Layers className="h-5 w-5 text-blue-400" />
                                                Self-Healing Data Twin
                                            </h2>
                                            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-1">Real-time ecosystem friction heatmap</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                99.8% Core Health
                                            </div>
                                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[10px] font-bold text-rose-400 uppercase tracking-widest">
                                                <Activity className="h-3 w-3" />
                                                1 Friction Zone
                                            </div>
                                        </div>
                                    </div>

                                    {/* Abstract Digital Twin Viz */}
                                    <div className="flex-1 border border-white/5 rounded-2xl bg-black/20 relative flex items-center justify-center overflow-hidden">
                                        {/* Nodes & Lines (Semantic UI representation) */}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-80">
                                            {/* Main pipeline flow */}
                                            <svg className="w-full h-full" viewBox="0 0 800 400">
                                                <path d="M 100 200 C 300 200, 300 100, 500 100" fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_20s_linear_infinite]" />
                                                <path d="M 100 200 C 300 200, 300 300, 500 300" fill="none" stroke="#22c55e" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_20s_linear_infinite]" />
                                                {/* Broken/Healing Path */}
                                                <path d="M 500 300 C 600 300, 600 200, 700 200" fill="none" stroke="#ef4444" strokeWidth="2" className="opacity-50" />
                                                <path d="M 500 300 C 550 400, 650 400, 700 200" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_15s_linear_infinite]" />
                                            </svg>
                                        </div>

                                        <Node x="10%" y="50%" label="APAC Source" status="healthy" />
                                        <Node x="40%" y="25%" label="Analytics Engine" status="healthy" />
                                        <Node x="40%" y="75%" label="EU Master DB" status="healthy" />
                                        <Node x="80%" y="50%" label="Global Marketing" status="healing" />

                                        <div className="absolute bottom-6 left-6 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 max-w-sm backdrop-blur-md">
                                            <div className="flex items-start gap-2 text-orange-400 mb-1">
                                                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                                <span className="text-xs font-bold uppercase tracking-widest">Self-Healing Event</span>
                                            </div>
                                            <p className="text-xs font-medium text-orange-200/80 leading-relaxed">Agent auto-rerouted flow from EU Master DB to Global Marketing via secondary replica due to latency spike. Re-syncing.</p>
                                        </div>
                                    </div>

                                    {/* Temporal Navigation (Time Machine) */}
                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-2/3 h-14 bg-white/10 backdrop-blur-2xl rounded-2xl border border-white/20 flex items-center px-6 gap-6 z-20">
                                        <Clock className="h-5 w-5 text-slate-400" />
                                        <div className="flex-1 flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">T-6 Months</span>
                                            <input type="range" className="flex-1 accent-blue-500 h-1 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:rounded-full cursor-ew-resize" defaultValue={50} />
                                            <span className="text-[10px] font-bold text-blue-400 uppercase">Real-Time</span>
                                            <input type="range" className="flex-1 accent-fuchsia-500 h-1 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-fuchsia-400 [&::-webkit-slider-thumb]:rounded-full cursor-ew-resize opacity-50" defaultValue={0} />
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">T+12M Predict</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Narrative Feed & Purge Viz (Bottom Row) */}
                                <div className="h-48 flex gap-6 shrink-0">
                                    {/* Narrative Feed */}
                                    <div className="flex-[2] border border-white/10 bg-white/[0.02] backdrop-blur-xl rounded-3xl p-5 flex flex-col overflow-hidden">
                                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2 mb-4 shrink-0">
                                            <MessageSquare className="h-4 w-4" /> Swarm Narrative Feed
                                        </h3>
                                        <div className="flex-1 overflow-y-auto pr-2 space-y-4 no-scrollbar">
                                            {executionLog.map((item, idx) => (
                                                <NarrativeItem
                                                    key={idx}
                                                    agent={item.agent}
                                                    action={item.action}
                                                    time={item.time}
                                                    highlight={item.highlight}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Automatic Purge Viz */}
                                    <div className="flex-1 border border-white/10 bg-emerald-900/10 backdrop-blur-xl rounded-3xl p-5 flex flex-col justify-between">
                                        <div className="flex items-start justify-between">
                                            <h3 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                                                <Eraser className="h-4 w-4" /> ROT Auto-Purge
                                            </h3>
                                            <div className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase rounded">Active</div>
                                        </div>
                                        <div>
                                            <div className="text-4xl font-black text-white tracking-tighter mb-1">$42,940</div>
                                            <p className="text-xs font-medium text-emerald-500/80">Compute/Storage saved this month by autonomously deleting Redundant, Obsolete & Trivial data.</p>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            {/* Right: The Decision Bridge (Approval Queue) */}
                            <div className="flex-1 border border-blue-500/20 bg-blue-900/5 backdrop-blur-xl rounded-3xl p-6 flex flex-col overflow-hidden">
                                <div className="flex items-center justify-between mb-6 shrink-0">
                                    <div>
                                        <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                                            <ShieldAlert className="h-5 w-5 text-blue-400" />
                                            Decision Bridge
                                        </h2>
                                        <p className="text-[10px] uppercase font-bold text-blue-400/60 tracking-widest mt-1">Human-in-the-loop Edge Cases</p>
                                    </div>
                                    <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400 border border-blue-500/30">
                                        2
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto space-y-4 pr-2 no-scrollbar">

                                    {/* Edge Case 1: Impact Simulation Approval */}
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2 text-rose-400">
                                                <GitBranch className="h-4 w-4" />
                                                <span className="text-xs font-bold uppercase tracking-widest">Schema Drift Mapping</span>
                                            </div>
                                            <div className="px-2 py-1 rounded bg-blue-500/20 border border-blue-500/30 flex items-center gap-1.5">
                                                <Microscope className="h-3 w-3 text-blue-400" />
                                                <span className="text-[10px] font-black text-blue-400 tracking-widest">94% CONFIDENCE</span>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-slate-300 mb-4 leading-relaxed">
                                            APAC database added `customer_ltv` field. Agent proposes adding this to the primary semantic layer.
                                        </p>

                                        {/* Blast Radius Viz */}
                                        <div className="bg-black/40 border border-white/5 rounded-xl p-3 mb-4">
                                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                <MoveRight className="h-3 w-3" /> Blast Radius Analysis
                                            </div>
                                            <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
                                                <span className="text-emerald-400">0 Broken Pipelines</span>
                                                <span>•</span>
                                                <span className="text-white">Adds feature to 3 ML Models</span>
                                                <span>•</span>
                                                <span className="text-white">Updates 12 BI Dashboards</span>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <button className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-xl text-xs font-bold transition-colors">Adjust Map</button>
                                            <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl text-xs font-bold transition-colors shadow-lg shadow-blue-900/50">Approve Push</button>
                                        </div>
                                    </div>

                                    {/* Edge Case 2: Conflict Resolution */}
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2 text-amber-400">
                                                <Crosshair className="h-4 w-4" />
                                                <span className="text-xs font-bold uppercase tracking-widest">Agent Conflict</span>
                                            </div>
                                            <div className="px-2 py-1 rounded bg-amber-500/20 border border-amber-500/30 text-[10px] font-black text-amber-400 tracking-widest">
                                                REQUIRES TIE-BREAK
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-slate-300 mb-4 leading-relaxed">
                                            Conflict regarding data access request #8491 (Clinical Trial Analytics).
                                        </p>

                                        <div className="grid grid-cols-2 gap-3 mb-4">
                                            <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl cursor-pointer hover:bg-rose-500/20 transition-colors">
                                                <div className="text-[10px] font-bold text-rose-400 uppercase mb-1">Security Agent (A)</div>
                                                <div className="text-xs font-medium text-white">Deny Request</div>
                                                <div className="text-[10px] text-slate-400 mt-1">Found indirect PII risk via join paths.</div>
                                            </div>
                                            <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl cursor-pointer hover:bg-emerald-500/20 transition-colors">
                                                <div className="text-[10px] font-bold text-emerald-400 uppercase mb-1">Analytics Agent (B)</div>
                                                <div className="text-xs font-medium text-white">Approve w/ Masking</div>
                                                <div className="text-[10px] text-slate-400 mt-1">Business value is high; masking satisfies local law.</div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 overflow-y-auto pr-2 no-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {fleet.map((agent) => (
                                    <AgentCard key={agent.id} agent={agent} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

function Node({ x, y, label, status }: { x: string, y: string, label: string, status: "healthy" | "healing" | "warning" }) {
    return (
        <div className="absolute flex flex-col items-center gap-2 -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
            <div className={cn(
                "h-8 w-8 rounded-xl flex items-center justify-center border-2 shadow-2xl transition-all duration-1000",
                status === "healthy" ? "bg-white/10 border-blue-500/50 shadow-blue-500/20" :
                    status === "healing" ? "bg-orange-500/20 border-orange-500 animate-pulse shadow-orange-500/40" :
                        "bg-rose-500/20 border-rose-500"
            )}>
                <Database className={cn("h-4 w-4", status === "healing" ? "text-orange-400" : "text-white")} />
            </div>
            <div className="px-2 py-1 rounded bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white whitespace-nowrap">
                {label}
            </div>
        </div>
    )
}

function NarrativeItem({ agent, action, time, highlight }: { agent: string, action: string, time: string, highlight?: boolean }) {
    return (
        <div className="flex gap-3 relative before:absolute before:left-[11px] before:top-6 before:bottom-[-24px] before:w-[2px] before:bg-white/5 last:before:hidden">
            <div className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                highlight ? "bg-blue-500/20 text-blue-400" : "bg-white/10 text-slate-400"
            )}>
                <BotIcon className="h-3 w-3" />
            </div>
            <div>
                <p className="text-sm text-slate-300 font-medium leading-relaxed">
                    Agent <span className={cn("font-bold px-1.5 py-0.5 rounded text-xs", highlight ? "bg-blue-500/20 text-blue-400" : "bg-white/10 text-white")}>'{agent}'</span> {action}
                </p>
                <div className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">{time}</div>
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

function AgentCard({ agent }: { agent: any }) {
    return (
        <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 flex flex-col hover:bg-white/[0.05] transition-all hover:border-blue-500/30 group">
            <div className="flex items-start justify-between mb-4">
                <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <BotIcon className="h-6 w-6" />
                </div>
                <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                    ACTIVE
                </div>
            </div>

            <h3 className="text-lg font-black text-white tracking-tight mb-2 uppercase">{agent.name}</h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed mb-6 flex-1">{agent.purpose}</p>

            <div className="space-y-3">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-white/5 pb-2">Sub-Agent Fleet ({agent.subAgentCount})</div>
                <div className="grid grid-cols-1 gap-2">
                    {agent.subAgents?.map((sub: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 bg-black/40 p-2 rounded-xl border border-white/5">
                            <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                            <div className="text-[10px] font-bold text-slate-300">{sub.name}</div>
                        </div>
                    ))}
                </div>
            </div>

            <button className="mt-8 w-full bg-white/5 hover:bg-blue-600 text-white py-3 rounded-2xl text-[10px] font-black tracking-widest transition-all uppercase border border-white/5 hover:border-blue-400 shadow-xl">
                Diagnostic Interface
            </button>
        </div>
    )
}

