"use client"

import React from "react"
import { FileText, Plus } from "lucide-react"

interface SubmissionHeaderProps {
    onNewSubmission: () => void
}

export function SubmissionHeader({ onNewSubmission }: SubmissionHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-200 dark:border-white/10 text-left">
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500 shadow-sm transition-transform hover:scale-110">
                        <FileText className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase tracking-tighter">
                            eCTD <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-indigo-600">Workspace</span>
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic leading-relaxed">
                            Regulatory autopilot for automated Module 2.5 and 2.7 generation.
                        </p>
                    </div>
                </div>
            </div>
            <button 
                onClick={onNewSubmission}
                className="flex items-center gap-3 px-8 py-3 rounded-3xl bg-purple-600 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-purple-500/20 hover:scale-[1.03] transition-all hover:bg-purple-700 ring-4 ring-purple-500/10 active:scale-95"
            >
                <Plus className="w-4 h-4" />
                NEW SUBMISSION
            </button>
        </div>
    )
}
