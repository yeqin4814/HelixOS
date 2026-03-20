"use client"

import React from "react"
import { motion } from "framer-motion"
import { ShieldCheck, Check, Sparkles } from "lucide-react"

interface ChecklistItem {
    module: string
    title: string
    status: string
    agent: string
}

interface SubmissionChecklistProps {
    onManage: (module: ChecklistItem) => void
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
    { module: "Module 2.3", title: "Quality Overall Summary", status: "Complete", agent: "Quality-V2" },
    { module: "Module 2.4", title: "Nonclinical Overview", status: "Complete", agent: "Evidence-X" },
    { module: "Module 2.5", title: "Clinical Overview", status: "Drafting", agent: "Clinical.Nexus-7" },
    { module: "Module 2.7", title: "Clinical Summary", status: "Queued", agent: "Clinical.Nexus-7" },
]

export function SubmissionChecklist({ onManage }: SubmissionChecklistProps) {
    return (
        <div className="p-10 rounded-[50px] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/50 space-y-10 shadow-sm backdrop-blur-sm">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-black tracking-tight flex items-center gap-3 uppercase tracking-tighter italic">
                    <ShieldCheck className="w-6 h-6 text-emerald-500" />
                    Submission Integrity
                </h2>
                <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Status</span>
                    <span className="px-4 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest shadow-sm ring-1 ring-emerald-500/20">Validated</span>
                </div>
            </div>

            <div className="space-y-6">
                {CHECKLIST_ITEMS.map((item, idx) => (
                    <motion.div
                        key={item.module}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-8 rounded-[32px] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 flex items-center justify-between group hover:border-purple-500/30 transition-all hover:-translate-y-1 shadow-sm"
                    >
                        <div className="flex items-center gap-8">
                            <div className={`p-4 rounded-2xl ${item.status === "Complete" ? "bg-emerald-500/10 text-emerald-500" : item.status === "Drafting" ? "bg-purple-500/10 text-purple-500 animate-pulse" : "bg-slate-100 dark:bg-white/5 text-slate-400"}`}>
                                {item.status === "Complete" ? <Check className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                            </div>
                            <div className="space-y-2 text-left">
                                <div className="text-[10px] font-black text-purple-500 uppercase tracking-[0.2em] leading-none">{item.module}</div>
                                <h3 className="text-xl font-black text-slate-900 dark:text-white leading-none tracking-tight">{item.title}</h3>
                            </div>
                        </div>
                        <div className="flex items-center gap-12">
                            <div className="text-right space-y-1 hidden md:block">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Assigned Agent</div>
                                <div className="text-sm font-black text-slate-700 dark:text-white/70 italic underline decoration-purple-500/30 leading-none">{item.agent}</div>
                            </div>
                            <button 
                                onClick={() => onManage(item)}
                                className="px-6 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 hover:bg-purple-500 hover:text-white transition-all active:scale-95 shadow-sm"
                            >
                                Manage
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}
