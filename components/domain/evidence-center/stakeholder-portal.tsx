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
            <div className="text-center space-y-2 mb-8">
                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold text-foreground tracking-tight sm:text-3xl"
                >
                    Research <span className="text-primary">Objective</span>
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
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05, duration: 0.5 }}
            onClick={onSelect}
            type="button"
            className="group relative w-full text-left focus:outline-none"
        >
            <div className={cn(
                "relative bg-card rounded-xl p-6 h-full flex flex-col space-y-6 transition-all border border-border shadow-sm group-hover:border-primary/50 active:scale-[0.99] overflow-hidden"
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
                        "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 border shadow-sm",
                        themeColor === 'indigo' ? "bg-indigo-50 text-indigo-600 border-indigo-100" :
                            themeColor === 'emerald' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                                themeColor === 'violet' ? "bg-violet-50 text-violet-600 border-violet-100" :
                                    "bg-muted text-slate-500 border-border"
                    )}>
                        <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-semibold text-muted-foreground/60 mb-1 leading-none">Perspective</span>
                        <span className="text-[10px] font-bold text-primary leading-none capitalize">{config.type}</span>
                    </div>
                </div>

                <div className="space-y-1.5 relative z-10">
                    <h3 className="text-xl font-bold text-foreground tracking-tight leading-none">{config.label}</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed font-medium line-clamp-2">{config.objectiveSubtitle}</p>
                </div>

                <div className="space-y-3 pt-5 border-t border-border relative z-10">
                    <div className="flex items-center gap-2">
                        <Target className="w-3 h-3 text-muted-foreground/40" />
                        <span className="text-[10px] font-semibold text-muted-foreground/60">Primary Goal</span>
                    </div>
                    <p className="text-foreground font-semibold text-sm leading-tight tracking-tight">{config.primaryGoal}</p>
                </div>

                <div className="pt-4 mt-auto flex justify-between items-end relative z-10">
                    <div className="space-y-2">
                        <span className="text-[9px] font-semibold text-muted-foreground/60 block mb-1">Agent Pods</span>
                        <div className="flex -space-x-2">
                            {config.primaryAgents.map((agent, i) => (
                                <div
                                    key={i}
                                    title={agent}
                                    className="w-8 h-8 rounded-full bg-background border-2 border-card flex items-center justify-center text-[9px] font-bold text-muted-foreground shadow-sm group-hover:border-primary/20 transition-colors uppercase font-mono"
                                >
                                    {agent[0]}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={cn(
                        "h-10 px-4 rounded-lg flex items-center justify-center gap-2 text-[10px] font-bold transition-all shadow-sm",
                        "bg-primary text-primary-foreground hover:bg-primary/90"
                    )}>
                        Enter <ArrowRight className="w-3 h-3" />
                    </div>
                </div>
            </div>
        </motion.button>
    )
}
