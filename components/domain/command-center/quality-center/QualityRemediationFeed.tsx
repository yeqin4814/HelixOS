"use client"

import React from "react"
import { Sparkles, AlertTriangle, ShieldCheck, Zap, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { MOCK_REMEDIATIONS } from "@/lib/quality-data"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export function QualityRemediationFeed() {
    return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 backdrop-blur-xl p-5 shadow-sm h-full flex flex-col">
            <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-heading font-bold text-slate-900 dark:text-slate-100 leading-tight">Remediation Workspace</h3>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">Agent-Powered Repair Queue</p>
                    </div>
                </div>
                <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-200">
                    {MOCK_REMEDIATIONS.length} PENDING
                </Badge>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar pr-1">
                {MOCK_REMEDIATIONS.map((item, idx) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="group relative flex flex-col gap-2 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-200 hover:shadow-md transition-all cursor-default"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                                <div className={cn(
                                    "h-2 w-2 rounded-full",
                                    item.severity === 'Critical' ? "bg-destructive animate-pulse" : "bg-amber-500"
                                )} />
                                <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-tighter">{item.type}</span>
                            </div>
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">{item.timestamp}</span>
                        </div>

                        <div className="flex flex-col gap-1">
                            <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:text-blue-400 transition-colors leading-snug">{item.assetName}</span>
                            <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 leading-relaxed italic">&quot;{item.suggestedFix}&quot;</p>
                        </div>

                        <div className="mt-2 pt-2 border-t border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full uppercase tracking-tight">
                                <Zap className="h-2.5 w-2.5" /> Auto-Fix Ready
                            </div>
                            <button className="flex items-center gap-1 text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest hover:gap-2 transition-all group/btn">
                                Execute <ArrowRight className="h-3 w-3 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            <button className="w-full mt-4 py-3 rounded-xl border border-dashed border-slate-300 text-slate-400 dark:text-slate-500 text-xs font-bold hover:border-slate-400 hover:text-slate-600 dark:text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:bg-slate-800/50 transition-all flex items-center justify-center gap-2">
                Scan for Anomaly Gaps <Zap className="h-3.5 w-3.5" />
            </button>
        </div>
    )
}
