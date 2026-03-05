"use client"

import React from "react"
import { motion } from "framer-motion"
import { HandCoins, Globe2, Briefcase, BarChart3, Star, Zap, ShoppingCart, Terminal, LayoutList } from "lucide-react"
import { cn } from "@/lib/utils"
import { DecisionLog } from "@/components/domain/jarvis/decision-log"

interface PartnershipStatProps {
    label: string;
    title: string;
    description: string;
    growth: string;
    icon: any;
    delay?: number;
}

function PartnershipStat({ label, title, description, growth, icon: Icon, delay = 0 }: PartnershipStatProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 relative group transition-all hover:border-emerald-500/30"
        >
            <div className="flex items-center justify-between mb-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                    <Icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded tracking-tighter">
                    {growth}
                </span>
            </div>
            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1 leading-none">{label}</h3>
            <h4 className="text-[12px] font-bold text-slate-900 dark:text-white leading-tight">{title}</h4>
            <p className="text-[9px] text-slate-500 dark:text-slate-500 mt-2 font-medium italic">{description}</p>
        </motion.div>
    )
}

export function PartnershipLeftSidebar() {
    return (
        <div className="flex flex-col gap-6 p-8">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-600 flex items-center gap-2 mb-2">
                <HandCoins className="h-3 w-3" />
                Ecosystem ROI
            </h2>

            <PartnershipStat
                label="Data Exchange"
                title="IQVIA Master Lease"
                description="84% utilization on oncology datasets."
                growth="+12% YoY"
                icon={ShoppingCart}
                delay={0.1}
            />

            <PartnershipStat
                label="Brokerage"
                title="Flatiron Health"
                description="Active ingestion for Phase III recruitment."
                growth="Stable"
                icon={Terminal}
                delay={0.2}
            />

            <PartnershipStat
                label="ROI Velocity"
                title="$4.2M Saved"
                description="Synthesized control arm implementation."
                growth="+24% Q4"
                icon={Star}
                delay={0.3}
            />
        </div>
    )
}

export function PartnershipRightSidebar() {
    return (
        <div className="w-[450px] z-20 h-full flex flex-col border-l border-slate-200 dark:border-white/5 bg-white/10 dark:bg-slate-950/20">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-3 italic">
                    <LayoutList className="h-4 w-4 text-emerald-600" />
                    Agreement Log
                </h2>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Contract History
                </div>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar">
                <DecisionLog />
            </div>
        </div>
    )
}

export function PartnershipFooter() {
    return (
        <footer className="p-8 pb-24 px-12 grid grid-cols-2 gap-8 border-t border-slate-200 dark:border-white/5 backdrop-blur-md">
            <div className="flex flex-col gap-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Global Exchange Watch</h3>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-center gap-4 group cursor-pointer hover:bg-emerald-500/10 transition-colors">
                    <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                        <Globe2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                        <h4 className="text-[11px] font-bold dark:text-white leading-none">Syndicated Ingestion Nodes</h4>
                        <p className="text-[9px] text-emerald-600 dark:text-emerald-300 font-black uppercase tracking-widest mt-1 tracking-tighter">EU-CENTRAL-1 (AWS) Active</p>
                    </div>
                </div>
            </div>
            <div className="flex flex-col gap-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Commercial Alignment</h3>
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-center gap-4 group cursor-pointer hover:bg-amber-500/10 transition-colors">
                    <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-amber-500/10 flex items-center justify-center">
                        <Star className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                        <h4 className="text-[11px] font-bold dark:text-white leading-none">Venture Fund Synergy</h4>
                        <p className="text-[9px] text-amber-600 dark:text-amber-300 font-black tracking-widest mt-1 uppercase">Series C Pilot Integration</p>
                    </div>
                </div>
            </div>
        </footer>
    )
}
