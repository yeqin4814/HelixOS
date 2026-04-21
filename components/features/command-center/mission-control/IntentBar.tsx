"use client"

import React from "react"
import { BrainCircuit, Sparkles, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface IntentBarProps {
    intent: string
    setIntent: (val: string) => void
    isExecuting: boolean
    onExecute: () => void
    activeTab: 'control' | 'fleet'
    setActiveTab: (tab: 'control' | 'fleet') => void
    currentTime: string
    isMounted: boolean
}

export function IntentBar({
    intent,
    setIntent,
    isExecuting,
    onExecute,
    activeTab,
    setActiveTab,
    currentTime,
    isMounted
}: IntentBarProps) {
    return (
        <header className="flex items-center gap-6 shrink-0 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 backdrop-blur-xl p-4 rounded-3xl shadow-sm">
            <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 shadow-sm transition-transform hover:scale-110">
                <BrainCircuit className="h-6 w-6" />
            </div>

            <div className="flex-1 relative group">
                <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-500/40 group-focus-within:text-blue-600 dark:text-blue-400 transition-colors" />
                <input
                    type="text"
                    value={intent}
                    onChange={(e) => setIntent(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onExecute()}
                    placeholder="e.g., 'Check table clinical_trials for freshness.' or 'Audit access for User #129...'"
                    className="w-full h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl pl-12 pr-4 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:text-slate-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all text-lg font-medium shadow-sm"
                    disabled={isExecuting}
                />
                <button
                    onClick={onExecute}
                    disabled={isExecuting || !intent.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                >
                    {isExecuting ? 'Routing...' : 'Execute Intent'} <ArrowRight className="h-4 w-4" />
                </button>
            </div>

            <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-700 pl-6 mr-4">
                <button
                    onClick={() => setActiveTab('control')}
                    className={cn(
                        "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                        activeTab === 'control' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30" : "text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:text-slate-100"
                    )}
                >
                    CONTROL
                </button>
                <button
                    onClick={() => setActiveTab('fleet')}
                    className={cn(
                        "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                        activeTab === 'fleet' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30" : "text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:text-slate-100"
                    )}
                >
                    FLEET
                </button>
            </div>

            <div className="text-right ml-0">
                <div
                    className="text-sm font-mono font-bold text-blue-600 dark:text-blue-400 tracking-tight"
                    suppressHydrationWarning
                >
                    {isMounted ? (currentTime || "SYNCING...") : "SYNCING..."}
                </div>
                <div className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500 font-bold mt-1 tracking-[0.2em]">
                    v0.10.0 AGENTIC-CORE
                </div>
            </div>
        </header>
    )
}
