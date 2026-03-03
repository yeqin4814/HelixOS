"use client"

import React from "react"
import { motion } from "framer-motion"
import { Database, Zap, Cpu, Activity, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatBarProps {
    label: string;
    value: string;
    sub: string;
    progress: number;
    color: string;
    delay?: number;
}

function StatBar({ label, value, sub, progress, color, delay = 0 }: StatBarProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="flex flex-col gap-2"
        >
            <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">{label}</span>
                <span className="text-[9px] font-bold tabular-nums text-slate-400 dark:text-slate-500">{sub}</span>
            </div>
            <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-900/60 border border-slate-300 dark:border-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, delay: delay + 0.5 }}
                        className={cn("h-full", color)}
                    />
                </div>
                <span className="text-xs font-black text-slate-900 dark:text-white w-8">{value}</span>
            </div>
        </motion.div>
    )
}

export function EcosystemHealth() {
    return (
        <div className="flex flex-col gap-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-600 flex items-center gap-2 mb-2">
                <Database className="h-3 w-3" />
                Data Ecosystem Health
            </h2>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/50 flex flex-col gap-6 backdrop-blur-md relative overflow-hidden group transition-colors duration-700">
                {/* Decorative Grid */}
                <div className="absolute top-0 right-0 p-2 opacity-[0.03] dark:opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                    <Activity className="h-16 w-16 text-teal-600 dark:text-teal-400" />
                </div>

                <StatBar
                    label="Data Lake (Petabytes)"
                    value="91%"
                    sub="4.2 / 5.0 PB"
                    progress={91}
                    color="bg-blue-600 dark:bg-primary shadow-[0_0_10px_rgba(59,130,246,0.2)] dark:shadow-[0_0_10px_rgba(var(--primary),0.3)]"
                    delay={0.1}
                />

                <StatBar
                    label="Compute Load (Genomic)"
                    value="84%"
                    sub="42k Cores Active"
                    progress={84}
                    color="bg-teal-600 dark:bg-teal-500 shadow-[0_0_10px_rgba(45,212,191,0.2)] dark:shadow-[0_0_10px_rgba(45,212,191,0.3)]"
                    delay={0.2}
                />

                <StatBar
                    label="API Latency (Global)"
                    value="12ms"
                    sub="SLA: <20ms"
                    progress={65}
                    color="bg-indigo-600 dark:bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.2)] dark:shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                    delay={0.3}
                />
            </div>

            {/* Agentic Insight */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/5 border border-indigo-200 dark:border-indigo-500/20 flex items-start gap-4 group cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-500/10 transition-colors duration-700"
            >
                <div className="h-8 w-8 rounded-lg bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center border border-indigo-200 dark:border-indigo-500/20">
                    <Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-500" />
                </div>
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-200">System Alert</span>
                        <ArrowUpRight className="h-3 w-3 text-slate-400 dark:text-slate-600 group-hover:text-indigo-600 dark:group-hover:text-indigo-500 transition-all" />
                    </div>
                    <p className="text-[10px] leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                        Ingestion lag detected in <span className="text-indigo-600 dark:text-indigo-400 font-bold">APAC region</span>.
                        Rerouting traffic to EU-West node?
                    </p>
                </div>
            </motion.div>
        </div>
    )
}
