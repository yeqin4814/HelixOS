"use client"

import React from "react"
import { motion } from "framer-motion"
import { Search, Zap, Activity, AlertTriangle, CheckCircle2, Sliders, Database, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { RecentIncidents } from "@/components/domain/quality/recent-incidents"

interface QualityMeterProps {
    label: string;
    title: string;
    score: number;
    trend: string;
    trendUp: boolean;
    icon: any;
}

function QualityMeter({ label, title, score, trend, trendUp, icon: Icon }: QualityMeterProps) {
    return (
        <div className="flex flex-col gap-3 p-4 rounded-xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 group hover:border-teal-500/30 transition-all cursor-pointer">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Icon className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{label}</span>
                </div>
                <div className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter",
                    trendUp ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
                )}>
                    {trend}
                </div>
            </div>
            <div className="flex items-end justify-between">
                <h4 className="text-[11px] font-bold dark:text-white leading-none">{title}</h4>
                <span className="text-xl font-black text-slate-900 dark:text-white leading-none tracking-tighter tabular-nums">{score}%</span>
            </div>
            <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    className="h-full bg-teal-500 shadow-[0_0_10px_rgba(45,212,191,0.5)]"
                />
            </div>
        </div>
    )
}

export function QualityLeftSidebar() {
    return (
        <div className="flex flex-col gap-6 p-8">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-600 flex items-center gap-2 mb-2">
                <Activity className="h-3 w-3" />
                DQM Sentinel
            </h2>

            <QualityMeter
                label="Observability"
                title="Telemetry Coverage"
                score={89}
                trend="+2.4%"
                trendUp={true}
                icon={Search}
            />

            <QualityMeter
                label="Rule Performance"
                title="Auto-Remediation Rate"
                score={71}
                trend="+15%"
                trendUp={true}
                icon={Zap}
            />

            <QualityMeter
                label="Fit Assessment"
                title="Decision Accuracy"
                score={94}
                trend="-0.5%"
                trendUp={false}
                icon={CheckCircle2}
            />

            <div className="mt-4 p-4 rounded-xl bg-orange-500/5 border border-orange-500/20 flex flex-col gap-2 group cursor-pointer hover:bg-orange-500/10 transition-colors">
                <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">Anomaly Feed</span>
                    <AlertTriangle className="h-3.5 w-3.5 text-orange-500 animate-pulse" />
                </div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed italic">
                    Schema drift detected in <span className="text-orange-600 font-bold">Veeva CRM Connector</span> - 4 alerts suppressed.
                </p>
            </div>
        </div>
    )
}

export function QualityRightSidebar() {
    return (
        <div className="w-[450px] z-20 h-full flex flex-col border-l border-slate-200 dark:border-white/5 bg-white/10 dark:bg-slate-950/20">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-3 italic">
                    <Activity className="h-4 w-4 text-emerald-600 animate-pulse" />
                    Incidents Stream
                </h2>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Realtime Monitoring
                </div>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar p-6">
                <RecentIncidents />
            </div>
        </div>
    )
}

export function QualityFooter() {
    return (
        <footer className="p-8 pb-24 px-12 grid grid-cols-2 gap-8 border-t border-slate-200 dark:border-white/5 backdrop-blur-md">
            <div className="flex flex-col gap-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Pipeline Drift</h3>
                <div className="p-4 rounded-xl bg-teal-500/5 border border-teal-500/20 flex items-center gap-4">
                    <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-teal-500/10 flex items-center justify-center">
                        <Sliders className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center justify-between">
                            <h4 className="text-[11px] font-bold dark:text-white leading-none">Global Accuracy Trend</h4>
                            <ArrowUpRight className="h-3 w-3 text-teal-500" />
                        </div>
                        <p className="text-[9px] text-slate-500 uppercase tracking-widest font-black mt-1 tracking-tighter">+0.14% Deviation Threshold</p>
                    </div>
                </div>
            </div>
            <div className="flex flex-col gap-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Validation Core</h3>
                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 flex items-center gap-4">
                    <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                        <Database className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                        <h4 className="text-[11px] font-bold dark:text-white">Active Rule Evaluation</h4>
                        <p className="text-[9px] text-indigo-600 dark:text-indigo-300 font-black tracking-widest mt-0.5">2,418,201 Rows Scanned / MIN</p>
                    </div>
                </div>
            </div>
        </footer>
    )
}
