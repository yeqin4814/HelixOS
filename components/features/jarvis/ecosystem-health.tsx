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

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/atomic/dialog"

export function EcosystemHealth() {
    return (
        <Dialog>
            <div className="flex flex-col gap-6">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-600 flex items-center gap-2 mb-2">
                    <Database className="h-3 w-3" />
                    Data Ecosystem Health
                </h2>

                <DialogTrigger asChild>
                    <div className="cursor-pointer hover:ring-2 hover:ring-teal-500/50 p-6 rounded-3xl bg-white/70 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800/50 flex flex-col gap-6 backdrop-blur-2xl relative overflow-hidden group transition-all duration-700 shadow-[0_8px_30px_rgb(0,0,0,0.02)] dark:shadow-none">
                        {/* Decorative Grid */}
                        <div className="absolute top-0 right-0 p-2 opacity-[0.03] dark:opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                            <Activity className="h-16 w-16 text-teal-600 dark:text-teal-400" />
                        </div>

                        <StatBar
                            label="Data Lake (Petabytes)"
                            value="91%"
                            sub="4.2 / 5.0 PB"
                            progress={91}
                            color="bg-blue-600 dark:bg-primary shadow-[0_0_15px_rgba(37,99,235,0.1)] dark:shadow-[0_0_10px_rgba(var(--primary),0.3)]"
                            delay={0.1}
                        />

                        <StatBar
                            label="Compute Load (Genomic)"
                            value="84%"
                            sub="42k Cores Active"
                            progress={84}
                            color="bg-teal-600 dark:bg-teal-500 shadow-[0_0_15px_rgba(45,212,191,0.1)] dark:shadow-[0_0_10px_rgba(45,212,191,0.3)]"
                            delay={0.2}
                        />

                        <StatBar
                            label="API Latency (Global)"
                            value="12ms"
                            sub="SLA: <20ms"
                            progress={65}
                            color="bg-indigo-600 dark:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.1)] dark:shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                            delay={0.3}
                        />
                    </div>
                </DialogTrigger>

                {/* Agentic Insight */}
                <DialogTrigger asChild>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/20 flex items-start gap-4 group cursor-pointer hover:bg-indigo-100/50 dark:hover:bg-indigo-500/10 hover:ring-2 hover:ring-indigo-500/40 transition-all duration-700 shadow-sm"
                    >
                        <div className="h-8 w-8 rounded-lg bg-white dark:bg-indigo-500/10 flex items-center justify-center border border-indigo-200 dark:border-indigo-500/20 shadow-sm">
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
                </DialogTrigger>
            </div>

            <DialogContent className="max-w-3xl glass backdrop-blur-xl border-slate-200 dark:border-slate-800">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-teal-500" />
                        <span className="font-heading font-black tracking-tight">Ecosystem Health Details</span>
                    </DialogTitle>
                    <DialogDescription>
                        Comprehensive scorecard of global system performance and data ingestion nodes.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-6 py-4">
                    {/* Node Status Grid */}
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { name: "US-East (Core)", status: "Operational", ping: "8ms", load: "78%" },
                            { name: "EU-West (Genomic)", status: "Operational", ping: "24ms", load: "62%" },
                            { name: "APAC-South", status: "Degraded", ping: "142ms", load: "94%" },
                        ].map((node, idx) => (
                            <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
                                <div className="text-xs font-bold text-slate-500 mb-2">{node.name}</div>
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-black dark:text-white">{node.load} Load</span>
                                    <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-bold uppercase",
                                        node.status === "Degraded" ? "bg-amber-100 text-amber-700 dark:bg-warning/20 dark:text-amber-400" : "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-400"
                                    )}>
                                        {node.status}
                                    </span>
                                </div>
                                <div className="text-[10px] text-slate-400">Ping: {node.ping}</div>
                            </div>
                        ))}
                    </div>

                    {/* Alert Drilldown */}
                    <div className="p-5 rounded-xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-500/5">
                        <h4 className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">Active Incident: APAC Ingestion Lag</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                            The APAC-South node is experiencing a 15% increase in ingestion latency due to a new batch of genomics data from the Tokyo sequencing center.
                            JARVIS recommends a temporary re-routing of non-critical analytics workloads to EU-West to balance the computational load.
                        </p>
                        <div className="flex gap-3">
                            <button className="px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition">Approve Reroute</button>
                            <button className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition">Ignore for Now</button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
