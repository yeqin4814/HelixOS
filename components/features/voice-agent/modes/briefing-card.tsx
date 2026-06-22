"use client"

import { motion } from "framer-motion"
import { AlertTriangle, Lightbulb, TrendingUp, BarChart3, ShieldAlert, Activity, Shield, Store, Lock, Layers, Clock, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCDOTheater } from "../voice-agent-context"
import { PLATFORM_AGENTS, type BriefingCard } from "../context-router"
import React from "react"
import { type JarvisCard } from "@/packages/core/agents/src/jarvis-schema"

const TYPE_CONFIG: Record<BriefingCard["type"], { icon: React.ElementType; color: string; label: string }> = {
    alert: { icon: AlertTriangle, color: "red", label: "Alert" },
    insight: { icon: Lightbulb, color: "amber", label: "Insight" },
    recommendation: { icon: TrendingUp, color: "blue", label: "Recommendation" },
    metric: { icon: BarChart3, color: "purple", label: "Metric Summary" },
    decision: { icon: ShieldAlert, color: "rose", label: "Decision Required" },
}

const PRIORITY_BADGE: Record<BriefingCard["priority"], { bg: string; text: string }> = {
    critical: { bg: "bg-red-500/10 border-red-500/30", text: "text-red-500" },
    high: { bg: "bg-warning/10 border-warning/30", text: "text-warning" },
    medium: { bg: "bg-blue-500/10 border-blue-500/30", text: "text-blue-500" },
    low: { bg: "bg-muted/40 border-border", text: "text-muted-foreground" },
}

const AGENT_ICON: Record<string, React.ElementType> = {
    quality: Activity,
    policy: Shield,
    kpi: BarChart3,
    brokerage: Store,
    access: Lock,
    semantic: Layers,
}

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; darkText: string }> = {
    red: { bg: "bg-red-500/10", border: "border-red-500/20", text: "text-red-600", darkText: "dark:text-red-400" },
    amber: { bg: "bg-warning/10", border: "border-warning/20", text: "text-amber-600", darkText: "dark:text-amber-400" },
    blue: { bg: "bg-blue-500/10", border: "border-blue-500/20", text: "text-blue-600", darkText: "dark:text-blue-400" },
    purple: { bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-600", darkText: "dark:text-purple-400" },
    rose: { bg: "bg-rose-500/10", border: "border-rose-500/20", text: "text-rose-600", darkText: "dark:text-rose-400" },
    teal: { bg: "bg-teal-500/10", border: "border-teal-500/20", text: "text-teal-600", darkText: "dark:text-teal-400" },
    emerald: { bg: "bg-success/10", border: "border-success/20", text: "text-emerald-600", darkText: "dark:text-emerald-400" },
    slate: { bg: "bg-slate-500/10", border: "border-slate-500/20", text: "text-slate-600", darkText: "dark:text-slate-400" },
}

type BriefingRenderableCard = BriefingCard | JarvisCard

export function BriefingCardComponent({ card, index }: { card: BriefingRenderableCard; index: number }) {
    const { drillIntoAgent } = useCDOTheater()
    const type = TYPE_CONFIG[card.type] || TYPE_CONFIG.insight
    const priorityBadge = PRIORITY_BADGE[card.priority] || PRIORITY_BADGE.medium
    const agent = PLATFORM_AGENTS.find(a => a.id === card.agentId)
    const AgentIcon = (AGENT_ICON[card.agentId] || Activity) as any
    const TypeIcon = (type.icon || Activity) as any
    const colorClasses = COLOR_MAP[type.color] || COLOR_MAP.slate

    return (
        <motion.div
            data-testid={`briefing-card-${index}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
                "group relative p-6 rounded-lg bg-white dark:bg-card border shadow-[0_4px_20px_rgb(0,0,0,0.02)] transition-all hover:shadow-[0_12px_40px_rgb(0,0,0,0.06)] dark:hover:shadow-none",
                card.priority === "critical" ? "border-red-500/20 dark:border-red-300/30 hover:border-red-500/40" : "border-slate-200/60 dark:border-border hover:border-slate-300 dark:hover:border-border"
            )}
        >
            {/* Critical pulse */}
            {card.priority === "critical" && (
                <div className="absolute top-4 right-4 text-red-500">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-current" />
                    </span>
                </div>
            )}
 
            {/* Header: Type badge + Priority + Source Agent */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
                <div className={cn(
                    "flex items-center gap-1.5 px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest",
                    colorClasses.bg, colorClasses.border, colorClasses.text, colorClasses.darkText
                )}>
                    <TypeIcon className="h-3 w-3" />
                    {type.label}
                </div>
                <div className={cn(
                    "px-3 py-1 rounded-full border text-[8px] font-black uppercase tracking-widest",
                    priorityBadge.bg, priorityBadge.text
                )}>
                    {card.priority}
                </div>
                <button
                    onClick={() => drillIntoAgent(card.agentId, card.data ?? undefined)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-muted/30 border border-slate-200/60 dark:border-border/50 text-[8px] font-bold uppercase tracking-widest text-slate-500 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground hover:bg-slate-200 dark:hover:bg-muted/50 transition-all ml-auto"
                >
                    <AgentIcon className="h-3 w-3" />
                    {agent?.name || card.agentId}
                </button>
            </div>

            {/* Title */}
            <h3 className="text-[15px] font-heading font-black tracking-tight text-slate-900 dark:text-foreground mb-2 leading-tight">
                {card.title}
            </h3>

            {/* Body */}
            <p className="text-xs text-slate-600 dark:text-muted-foreground leading-relaxed font-medium mb-5">
                {card.body}
            </p>

            {/* Structured Data Chips */}
            {card.data && Object.keys(card.data).length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                    {Object.entries(card.data).map(([key, value]) => {
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        if (Array.isArray(value)) {
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            return value.map((v: any, i: number) => (
                                <span key={`${key}-${i}`} className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-muted/40 border border-slate-200/60 dark:border-border/50 text-[10px] font-bold text-slate-800 dark:text-foreground">
                                    {v}
                                </span>
                            ))
                        }
                        return (
                            <span key={key} className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-muted/40 border border-slate-200/60 dark:border-border/50 text-[10px] font-bold text-slate-800 dark:text-foreground">
                                <span className="text-slate-400 dark:text-muted-foreground/60 mr-1">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                                {String(value)}
                            </span>
                        )
                    })}
                </div>
            )}

            {/* Reasoning trace if available */}
            {card.reasoning && (
                <div className="mb-5 p-3 rounded-lg bg-slate-50/50 dark:bg-white/5 border border-dashed border-slate-200/60 dark:border-border/50 text-[10px] text-slate-500 dark:text-muted-foreground/70 italic leading-relaxed">
                    {card.reasoning}
                </div>
            )}

            {/* Footer: Timestamp + Action */}
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400 dark:text-muted-foreground/50">
                    <Clock className="h-3 w-3" />
                    {card.timestamp || 'Just now'}
                </span>
                {card.actionLabel && (
                    <button 
                        onClick={() => drillIntoAgent(card.agentId, card.data ?? undefined)}
                        className={cn(
                            "flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                            card.priority === "critical"
                                ? "bg-red-500 text-white shadow-[0_4px_12px_rgba(239,68,68,0.25)] hover:bg-red-600 hover:shadow-[0_8px_20px_rgba(239,68,68,0.35)]"
                                : "bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 hover:bg-teal-500/20"
                        )}
                    >
                        {card.actionLabel}
                        <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                )}
            </div>
        </motion.div>
    )
}
