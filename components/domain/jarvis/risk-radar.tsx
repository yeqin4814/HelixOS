"use client"

import React from "react"
import { motion } from "framer-motion"
import { AlertCircle, CheckCircle2, AlertTriangle, ShieldCheck, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

interface RiskItemProps {
    title: string;
    description: string;
    status: "healthy" | "warning" | "critical";
    label: string;
    delay?: number;
}

function RiskItem({ title, description, status, label, delay = 0 }: RiskItemProps) {
    const colors = {
        healthy: "text-emerald-600 dark:text-emerald-500 bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]",
        warning: "text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.05)]",
        critical: "text-rose-600 dark:text-rose-500 bg-rose-50 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.05)]"
    }

    const Icons = {
        healthy: ShieldCheck,
        warning: AlertTriangle,
        critical: AlertCircle
    }
    const Icon = Icons[status]

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay }}
            className={cn(
                "p-4 rounded-xl border backdrop-blur-xl group transition-all duration-500 hover:scale-[1.02]",
                colors[status]
            )}
        >
            <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" />
                    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
                </div>
                {status !== "healthy" && (
                    <button className="text-[8px] font-bold uppercase tracking-widest bg-white/20 dark:bg-white/5 px-2 py-0.5 rounded border border-current hover:bg-current hover:text-white transition-colors">
                        Mitigate
                    </button>
                )}
            </div>
            <h4 className="text-[11px] font-bold text-slate-900 dark:text-slate-100 mb-1">{title}</h4>
            <p className="text-[9px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{description}</p>
        </motion.div>
    )
}

export function RiskRadar() {
    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-slate-600 flex items-center gap-2 mb-2">
                <ShieldCheck className="h-3 w-3" />
                Risk Sentinel
            </h2>

            <RiskItem
                label="Governance"
                status="healthy"
                title="Data Quality Standard"
                description="98% accuracy maintained across EMEA clusters."
                delay={0.1}
            />

            <RiskItem
                label="Vendor Data"
                status="warning"
                title="LabCorp Schema Drift"
                description="Warning - format mismatch detected in CRO feeds."
                delay={0.2}
            />

            <RiskItem
                label="Launch Risk"
                status="critical"
                title="Commercial Insight Bias"
                description="Significant drift detected in recent launch datasets."
                delay={0.3}
            />

            <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="w-full mt-2 py-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl flex items-center justify-center gap-3 group hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all duration-700"
            >
                <Zap className="h-3.5 w-3.5 text-rose-600 dark:text-rose-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-600 dark:text-rose-500">
                    Initiate Mitigation Protocol
                </span>
            </motion.button>
        </div>
    )
}
