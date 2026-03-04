"use client"

import { useState } from "react"
import {
    BrainCircuit,
    Zap,
    Search,
    BarChart3,
    FlaskConical,
    History,
    Gauge,
    Terminal,
    ChevronRight,
    Play,
    Timer,
    Coins,
    CheckCircle2,
    AlertCircle,
    Cpu,
    ShieldAlert,
    CircleDollarSign,
    Network,
    Server,
    Shield,
    ActivitySquare
} from "lucide-react"
import { cn } from "@/lib/utils"
import { TraceList } from "@/components/domain/operations/ai-observatory/trace-list"
import { EvaluationEngine } from "@/components/domain/operations/ai-observatory/evaluation-engine"
import { PromptOptimizer } from "@/components/domain/operations/ai-observatory/prompt-optimizer"
import { SystemGuardrails } from "@/components/domain/operations/ai-observatory/system-guardrails"
import { CostAccounting } from "@/components/domain/operations/ai-observatory/cost-accounting"
import { AgentFleetMap } from "@/components/domain/operations/ai-observatory/agent-fleet-map"

type AITab = "traces" | "fleet" | "guardrails" | "evals" | "prompts" | "cost"

export default function AIObservabilityPage() {
    const [activeTab, setActiveTab] = useState<AITab>("traces")

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8 overflow-hidden bg-slate-50 dark:bg-slate-800/30">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900 dark:text-slate-100">
                        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
                            <BrainCircuit className="h-8 w-8 text-white" />
                        </div>
                        AI Observability <span className="text-indigo-500 font-light ml-1 text-2xl">| Mission Control</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-2 font-medium">Unified agent reasoning, deterministic guardrails, and autonomous fleet telemetry.</p>
                </div>

                {/* Rollup Metrics */}
                <div className="flex gap-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center gap-4 min-w-[140px]">
                        <div className="p-2 bg-indigo-50 text-indigo-600 dark:text-indigo-400 rounded-lg">
                            <Terminal className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-slate-900 dark:text-slate-100 leading-none">12.4k</div>
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">Total Traces</div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center gap-4 min-w-[140px]">
                        <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-slate-900 dark:text-slate-100 leading-none">99.2%</div>
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">Safety Rate</div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center gap-4 min-w-[140px]">
                        <div className="p-2 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-lg">
                            <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-rose-600 dark:text-rose-400 leading-none">3</div>
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">Violations</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Combined Tab Navigation */}
            <div className="flex items-center gap-6 mb-6 border-b border-slate-200 dark:border-slate-700 overflow-x-auto no-scrollbar">
                {[
                    { id: "traces", label: "Reasoning Traces", icon: Terminal },
                    { id: "fleet", label: "Agent Fleet", icon: Network },
                    { id: "guardrails", label: "Guardrails", icon: Shield },
                    { id: "evals", label: "Evaluations", icon: Gauge },
                    { id: "prompts", label: "Prompt Lab", icon: FlaskConical },
                    { id: "cost", label: "Accounting", icon: Coins },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as AITab)}
                        className={cn(
                            "pb-4 text-xs font-bold transition-all relative whitespace-nowrap flex items-center gap-2",
                            activeTab === tab.id ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:text-slate-400 dark:text-slate-500"
                        )}
                    >
                        <tab.icon className="h-3.5 w-3.5" />
                        {tab.label}
                        {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-full animate-in fade-in slide-in-from-bottom-1" />
                        )}
                    </button>
                ))}
            </div>

            {/* Dynamic Content Container */}
            <div className="flex-1 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm flex flex-col relative">
                {activeTab === "traces" && <TraceList />}
                {activeTab === "fleet" && <AgentFleetMap />}
                {activeTab === "guardrails" && <SystemGuardrails />}
                {activeTab === "evals" && <EvaluationEngine />}
                {activeTab === "prompts" && <PromptOptimizer />}
                {activeTab === "cost" && <CostAccounting />}
            </div>
        </div>
    )
}
