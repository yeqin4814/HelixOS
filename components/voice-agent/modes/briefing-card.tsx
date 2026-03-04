"use client"

import { motion } from "framer-motion"
import { AlertTriangle, Lightbulb, TrendingUp, BarChart3, ShieldAlert, Activity, Shield, Store, Lock, Layers, Clock, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCDOTheater } from "../voice-agent-context"
import { PLATFORM_AGENTS, type BriefingCard } from "../context-router"

const TYPE_CONFIG: Record<BriefingCard["type"], { icon: React.ElementType; color: string; label: string }> = {
    alert: { icon: AlertTriangle, color: "red", label: "Alert" },
    insight: { icon: Lightbulb, color: "amber", label: "Insight" },
    recommendation: { icon: TrendingUp, color: "blue", label: "Recommendation" },
    metric: { icon: BarChart3, color: "purple", label: "Metric Summary" },
    decision: { icon: ShieldAlert, color: "rose", label: "Decision Required" },
}

const PRIORITY_BADGE: Record<BriefingCard["priority"], { bg: string; text: string }> = {
    critical: { bg: "bg-red-500/10 border-red-500/30", text: "text-red-500" },
    high: { bg: "bg-amber-500/10 border-amber-500/30", text: "text-amber-500" },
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

export function BriefingCardComponent({ card, index }: { card: any; index: number }) {
    const { drillIntoAgent } = useCDOTheater()
    const type = TYPE_CONFIG[card.type as BriefingCard["type"]] || TYPE_CONFIG.insight
    const priorityBadge = PRIORITY_BADGE[card.priority as BriefingCard["priority"]] || PRIORITY_BADGE.medium
    const agent = PLATFORM_AGENTS.find(a => a.id === card.agentId)
    const AgentIcon = AGENT_ICON[card.agentId] || Activity
    const TypeIcon = type.icon

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
                "group relative p-5 rounded-2xl bg-card border shadow-sm transition-all hover:shadow-lg",
                card.priority === "critical" ? "border-red-500/30 hover:border-red-500/50" : "border-border hover:border-border"
            )}
        >
            {/* Critical pulse */}
            {card.priority === "critical" && (
                <div className="absolute top-3 right-3">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                    </span>
                </div>
            )}

            {/* Header: Type badge + Priority + Source Agent */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
                <div className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest",
                    `bg-${type.color}-500/10 border-${type.color}-500/20 text-${type.color}-500`
                )}>
                    <TypeIcon className="h-3 w-3" />
                    {type.label}
                </div>
                <div className={cn(
                    "px-2 py-0.5 rounded-md border text-[8px] font-black uppercase tracking-widest",
                    priorityBadge.bg, priorityBadge.text
                )}>
                    {card.priority}
                </div>
                <button
                    onClick={() => drillIntoAgent(card.agentId)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted/30 border border-border/50 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all ml-auto"
                >
                    <AgentIcon className="h-3 w-3" />
                    {agent?.name || card.agentId}
                </button>
            </div>

            {/* Title */}
            <h3 className="text-sm font-heading font-black tracking-tight text-foreground mb-2 leading-snug">
                {card.title}
            </h3>

            {/* Body */}
            <p className="text-xs text-muted-foreground leading-relaxed font-medium mb-4">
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
                                <span key={`${key}-${i}`} className="px-2.5 py-1 rounded-lg bg-muted/40 border border-border/50 text-[10px] font-bold text-foreground">
                                    {v}
                                </span>
                            ))
                        }
                        return (
                            <span key={key} className="px-2.5 py-1 rounded-lg bg-muted/40 border border-border/50 text-[10px] font-bold text-foreground">
                                <span className="text-muted-foreground/60 mr-1">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                                {String(value)}
                            </span>
                        )
                    })}
                </div>
            )}

            {/* Reasoning trace if available */}
            {card.reasoning && (
                <div className="mb-4 p-2 rounded-lg bg-slate-50 dark:bg-white/5 border border-dashed border-border/50 text-[10px] text-muted-foreground/70 italic">
                    {card.reasoning}
                </div>
            )}

            {/* Footer: Timestamp + Action */}
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[9px] font-mono text-muted-foreground/50">
                    <Clock className="h-3 w-3" />
                    {card.timestamp || 'Just now'}
                </span>
                {card.actionLabel && (
                    <button className={cn(
                        "flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                        card.priority === "critical"
                            ? "bg-red-500 text-white shadow-lg shadow-red-500/20 hover:bg-red-600"
                            : "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
                    )}>
                        {card.actionLabel}
                        <ChevronRight className="h-3 w-3" />
                    </button>
                )}
            </div>
        </motion.div>
    )
}
