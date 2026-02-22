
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
    AlertCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { TraceList } from "@/components/domain/operations/ai-observatory/trace-list"
import { EvaluationEngine } from "@/components/domain/operations/ai-observatory/evaluation-engine"
import { PromptOptimizer } from "@/components/domain/operations/ai-observatory/prompt-optimizer"

export default function AIObservatoryPage() {
    const [activeTab, setActiveTab] = useState<"traces" | "evals" | "experiments">("traces")

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8 overflow-hidden bg-slate-50/30">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900">
                        <div className="p-2 bg-violet-600 rounded-xl shadow-lg shadow-violet-200">
                            <BrainCircuit className="h-8 w-8 text-white" />
                        </div>
                        AI Observatory <span className="text-violet-500 font-light ml-1 text-2xl">| Opik Integrated</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Trace, evaluate, and optimize LLM performance across the agent fleet.</p>
                </div>

                {/* Live Stats */}
                <div className="flex gap-4">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-4 min-w-[160px]">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <Timer className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-slate-900 leading-none">1.2s</div>
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Avg Latency</div>
                        </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-4 min-w-[160px]">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-slate-900 leading-none">94.2%</div>
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Pass Rate</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-8 mb-6 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab("traces")}
                    className={cn(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === "traces" ? "text-violet-600" : "text-slate-400 hover:text-slate-600"
                    )}
                >
                    <div className="flex items-center gap-2">
                        <Terminal className="h-4 w-4" />
                        Traces & Spans
                    </div>
                    {activeTab === "traces" && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-violet-600 rounded-full" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("evals")}
                    className={cn(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === "evals" ? "text-violet-600" : "text-slate-400 hover:text-slate-600"
                    )}
                >
                    <div className="flex items-center gap-2">
                        <Gauge className="h-4 w-4" />
                        Evaluation Engine
                    </div>
                    {activeTab === "evals" && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-violet-600 rounded-full" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("experiments")}
                    className={cn(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === "experiments" ? "text-violet-600" : "text-slate-400 hover:text-slate-600"
                    )}
                >
                    <div className="flex items-center gap-2">
                        <FlaskConical className="h-4 w-4" />
                        Prompt Optimization
                    </div>
                    {activeTab === "experiments" && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-violet-600 rounded-full" />
                    )}
                </button>
            </div>

            {/* Content Container */}
            <div className="flex-1 overflow-hidden bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col">
                {activeTab === "traces" && <TraceList />}
                {activeTab === "evals" && <EvaluationEngine />}
                {activeTab === "experiments" && <PromptOptimizer />}
            </div>
        </div>
    )
}
