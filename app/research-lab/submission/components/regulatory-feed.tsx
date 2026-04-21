"use client"

import React from "react"
import { Sparkles, Loader2, FileText, History } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface RegulatoryFeedProps {
    activeProgramName?: string
    isAutopilotActive: boolean
    isRefreshing: boolean
    onRunScan: () => void
    onRefreshRules: () => void
}

export function RegulatoryFeed({ 
    activeProgramName, 
    isAutopilotActive, 
    isRefreshing, 
    onRunScan, 
    onRefreshRules 
}: RegulatoryFeedProps) {
    return (
        <div className="space-y-6">
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Regulatory Autopilot</h3>
                    <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/50 text-[8px] px-1.5 h-4">AGENT ACTIVE</Badge>
                </div>
                
                <div className="p-10 rounded-[50px] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-8 text-left shadow-sm group relative overflow-hidden">
                    <div className="space-y-6 relative z-10">
                        <div className="space-y-2">
                            <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Dossier <span className="text-purple-500 italic uppercase">Synthesis</span></h4>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-medium italic leading-relaxed uppercase tracking-widest text-left">
                                Aligning artifacts with {activeProgramName || "Global"} Program objectives.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {[
                                { label: "Module 2.5 Logic", score: "94% Alignment", status: "Pass" },
                                { label: "ICH Compliance", score: "100% Valid", status: "Pass" },
                                { label: "Evidence Integrity", score: "Verification Pending", status: "Warning" }
                            ].map((check, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-black/40 border border-slate-100 dark:border-white/5">
                                    <div className="space-y-0.5">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{check.label}</p>
                                        <p className="text-xs font-black text-slate-800 dark:text-white italic">{check.score}</p>
                                    </div>
                                    <div className={cn(
                                        "w-2 h-2 rounded-full",
                                        check.status === "Pass" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-amber-500 animate-pulse"
                                    )} />
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={onRunScan}
                            className="w-full py-5 rounded-[32px] bg-purple-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-purple-500/20 hover:scale-[1.05] active:scale-95 transition-all flex items-center justify-center gap-3"
                        >
                            {isAutopilotActive ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Sparkles className="w-4 h-4 text-white" />}
                            LAUNCH INTEGRITY SCAN
                        </button>
                    </div>
                    <FileText className="absolute -bottom-10 -right-10 w-40 h-40 text-purple-500/5 group-hover:scale-125 transition-transform duration-1000" />
                </div>
            </div>

            <div className="p-10 rounded-[50px] bg-slate-900 text-white shadow-2xl shadow-purple-500/20 space-y-8 relative overflow-hidden group text-left">
                <div className="relative z-10 space-y-8">
                    <div className="space-y-3">
                        <h3 className="text-2xl font-black leading-tight tracking-tighter italic uppercase underline decoration-purple-500/50 underline-offset-8">Policy <span className="opacity-40 italic not-italic">Sync</span></h3>
                        <p className="text-xs text-white/60 font-medium leading-relaxed italic">Cross-referenced with 42 global regulatory frameworks via Policy Agent.</p>
                    </div>
                    <button 
                        onClick={onRefreshRules}
                        disabled={isRefreshing}
                        className={cn(
                            "w-full py-5 rounded-[32px] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-black/40 transition-all active:scale-95 flex items-center justify-center gap-3",
                            isRefreshing ? "bg-slate-800 text-slate-500 cursor-not-allowed" : "bg-white text-purple-900 hover:scale-[1.05]"
                        )}
                    >
                        {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <History className="w-4 h-4" />}
                        REFRESH RULESET
                    </button>
                </div>
                <History className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 group-hover:scale-110 transition-transform duration-1000 group-hover:rotate-12" />
            </div>
        </div>
    )
}
