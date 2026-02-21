"use client"

import { useState } from "react"
import { Cpu, ShieldAlert, CircleDollarSign, Network, Play, Pause, Server, Shield, ActivitySquare } from "lucide-react"
import { SystemGuardrails } from "@/components/domain/operations/telemetry/system-guardrails"
import { CostAccounting } from "@/components/domain/operations/telemetry/cost-accounting"
import { AgentFleetMap } from "@/components/domain/operations/telemetry/agent-fleet-map"
import { cn } from "@/lib/utils"

export default function TelemetryPage() {
    const [activeTab, setActiveTab] = useState<"fleet" | "guardrails" | "cost">("fleet")

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900">
                        <Cpu className="h-8 w-8 text-fuchsia-500" />
                        Agentic AI Orchestration & Telemetry
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Deterministic guardrails, fleet mapping, and LLM cost/token accounting.</p>
                </div>

                {/* Rollup Metrics */}
                <div className="flex gap-4">
                    <div className="bg-fuchsia-50 border border-fuchsia-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-fuchsia-100 rounded-lg text-fuchsia-600">
                            <Server className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-fuchsia-950 font-mono leading-none">3</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-600/80 mt-1">Active Fleet</div>
                        </div>
                    </div>
                    <div className="bg-amber-50 border border-amber-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                            <CircleDollarSign className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-amber-950 font-mono leading-none">$4.2k</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600/80 mt-1">API Spend (MTD)</div>
                        </div>
                    </div>
                    <div className="bg-rose-50 border border-rose-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-rose-100 rounded-lg text-rose-600">
                            <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-rose-950 font-mono leading-none">243</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600/80 mt-1">Blocked Actions</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-2 mb-4 border-b border-border pb-px" role="tablist">
                <button
                    role="tab"
                    aria-label="Autonomous Fleet Topology"
                    aria-selected={activeTab === "fleet"}
                    onClick={() => setActiveTab("fleet")}
                    className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "fleet" ? "border-indigo-500 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300")}
                >
                    <Network className="h-4 w-4" />
                    Autonomous Fleet Topology
                </button>
                <button
                    role="tab"
                    aria-label="Deterministic Guardrails"
                    aria-selected={activeTab === "guardrails"}
                    onClick={() => setActiveTab("guardrails")}
                    className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "guardrails" ? "border-rose-500 text-rose-600" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300")}
                >
                    <Shield className="h-4 w-4" />
                    Deterministic Guardrails
                </button>
                <button
                    role="tab"
                    aria-label="Compute & Token Accounting"
                    aria-selected={activeTab === "cost"}
                    onClick={() => setActiveTab("cost")}
                    className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "cost" ? "border-amber-500 text-amber-600" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300")}
                >
                    <CircleDollarSign className="h-4 w-4" />
                    Compute & Token Accounting
                </button>
            </div>

            {/* Main Workspace (Views) */}
            <div className="flex-1 overflow-hidden bg-white border border-slate-200 shadow-sm rounded-2xl relative">
                {activeTab === "fleet" && <AgentFleetMap />}
                {activeTab === "guardrails" && <SystemGuardrails />}
                {activeTab === "cost" && <CostAccounting />}
            </div>
        </div>
    )
}
