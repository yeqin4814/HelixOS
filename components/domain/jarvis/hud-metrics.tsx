"use client"

import React from "react"
import { motion } from "framer-motion"
import { ShieldAlert, TrendingUp, HandCoins, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

interface MetricUnitProps {
    label: string
    value: string
    icon: any
    trend?: string
    color: string
}

function MetricUnit({ label, value, icon: Icon, trend, color }: MetricUnitProps) {
    return (
        <div className="flex flex-col gap-1 px-4 first:pl-0 border-l border-slate-200 dark:border-white/5 first:border-l-0">
            <div className="flex items-center gap-1.5">
                <Icon className={cn("h-3 w-3", color)} />
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{label}</span>
            </div>
            <div className="flex items-baseline gap-2">
                <span className="text-sm font-black text-slate-900 dark:text-white tabular-nums">{value}</span>
                {trend && (
                    <span className="text-[8px] font-bold text-emerald-500 tabular-nums">{trend}</span>
                )}
            </div>
        </div>
    )
}

export function HUDMetrics() {
    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center"
        >
            <MetricUnit
                label="Risk Avoided"
                value="$2.4M"
                icon={ShieldAlert}
                trend="+$400K"
                color="text-emerald-500"
            />
            <MetricUnit
                label="Efficiency"
                value="1,240h"
                icon={TrendingUp}
                trend="+120h"
                color="text-teal-500"
            />
            <MetricUnit
                label="Operational ROI"
                value="4.2x"
                icon={HandCoins}
                trend="+0.3x"
                color="text-indigo-500"
            />
            <MetricUnit
                label="Data Valuation"
                value="$12.8M"
                icon={BarChart3}
                color="text-blue-500"
            />
        </motion.div>
    )
}
