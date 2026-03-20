"use client"

import { memo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Users, 
    ChevronDown, 
    MinusCircle, 
    PlusCircle,
    CheckCircle2,
    Info
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AttritionReport, AttritionStep } from "@/lib/evidence-center/types"

interface Props {
    report: AttritionReport;
    className?: string;
}

export const AttritionVisualizer = memo(function AttritionVisualizer({ 
    report, 
    className 
}: Props) {
    return (
        <div className={cn("space-y-6", className)}>
            <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-primary">Virtual Attrition Analysis</h3>
                    <p className="text-xs text-muted-foreground">Estimated analytic sample based on current criteria applied sequentially.</p>
                </div>
                <div className="text-right">
                    <span className="text-2xl font-black text-foreground tabular-nums">
                        {report.finalCount.toLocaleString()}
                    </span>
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Analytic Sample</p>
                </div>
            </div>

            <div className="space-y-3">
                {/* 1. Original Step */}
                <StepItem 
                    label="Original Sourced Sample"
                    description="Total records meeting base domain/provider criteria."
                    count={report.originalCount}
                    percent={1}
                    isFirst
                />

                {/* 2. Transition Lines & Criteria Steps */}
                <AnimatePresence>
                    {report.steps.map((step, index) => (
                        <div key={index} className="space-y-3">
                             {/* Connector Line */}
                             <div className="flex justify-center h-4">
                                <div className="w-px bg-border shadow-sm" />
                             </div>
                             
                             {/* Step Detail */}
                             <StepItem 
                                label={step.label}
                                description={step.description}
                                count={step.remainingCount}
                                percent={step.attritionPercent}
                                isExclusion={step.isExclusion}
                                loss={((index === 0 ? report.originalCount : report.steps[index-1].remainingCount) - step.remainingCount)}
                             />
                        </div>
                    ))}
                </AnimatePresence>

                {/* 3. Final Step Connector */}
                 <div className="flex justify-center h-4">
                    <div className="w-px bg-emerald-500/20 shadow-sm" />
                 </div>

                 {/* 4. Final Output */}
                 <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-6 shadow-premium relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                             <div className="h-12 w-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <Users className="h-6 w-6" />
                             </div>
                             <div>
                                <h4 className="font-black text-lg text-emerald-700 tracking-tight leading-none uppercase">Final Analytic Cohort</h4>
                                <p className="text-[10px] font-bold text-emerald-600 tracking-widest uppercase mt-1">Ready for Propensity Matching</p>
                             </div>
                        </div>
                        <div className="text-right">
                             <span className="text-3xl font-black text-emerald-800 tabular-nums">
                                {report.finalCount.toLocaleString()}
                             </span>
                             <p className="text-[10px] font-bold text-emerald-600 tracking-widest uppercase">Target Patients</p>
                        </div>
                    </div>
                 </div>
            </div>
        </div>
    )
})

function StepItem({ 
    label, 
    description, 
    count, 
    percent, 
    isFirst, 
    isExclusion,
    loss 
}: { 
    label: string, 
    description: string, 
    count: number, 
    percent: number, 
    isFirst?: boolean, 
    isExclusion?: boolean,
    loss?: number
}) {
    return (
        <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
                "rounded-2xl border p-4 transition-all relative z-10",
                isFirst ? "bg-muted/40 border-border/50" : 
                isExclusion ? "bg-orange-500/[0.02] border-orange-500/10" : "bg-emerald-500/[0.02] border-emerald-500/10"
            )}
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <div className={cn(
                        "mt-1 rounded-full h-2 w-2",
                        isFirst ? "bg-muted-foreground" : isExclusion ? "bg-orange-500" : "bg-emerald-500"
                    )} />
                    <div className="space-y-0.5">
                        <h4 className="font-bold text-xs text-foreground leading-none tracking-tight">{label}</h4>
                        <p className="text-[10px] text-muted-foreground/70 font-medium leading-relaxed">{description}</p>
                    </div>
                </div>
                <div className="text-right whitespace-nowrap">
                    <div className="text-sm font-black text-foreground tabular-nums tracking-tight">
                        {count.toLocaleString()}
                    </div>
                    {loss !== undefined && loss > 0 && (
                        <p className={cn(
                            "text-[8px] font-bold uppercase tracking-widest",
                            isExclusion ? "text-orange-600" : "text-emerald-600"
                        )}>
                            -{loss.toLocaleString()} dropped
                        </p>
                    )}
                </div>
            </div>
            
            {/* Progress/Attrition Bar */}
            <div className="mt-4 h-1 w-full bg-muted/30 rounded-full overflow-hidden flex">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percent * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={cn(
                        "h-full rounded-full",
                        isFirst ? "bg-muted-foreground/40" : isExclusion ? "bg-orange-500/60" : "bg-emerald-500/60"
                    )}
                />
            </div>
        </motion.div>
    )
}
