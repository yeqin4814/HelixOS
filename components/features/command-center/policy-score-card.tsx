"use client"

import { motion } from "framer-motion"
import { Progress } from "@/components/atomic/progress"
import { ShieldCheck, Target, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

export function PolicyScoreCard() {
    const scores = [
        { label: "Dataset Compliance", value: 84, icon: ShieldCheck, color: "bg-primary" },
        { label: "Access Governance", value: 92, icon: Target, color: "bg-indigo-500" },
        { label: "Pipeline Registry", value: 67, icon: Zap, color: "bg-warning" },
    ]

    return (
        <div className="group relative rounded-2xl glass p-6 transition-all hover:shadow-2xl hover:shadow-primary/5 overflow-hidden h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="font-heading font-extrabold text-sm uppercase tracking-[0.2em] text-muted-foreground/60">Policy Adherence</h3>
                    <p className="text-[10px] font-bold text-muted-foreground/40 mt-0.5">Automated Governance Pulse</p>
                </div>
                <div className="p-2.5 rounded-xl bg-primary/5 text-primary border border-primary/10 group-hover:bg-primary group-hover:text-white group-hover:glow-primary transition-all">
                    <ShieldCheck className="h-5 w-5" />
                </div>
            </div>

            <div className="space-y-8 flex-1">
                {scores.map((score, i) => (
                    <div key={i} className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <score.icon className="h-3.5 w-3.5 text-muted-foreground/60" />
                                <span className="text-xs font-bold text-foreground/80">{score.label}</span>
                            </div>
                            <span className="text-sm font-black font-mono tracking-tighter text-primary">{score.value}%</span>
                        </div>
                        <div className="relative h-2 w-full rounded-full bg-muted/30 overflow-hidden border border-border/20">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${score.value}%` }}
                                transition={{ duration: 1, delay: 0.5 + (i * 0.1), ease: "easeOut" }}
                                className={cn("h-full rounded-full", score.color)}
                            />
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 pt-4 border-t border-border/40 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Overall Index</span>
                <span className="text-xl font-black font-heading tracking-tighter text-foreground">81.0</span>
            </div>
        </div>
    )
}
