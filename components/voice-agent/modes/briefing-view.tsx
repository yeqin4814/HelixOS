"use client"

import { motion } from "framer-motion"
import { AlertTriangle, Clock, Zap, Binary, Layers } from "lucide-react"
import { useCDOTheater } from "../voice-agent-context"
import { MOCK_DAILY_BRIEFING } from "../context-router"
import { BriefingCardComponent } from "./briefing-card"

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
