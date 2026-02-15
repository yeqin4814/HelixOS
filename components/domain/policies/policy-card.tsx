"use client"

import React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ShieldCheck, ShieldAlert, Shield, ArrowUpRight, Clock, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { PolicyMetadata, AutomationLevel } from "@/lib/domain/policies/types"
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion"

interface PolicyCardProps {
    policy: PolicyMetadata
    index: number
}

const statusColors = {
    "Automated": "bg-emerald-500",
    "Hybrid": "bg-yellow-500",
    "Manual": "bg-slate-400"
}

const categoryIcons = {
    "Privacy": ShieldCheck,
    "Security": ShieldAlert,
    "Quality": Shield,
    "Retention": Clock,
    "Contractual": User
}

export function PolicyCard({ policy, index }: PolicyCardProps) {
    const Icon = categoryIcons[policy.category as keyof typeof categoryIcons] || Shield
    const prefersReducedMotion = useReducedMotion()

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : index * 0.05 }}
            className="group relative flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden hover:shadow-2xl hover:shadow-primary/5 transition-all hover:border-primary/30"
        >
            {/* Header / Accent */}
            <div className="h-1.5 w-full bg-muted group-hover:bg-primary/20 transition-colors">
                <div
                    className={cn("h-full transition-all duration-500", statusColors[policy.automationLevel as AutomationLevel])}
                    style={{ width: "25%" }}
                />
            </div>

            <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                        "p-2 rounded-lg bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors"
                    )}>
                        <Icon aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
                            {policy.category}
                        </span>
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-background border border-border text-[10px] font-mono">
                            <div className={cn("h-1.5 w-1.5 rounded-full animate-pulse shadow-[0_0_8px]", statusColors[policy.automationLevel as AutomationLevel])} />
                            {policy.automationLevel}
                        </div>
                    </div>
                </div>

                <div className="flex-1">
                    <h3 className="font-heading font-bold text-base text-foreground mb-1.5 group-hover:text-primary transition-colors line-clamp-1">
                        {policy.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed h-8">
                        {policy.description}
                    </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-1">
                            <User aria-hidden="true" className="h-3 w-3" />
                            {policy.version}
                        </span>
                    </div>
                    <Link
                        href={`/policies/${policy.id}`}
                        className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-tighter text-primary hover:underline underline-offset-4"
                    >
                        Review Policy
                        <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                    </Link>
                </div>
            </div>

            {/* Subtle Overlay Decoration */}
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-10 transition-opacity">
                <Shield aria-hidden="true" className="h-12 w-12 text-primary" />
            </div>
        </motion.div>
    )
}
