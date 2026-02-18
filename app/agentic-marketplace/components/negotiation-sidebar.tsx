"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ShieldCheck, FileText, CheckCircle2, AlertCircle, Clock, Zap, Gavel, ArrowRight, Activity } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface NegotiationSidebarProps {
    assetName: string
    onBack: () => void
    className?: string
}

export function NegotiationSidebar({ assetName, onBack, className }: NegotiationSidebarProps) {
    const [step, setStep] = useState(1) // 1: Analysis, 2: Terms, 3: Fulfillment

    const requirements = [
        { label: "GXP Training Certification", status: "met", detail: "Verified via HR - 2024-01-15" },
        { label: "Role Alignment", status: "met", detail: "Study Lead in Oncology Domain" },
        { label: "Contractual DUA", status: "pending", detail: "Requires explicit consent for No-ReID clause" },
        { label: "Manager Approval", status: "negotiated", detail: "Broker cleared: Request within quarterly budget" }
    ]

    return (
        <div className={cn("flex-1 flex flex-col min-h-0 bg-background/30 rounded-[24px] border border-border overflow-hidden font-medium", className)}>
            {/* Header */}
            <div className="p-4 border-b border-border bg-background/50">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-primary" />
                        <h2 className="text-sm font-black text-foreground tracking-tight uppercase italic font-heading">Autonomous Broker</h2>
                    </div>
                    <Button variant="ghost" size="sm" onClick={onBack} className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground p-0 hover:bg-transparent h-auto">
                        ← Back
                    </Button>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 w-fit">
                    <Activity className="h-3 w-3 text-primary animate-pulse" />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Clearing Status: In-Progress</span>
                </div>
            </div>

            {/* Negotiation Steps */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
                {/* Step Indicator */}
                <div className="flex items-center justify-between px-2">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex flex-col items-center gap-2">
                            <div className={cn(
                                "h-10 w-10 rounded-2xl flex items-center justify-center font-black transition-all",
                                step >= s ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-muted text-muted-foreground/40"
                            )}>
                                {s}
                            </div>
                            <span className={cn("text-[9px] font-bold uppercase tracking-widest", step >= s ? "text-primary" : "text-muted-foreground/20")}>
                                {s === 1 ? "Policy" : s === 2 ? "Terms" : "Grant"}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Requirement List */}
                <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Policy Clearing Engine</h3>
                    {requirements.map((req, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + (i * 0.1) }}
                            className="p-4 rounded-2xl bg-muted/50 border border-border flex flex-col gap-2"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-foreground">{req.label}</span>
                                {req.status === "met" ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                ) : req.status === "negotiated" ? (
                                    <Zap className="h-4 w-4 text-primary" />
                                ) : (
                                    <AlertCircle className="h-4 w-4 text-amber-500" />
                                )}
                            </div>
                            <p className="text-[10px] text-muted-foreground font-medium italic">{req.detail}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Broker Insights */}
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-2">
                    <div className="flex items-center gap-2">
                        <Gavel className="h-4 w-4 text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Broker Recommendation</span>
                    </div>
                    <p className="text-xs text-foreground/80 leading-relaxed font-bold">
                        "I have negotiated a **48-hour temporary access grant** while the final DUA is pending. Policy allows this for your current seniority level."
                    </p>
                </div>
            </div>

            {/* Footer Action */}
            <div className="p-6 border-t border-border bg-background/50 space-y-4">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Est. Provisioning</span>
                    </div>
                    <span className="text-xs font-black text-foreground italic">~15 Minutes</span>
                </div>
                <Button
                    onClick={() => setStep(2)}
                    className="w-full bg-primary hover:bg-primary/80 text-white font-bold h-12 rounded-2xl shadow-xl shadow-primary/20"
                >
                    Accept & Generate DUA
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}
