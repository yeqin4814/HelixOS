"use client"

import { motion } from "framer-motion"
import {
    AlertTriangle, TrendingUp, Lightbulb, ShieldAlert, CheckCircle2,
    ChevronRight, BarChart3, Clock, Zap, Binary,
    Shield, Activity, Store, Lock, Layers
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useCDOTheater } from "../voice-agent-context"
import { MOCK_DAILY_BRIEFING, PLATFORM_AGENTS, type BriefingCard } from "../context-router"

/**
 * BriefingView — "What's important today" for the CDO.
 *
 * This is the primary view of the Modal Theater. It renders
 * LLM-curated briefing cards: alerts, insights, recommendations,
 * metric summaries, and decisions requiring CDO action.
 *
 * This is the "dynamic UI beyond chatbot" — structured, actionable
 * cards rendered based on what the LLM orchestration determines
 * is relevant, not a text conversation.
 */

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

function BriefingCardComponent({ card, index }: { card: any; index: number }) {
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
                        if (Array.isArray(value)) {
                            return value.map((v, i) => (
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

export function BriefingView({ hideHeader = false }: { hideHeader?: boolean }) {
    const { cards, loading, error, summary, fetchBriefing } = useCDOTheater()

    // Use mock data as fallback if nothing loaded yet
    const displayCards = cards.length > 0 ? cards : MOCK_DAILY_BRIEFING
    const critical = displayCards.filter(c => c.priority === "critical")
    const rest = displayCards.filter(c => c.priority !== "critical")

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            {!hideHeader && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center justify-between"
                >
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                            <Binary className="h-5 w-5 text-teal-500" />
                        </div>
                        <div>
                            <h3 className="text-lg font-heading font-black tracking-tight text-foreground">
                                {summary || "Today's Briefing"}
                            </h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · {displayCards.length} {loading ? "updating..." : "items"}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {loading ? (
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 animate-pulse">
                                <Clock className="h-3.5 w-3.5 text-muted-foreground animate-spin" />
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Processing...</span>
                            </div>
                        ) : (
                            <button
                                onClick={() => fetchBriefing()}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 transition-all group"
                            >
                                <Zap className="h-3 w-3 text-teal-500 transition-transform group-hover:scale-125" />
                                <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest">Refresh Intel</span>
                            </button>
                        )}
                    </div>
                </motion.div>
            )}

            {/* Error State */}
            {error && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex flex-col gap-2">
                    <div className="flex items-center gap-2 font-black uppercase tracking-widest">
                        <AlertTriangle className="h-4 w-4" />
                        Intelligence Gap Detected
                    </div>
                    <p className="font-medium">{error}</p>
                    <button
                        onClick={() => fetchBriefing()}
                        className="text-[10px] font-black uppercase tracking-[0.2em] underline mt-1"
                    >
                        Retry Connection to JARVIS
                    </button>
                </div>
            )}

            {/* Loading Skeleton */}
            {loading && cards.length === 0 && (
                <div className="flex flex-col gap-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-32 rounded-2xl bg-muted/20 border border-border/50 animate-pulse" />
                    ))}
                </div>
            )}

            {/* Content */}
            {!loading && !error && cards.length === 0 && (
                <div className="flex flex-col items-center justify-center p-12 text-center bg-muted/10 rounded-3xl border border-dashed border-border/50">
                    <Layers className="h-8 w-8 text-muted-foreground/30 mb-4" />
                    <h4 className="text-sm font-black text-muted-foreground mb-1">No Intelligence Surface</h4>
                    <p className="text-xs text-muted-foreground/60 max-w-[240px]">Jarvis hasn't analyzed the platform data yet. Synchronize to clear the gap.</p>
                </div>
            )}

            {/* Critical Items First */}
            {critical.length > 0 && (
                <div className="flex flex-col gap-3">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500/70 flex items-center gap-2">
                        <Zap className="h-3 w-3" />
                        Requires Immediate Attention
                    </h4>
                    {critical.map((card, i) => (
                        <BriefingCardComponent key={i} card={card} index={i} />
                    ))}
                </div>
            )}

            {/* Remaining Items */}
            {(rest.length > 0 || cards.length > 0) && (
                <div className="flex flex-col gap-3">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">
                        Agent Intelligence Feed
                    </h4>
                    {rest.map((card, i) => (
                        <BriefingCardComponent key={i} card={card} index={i + critical.length} />
                    ))}
                </div>
            )}
        </div>
    )
}
