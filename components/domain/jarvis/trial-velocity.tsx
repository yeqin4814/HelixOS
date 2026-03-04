"use client"

import React from "react"
import { motion } from "framer-motion"
import { Activity, Globe2, Users2, Zap, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

export function ClinicalTrialVelocity() {
    return (
        <Dialog>
            <div className="flex flex-col gap-6">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-600 flex items-center gap-2 mb-2">
                    <Globe2 className="h-3 w-3" />
                    Commercial Launch Velocity
                </h2>

                <DialogTrigger asChild>
                    <div className="cursor-pointer hover:ring-2 hover:ring-teal-500/50 rounded-3xl transition-all duration-700">
                        {/* Global Map Simulation (Simplified) */}
                        <div className="relative h-48 w-full rounded-3xl bg-white/70 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800/50 overflow-hidden group transition-all duration-700 mb-4 shadow-[0_8px_30px_rgb(0,0,0,0.02)] dark:shadow-none backdrop-blur-xl">
                            {/* Hexagonal Mesh Overlay */}
                            <div
                                className="absolute inset-0 opacity-[0.05] dark:opacity-10 pointer-events-none"
                                style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='35' viewBox='0 0 20 35' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10.5V24.5L10 30L20 24.5V10.5L10 5L0 10.5Z' fill='none' stroke='currentColor' stroke-width='1'/%3E%3C/svg%3E")`,
                                    backgroundSize: '20px 35px'
                                }}
                            />

                            {/* Pulsing Hotspots */}
                            <div className="absolute top-1/4 left-1/3 h-4 w-4 bg-teal-500/40 rounded-full animate-ping" />
                            <div className="absolute top-1/2 left-1/2 h-3 w-3 bg-amber-500/40 rounded-full animate-ping delay-700" />
                            <div className="absolute top-1/3 left-3/4 h-5 w-5 bg-teal-500/40 rounded-full animate-ping delay-1000" />

                            {/* HUD Labels */}
                            <div className="absolute bottom-4 left-4 flex flex-col gap-1">
                                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Region Active</span>
                                <span className="text-xs font-black text-slate-900 dark:text-white">EMEA-West</span>
                            </div>

                            <div className="absolute top-4 right-4 text-right">
                                <p className="text-[10px] font-black text-teal-600 dark:text-teal-400 tabular-nums">1.8M</p>
                                <p className="text-[7px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Treated Patients</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800/50 transition-all duration-700 hover:bg-slate-50 dark:hover:bg-slate-900 shadow-sm dark:shadow-none backdrop-blur-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <Activity className="h-3 w-3 text-teal-600 dark:text-teal-500" />
                                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Recruitment</span>
                                </div>
                                <div className="text-sm font-black text-slate-900 dark:text-white">92.4% ADH.</div>
                            </div>
                            <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800/50 transition-all duration-700 hover:bg-slate-50 dark:hover:bg-slate-900 shadow-sm dark:shadow-none backdrop-blur-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <Users2 className="h-3 w-3 text-emerald-600 dark:text-emerald-500" />
                                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Target Sites</span>
                                </div>
                                <div className="text-sm font-black text-slate-900 dark:text-white">412 ACTIVE</div>
                            </div>
                        </div>
                    </div>
                </DialogTrigger>

                {/* Agentic Action Alert */}
                <DialogTrigger asChild>
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="cursor-pointer hover:ring-2 hover:ring-amber-500/50 p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/20 flex flex-col gap-3 transition-all duration-700 shadow-sm dark:shadow-none"
                    >
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-amber-800 dark:text-amber-200">System Recommendation</span>
                        </div>
                        <p className="text-[10px] leading-relaxed text-slate-700 dark:text-slate-400 font-medium">
                            Site <span className="text-amber-600 dark:text-amber-500 font-bold">London-04</span> is 15% behind recruitment targets.
                        </p>
                        <button className="w-full py-2 bg-amber-600 dark:bg-amber-500 text-white dark:text-slate-950 font-black text-[9px] uppercase tracking-widest rounded-lg hover:scale-[1.02] active:scale-95 transition-all shadow-sm">
                            Draft Intervention Email
                        </button>
                    </motion.div>
                </DialogTrigger>
            </div>

            <DialogContent className="max-w-4xl glass backdrop-blur-xl border-slate-200 dark:border-slate-800">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Globe2 className="h-5 w-5 text-teal-500" />
                        <span className="font-heading font-black tracking-tight">Detailed Launch Plan & Velocity Metrics</span>
                    </DialogTitle>
                    <DialogDescription>
                        Commercial launch rollout tracking across global regions for the current quarter.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-6 py-4">
                    <div className="grid grid-cols-4 gap-4">
                        {[
                            { stat: "Total Regions", val: "14", color: "text-blue-500" },
                            { stat: "Active Sites", val: "248", color: "text-teal-500" },
                            { stat: "Avg Delay", val: "3 days", color: "text-amber-500" },
                            { stat: "Est. Revenue Impact", val: "+$14M", color: "text-emerald-500" },
                        ].map((s, i) => (
                            <div key={i} className="flex flex-col gap-1 p-3 border border-slate-100 dark:border-slate-800/50 rounded-xl bg-slate-50/50 dark:bg-slate-900/50">
                                <span className="text-[10px] font-bold uppercase text-slate-500">{s.stat}</span>
                                <span className={cn("text-xl font-black", s.color)}>{s.val}</span>
                            </div>
                        ))}
                    </div>

                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-950/40">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                                <tr>
                                    <th className="px-4 py-3 font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-widest">Region</th>
                                    <th className="px-4 py-3 font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-widest">Target Launch</th>
                                    <th className="px-4 py-3 font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-widest">Status</th>
                                    <th className="px-4 py-3 font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-widest">Recruitment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-slate-700 dark:text-slate-300">
                                {[
                                    { region: "North America (US)", date: "Mar 1, 2026", status: "Launched", recruit: "104%", bg: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300" },
                                    { region: "EMEA-West (UK/DE/FR)", date: "Mar 15, 2026", status: "In Progress", recruit: "85%", bg: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" },
                                    { region: "APAC (JP/AU)", date: "Apr 5, 2026", status: "Prep", recruit: "30%", bg: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300" },
                                    { region: "LATAM (BR/MX)", date: "May 20, 2026", status: "Planning", recruit: "0%", bg: "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300" },
                                ].map((row, i) => (
                                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                                        <td className="px-4 py-3 font-medium">{row.region}</td>
                                        <td className="px-4 py-3 text-slate-500">{row.date}</td>
                                        <td className="px-4 py-3">
                                            <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest", row.bg)}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs">{row.recruit}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
