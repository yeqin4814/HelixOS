"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Sparkles, FileText, ChevronRight, MessageSquare, ListTodo } from "lucide-react"
import { cn } from "@/lib/utils"

interface LogisticCard {
    id: string;
    type: "proposal" | "document" | "alert";
    title: string;
    content: string;
    actionLabel?: string;
}

const MOCK_SESSION: LogisticCard[] = [
    {
        id: "1",
        type: "alert",
        title: "Compliance Anomaly",
        content: "Drafted a response and risk mitigation plan regarding the recent PHI leakage regarding Epic EHR. Requires executive sign-off.",
        actionLabel: "Review Response"
    },
    {
        id: "2",
        type: "proposal",
        title: "Partnership Optimization",
        content: "Datavent partnership milestone missed. Proposing 15% budget reallocation to Oncology trial acceleration.",
        actionLabel: "View Revised Plan"
    }
]

export function DecisionLog() {
    return (
        <div className="flex flex-col h-full bg-white/40 dark:bg-slate-950/20 backdrop-blur-3xl border-l border-slate-200 dark:border-slate-800/50 transition-colors duration-700">
            {/* Header */}
            <div className="p-8 border-b border-white/5">
                <div className="flex items-center gap-3 mb-2">
                    <MessageSquare className="h-4 w-4 text-teal-600 dark:text-teal-500" />
                    <h2 className="text-[12px] font-black uppercase tracking-[0.4em] text-slate-900 dark:text-white">Decision Log</h2>
                </div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                    Contextual Co-pilot: <span className="text-teal-600 dark:text-teal-500/80">Helix-01 Active</span>
                </p>
            </div>

            {/* Scrollable Log */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <AnimatePresence initial={false}>
                    {MOCK_SESSION.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex flex-col gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/40 relative group hover:border-teal-500/30 transition-all cursor-default shadow-sm dark:shadow-none transition-colors duration-700"
                        >
                            <div className="flex items-center gap-2">
                                <span className={cn(
                                    "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                                    item.type === "alert" ? "bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400" : "bg-teal-100 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400"
                                )}>
                                    {item.type}
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500">20m ago</span>
                            </div>

                            <div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 mb-1">{item.title}</h3>
                                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 font-medium">{item.content}</p>
                            </div>

                            {item.actionLabel && (
                                <button className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white flex items-center justify-center gap-2 group-hover:bg-slate-100 dark:group-hover:bg-white/10 transition-all">
                                    {item.actionLabel}
                                    <ChevronRight className="h-3 w-3" />
                                </button>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Empty Space / Future Messages */}
                <div className="flex flex-col items-center justify-center py-12 opacity-20 bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.05)_0%,transparent_70%)] rounded-3xl">
                    <ListTodo className="h-12 w-12 text-slate-500 mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Awaiting Signal</p>
                </div>
            </div>

            {/* Input Wrapper */}
            <div className="p-8 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-200 dark:border-white/5 backdrop-blur-md transition-colors duration-700">
                <div className="relative group">
                    <div className="absolute inset-0 bg-teal-500/10 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                    <div className="relative flex items-center gap-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 p-2 pl-5 rounded-2xl group-focus-within:border-teal-500/30 transition-all">
                        <Sparkles className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                        <input
                            type="text"
                            placeholder="Awaiting Directive..."
                            className="flex-1 bg-transparent text-xs font-bold text-slate-900 dark:text-slate-200 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600 placeholder:uppercase"
                        />
                        <button className="h-10 w-10 rounded-xl bg-teal-600 dark:bg-teal-500 text-white dark:text-slate-950 flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(45,212,191,0.3)]">
                            <Send className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
