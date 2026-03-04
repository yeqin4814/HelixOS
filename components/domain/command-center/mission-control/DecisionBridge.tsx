"use client"

import React from "react"
import { ShieldAlert, GitBranch, Microscope, MoveRight, Crosshair } from "lucide-react"

export function DecisionBridge() {
    return (
        <div className="flex-1 border border-blue-100 dark:border-blue-800/50 bg-white dark:bg-slate-900 rounded-3xl p-6 flex flex-col overflow-hidden shadow-sm">
            <div className="flex items-center justify-between mb-6 shrink-0">
                <div>
                    <h2 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
                        <ShieldAlert className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        Decision Bridge
                    </h2>
                    <p className="text-[10px] uppercase font-bold text-blue-600/40 tracking-widest mt-1">
                        Edge Case Approvals
                    </p>
                </div>
                <div className="h-8 w-8 rounded-full bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50">
                    2
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 no-scrollbar">
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 transition-all hover:border-blue-200">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                            <GitBranch className="h-4 w-4" />
                            <span className="text-xs font-bold uppercase tracking-widest">Schema Drift</span>
                        </div>
                        <div className="px-2 py-1 rounded bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-800/50 flex items-center gap-1.5">
                            <Microscope className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400">94% CONFIDENCE</span>
                        </div>
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-4 leading-relaxed">
                        APAC database added `customer_ltv` field. Proposing semantic mapping.
                    </p>

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 mb-4 shadow-sm">
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2 text-[8px]">
                            <MoveRight className="h-3 w-3" /> Blast Radius Analysis
                        </div>
                        <div className="flex flex-col gap-1 text-[11px] font-bold">
                            <span className="text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter">0 Broken Pipelines</span>
                            <span className="text-slate-900 dark:text-slate-100 uppercase tracking-tighter">3 ML Models Impacted</span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button className="flex-1 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-slate-100 py-2 rounded-xl text-xs font-bold transition-all active:scale-95">Adjust</button>
                        <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold transition-all shadow-lg active:scale-95">Approve</button>
                    </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                            <Crosshair className="h-4 w-4" />
                            <span className="text-xs font-bold uppercase tracking-widest">Conflict</span>
                        </div>
                        <div className="px-2 py-1 rounded bg-amber-100 border border-amber-200 dark:border-amber-800/50 text-[10px] font-black text-amber-600 dark:text-amber-400 tracking-widest">
                            TIE-BREAK
                        </div>
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-4 leading-relaxed">
                        Access request #8491 (Clinical Trial Analytics).
                    </p>

                    <div className="grid grid-cols-1 gap-3 mb-4">
                        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-800/50 p-3 rounded-xl cursor-default opacity-80">
                            <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase mb-1">Security: Deny</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500">Found indirect PII risk via join paths.</div>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/50 p-3 rounded-xl cursor-default opacity-80">
                            <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase mb-1">Analytics: Approve</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500">Masking satisfies local law.</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
