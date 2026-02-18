"use client"

import { motion } from "framer-motion"
import { ShieldCheck, Lock, EyeOff, Scale, Activity } from "lucide-react"
import { cn } from "@/lib/utils"

export function GovernanceGuardian() {
    return (
        <div className="flex items-center gap-6 px-6 h-14 bg-background glass border border-border rounded-3xl shadow-2xl backdrop-blur-3xl font-medium">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <div className="absolute -inset-1 bg-emerald-500/20 blur-sm rounded-full animate-pulse" />
                    <ShieldCheck className="relative h-6 w-6 text-emerald-600" />
                </div>
                <div className="flex flex-col leading-tight">
                    <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">Guardian Agent</span>
                    <span className="text-[11px] font-black text-emerald-600 uppercase tracking-[0.1em]">Oversight Active</span>
                </div>
            </div>

            <div className="h-6 w-[1px] bg-border" />

            <div className="flex items-center gap-6">
                <ShieldIndicator
                    label="Privacy Shield"
                    value="K-Anonymity (k=5)"
                    icon={Lock}
                    active
                />
                <ShieldIndicator
                    label="Dynamic Masking"
                    value="PII/PHI Columns"
                    icon={EyeOff}
                    active
                />
                <ShieldIndicator
                    label="Policy Drift"
                    value="0.0% Variance"
                    icon={Scale}
                />
            </div>

            <div className="ml-auto flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Leakage-Free Session</span>
            </div>
        </div>
    )
}

function ShieldIndicator({ label, value, icon: Icon, active = false }: { label: string, value: string, icon: any, active?: boolean }) {
    return (
        <div className="flex items-center gap-3 group cursor-help">
            <div className={cn(
                "h-8 w-8 rounded-xl flex items-center justify-center transition-all",
                active ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shadow-sm" : "bg-muted text-muted-foreground/40 border border-transparent"
            )}>
                <Icon className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-tight">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{label}</span>
                <span className={cn("text-[10px] font-bold tracking-tight", active ? "text-foreground" : "text-muted-foreground/40")}>{value}</span>
            </div>
        </div>
    )
}
