"use client"

import React from "react"
import { motion } from "framer-motion"
import { Activity, AlertTriangle, CheckCircle2, DollarSign, Cpu, Database, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

interface MetricWidgetProps {
    title: string;
    value: string;
    subValue: string;
    icon: React.ReactNode;
    color: string;
    progress?: number;
    delay?: number;
}

function MetricWidget({ title, value, subValue, icon, color, progress, delay = 0 }: MetricWidgetProps) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay }}
            className="group flex flex-col p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 hover:border-slate-700/80 hover:bg-slate-900/60 transition-all duration-300 relative overflow-hidden"
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center border", color)}>
                        {icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{title}</span>
                </div>
                <RefreshCw className="h-3 w-3 text-slate-700 group-hover:text-slate-500 group-hover:rotate-180 transition-all duration-500 cursor-pointer" />
            </div>

            <div className="space-y-1">
                <div className="text-2xl font-black tracking-tight text-white">{value}</div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400">{subValue}</span>
                    {progress !== undefined && (
                        <div className="flex-1 h-1 bg-slate-800/50 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 1, delay: delay + 0.5 }}
                                className={cn("h-full", color.replace('text-', 'bg-').split(' ')[0])}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Background Decorative Element */}
            <div className="absolute -bottom-2 -right-2 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                {icon}
            </div>
        </motion.div>
    )
}

export function JarvisMetrics() {
    return (
        <div className="w-96 flex flex-col gap-8 p-8 border-r border-slate-800/30 bg-slate-900/10 hidden xl:flex">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 flex items-center gap-2 mb-2">
                <Cpu className="h-3 w-3" />
                Tactical Interface
            </h2>

            <div className="flex flex-col gap-4">
                <MetricWidget
                    title="System Health"
                    value="98.2%"
                    subValue="All nodes active"
                    icon={<Activity className="h-4 w-4" />}
                    color="text-emerald-500 bg-emerald-500/5 border-emerald-500/10"
                    progress={98}
                    delay={0.1}
                />

                <MetricWidget
                    title="Risk Exposure"
                    value="Low"
                    subValue="2 identified threats"
                    icon={<AlertTriangle className="h-4 w-4" />}
                    color="text-amber-500 bg-amber-500/5 border-amber-500/10"
                    progress={15}
                    delay={0.2}
                />

                <MetricWidget
                    title="Value Built"
                    value="$4.2M"
                    subValue="Q1 Projected Target"
                    icon={<DollarSign className="h-4 w-4" />}
                    color="text-primary bg-primary/5 border-primary/10"
                    progress={72}
                    delay={0.3}
                />

                <MetricWidget
                    title="Quality Index"
                    value="87"
                    subValue="Certified: Gold"
                    icon={<Database className="h-4 w-4" />}
                    color="text-indigo-500 bg-indigo-500/5 border-indigo-500/10"
                    progress={87}
                    delay={0.4}
                />
            </div>

            <div className="mt-auto pt-10">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex flex-col gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-primary">System Uptime</span>
                    <div className="text-xl font-mono font-bold text-slate-300">02:54:12</div>
                    <div className="flex items-center gap-1">
                        <div className="h-1 w-1 rounded-full bg-primary animate-pulse" />
                        <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Live Telemetry Synchronized</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
