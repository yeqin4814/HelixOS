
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
import { Button } from "@/components/atomic/button"

const EXPERIMENTS = [
    { name: "Exp_Intent_V2_Prompt_Refinement", date: "2 hours ago", status: "BETTER" },
    { name: "Exp_ZeroShot_vs_FewShot_Policy", date: "1 day ago", status: "WORSE" },
    { name: "Exp_ChainOfThought_Lineage", date: "3 days ago", status: "TRIAL" }
]

export function PromptOptimizer() {
    const [view, setView] = useState<"compare" | "history">("compare")

    return (
        <div className="flex flex-col h-full bg-transparent">
            {/* Optimizer Header */}
            <div className="p-8 border-b border-border/40 bg-card/20 flex items-center justify-between shrink-0 backdrop-blur-xl">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3 px-5 py-2.5 bg-muted/30 border border-border/50 rounded-2xl shadow-premium">
                        <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">Active Project:</span>
                        <div className="flex items-center gap-3 group cursor-pointer">
                            <span className="text-sm font-black text-foreground tracking-tight uppercase group-hover:text-primary transition-colors">Marketplace Intent synthesis</span>
                            <ChevronDown className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 p-1.5 bg-muted/20 border border-border/30 rounded-2xl">
                        <Button
                            variant={view === "compare" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setView("compare")}
                            className={cn(
                                "text-[10px] font-black uppercase tracking-widest rounded-xl transition-all h-10 px-6",
                                view === "compare" 
                                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                                    : "text-muted-foreground/50 hover:text-foreground hover:bg-muted/50"
                            )}
                        >
                            Side-by-Side
                        </Button>
                        <Button
                            variant={view === "history" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setView("history")}
                            className={cn(
                                "text-[10px] font-black uppercase tracking-widest rounded-xl transition-all h-10 px-6",
                                view === "history" 
                                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                                    : "text-muted-foreground/50 hover:text-foreground hover:bg-muted/50"
                            )}
                        >
                            Experiments
                        </Button>
                    </div>
                </div>

                <div className="flex gap-4">
                    <Button variant="outline" size="sm" className="bg-card/40 border-border/50 rounded-2xl text-[10px] font-black uppercase tracking-widest gap-2.5 h-12 px-6 shadow-premium hover:bg-muted/30">
                        <Save className="h-4 w-4" />
                        Commit Variant
                    </Button>
                    <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all gap-2.5 h-12 px-7">
                        <Play className="h-4 w-4 fill-current" />
                        Run All (14 cases)
                    </Button>
                </div>
            </div>

            {/* Split View Content */}
            <div className="flex-1 overflow-hidden p-10">
                <div className="grid grid-cols-2 gap-10 h-full">
                    {/* Variant A */}
                    <div className="flex flex-col bg-card/30 border border-orange-500/20 rounded-[40px] shadow-premium overflow-hidden backdrop-blur-xl group hover:border-orange-500/40 transition-all">
                        <div className="px-8 py-5 bg-orange-500/5 border-b border-orange-500/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] shadow-[0_0_10px_rgba(249,115,22,0.2)]">Variant A</span>
                                <span className="text-[10px] font-bold text-orange-500/40 uppercase tracking-widest">(Production)</span>
                            </div>
                            <CheckCircle2 className="h-5 w-5 text-orange-500" />
                        </div>
                        <div className="flex-1 p-8 font-mono text-xs text-muted-foreground/80 leading-relaxed overflow-y-auto no-scrollbar scroll-smooth">
                            <div className="space-y-4">
                                <span className="block text-orange-500/50 font-black tracking-widest text-[9px] uppercase mb-1">System Instruction</span>
                                {`System: You are an agent helping users refine their data product search.
Goal: Extract entities from the user prompt and match them to our catalog.

User: I need oncology patient segmentation in EU headquarter nodes.`}
                            </div>
                        </div>
                        <div className="p-8 border-t border-border/40 bg-muted/10">
                            <div className="flex items-center justify-between mb-5">
                                <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">Pass Metrics</span>
                                <span className="text-sm font-black font-mono text-orange-400 leading-none">82% Accurate</span>
                            </div>
                            <div className="h-2 w-full bg-muted/40 rounded-full overflow-hidden border border-border/10">
                                <div role="progressbar" aria-valuenow={82} aria-valuemin={0} aria-valuemax={100} aria-label="Variant A accuracy" className="h-full w-[82%] bg-orange-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.4)] transition-all duration-1000" />
                            </div>
                        </div>
                    </div>

                    {/* Variant B */}
                    <div className="flex flex-col bg-card/30 border border-primary/20 rounded-[40px] shadow-premium overflow-hidden backdrop-blur-xl group hover:border-primary/40 transition-all">
                        <div className="px-8 py-5 bg-primary/5 border-b border-primary/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] shadow-[0_0_10px_rgba(var(--primary),0.2)]">Variant B</span>
                                <span className="text-[10px] font-bold text-primary/40 uppercase tracking-widest">(Candidate)</span>
                            </div>
                            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                        </div>
                        <div className="flex-1 p-8 font-mono text-xs text-muted-foreground/80 leading-relaxed overflow-y-auto no-scrollbar scroll-smooth">
                            <div className="space-y-4">
                                <span className="block text-primary/50 font-black tracking-widest text-[9px] uppercase mb-1">System Instruction</span>
                                {`System: You are a high-performance Data Concierge Agent in a life sciences context.
Context: We use MedDRA and standardized OHDSI schemas.
Task: Parse user intent with high semantic resolution. Identify geography, therapeutic area, and lifecycle.

User: I need oncology patient segmentation in EU headquarter nodes.`}
                            </div>
                        </div>
                        <div className="p-8 border-t border-border/40 bg-muted/10">
                            <div className="flex items-center justify-between mb-5">
                                <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">Pass Metrics</span>
                                <span className="text-sm font-black font-mono text-primary leading-none">94% Accurate</span>
                            </div>
                            <div className="h-2 w-full bg-muted/40 rounded-full overflow-hidden border border-border/10">
                                <div role="progressbar" aria-valuenow={94} aria-valuemin={0} aria-valuemax={100} aria-label="Variant B accuracy" className="h-full w-[94%] bg-primary rounded-full shadow-[0_0_15px_rgba(var(--primary),0.5)] transition-all duration-1000" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
