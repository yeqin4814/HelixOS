"use client"

import { motion } from "framer-motion"
import { TrendingUp, TrendingDown, Ship, Target, Star, Briefcase, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

export function BusinessValueCard() {
    const metrics = [
        { label: "HCP Targeting Accuracy", value: "+18%", trend: "up", context: "vs last quarter", icon: Target },
        { label: "Field Escalations", value: "-24%", trend: "down", context: "reduction YoY", icon: Briefcase },
        { label: "Launch Readiness Score", value: "+12%", trend: "up", context: "avg. per product", icon: Ship },
        { label: "Vendor Quality Index", value: "+15%", trend: "up", context: "data validation+", icon: BarChart3 },
    ]

    return (
        <div tabIndex={0} className="group relative rounded-2xl glass p-6 transition-all hover:shadow-2xl hover:shadow-emerald-500/5 overflow-hidden h-full flex flex-col focus-ring">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />

            <div className="flex items-center justify-between mb-8 relative">
                <div>
                    <h3 className="font-heading font-extrabold text-sm uppercase tracking-[0.2em] text-muted-foreground/60">Business Impact</h3>
                    <p className="text-[10px] font-bold text-muted-foreground/40 mt-0.5">Value Realization Index…</p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/5 text-emerald-600 border border-emerald-500/10 group-hover:bg-emerald-500 group-hover:text-white group-hover:glow-emerald transition-all">
                    <Star className="h-5 w-5" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 relative">
                {metrics.map((metric, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 + (i * 0.1) }}
                        className="p-4 rounded-xl bg-background/30 border border-border/40 hover:bg-background/60 transition-all hover:scale-[1.02]"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/10">
                                <metric.icon className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{metric.label}</span>
                        </div>
                        <div className="flex items-end justify-between">
                            <span className="text-2xl font-black font-heading tracking-tighter text-emerald-600">
                                {metric.value}
                            </span>
                            <div className="flex items-center gap-1 mb-1">
                                <span className="text-[10px] font-bold uppercase text-emerald-600/60">{metric.context}</span>
                                {metric.trend === 'up' ? <TrendingUp className="h-3 w-3 text-emerald-600" /> : <TrendingDown className="h-3 w-3 text-emerald-600" />}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="mt-8 pt-4 border-t border-border/40 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40">Enterprise ROI Distribution</p>
            </div>
        </div>
    )
}
