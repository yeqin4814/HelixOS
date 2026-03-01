"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    ShieldCheck,
    TrendingUp,
    Stethoscope,
    ArrowRight,
    Rocket,
    Target,
    Users,
    Sparkles
} from "lucide-react"
import { StakeholderType, IStakeholderConfig } from "@/lib/evidence-center/types"
import { STAKEHOLDER_CONFIGS } from "@/lib/evidence-center/stakeholder-configs"
import { cn } from "@/lib/utils"

interface StakeholderPortalProps {
    onSelect: (type: StakeholderType) => void
}

export const StakeholderPortal = ({ onSelect }: StakeholderPortalProps) => {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-500/5 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 -right-20 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px]" />

            <div className="max-w-6xl w-full z-10 space-y-12">
                <div className="text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-center gap-2 mb-2"
                    >
                        <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em]">
                            Evidence Center v0.9.4
                        </span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-5xl font-black text-slate-900 tracking-tighter sm:text-7xl"
                    >
                        Select Research <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-800">Objective</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-600 text-lg max-w-2xl mx-auto"
                    >
                        Calibrate your workspace for specific stakeholder requirements and clinical guardrails.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {(Object.values(STAKEHOLDER_CONFIGS)).map((config, index) => (
                        <StakeholderCard
                            key={config.type}
                            config={config}
                            index={index}
                            onSelect={() => onSelect(config.type)}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

const StakeholderCard = ({
    config,
    index,
    onSelect
}: {
    config: IStakeholderConfig,
    index: number,
    onSelect: () => void
}) => {
    const Icon = config.type === 'regulator' ? ShieldCheck : config.type === 'payer' ? TrendingUp : Stethoscope

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            whileHover={{ y: -5 }}
            onClick={onSelect}
            className="group relative cursor-pointer"
        >
            <div className={cn(
                "absolute inset-0 rounded-3xl blur-xl transition-all duration-500 opacity-0 group-hover:opacity-10",
                config.type === 'regulator' ? "bg-indigo-500" : config.type === 'payer' ? "bg-emerald-500" : "bg-violet-500"
            )} />

            <div className="relative bg-white border border-slate-200 rounded-3xl p-8 h-full flex flex-col space-y-6 group-hover:border-indigo-200 group-hover:shadow-xl transition-all shadow-sm">
                <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 border",
                    config.type === 'regulator' ? "bg-indigo-50 text-indigo-600 border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white" :
                        config.type === 'payer' ? "bg-emerald-50 text-emerald-600 border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white" :
                            "bg-violet-50 text-violet-600 border-violet-100 group-hover:bg-violet-600 group-hover:text-white"
                )}>
                    <Icon className="w-6 h-6" />
                </div>

                <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight">{config.label} Focus</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{config.objectiveSubtitle}</p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                        <Target className="w-3 h-3 text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target Core Objective</span>
                    </div>
                    <p className="text-slate-800 font-semibold text-sm">{config.primaryGoal}</p>
                </div>

                <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-3 h-3 text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Value Levers</span>
                    </div>
                    <ul className="space-y-2">
                        {config.capabilityHighlights.map((cap, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                                <div className="mt-1.5 w-1 h-1 rounded-full bg-slate-300" />
                                {cap}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="pt-8 mt-auto flex justify-between items-center">
                    <div className="flex -space-x-2">
                        {config.primaryAgents.map((agent, i) => (
                            <div
                                key={i}
                                title={agent}
                                className="w-8 h-8 rounded-full bg-slate-50 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-600 ring-2 ring-transparent group-hover:ring-indigo-100 transition-all font-mono"
                            >
                                {agent[0]}
                            </div>
                        ))}
                    </div>
                    <motion.div
                        whileHover={{ x: 5 }}
                        className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        Start <ArrowRight className="w-4 h-4" />
                    </motion.div>
                </div>
            </div>
        </motion.div>
    )
}
