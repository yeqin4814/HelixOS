
"use client"

import { useState } from "react"
import {
    Search,
    ChevronRight,
    ChevronDown,
    Timer,
    Coins,
    Cpu,
    CheckCircle2,
    AlertCircle,
    Copy,
    ExternalLink
} from "lucide-react"
import { cn } from "@/lib/utils"

const MOCK_TRACES = [
    {
        id: "TR-8921",
        name: "Agentic_Marketplace_Intent_Synthesis",
        model: "gpt-4o",
        status: "COMPLETED",
        duration: "1.2s",
        totalTokens: 452,
        cost: "$0.005",
        timestamp: "2 mins ago",
        spans: [
            { name: "Intent_Decomposition", type: "TOOL", duration: "1s" },
            { name: "Vector_Search_Retrieval", type: "DB", duration: "100ms" },
            { name: "Final_Synthesis_Prompt", type: "LLM", duration: "100ms" },
        ]
    },
    {
        id: "TR-8922",
        name: "Quality_Fit_Assessment_Batch",
        model: "gpt-4o-mini",
        status: "FAILED",
        duration: "4.5s",
        totalTokens: 1240,
        cost: "$0.002",
        timestamp: "5 mins ago",
        spans: [
            { name: "Schema_Context_Load", type: "DB", duration: "200ms" },
            { name: "Hallucination_Check", type: "LLM", duration: "4.1s" },
            { name: "Guardrail_Kill_Signal", type: "GUARDRAIL", duration: "20ms" },
        ]
    },
    {
        id: "TR-8923",
        name: "Policy_Drift_Detection_Loop",
        model: "claude-3-5-sonnet",
        status: "COMPLETED",
        duration: "0.8s",
        totalTokens: 890,
        cost: "$0.012",
        timestamp: "12 mins ago",
        spans: [
            { name: "Policy_Tree_Traversal", type: "LOGIC", duration: "50ms" },
            { name: "Contract_Verification", type: "LLM", duration: "750ms" },
        ]
    }
]

export function TraceList() {
    const [selectedTrace, setSelectedTrace] = useState<string | null>(null)

    return (
        <div className="flex h-full overflow-hidden">
            {/* Left side: List */}
            <div className="w-1/2 border-r border-slate-100 flex flex-col h-full overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            placeholder="Filter by trace name or ID..."
                            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                        />
                    </div>
                    <select className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 focus:outline-none">
                        <option>Last Hour</option>
                        <option>Last 6 Hours</option>
                        <option>Last 24 Hours</option>
                    </select>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar">
                    {MOCK_TRACES.map((trace) => (
                        <div
                            key={trace.id}
                            onClick={() => setSelectedTrace(trace.id)}
                            className={cn(
                                "p-5 border-b border-slate-100 cursor-pointer transition-all hover:bg-slate-50 relative group",
                                selectedTrace === trace.id ? "bg-violet-50/50" : ""
                            )}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-slate-400 font-mono tracking-tighter">{trace.id}</span>
                                    <h4 className="text-xs font-black text-slate-900 truncate max-w-[200px]">{trace.name}</h4>
                                </div>
                                <div className={cn(
                                    "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                                    trace.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                                )}>
                                    {trace.status}
                                </div>
                            </div>

                            <div className="flex items-center gap-4 mt-3">
                                <div className="flex items-center gap-1.5 text-slate-500">
                                    <Timer className="h-3 w-3" />
                                    <span className="text-[10px] font-bold">{trace.duration}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-slate-500">
                                    <Coins className="h-3 w-3" />
                                    <span className="text-[10px] font-bold">{trace.totalTokens} tokens</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-slate-500">
                                    <Cpu className="h-3 w-3" />
                                    <span className="text-[10px] font-bold uppercase">{trace.model}</span>
                                </div>
                                <div className="ml-auto text-[9px] font-bold text-slate-300 italic">
                                    {trace.timestamp}
                                </div>
                            </div>

                            {selectedTrace === trace.id && (
                                <div className="absolute right-0 top-0 bottom-0 w-1 bg-violet-600" />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right side: Expand View / Hierarchy */}
            <div className="w-1/2 bg-slate-50/30 overflow-y-auto p-8 h-full no-scrollbar">
                {selectedTrace ? (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-lg font-black text-slate-900 tracking-tight">Trace Detail <span className="text-violet-500">#8921</span></h3>
                                <p className="text-xs text-slate-500 font-medium">Root level instrumentation for intent synthesis workflow.</p>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 shadow-sm transition-colors">
                                    <Copy className="h-4 w-4" />
                                </button>
                                <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 shadow-sm transition-colors">
                                    <ExternalLink className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Visualization of Spans */}
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Execution Spans</h4>
                            {MOCK_TRACES.find(t => t.id === selectedTrace)?.spans.map((span, idx) => (
                                <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center justify-between group hover:border-violet-200 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "h-10 w-1 bg-slate-200 rounded-full",
                                            span.type === "LLM" ? "bg-violet-500" : span.type === "TOOL" ? "bg-blue-500" : "bg-amber-500"
                                        )} />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-black text-slate-900">{span.name}</span>
                                                <span className="text-[9px] font-bold uppercase bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">{span.type}</span>
                                            </div>
                                            <div className="text-[10px] text-slate-400 font-medium mt-1">Status: Success • Duration: {span.duration}</div>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-slate-200 group-hover:text-violet-400" />
                                </div>
                            ))}
                        </div>

                        {/* Raw I/O Preview */}
                        <div className="mt-12 bg-slate-900 rounded-2xl p-6 shadow-2xl overflow-hidden font-mono text-[10px] flex-1">
                            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
                                <span className="text-white font-black uppercase tracking-widest opacity-50">Raw Prompt Context</span>
                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                            </div>
                            <div className="text-emerald-400 leading-relaxed max-h-[200px] overflow-y-auto no-scrollbar">
                                {`{
    "role": "user",
    "content": "Synthesize intent for market access study targeting oncology patient segmentation in EU headquarter nodes...",
    "parameters": {
        "temperature": 0.1,
        "max_tokens": 1000,
        "seed": 2026
    },
    "metadata": {
        "agent": "Shopper",
        "environment": "production",
        "org_id": "HELIX_PRIME"
    }
}`}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-30 gap-4">
                        <div className="p-8 bg-slate-100 rounded-full border-4 border-white shadow-inner">
                            <ActivitySquare className="h-12 w-12 text-slate-400" />
                        </div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Select a trace to view deep telemetry</p>
                    </div>
                )}
            </div>
        </div>
    )
}

function ActivitySquare({ className }: { className: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M17 12h-2l-2 5-2-10-2 5H7" />
        </svg>
    )
}
