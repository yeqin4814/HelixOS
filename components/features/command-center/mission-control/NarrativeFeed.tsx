"use client"

import React from "react"
import { MessageSquare, Eraser } from "lucide-react"
import { cn } from "@/lib/utils"

interface NarrativeFeedProps {
    executionLog: { agent: string; action: string; time: string; highlight?: boolean }[]
}

export function NarrativeFeed({ executionLog }: NarrativeFeedProps) {
    return (
        <div className="h-48 flex flex-col sm:flex-row gap-6 shrink-0">
            <div className="flex-[2] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-3xl p-5 flex flex-col overflow-hidden shadow-sm">
                <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2 mb-4 shrink-0">
                    <MessageSquare className="h-4 w-4" /> Swarm Narrative Feed
                </h3>
                <div className="flex-1 overflow-y-auto pr-2 space-y-4 no-scrollbar">
                    {executionLog.map((item, idx) => (
                        <NarrativeItem
                            key={idx}
                            agent={item.agent}
                            action={item.action}
                            time={item.time}
                            highlight={item.highlight}
                        />
                    ))}
                </div>
            </div>

            <div className="flex-1 border border-emerald-100 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/30 rounded-3xl p-5 flex flex-col justify-between shadow-sm transition-transform hover:scale-[1.02]">
                <div className="flex items-start justify-between">
                    <h3 className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                        <Eraser className="h-4 w-4" /> ROT Auto-Purge
                    </h3>
                    <div className="px-2 py-0.5 bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase rounded">Active</div>
                </div>
                <div>
                    <div className="text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tighter mb-1">$42,940</div>
                    <p className="text-xs font-medium text-emerald-700/80">Compute/Storage saved this month autonomously.</p>
                </div>
            </div>
        </div>
    )
}

function NarrativeItem({ agent, action, time, highlight }: { agent: string, action: string, time: string, highlight?: boolean }) {
    return (
        <div className="flex gap-3 relative before:absolute before:left-[11px] before:top-6 before:bottom-[-24px] before:w-[2px] before:bg-slate-100 dark:bg-slate-800 last:before:hidden">
            <div className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-sm transition-transform hover:scale-110",
                highlight ? "bg-blue-600 text-white shadow-md" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500"
            )}>
                <BotIcon className="h-3 w-3" />
            </div>
            <div>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                    Agent <span className={cn("font-bold px-1.5 py-0.5 rounded text-xs", highlight ? "bg-blue-50 dark:bg-blue-950/30 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300")}>'{agent}'</span> {action}
                </p>
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-widest">{time}</div>
            </div>
        </div>
    )
}

function BotIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 8V4H8" />
            <rect width="16" height="12" x="4" y="8" rx="2" />
            <path d="M2 14h2" />
            <path d="M20 14h2" />
            <path d="M15 13v2" />
            <path d="M9 13v2" />
        </svg>
    )
}
