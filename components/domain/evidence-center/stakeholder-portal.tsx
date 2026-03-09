"use client"

import { motion } from "framer-motion"
import {
    ShieldCheck,
    TrendingUp,
    Stethoscope,
    Compass,
    ArrowRight,
    Target,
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
        <div className="space-y-6">
            <div className="text-center space-y-3">
                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-3xl font-black text-foreground tracking-tight sm:text-4xl"
                >
                    Select Research <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-800">Objective</span>
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="text-muted-foreground text-sm max-w-2xl mx-auto"
                >
                    Calibrate your workbench focus for stakeholder requirements and clinical guardrails.
                </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
    const Icon = config.type === 'regulator'
        ? ShieldCheck
        : config.type === 'payer'
            ? TrendingUp
            : config.type === 'hcp'
                ? Stethoscope
                : Compass

    const themeColor = config.type === 'regulator' ? 'indigo' :
        config.type === 'payer' ? 'emerald' :
            config.type === 'hcp' ? 'violet' : 'slate'

    return (
        <motion.button
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            onClick={onSelect}
            type="button"
            className="group relative w-full text-left rounded-[2.5rem] p-px bg-gradient-to-b from-white/10 to-transparent hover:from-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-white/20"
        >
            <div className={cn(
                "relative bg-[#0a0c10] rounded-[2.5rem] p-8 h-full flex flex-col space-y-6 transition-all shadow-2xl overflow-hidden",
                "border border-white/5 active:scale-[0.98]"
            )}>
                {/* Background Accent Glow */}
                <div className={cn(
                    "absolute -right-20 -top-20 w-64 h-64 blur-[100px] opacity-0 group-hover:opacity-20 transition-opacity duration-700",
                    themeColor === 'indigo' ? "bg-indigo-500" :
                        themeColor === 'emerald' ? "bg-emerald-500" :
                            themeColor === 'violet' ? "bg-violet-500" : "bg-slate-500"
                )} />

                <div className="flex items-start justify-between relative z-10">
                    <div className={cn(
                        "w-16 h-16 rounded-3xl flex items-center justify-center transition-all duration-500 border shadow-2xl",
                        themeColor === 'indigo' ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-indigo-500/10" :
                            themeColor === 'emerald' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/10" :
                                themeColor === 'violet' ? "bg-violet-500/10 text-violet-400 border-violet-500/20 shadow-violet-500/10" :
                                    "bg-white/5 text-slate-400 border-white/10"
                    )}>
                        <Icon className="w-8 h-8" />
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-1 leading-none">Perspective</span>
                        <span className="text-xs font-black text-white/40 uppercase tracking-widest leading-none">{config.type}</span>
                    </div>
                </div>

                <div className="space-y-2 relative z-10">
                    <h3 className="text-2xl font-black text-white tracking-tight leading-none uppercase">{config.label} Focus</h3>
                    <p className="text-slate-400 text-sm leading-relaxed font-medium line-clamp-2 italic">{config.objectiveSubtitle}</p>
                </div>

                <div className="space-y-4 pt-6 border-t border-white/5 relative z-10">
                    <div className="flex items-center gap-2">
                        <Target className="w-3 h-3 text-white/20" />
                        <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Mandatory Objective</span>
                    </div>
                    <p className="text-slate-100 font-bold text-base leading-tight tracking-tight">{config.primaryGoal}</p>
                </div>

                <div className="pt-6 mt-auto flex justify-between items-end relative z-10">
                    <div className="space-y-3">
                        <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] block">Agent Pods</span>
                        <div className="flex -space-x-3">
                            {config.primaryAgents.map((agent, i) => (
                                <div
                                    key={i}
                                    title={agent}
                                    className="w-10 h-10 rounded-full bg-[#151921] border-2 border-[#0a0c10] flex items-center justify-center text-[10px] font-black text-white/60 shadow-xl group-hover:border-white/10 transition-colors uppercase font-mono"
                                >
                                    {agent[0]}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={cn(
                        "h-12 w-32 rounded-2xl flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-[0.1em] transition-all",
                        themeColor === 'indigo' ? "bg-indigo-600/10 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white" :
                            themeColor === 'emerald' ? "bg-emerald-600/10 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white" :
                                themeColor === 'violet' ? "bg-violet-600/10 text-violet-400 group-hover:bg-violet-600 group-hover:text-white" :
                                    "bg-white/5 text-white/40 group-hover:bg-white group-hover:text-black"
                    )}>
                        Enter Focus <ArrowRight className="w-4 h-4" />
                    </div>
                </div>
            </div>
        </motion.button>
    )
}
