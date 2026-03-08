
"use client"

import { useState } from "react"
import {
    FlaskConical,
    Play,
    Split,
    ArrowRight,
    Save,
    History,
    Sparkles,
    CheckCircle2,
    XCircle,
    Copy,
    ChevronDown
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const EXPERIMENTS = [
    { name: "Exp_Intent_V2_Prompt_Refinement", date: "2 hours ago", status: "BETTER" },
    { name: "Exp_ZeroShot_vs_FewShot_Policy", date: "1 day ago", status: "WORSE" },
    { name: "Exp_ChainOfThought_Lineage", date: "3 days ago", status: "TRIAL" }
]

export function PromptOptimizer() {
    const [view, setView] = useState<"compare" | "history">("compare")

    return (
        <div className="flex flex-col h-full bg-slate-50/50">
            {/* Optimizer Header */}
            <div className="p-6 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Project:</span>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-900">Marketplace Intent synthesis</span>
                            <ChevronDown className="h-3 w-3 text-slate-400" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            variant={view === "compare" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setView("compare")}
                            className={cn(
                                "text-[10px] font-black uppercase tracking-widest rounded-xl transition-all h-9 px-4",
                                view === "compare" ? "bg-violet-600 text-white shadow-lg shadow-violet-200" : "text-slate-400 hover:text-slate-600 hover:bg-slate-100/50"
                            )}
                        >
                            Side-by-Side
                        </Button>
                        <Button
                            variant={view === "history" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setView("history")}
                            className={cn(
                                "text-[10px] font-black uppercase tracking-widest rounded-xl transition-all h-9 px-4",
                                view === "history" ? "bg-violet-600 text-white shadow-lg shadow-violet-200" : "text-slate-400 hover:text-slate-600 hover:bg-slate-100/50"
                            )}
                        >
                            Experiments
                        </Button>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" size="sm" className="bg-white border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 h-10 px-5">
                        <Save className="h-4 w-4" />
                        Commit Variant
                    </Button>
                    <Button size="sm" className="bg-violet-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-violet-200 hover:bg-violet-700 transition-all gap-2 h-10 px-5">
                        <Play className="h-4 w-4 fill-current" />
                        Run All (14 cases)
                    </Button>
                </div>
            </div>

            {/* Split View Content */}
            <div className="flex-1 overflow-hidden p-8">
                <div className="grid grid-cols-2 gap-8 h-full">
                    {/* Variant A */}
                    <div className="flex flex-col bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden border-orange-200">
                        <div className="px-6 py-4 bg-orange-50/50 border-b border-orange-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Variant A</span>
                                <span className="text-xs font-bold text-orange-400">(Production)</span>
                            </div>
                            <CheckCircle2 className="h-4 w-4 text-orange-500" />
                        </div>
                        <div className="flex-1 p-6 font-mono text-[11px] text-slate-600 leading-relaxed overflow-y-auto no-scrollbar">
                            {`System: You are an agent helping users refine their data product search.
Goal: Extract entities from the user prompt and match them to our catalog.

User: I need oncology patient segmentation in EU headquarter nodes.`}
                        </div>
                        <div className="p-6 border-t border-slate-100 bg-slate-50/30">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pass Metrics</span>
                                <span className="text-xs font-black font-mono text-slate-900 leading-none">82% Accurate</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full w-[82%] bg-orange-500 rounded-full" />
                            </div>
                        </div>
                    </div>

                    {/* Variant B */}
                    <div className="flex flex-col bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden border-violet-200">
                        <div className="px-6 py-4 bg-violet-50/50 border-b border-violet-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black text-violet-600 uppercase tracking-widest">Variant B</span>
                                <span className="text-xs font-bold text-violet-400">(Candidate)</span>
                            </div>
                            <Sparkles className="h-4 w-4 text-violet-500 animate-pulse" />
                        </div>
                        <div className="flex-1 p-6 font-mono text-[11px] text-slate-600 leading-relaxed overflow-y-auto no-scrollbar">
                            {`System: You are a high-performance Data Concierge Agent in a life sciences context.
Context: We use MedDRA and standardized OHDSI schemas.
Task: Parse user intent with high semantic resolution. Identify geography, therapeutic area, and lifecycle.

User: I need oncology patient segmentation in EU headquarter nodes.`}
                        </div>
                        <div className="p-6 border-t border-slate-100 bg-slate-50/30">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pass Metrics</span>
                                <span className="text-xs font-black font-mono text-violet-600 leading-none">94% Accurate</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full w-[94%] bg-violet-600 rounded-full shadow-[0_0_8px_rgba(124,58,237,0.4)]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
