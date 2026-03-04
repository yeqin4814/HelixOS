"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { MOCK_HEATMAP_DATA } from "@/lib/quality-data"
import { motion } from "framer-motion"
import { Info } from "lucide-react"

export function TrustIndexHeatmap() {
    const domains = Array.from(new Set(MOCK_HEATMAP_DATA.map(d => d.domain)))
    const assetClasses = Array.from(new Set(MOCK_HEATMAP_DATA.map(d => d.class)))

    const getScoreColor = (score: number) => {
        if (score >= 95) return "bg-emerald-500/20 text-emerald-700 border-emerald-500/30"
        if (score >= 90) return "bg-emerald-400/10 text-emerald-600 dark:text-emerald-400 border-emerald-400/20"
        if (score >= 85) return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
    }

    return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 backdrop-blur-xl p-6 shadow-sm h-full flex flex-col">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h3 className="font-heading font-bold text-slate-900 dark:text-slate-100">Trust Index Heatmap</h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">Global Reliability Density</p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 dark:text-slate-500 text-[10px] font-bold">
                    <Info className="h-3 w-3" />
                    Last Real-time Sync 2m ago
                </div>
            </div>

            <div className="grid grid-cols-4 gap-4 flex-1">
                {/* Class Headers */}
                <div className="col-span-1" />
                {assetClasses.slice(0, 3).map(assetClass => (
                    <div key={assetClass} className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pb-2 border-b border-slate-100 dark:border-slate-800">
                        {assetClass}
                    </div>
                ))}

                {/* Rows */}
                {domains.map(domain => (
                    <React.Fragment key={domain}>
                        <div className="flex items-center text-xs font-bold text-slate-700 dark:text-slate-300">{domain}</div>
                        {assetClasses.slice(0, 3).map(assetClass => {
                            const data = MOCK_HEATMAP_DATA.find(d => d.domain === domain && d.class === assetClass)
                            return (
                                <motion.div
                                    key={`${domain}-${assetClass}`}
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    whileHover={{ scale: 1.05, translateY: -2 }}
                                    className={cn(
                                        "flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer shadow-sm",
                                        getScoreColor(data?.score || 0)
                                    )}
                                >
                                    <span className="text-sm font-black font-mono">{data?.score}%</span>
                                </motion.div>
                            )
                        })}
                    </React.Fragment>
                ))}
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex gap-4">
                    <div className="flex items-center gap-1.5">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-tight">Optimal (90+)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-tight">Stable (85+)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                        <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-tight">Warning (&lt;85)</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
