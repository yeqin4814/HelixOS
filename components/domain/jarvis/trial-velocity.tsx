"use client"

import React from "react"
import { motion } from "framer-motion"
import { Activity, Globe2, Users2, Zap, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

export function ClinicalTrialVelocity() {
    return (
        <div className="flex flex-col gap-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 flex items-center gap-2 mb-2">
                <Globe2 className="h-3 w-3" />
                Clinical Trial Velocity
            </h2>

            {/* Global Map Simulation (Simplified) */}
            <div className="relative h-48 w-full rounded-2xl bg-slate-900/40 border border-slate-800/50 overflow-hidden group">
                {/* Hexagonal Mesh Overlay */}
                <div
                    className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='35' viewBox='0 0 20 35' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10.5V24.5L10 30L20 24.5V10.5L10 5L0 10.5Z' fill='none' stroke='%23ffffff' stroke-width='1'/%3E%3C/svg%3E")`,
                        backgroundSize: '20px 35px'
                    }}
                />

                {/* Pulsing Hotspots */}
                <div className="absolute top-1/4 left-1/3 h-4 w-4 bg-teal-500/40 rounded-full animate-ping" />
                <div className="absolute top-1/2 left-1/2 h-3 w-3 bg-amber-500/40 rounded-full animate-ping delay-700" />
                <div className="absolute top-1/3 left-3/4 h-5 w-5 bg-teal-500/40 rounded-full animate-ping delay-1000" />

                {/* HUD Labels */}
                <div className="absolute bottom-4 left-4 flex flex-col gap-1">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">Region Active</span>
                    <span className="text-xs font-black text-white">EMEA-West</span>
                </div>

                <div className="absolute top-4 right-4 text-right">
                    <p className="text-[10px] font-black text-teal-400 tabular-nums">1.4k</p>
                    <p className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">Active Patients</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/50">
                    <div className="flex items-center gap-2 mb-2">
                        <Activity className="h-3 w-3 text-teal-500" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">Recruitment</span>
                    </div>
                    <div className="text-xl font-black text-white">+12%</div>
                    <p className="text-[8px] font-bold text-slate-600 uppercase mt-1 tracking-tighter">Vs 30d Average</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/50">
                    <div className="flex items-center gap-2 mb-2">
                        <Users2 className="h-3 w-3 text-amber-500" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">Retainment</span>
                    </div>
                    <div className="text-xl font-black text-white">94.2%</div>
                    <p className="text-[8px] font-bold text-slate-600 uppercase mt-1 tracking-tighter">SLA Target: 95%</p>
                </div>
            </div>

            {/* Agentic Action Alert */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 flex flex-col gap-3"
            >
                <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-amber-200">System Recommendation</span>
                </div>
                <p className="text-[10px] leading-relaxed text-slate-400 font-medium">
                    Site <span className="text-amber-500 font-bold">London-04</span> is 15% behind recruitment targets.
                </p>
                <button className="w-full py-2 bg-amber-500 text-slate-950 font-black text-[9px] uppercase tracking-widest rounded-lg hover:scale-[1.02] active:scale-95 transition-all">
                    Draft Intervention Email
                </button>
            </motion.div>
        </div>
    )
}
