"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
    X, Mic, LayoutDashboard, Search,
    AlertTriangle, TrendingUp, Lightbulb, ShieldAlert, CheckCircle2,
    ChevronRight, ArrowLeft, Keyboard, Zap,
    BarChart3, Shield, Activity, Store, Lock, Layers, BrainCircuit,
    Volume2, VolumeX
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useCDOTheater, type TheaterView } from "./voice-agent-context"
import {
    PLATFORM_AGENTS, MOCK_DAILY_BRIEFING,
    type BriefingCard, type PlatformAgent
} from "./context-router"
import { BriefingView } from "./modes/briefing-view"
import { AgentDrillView } from "./modes/agent-drill-view"
import { VoiceMode } from "./modes/voice-mode"

/**
 * ModalTheater — Dynamic, LLM-orchestrated UI surface for the CDO persona.
 *
 * This is NOT a chatbot. It's a "theater" that renders dynamic cards,
 * agent panels, and interactive investigations based on what the LLM
 * determines is important for the CDO today.
 *
 * Views:
 * - Briefing: Daily summary of what matters (alerts, insights, decisions)
 * - Agent Drill: Dive into a specific platform agent's domain
 * - Voice: Speak commands to orchestrate agents
 * - Investigation: On-demand deep analysis (future)
 */

const VIEW_TABS: { id: TheaterView; label: string; icon: React.ElementType }[] = [
    { id: "briefing", label: "Briefing", icon: LayoutDashboard },
    { id: "agent-drill", label: "Agents", icon: BrainCircuit },
    { id: "voice", label: "Voice", icon: Mic },
]

export function ModalTheater() {
    const {
        isOpen, view, closeTheater, setView, activeAgentId,
        toggleVoice, isVoiceEnabled, isSpeaking, loading,
        followUps, submitDirective
    } = useCDOTheater()

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-6"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="jarvis-theater-title"
                    onKeyDown={(e) => e.key === "Escape" && closeTheater()}
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeTheater}
                        className="absolute inset-0 bg-black/70 backdrop-blur-lg"
                    />

                    {/* Theater Shell */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 30 }}
                        transition={{ type: "spring", damping: 28, stiffness: 380 }}
                        className="relative w-full max-w-5xl h-[85vh] max-h-[800px] bg-background/95 glass border border-border/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-xl bg-teal-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
                                    <Zap className="h-4 w-4 text-white" />
                                </div>
                                <div className="flex flex-col leading-tight">
                                    <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/50">
                                        Helix Command
                                    </span>
                                    <h2 id="jarvis-theater-title" className="text-sm font-heading font-black tracking-tight text-foreground">
                                        J.A.R.V.I.S.
                                    </h2>
                                </div>
                            </div>

                            {/* View Tabs */}
                            <div className="flex items-center gap-1 p-1 rounded-2xl bg-muted/40 border border-border/40">
                                {VIEW_TABS.map((tab) => {
                                    const isActive = view === tab.id
                                    const TabIcon = tab.icon
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => setView(tab.id)}
                                            className={cn(
                                                "relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                                                isActive
                                                    ? "text-foreground"
                                                    : "text-muted-foreground/50 hover:text-muted-foreground"
                                            )}
                                        >
                                            {isActive && (
                                                <motion.div
                                                    layoutId="theater-tab"
                                                    className="absolute inset-0 bg-card border border-border/50 shadow-sm rounded-xl"
                                                    transition={{ type: "spring", damping: 30, stiffness: 400 }}
                                                />
                                            )}
                                            <span className="relative flex items-center gap-1.5">
                                                <TabIcon className="h-3.5 w-3.5" />
                                                <span className="hidden sm:inline">{tab.label}</span>
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={toggleVoice}
                                    title={isVoiceEnabled ? "Disable Voice Feedback" : "Enable Voice Feedback"}
                                    className={cn(
                                        "rounded-xl p-2 transition-all",
                                        isVoiceEnabled
                                            ? "bg-teal-500/10 text-teal-500 shadow-sm shadow-teal-500/10"
                                            : "hover:bg-muted text-muted-foreground"
                                    )}
                                >
                                    {isVoiceEnabled ? (
                                        <Volume2 className={cn("h-4 w-4", isSpeaking && "animate-pulse")} />
                                    ) : (
                                        <VolumeX className="h-4 w-4" />
                                    )}
                                </button>
                                <button
                                    onClick={closeTheater}
                                    aria-label="Close JARVIS"
                                    className="rounded-xl p-2 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                            <AnimatePresence mode="wait">
                                {view === "briefing" && (
                                    <motion.div
                                        key="briefing"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="flex-1 overflow-y-auto no-scrollbar p-6"
                                    >
                                        <BriefingView />
                                    </motion.div>
                                )}
                                {view === "agent-drill" && (
                                    <motion.div
                                        key="agent-drill"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="flex-1 overflow-y-auto no-scrollbar p-6"
                                    >
                                        <AgentDrillView />
                                    </motion.div>
                                )}
                                {view === "voice" && (
                                    <motion.div
                                        key="voice"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="flex-1 overflow-y-auto no-scrollbar p-6 flex flex-col items-center gap-10"
                                    >
                                        <div className="w-full max-w-md shrink-0">
                                            <VoiceMode autoStart={true} />
                                        </div>

                                        <div className="w-full border-t border-border/30 pt-8">
                                            <div className="flex items-center gap-2 mb-6">
                                                <div className="h-1 w-8 rounded-full bg-teal-500/30" />
                                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Contextual Briefing</span>
                                            </div>
                                            <BriefingView hideHeader={true} />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Footer & Follow-ups */}
                        <div className="shrink-0 flex flex-col">
                            {/* Follow-up Suggestions Bar */}
                            <AnimatePresence>
                                {view === "briefing" && followUps.length > 0 && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="bg-teal-500/5 border-t border-teal-500/10 overflow-hidden"
                                    >
                                        <div className="px-6 py-3 flex items-center gap-4 overflow-x-auto no-scrollbar">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-teal-600/60 shrink-0">Follow-up:</span>
                                            <div className="flex items-center gap-2">
                                                {followUps.map((text, i) => (
                                                    <button
                                                        key={i}
                                                        onClick={() => submitDirective(text)}
                                                        className="px-3 py-1.5 rounded-xl border border-teal-500/20 bg-card/50 text-[10px] font-bold text-teal-700 dark:text-teal-300 hover:bg-teal-500 hover:text-white transition-all whitespace-nowrap"
                                                    >
                                                        {text}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="flex items-center justify-between px-6 py-3 border-t border-border/30 bg-muted/10">
                                <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground/40 font-mono">
                                    <Keyboard className="h-3 w-3" />
                                    <span>
                                        <kbd className="px-1 py-0.5 rounded bg-muted border border-border/50 text-[8px]">Esc</kbd> Close
                                        <span className="mx-1.5">·</span>
                                        <kbd className="px-1 py-0.5 rounded bg-muted border border-border/50 text-[8px]">⌘J</kbd> Toggle
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <div className={cn(
                                        "h-1.5 w-1.5 rounded-full shadow-[0_0_8px_rgba(20,184,166,0.5)]",
                                        loading ? "bg-amber-500 animate-pulse shadow-amber-500/50" : "bg-teal-500"
                                    )} />
                                    <span className="text-[9px] font-bold text-teal-500/70 uppercase tracking-widest">
                                        {loading ? "Agent Swarm Syncing..." : "6 AGENTS ACTIVE"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
