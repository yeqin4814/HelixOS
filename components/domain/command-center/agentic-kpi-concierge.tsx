"use client"

import { useState, useCallback, useMemo, useEffect, useRef, memo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    X,
    Sparkles,
    Send,
    Target,
    Zap,
    ArrowRight,
    Activity,
    LineChart,
    BarChart3,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Shield
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface AgenticKPIConciergeProps {
    isOpen: boolean
    onClose: () => void
}

type AgentState = "IDLE" | "ANALYZING_INTENT" | "QUERYING_METRICS" | "SYNTHESIZING_ANSWER" | "COMPLETE"

// Mock results returned by KPI Agent
const MOCK_ANSWERS: Record<string, any> = {
    default: {
        title: "KPI Analysis Complete",
        summary: "The variance you are observing is primarily driven by recent onboarding of the Claims Data Pipeline, which introduced a temporary drop in overall Quality Score but increased Data Capital asset counts.",
        metrics: [
            { label: "Pipeline Quality Drop", value: "-4.2%", trend: "down" },
            { label: "Asset Volume Increase", value: "+150", trend: "up" },
            { label: "SLA Adherence Impact", value: "-0.5%", trend: "down" }
        ],
        details: "At 14:00 UTC yesterday, 150 new assets were registered from the new Claims pipeline. These assets have not yet completed the full Fit-Assessment workflows, temporarily dragging down the global aggregate Quality Score."
    }
}

export function AgenticKPIConciergeModal({ isOpen, onClose }: AgenticKPIConciergeProps) {
    const [step, setStep] = useState<"intent" | "results">("intent")
    const [agentState, setAgentState] = useState<AgentState>("IDLE")
    const [intent, setIntent] = useState("")
    const [isFocused, setIsFocused] = useState(false)
    const modalRef = useRef<HTMLDivElement>(null)

    // Accessibility: Focus Trapping
    useEffect(() => {
        if (!isOpen) return
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, onClose])

    const handleIntentDeclared = useCallback((val: string) => {
        if (!val.trim()) return

        setIntent(val)
        setAgentState("ANALYZING_INTENT")
        setStep("intent")

        setTimeout(() => setAgentState("QUERYING_METRICS"), 1000)
        setTimeout(() => setAgentState("SYNTHESIZING_ANSWER"), 2000)

        setTimeout(() => {
            setStep("results")
            setAgentState("COMPLETE")
        }, 3200)

    }, [])

    const reset = () => {
        setStep("intent")
        setAgentState("IDLE")
        setIntent("")
    }

    const suggestions = [
        "Why did the Quality Score drop by 2.4%?",
        "What are the dimensions behind SLA Compliance?",
        "Show me the top risk assets dragging performance.",
        "Breakdown the $4.2M Value Built by domain."
    ]

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="kpi-concierge-title"
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                    />

                    <motion.div
                        ref={modalRef}
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-4xl h-[85vh] bg-background border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20 z-10">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 items-center justify-center rounded-lg bg-purple-600 text-white shadow-lg shadow-purple-600/20 flex">
                                    <BarChart3 className="h-4 w-4 fill-white flex-shrink-0" />
                                </div>
                                <div className="flex flex-col items-start leading-tight">
                                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-80 text-muted-foreground">KPI Agent</span>
                                    <h2 id="kpi-concierge-title" className="text-xs font-bold tracking-tight text-foreground">Active Support</h2>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest mt-0.5">
                                            {agentState === "ANALYZING_INTENT" && "Synthesizing KPI Query…"}
                                            {agentState === "QUERYING_METRICS" && "Fetching Real-time Telemetry…"}
                                            {agentState === "SYNTHESIZING_ANSWER" && "Generating Contextual Analysis…"}
                                            {agentState === "COMPLETE" && "Analysis Complete"}
                                            {agentState === "IDLE" && "Ready for Query"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                aria-label="Close modal"
                                className="rounded-full p-2 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto no-scrollbar relative z-10 p-6 flex flex-col">
                            <AnimatePresence mode="wait">
                                {step === "intent" && agentState === "IDLE" && (
                                    <motion.div
                                        key="intent-view"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.98 }}
                                        className="w-full flex-1 flex flex-col items-center justify-center pt-2 max-w-2xl mx-auto"
                                    >
                                        <div className="flex flex-col gap-4 text-center w-full mb-8">
                                            <div className="space-y-3">
                                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600">
                                                    <Sparkles className="h-4 w-4" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest">KPI Intelligence Active</span>
                                                </div>
                                                <h1 className="text-xl md:text-2xl font-heading font-black tracking-tight text-foreground leading-tight">
                                                    Ask anything about your <span className="text-purple-600">Command Center KPIs</span>
                                                </h1>
                                                <p className="text-muted-foreground max-w-xl mx-auto font-medium text-xs">
                                                    Describe the variance or metric you want to investigate. The KPI Agent will synthesize telemetry, trace lineage, and explain the 'why'.
                                                </p>
                                            </div>

                                            {/* Intent Input Area */}
                                            <div className="relative group w-full mt-4">
                                                <div className={cn(
                                                    "absolute -inset-1 bg-gradient-to-r from-purple-500/20 to-purple-500/10 rounded-3xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200",
                                                    isFocused && "opacity-100 brightness-110"
                                                )} />
                                                <div className="relative flex flex-col gap-4 rounded-3xl bg-background/80 glass border border-border p-4 shadow-2xl focus-within:border-purple-500/50 transition-all text-left">
                                                    <div className="flex items-center gap-4 px-4 py-2">
                                                        <Activity className="h-6 w-6 text-purple-600 flex-shrink-0" />
                                                        <textarea
                                                            value={intent}
                                                            onChange={(e) => setIntent(e.target.value)}
                                                            onFocus={() => setIsFocused(true)}
                                                            onBlur={() => setIsFocused(false)}
                                                            placeholder="Why did the overall Quality Score drop recently?…"
                                                            className="flex-1 bg-transparent border-0 text-[13px] font-medium resize-none focus:outline-none placeholder:text-muted-foreground/30 min-h-[48px] py-1 text-foreground"
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-end px-3 pb-1">
                                                        <button
                                                            onClick={() => intent && handleIntentDeclared(intent)}
                                                            disabled={!intent}
                                                            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-lg shadow-purple-600/20 hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                                                        >
                                                            <Send className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Suggestions */}
                                        <div className="flex flex-col gap-4 w-full">
                                            <div className="flex items-center gap-3 justify-center">
                                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Suggested Analyses</span>
                                                <div className="h-[1px] w-12 bg-border/20" />
                                            </div>
                                            <div className="flex flex-wrap justify-center gap-2">
                                                {suggestions.map((suggestion, i) => (
                                                    <motion.button
                                                        key={i}
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: 0.2 + (i * 0.1) }}
                                                        onClick={() => setIntent(suggestion)}
                                                        className="px-4 py-2 rounded-xl bg-muted/30 border border-border text-[11px] font-bold text-muted-foreground hover:bg-purple-500/5 hover:border-purple-500/30 hover:text-purple-600 transition-all text-left max-w-xs"
                                                    >
                                                        {suggestion}
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {agentState !== "IDLE" && agentState !== "COMPLETE" && (
                                    <motion.div
                                        key="loading-view"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="w-full flex-1 flex flex-col items-center justify-center text-center space-y-6"
                                    >
                                        <div className="relative flex items-center justify-center h-24 w-24">
                                            <div className="absolute inset-0 rounded-full border border-purple-500/20 animate-ping opacity-50" />
                                            <div className="absolute inset-2 rounded-full border border-purple-500/40 animate-spin-slow" />
                                            <div className="h-12 w-12 bg-purple-500 rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(147,51,234,0.4)] animate-pulse">
                                                <BarChart3 className="h-6 w-6 text-white" />
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <h3 className="text-sm font-bold tracking-widest uppercase text-foreground">
                                                {agentState === "ANALYZING_INTENT" && "Parsing Query..."}
                                                {agentState === "QUERYING_METRICS" && "Accessing Telemetry..."}
                                                {agentState === "SYNTHESIZING_ANSWER" && "Compiling Narrative..."}
                                            </h3>
                                            <p className="text-[11px] font-mono text-muted-foreground/60 uppercase tracking-widest animate-pulse max-w-xs mx-auto">
                                                Querying enterprise data graph for dimensional variances
                                            </p>
                                        </div>
                                    </motion.div>
                                )}

                                {agentState === "COMPLETE" && step === "results" && (
                                    <motion.div
                                        key="results-view"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="w-full flex-1 flex flex-col max-w-4xl mx-auto"
                                    >
                                        <div className="flex flex-col gap-6 w-full">
                                            <div className="p-6 rounded-2xl bg-muted/20 border border-border flex flex-col gap-4">
                                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Your Inquiry</h3>
                                                <p className="text-[14px] font-semibold text-foreground leading-relaxed italic">
                                                    "{intent}"
                                                </p>
                                            </div>

                                            <div className="flex-1 rounded-2xl bg-card border border-border p-6 shadow-sm flex flex-col gap-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 bg-purple-500/10 rounded-xl flex items-center justify-center border border-purple-500/20">
                                                        <Sparkles className="h-5 w-5 text-purple-600" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-black text-foreground tracking-tight">{MOCK_ANSWERS.default.title}</h3>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                                            <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Confidence: 98%
                                                        </p>
                                                    </div>
                                                </div>

                                                <p className="text-sm leading-relaxed text-muted-foreground font-medium">
                                                    {MOCK_ANSWERS.default.summary}
                                                </p>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    {MOCK_ANSWERS.default.metrics.map((metric: any, i: number) => (
                                                        <div key={i} className="p-4 rounded-xl bg-background border border-border flex flex-col gap-2 relative overflow-hidden group">
                                                            <div className="absolute right-0 top-0 h-16 w-16 bg-gradient-to-bl from-purple-500/5 to-transparent rounded-bl-full pointer-events-none" />
                                                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{metric.label}</span>
                                                            <div className="flex items-center gap-2">
                                                                <span className={cn(
                                                                    "text-2xl font-black tracking-tight",
                                                                    metric.trend === "up" ? "text-emerald-500" : "text-destructive"
                                                                )}>{metric.value}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="p-5 rounded-xl bg-muted/40 border border-border mt-2">
                                                    <div className="flex items-start gap-4">
                                                        <LineChart className="h-5 w-5 text-purple-500 flex-shrink-0 mt-1" />
                                                        <div className="space-y-2">
                                                            <h4 className="text-[11px] font-bold uppercase tracking-widest text-foreground">Dimensional Breakdown</h4>
                                                            <p className="text-xs text-muted-foreground leading-relaxed">
                                                                {MOCK_ANSWERS.default.details}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex justify-start">
                                                <Button
                                                    variant="outline"
                                                    onClick={reset}
                                                    className="text-xs font-bold uppercase tracking-widest gap-2 bg-card"
                                                >
                                                    Ask Another Question
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
} 
