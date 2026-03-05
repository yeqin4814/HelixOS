"use client"

import React from "react"
import { motion } from "framer-motion"
import { ShieldCheck, ShieldAlert, Lock, UserCheck, Zap, Database, Activity, FileText } from "lucide-react"
import { cn } from "@/lib/utils"
import { IntelligenceStream } from "@/components/domain/governance/intelligence-stream"

interface MetricCardProps {
    label: string;
    title: string;
    description: string;
    status: "compliant" | "warning" | "violation";
    icon: any;
    delay?: number;
}

function MetricCard({ label, title, description, status, icon: Icon, delay = 0 }: MetricCardProps) {
    const statusStyles = {
        compliant: "bg-emerald-50/50 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-500 shadow-sm dark:shadow-none",
        warning: "bg-amber-50/50 dark:bg-amber-500/5 border-amber-100 dark:border-amber-500/20 text-amber-600 dark:text-amber-500 shadow-sm dark:shadow-none",
        violation: "bg-rose-50/50 dark:bg-rose-500/5 border-rose-100 dark:border-rose-500/20 text-rose-600 dark:text-rose-500 shadow-sm dark:shadow-none"
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay }}
            className={cn("p-5 rounded-2xl border backdrop-blur-md group hover:scale-[1.02] transition-all", statusStyles[status])}
        >
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" />
                    <span className="text-[9px] font-black uppercase tracking-widest leading-none">{label}</span>
                </div>
                <div className="h-1.5 w-1.5 rounded-full bg-current animate-pulse shadow-[0_0_8px_rgba(current,0.5)]" />
            </div>
            <h4 className="text-[12px] font-black text-slate-950 dark:text-slate-100 mb-1">{title}</h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{description}</p>
        </motion.div>
    )
}

export function GovernanceLeftSidebar() {
    return (
        <div className="flex flex-col gap-8 p-8">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-600 flex items-center gap-2 mb-2">
                <ShieldCheck className="h-3 w-3" />
                Policy Sentinel
            </h2>

            <MetricCard
                label="Compliance"
                status="compliant"
                title="GDPR Audit Cycle"
                description="98.4% passing across all regional datasets."
                icon={ShieldCheck}
                delay={0.1}
            />

            <MetricCard
                label="Access"
                status="warning"
                title="Unprivileged Access"
                description="3 high-sensitivity datasets have pending approval requests."
                icon={Lock}
                delay={0.2}
            />

            <MetricCard
                label="Stewardship"
                status="compliant"
                title="Governance Coverage"
                description="912 verified assets actively monitored."
                icon={UserCheck}
                delay={0.3}
            />
        </div>
    )
}

export function GovernanceRightSidebar() {
    return (
        <div className="w-[450px] z-20 h-full overflow-hidden border-l border-slate-200 dark:border-white/5 bg-white/10 dark:bg-slate-950/20">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-3 italic">
                    <Activity className="h-4 w-4 text-teal-600 dark:text-teal-500 animate-pulse" />
                    Intelligence Stream
                </h2>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Live Feed
                </div>
            </div>
            <div className="h-[calc(100%-60px)] overflow-y-auto no-scrollbar">
                <IntelligenceStream />
            </div>
        </div>
    )
}

export function GovernanceFooter() {
    return (
        <footer className="p-8 pb-24 px-12 grid grid-cols-2 gap-8 border-t border-slate-200 dark:border-white/5 backdrop-blur-md transition-colors duration-700">
            <div className="flex flex-col gap-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">Ethics & Trust</h3>
                <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/20 flex items-center gap-4 shadow-sm dark:shadow-none transition-all hover:bg-indigo-100/50">
                    <div className="h-10 w-10 flex-shrink-0 rounded-xl bg-white dark:bg-indigo-500/10 flex items-center justify-center border border-indigo-200/60 dark:border-indigo-500/20 shadow-sm">
                        <Database className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                        <h4 className="text-[12px] font-black text-slate-900 dark:text-white">Differential Privacy Score</h4>
                        <p className="text-[10px] text-indigo-600 dark:text-indigo-300 font-black uppercase tracking-widest mt-0.5">ϵ = 0.08 (Strong)</p>
                    </div>
                </div>
            </div>
            <div className="flex flex-col gap-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">Retention Sentinel</h3>
                <div className="p-5 rounded-2xl bg-orange-50/50 dark:bg-orange-500/5 border border-orange-100 dark:border-orange-500/20 flex items-center gap-4 shadow-sm dark:shadow-none transition-all hover:bg-orange-100/50">
                    <div className="h-10 w-10 flex-shrink-0 rounded-xl bg-white dark:bg-orange-500/10 flex items-center justify-center border border-orange-200/60 dark:border-orange-500/20 shadow-sm">
                        <FileText className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                        <h4 className="text-[12px] font-black text-slate-900 dark:text-white">Data Lifecycle Purge</h4>
                        <p className="text-[10px] text-orange-600 dark:text-orange-300 font-black uppercase tracking-widest mt-0.5">824 TB due for deletion (30d)</p>
                    </div>
                </div>
            </div>
        </footer>
    )
}
