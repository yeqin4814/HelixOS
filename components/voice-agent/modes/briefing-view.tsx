"use client"

import React from "react"
import { motion } from "framer-motion"
import { AlertTriangle, Clock, Zap, Binary, Layers, Info } from "lucide-react"
import { useCDOTheater } from "../voice-agent-context"
import { MOCK_DAILY_BRIEFING } from "../context-router"
import { BriefingCardComponent } from "./briefing-card"
import { cn } from "@/lib/utils"

export function BriefingView({ hideHeader = false }: { hideHeader?: boolean }) {
    const { cards, loading, error, summary, fetchBriefing } = useCDOTheater()
    const [thinkingStatus, setThinkingStatus] = React.useState("Scanning Platform Nodes...")
    const [showStaleWarning, setShowStaleWarning] = React.useState(false)

    const THINKING_MESSAGES = [
        "Scanning Platform Nodes...",
        "Cross-referencing Global Site Clusters...",
        "Evaluating Bio-Risk Radar...",
        "Synthesizing Agentic Intelligence...",
        "Compiling CDO Briefing...",
        "Finalizing Card Layouts...",
    ]

    React.useEffect(() => {
        let timer: any
        let staleTimer: any

        if (loading) {
            let i = 0
            timer = setInterval(() => {
                i = (i + 1) % THINKING_MESSAGES.length
                setThinkingStatus(THINKING_MESSAGES[i])
            }, 2500)

            // Show stale warning if still loading after 15s
            staleTimer = setTimeout(() => {
                setShowStaleWarning(true)
            }, 15000)
        } else {
            setShowStaleWarning(false)
        }

        return () => {
            clearInterval(timer)
            clearTimeout(staleTimer)
        }
    }, [loading])

    // SWR Pattern: If we have cards, use them as 'displayCards' even while loading new ones
    const displayCards = cards.length > 0 ? cards : (!loading ? MOCK_DAILY_BRIEFING : [])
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
                                {loading ? "JARVIS Thinking..." : (summary || "Today's Briefing")}
                            </h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 flex items-center gap-2">
                                {loading ? (
                                    <>
                                        <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-pulse" />
                                        {thinkingStatus}
                                    </>
                                ) : (
                                    <>
                                        {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · {displayCards.length} items
                                    </>
                                )}
                            </p>
                            {loading && (
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 8 }}
                                    className="text-[10px] text-muted-foreground/60 italic text-center animate-pulse"
                                >
                                    JARVIS is synthesizing response via 9B model...
                                </motion.p>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {loading && cards.length > 0 && showStaleWarning && (
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 mr-2 animate-in fade-in slide-in-from-right-2">
                                <Info className="h-3 w-3 text-amber-600" />
                                <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest">Slow Generation: Using Stale Intel</span>
                            </div>
                        )}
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
                    <p className="font-medium">JARVIS encounterd a latency spike while analyzing platform nodes. The request timed out.</p>
                    <button
                        onClick={() => fetchBriefing()}
                        className="text-[10px] font-black uppercase tracking-[0.2em] underline mt-1"
                    >
                        Retry High-Parameter Generation
                    </button>
                </div>
            )}

            {/* Loading Skeleton (Only if we have NO stale data) */}
            {loading && cards.length === 0 && (
                <div className="flex flex-col gap-5">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex flex-col gap-3 p-5 rounded-3xl bg-muted/10 border border-border/50 animate-pulse">
                            <div className="flex items-center justify-between">
                                <div className="h-3 w-24 bg-muted rounded" />
                                <div className="h-4 w-4 rounded-full bg-muted" />
                            </div>
                            <div className="h-6 w-3/4 bg-muted rounded" />
                            <div className="h-4 w-full bg-muted rounded" />
                        </div>
                    ))}
                </div>
            )}

            {/* Content (Active Cards or Stale Cards) */}
            {(!loading || cards.length > 0) && !error && (
                <>
                    {/* Critical Items First */}
                    {critical.length > 0 && (
                        <div className={cn("flex flex-col gap-3", loading && "opacity-70 grayscale-[0.3]")}>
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
                    {(rest.length > 0) && (
                        <div className={cn("flex flex-col gap-3", loading && "opacity-60 grayscale-[0.5]")}>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">
                                Agent Intelligence Feed
                            </h4>
                            {rest.map((card, i) => (
                                <BriefingCardComponent key={i} card={card} index={i + critical.length} />
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Empty State */}
            {!loading && !error && cards.length === 0 && (
                <div className="flex flex-col items-center justify-center p-12 text-center bg-muted/10 rounded-3xl border border-dashed border-border/50">
                    <Layers className="h-8 w-8 text-muted-foreground/30 mb-4" />
                    <h4 className="text-sm font-black text-muted-foreground mb-1">No Intelligence Surface</h4>
                    <p className="text-xs text-muted-foreground/60 max-w-[240px]">Jarvis hasn&apos;t analyzed the platform data yet. Synchronize to clear the gap.</p>
                </div>
            )}
        </div>
    )
}
