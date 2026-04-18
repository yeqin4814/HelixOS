"use client"

import { cn } from "@/lib/utils"
import { ReactNode } from "react"
import { motion } from "framer-motion"

interface KPICardProps {
    title: string
    value: string | number
    trend?: string
    trendUp?: boolean
    icon: ReactNode
    className?: string
    index?: number
}

export function KPICard({ title, value, trend, trendUp, icon, className, index = 0 }: KPICardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1, ease: [0.23, 1, 0.32, 1] }}
            className={cn(
                "group relative rounded-3xl glass-premium p-6 transition-all duration-500 hover:scale-[1.02] hover:shadow-premium border-white/40 dark:border-white/10 overflow-hidden cursor-pointer",
                className
            )}
        >
            {/* Ambient Background Glow */}
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-primary/5 blur-3xl group-hover:bg-primary/10 transition-colors" />

            <div className="relative flex items-center justify-between pb-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 group-hover:text-primary transition-colors">
                    {title}
                </h3>
                <div className="p-2.5 rounded-xl bg-primary/5 text-primary ring-1 ring-primary/10 transition-all group-hover:bg-primary group-hover:text-white group-hover:glow-primary">
                    {icon}
                </div>
            </div>

            <div className="relative flex items-end justify-between gap-4 tabular-nums">
                <div className="text-3xl font-bold font-heading text-foreground tracking-tight items-baseline flex gap-1">
                    {value}
                    {typeof value === 'number' && <span className="text-sm font-medium opacity-40">units</span>}
                </div>

                {trend && (
                    <div
                        className={cn(
                            "flex items-center text-[10px] font-bold px-2 py-1 rounded-lg border backdrop-blur-md",
                            trendUp
                                ? "text-success border-success/20 bg-success/5"
                                : "text-destructive border-destructive/20 bg-destructive/5"
                        )}
                    >
                        {trendUp ? "↑" : "↓"} {trend}
                    </div>
                )}
            </div>

            {/* Micro-Interaction progress bar at bottom */}
            <div className="absolute bottom-0 left-0 h-[2px] w-full bg-primary/5 overflow-hidden">
        <motion.div
            role="region"
            aria-label={title}
                    initial={{ x: "-100%" }}
                    animate={{ x: "0%" }}
                    transition={{ duration: 0.8, delay: index * 0.1 + 0.3 }}
                    className="h-full w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent"
                />
            </div>
        </motion.div>
    )
}
