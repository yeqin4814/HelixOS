"use client"

import { useState, useCallback, useMemo, useEffect, useRef, memo } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "framer-motion"
import {
    X,
    Sparkles,
    Send,
    Target,
    Zap,
    ArrowRight,
    ShieldCheck,
    Activity,
    Lock,
    Search,
    Filter,
    ClipboardCheck,
    ChevronDown,
    Plus,
    ExternalLink,
    Key,
    Bot
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { IntentCanvas } from "@/app/agentic-marketplace/components/intent-canvas"
import { semanticMarketplaceAction } from "@/lib/actions/semantic-market-actions"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"
import { ReasoningTrace } from "@/components/domain/semantic/ReasoningTrace"


// Performance: Dynamic Imports for heavy sub-components
const PreviewPlayground = dynamic(() => import("@/app/agentic-marketplace/components/preview-playground").then(mod => mod.PreviewPlayground), {
    ssr: false,
    loading: () => <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-background/50 backdrop-blur-xl border-l border-border animate-pulse z-[110]" />
})

const NegotiationWorkspace = dynamic(() => import("@/app/agentic-marketplace/components/negotiation-sidebar").then(mod => mod.NegotiationSidebar), {
    ssr: false,
    loading: () => <div className="fixed inset-y-0 right-0 w-full max-w-md bg-background/50 backdrop-blur-xl border-l border-border animate-pulse z-[110]" />
})

interface AgenticConciergeModalProps {
    isOpen: boolean
    onClose: () => void
    asset?: any
}

type ConciergeStep = "INTENT" | "SYNTHESIS" | "ANALYSIS" | "BLUEPRINT" | "EXPLORATION"
type AgentState = "CURATING" | "EVALUATING" | "GUARDING" | "IDLE" | "VALIDATING_ANALYST" | "VALIDATING_BROKER"

interface Asset {
    id: string
    name: string
    type: string
    description: string
    tags: string[]
    region: string
    fit: number
    quality: string
    policyStatus: "Open Access" | "Conditional" | "Restricted"
    hasAccess?: boolean
    pharmaQuality?: {
        volume: number;
        reliability: number;
        usability: number;
        compliance: number;
    }
}

const MOCK_ASSETS: Asset[] = [
    {
        id: "1",
        name: "Oncology EHR Gold v3",
        type: "Certified Data Product",
        description: "High-fidelity longitudinal records for oncology patients with mutation data.",
        tags: ["oncology", "ehr", "patient", "mutation", "clinical"],
        region: "Global",
        fit: 98,
        quality: "98.2% Trust",
        policyStatus: "Conditional",
        hasAccess: true,
        pharmaQuality: {
            volume: 95,
            reliability: 99,
            usability: 98,
            compliance: 100
        }
    },
    {
        id: "2",
        name: "Claims Analysis - Global",
        type: "Certified Data Product",
        description: "Anonymized global claims data mapped to standard ontologies.",
        tags: ["claims", "commercial", "finance", "global", "pricing"],
        region: "Global",
        fit: 94,
        quality: "95.5% Trust",
        policyStatus: "Open Access",
        hasAccess: true,
        pharmaQuality: {
            volume: 92,
            reliability: 94,
            usability: 96,
            compliance: 98
        }
    },
    {
        id: "3",
        name: "Clinical Trial Recruitment Master",
        type: "Certified Data Product",
        description: "Recruitment benchmarks and site performance metrics for phase III trials.",
        tags: ["clinical", "trial", "recruitment", "site", "r&d"],
        region: "US/EU",
        fit: 91,
        quality: "92.1% Trust",
        policyStatus: "Restricted",
        hasAccess: false,
        pharmaQuality: {
            volume: 88,
            reliability: 91,
            usability: 93,
            compliance: 100
        }
    },
    {
        id: "4",
        name: "Symphony APLD - Specialty Pharma",
        type: "Market Asset",
        description: "Anonymized patient-level data for specialty therapeutics across US markets.",
        tags: ["specialty", "pharma", "apld", "us", "claims"],
        region: "US",
        fit: 85,
        quality: "96.8% Trust",
        policyStatus: "Restricted",
        hasAccess: false,
        pharmaQuality: {
            volume: 97,
            reliability: 96,
            usability: 95,
            compliance: 98
        }
    }
]

const QualityDimension = ({ label, score }: { label: string, score: number }) => (
    <div className="flex flex-col gap-1 flex-1">
        <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-muted-foreground/60">
            <span>{label}</span>
            <span className="text-foreground">{score}%</span>
        </div>
        <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                className={cn(
                    "h-full rounded-full",
                    score > 90 ? "bg-emerald-500" : score > 75 ? "bg-amber-500" : "bg-red-500"
                )}
            />
        </div>
    </div>
)

const PharmaScorecard = ({ quality }: { quality: Asset['pharmaQuality'] }) => {
    if (!quality) return null
    return (
        <div className="mt-4 p-3 rounded-xl bg-muted/20 border border-border/50 flex flex-col gap-3">
            <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="h-3 w-3 text-primary" />
                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-primary">Pharma Quality Excellence (GxP)</span>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                <QualityDimension label="Volume" score={quality.volume} />
                <QualityDimension label="Reliability" score={quality.reliability} />
                <QualityDimension label="Usability" score={quality.usability} />
                <QualityDimension label="Compliance" score={quality.compliance} />
            </div>
        </div>
    )
}



// Pharma Quality Excellence Dimension Component




// Performance: Memoized Status Component
const MemoizedAgentStatus = memo(({ name, status, active = false }: { name: string, status: string, active?: boolean }) => (
    <div className="flex items-center gap-2" aria-live="polite">
        <div className={cn(
            "h-1.5 w-1.5 rounded-full",
            active ? "bg-primary animate-pulse" : "bg-muted-foreground/30"
        )} />
        <div className="flex flex-col leading-none">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">{name}</span>
            <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", active ? "text-primary" : "text-muted-foreground/40")}>{status}</span>
        </div>
    </div>
))
MemoizedAgentStatus.displayName = "AgentStatus"

export function AgenticConciergeModal({ isOpen, onClose, asset }: AgenticConciergeModalProps) {
    const [step, setStep] = useState<ConciergeStep>("INTENT")
    const [view, setView] = useState<"results" | "comparison" | "preview" | "negotiate">("results")
    const [agentState, setAgentState] = useState<AgentState>("IDLE")
    const [intent, setIntent] = useState("")
    const [requirements, setRequirements] = useState<string[]>([])
    const [newRequirement, setNewRequirement] = useState("")
    const [selectedAsset, setSelectedAsset] = useState<string | null>(null)
    const [mappedResults, setMappedResults] = useState<Asset[]>([])
    const [aiResponse, setAiResponse] = useState<string>("")
    const [semanticState, setSemanticState] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [reasoning, setReasoning] = useState<any[]>([])
    const modalRef = useRef<HTMLDivElement>(null)

    // Handle external asset triggering (Deep Linking)
    useEffect(() => {
        if (isOpen && asset) {
            setIntent(`Contextual Handoff: ${asset.title}`)
            setStep("ANALYSIS")
            setView("results")
            setMappedResults([
                {
                    id: asset.id,
                    name: asset.title,
                    type: "Contextual Match",
                    description: asset.description,
                    tags: asset.tags || ["contextual", "pre-verified"],
                    region: asset.region || "Global",
                    fit: 95,
                    quality: "Pre-verified Context",
                    policyStatus: "Open Access",
                    hasAccess: true,
                    pharmaQuality: {
                        volume: 90,
                        reliability: 95,
                        usability: 85,
                        compliance: 100
                    }
                }
            ])
            setAgentState("IDLE")
        } else if (isOpen && !asset) {
            // Reset for fresh intent
            setStep("INTENT")
            setIntent("")
            setMappedResults([])
            setAgentState("IDLE")
        }
    }, [isOpen, asset])

    // Accessibility: Focus Trapping
    useEffect(() => {
        if (!isOpen) return
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, onClose])

    const performMatching = useCallback((currentIntent: string, currentReqs: string[]) => {
        if (!currentIntent) return

        setIsLoading(true)
        setAgentState("CURATING")
        setStep("ANALYSIS")
        setView("results")
        setAiResponse("")

        const reasoningSteps = [
            { id: "1", agent: "Market Curator", status: "Scanning Registry for Quality Alignment...", duration: "12ms" },
            { id: "2", agent: "Performance Evaluator", status: "Ranking Assets by Evidence Density...", duration: "18ms" },
            { id: "3", agent: "Policy Guardian", status: "Verifying Compliance & IP Constraints...", duration: "24ms" }
        ]
        setReasoning([reasoningSteps[0]])

        const query = `${currentIntent}. Additional constraints: ${currentReqs.join(", ")}`
        setMappedResults(MOCK_ASSETS)

        // Advance tracing stages instantly
        setTimeout(() => {
            setReasoning([reasoningSteps[0], reasoningSteps[1]])
            setAgentState("EVALUATING")
        }, 400);

        setTimeout(() => {
            setReasoning(reasoningSteps)
            setAgentState("GUARDING")
        }, 800);

        // Run orchestration in the background to avoid any blocking
        semanticMarketplaceAction(query).then(result => {
            if (result.success) {
                setAiResponse(result.text || "");
                setSemanticState(result.state);
            } else {
                setAiResponse("The agent encountered a brief interruption during deep orchestration. I've curated the most relevant results from the local catalog for your review.");
            }
        }).catch(err => {
            console.warn("[CONCIERGE] Orchestrator call failed, falling back to local mocks:", err);
            setAiResponse("The agent encountered a brief interruption during deep orchestration. I've curated the most relevant results from the local catalog for your review.");
        }).finally(() => {
            setIsLoading(false);
            setAgentState("IDLE");
        });

    }, []);

    const handleIntentDeclared = useCallback((val: string) => {
        if (!val.trim()) return

        setIntent(val)
        performMatching(val, requirements)

    }, [requirements, performMatching])

    const addRequirement = useCallback(() => {
        const trimmed = newRequirement.trim()
        if (!trimmed) return

        const newReqs = [...requirements, trimmed]
        setRequirements(newReqs)
        setNewRequirement("")
        performMatching(intent, newReqs)
    }, [newRequirement, requirements, intent, performMatching])

    const removeRequirement = useCallback((index: number) => {
        const newReqs = requirements.filter((_, idx) => idx !== index)
        setRequirements(newReqs)
        performMatching(intent, newReqs)
    }, [requirements, intent, performMatching])

    const handleAnalystHandoff = useCallback((asset: string) => {
        setSelectedAsset(asset)
        setAgentState("VALIDATING_ANALYST")
        setTimeout(() => {
            setView("preview")
            setStep("EXPLORATION")
            setAgentState("IDLE")
        }, 1000)
    }, [])

    const handleBrokerHandoff = useCallback((asset: string) => {
        setSelectedAsset(asset)
        setAgentState("VALIDATING_BROKER")
        setTimeout(() => {
            setView("negotiate")
            setStep("EXPLORATION")
            setAgentState("IDLE")
        }, 1000)
    }, [])

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="concierge-title"
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <motion.div
                        ref={modalRef}
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-6xl h-[85vh] bg-background border border-border rounded-2xl shadow-2xl overflow-hidden flex"
                    >
                        {/* Left Panel - Persistent Context & Trace */}
                        <div className="w-[280px] border-r border-border bg-slate-950/5 p-6 flex flex-col h-full shrink-0 z-20 hidden md:flex">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shadow-lg shadow-amber-500/20 flex shrink-0">
                                    <Bot className="h-4 w-4" />
                                </div>
                                <div className="flex flex-col leading-tight">
                                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-80 text-muted-foreground">Marketplace</span>
                                    <h2 className="text-sm font-black tracking-tight text-foreground">Concierge</h2>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto no-scrollbar pb-4">
                                <AnimatePresence>
                                    {reasoning.length > 0 && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                            <ReasoningTrace
                                                agentResults={reasoning.reduce((acc, step) => {
                                                    acc[step.id] = { agent: step.agent, output: step.status };
                                                    return acc;
                                                }, {} as any)}
                                            />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="mt-auto space-y-4 pt-6 border-t border-border/50">
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-1.5 w-1.5 rounded-full", agentState === "CURATING" ? "bg-amber-500 animate-pulse" : "bg-muted-foreground/30")} />
                                    <div className="flex flex-col leading-none">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">Curator</span>
                                        <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", agentState === "CURATING" ? "text-amber-500" : "text-muted-foreground/40")}>{agentState === "CURATING" ? "Thinking" : "Id. Catalog"}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-1.5 w-1.5 rounded-full", agentState === "VALIDATING_ANALYST" || view === "preview" ? "bg-amber-500 animate-pulse" : "bg-muted-foreground/30")} />
                                    <div className="flex flex-col leading-none">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">Analyst</span>
                                        <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", agentState === "VALIDATING_ANALYST" || view === "preview" ? "text-amber-500" : "text-muted-foreground/40")}>{agentState === "VALIDATING_ANALYST" ? "Validating" : "Wait"}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-1.5 w-1.5 rounded-full", agentState === "VALIDATING_BROKER" || view === "negotiate" ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/30")} />
                                    <div className="flex flex-col leading-none">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">Broker</span>
                                        <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", agentState === "VALIDATING_BROKER" || view === "negotiate" ? "text-emerald-500" : "text-slate-700")}>{agentState === "VALIDATING_BROKER" ? "Scanning" : view === "negotiate" ? "Negot." : "Standby"}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content Area */}
                        <div className="flex-1 flex flex-col relative overflow-hidden bg-background border-l border-border/50 rounded-tl-2xl rounded-bl-2xl shadow-xl shadow-black/5">
                            {/* Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20 z-10 min-h-[73px]">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground font-medium">
                                            {agentState === "CURATING" && "Synthesizing Requirements…"}
                                            {agentState === "EVALUATING" && "Evaluating Catalog Fit…"}
                                            {agentState === "IDLE" && step === "ANALYSIS" && "Refined Results Available"}
                                            {agentState === "VALIDATING_ANALYST" && "Analyst: Quality Check…"}
                                            {agentState === "VALIDATING_BROKER" && "Broker: Policy Scan…"}
                                        </span>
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
                            <div className="flex-1 overflow-y-auto no-scrollbar relative z-10">
                                <div className="p-6">
                                    <AnimatePresence mode="wait">
                                        {step === "INTENT" ? (
                                            <motion.div
                                                key="intent-step"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.98 }}
                                                className="w-full flex flex-col items-center justify-center min-h-0 pt-2"
                                            >
                                                <IntentCanvas onIntentDeclared={handleIntentDeclared} />
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="results-step"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex flex-col gap-10 w-full"
                                            >
                                                <div className="flex flex-col md:flex-row gap-12">
                                                    {/* Left: Refinement Panel (Editorial Spacing) */}
                                                    <div className="w-full md:w-80 flex flex-col gap-10">
                                                        <div className="p-6 rounded-2xl bg-muted/30 border border-border flex flex-col gap-5">
                                                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Synthesized Intent</h3>
                                                            <p className="text-[14px] font-semibold text-foreground leading-relaxed">
                                                                "{intent}"
                                                            </p>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => { setStep("INTENT"); setAgentState("IDLE"); }}
                                                                className="text-[10px] font-bold uppercase tracking-widest text-primary p-0 hover:bg-transparent h-auto justify-start"
                                                            >
                                                                ← Refine Original Statement
                                                            </Button>
                                                        </div>

                                                        <div className="flex flex-col gap-6">
                                                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Defined Requirements</h3>
                                                            <div className="flex flex-col gap-3">
                                                                {requirements.length === 0 && (
                                                                    <p className="text-[11px] text-muted-foreground/50 px-2">Specify constraints to refine fit.</p>
                                                                )}
                                                                <div className="flex flex-wrap gap-2">
                                                                    {requirements.map((req, i) => (
                                                                        <motion.div
                                                                            key={i}
                                                                            initial={{ opacity: 0, scale: 0.9 }}
                                                                            animate={{ opacity: 1, scale: 1 }}
                                                                            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-[11px] font-bold text-foreground transition-colors hover:border-primary/30"
                                                                        >
                                                                            {req}
                                                                            <button
                                                                                onClick={() => removeRequirement(i)}
                                                                                aria-label={`Remove requirement ${req}`}
                                                                            >
                                                                                <X className="h-3 w-3 text-muted-foreground hover:text-red-500 transition-colors" />
                                                                            </button>
                                                                        </motion.div>
                                                                    ))}
                                                                </div>
                                                                <div className="flex items-center gap-2 mt-4">
                                                                    <input
                                                                        value={newRequirement}
                                                                        onChange={(e) => setNewRequirement(e.target.value)}
                                                                        onKeyDown={(e) => e.key === "Enter" && addRequirement()}
                                                                        placeholder="Add requirement…"
                                                                        className="flex-1 bg-muted/40 border border-border rounded-2xl px-4 py-2.5 text-[11px] font-medium focus:outline-none focus:border-primary/50 transition-[border-color,background-color] placeholder:text-muted-foreground/30"
                                                                    />
                                                                    <button
                                                                        disabled={!newRequirement.trim() || agentState === "EVALUATING"}
                                                                        onClick={addRequirement}
                                                                        aria-label="Add constraint"
                                                                        className="h-10 w-10 bg-primary text-white rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 disabled:opacity-50 hover:scale-105 active:scale-95 transition-all"
                                                                    >
                                                                        <Plus className="h-4 w-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Right: Results Panel */}
                                                    <div className="flex-1 flex flex-col gap-8">
                                                        <AnimatePresence mode="wait">
                                                            {view === "results" && (
                                                                <motion.div
                                                                    key="results-view"
                                                                    initial={{ opacity: 0, y: 10 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    exit={{ opacity: 0, y: -10 }}
                                                                    className="flex flex-col gap-8"
                                                                >
                                                                    <div className="flex items-center justify-between">
                                                                        <div className="flex items-center gap-4">
                                                                            <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                                                <span>Matches</span>
                                                                                <ArrowRight className="h-3 w-3" />
                                                                            </div>
                                                                            {isLoading && (
                                                                                <motion.div
                                                                                    animate={{ opacity: [0.3, 1, 0.3] }}
                                                                                    transition={{ repeat: Infinity, duration: 1 }}
                                                                                    className="text-[10px] font-black text-primary uppercase tracking-widest"
                                                                                >
                                                                                    Calibrating fit…
                                                                                </motion.div>
                                                                            )}
                                                                        </div>
                                                                        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-600 tracking-widest">
                                                                            <Activity className="h-3.5 w-3.5" />
                                                                            REAL-TIME FEED ACTIVE
                                                                        </div>
                                                                    </div>

                                                                    {/* AI Synthesis Feedback */}
                                                                    {aiResponse && (
                                                                        <motion.div
                                                                            initial={{ opacity: 0, y: 10 }}
                                                                            animate={{ opacity: 1, y: 0 }}
                                                                            className="flex flex-col gap-4"
                                                                        >
                                                                            <div className="p-6 rounded-2xl glass border border-primary/20 bg-primary/5 shadow-inner">
                                                                                <div className="flex items-center gap-2 mb-3">
                                                                                    <Sparkles className="h-4 w-4 text-primary" />
                                                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary">AI Concierge Synthesis</span>
                                                                                </div>
                                                                                <p className="text-sm text-foreground/90 leading-relaxed italic">
                                                                                    {aiResponse}
                                                                                </p>
                                                                            </div>
                                                                            {/* Reasoning Trace is now permanently in the left panel */}
                                                                        </motion.div>
                                                                    )}

                                                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                                        {mappedResults.map((asset, i) => (
                                                                            <motion.div
                                                                                key={asset.id}
                                                                                initial={{ opacity: 0, y: 20 }}
                                                                                animate={{ opacity: 1, y: 0 }}
                                                                                transition={{ delay: i * 0.1 }}
                                                                                className="group relative flex flex-col rounded-2xl p-6 border border-border hover:border-primary/30 bg-muted/5 hover:bg-background transition-[border-color,background-color,box-shadow,transform] duration-300 shadow-sm hover:shadow-xl overflow-hidden"
                                                                            >
                                                                                {/* Asset Background Detail */}
                                                                                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                                                                                    <Target className="h-24 w-24" />
                                                                                </div>

                                                                                <div className="flex items-start justify-between mb-6 relative z-10">
                                                                                    <div className="flex items-center gap-4">
                                                                                        <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10 group-hover:bg-primary group-hover:text-white transition-[background-color,color] duration-500">
                                                                                            <Search className="h-5 w-5" aria-hidden="true" />
                                                                                        </div>
                                                                                        <div>
                                                                                            <h4 className="text-sm font-bold text-foreground tracking-tight">{asset.name}</h4>
                                                                                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{asset.type} • {asset.region}</p>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 border border-emerald-500/20 font-black text-xs tabular-nums">
                                                                                        {asset.fit}%
                                                                                    </div>
                                                                                </div>

                                                                                <p className="text-[13px] text-muted-foreground/80 leading-relaxed mb-6 font-medium line-clamp-2 relative z-10">
                                                                                    {asset.description}
                                                                                </p>

                                                                                <PharmaScorecard quality={asset.pharmaQuality} />

                                                                                <div className="flex items-center gap-2 pt-4 border-t border-border mt-auto relative z-10 w-full">
                                                                                    <button
                                                                                        onClick={() => handleAnalystHandoff(asset.name)}
                                                                                        disabled={agentState !== "IDLE"}
                                                                                        className="flex-1 inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-[transform,background-color,color] duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-3 text-xs gap-1.5 bg-primary text-white shadow-sm hover:scale-[1.03] active:scale-95"
                                                                                    >
                                                                                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                                                                        {agentState === "VALIDATING_ANALYST" && selectedAsset === asset.name ? "Validating…" : "Ask Agent"}
                                                                                    </button>
                                                                                    <button
                                                                                        onClick={() => handleBrokerHandoff(asset.name)}
                                                                                        disabled={agentState !== "IDLE"}
                                                                                        className={cn(
                                                                                            "flex-1 inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-3 text-xs gap-1.5 transition-all",
                                                                                            asset.hasAccess
                                                                                                ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                                                                                                : "bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20"
                                                                                        )}
                                                                                    >
                                                                                        {agentState === "VALIDATING_BROKER" && selectedAsset === asset.name
                                                                                            ? "Scanning…"
                                                                                            : asset.hasAccess ? (
                                                                                                <>
                                                                                                    <ExternalLink className="h-3.5 w-3.5" />
                                                                                                    Open Asset
                                                                                                </>
                                                                                            ) : (
                                                                                                <>
                                                                                                    <Key className="h-3.5 w-3.5" />
                                                                                                    Request Access
                                                                                                </>
                                                                                            )}
                                                                                    </button>
                                                                                </div>
                                                                            </motion.div>
                                                                        ))}
                                                                    </div>
                                                                </motion.div>
                                                            )}

                                                            {view === "preview" && (
                                                                <motion.div
                                                                    key="preview-view"
                                                                    initial={{ opacity: 0, x: 20 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    exit={{ opacity: 0, x: -20 }}
                                                                    className="h-full flex flex-col min-h-0"
                                                                >
                                                                    <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                                                                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => setView("results")}>Matches</span>
                                                                        <ArrowRight className="h-3 w-3" />
                                                                        <span className="text-foreground">Analyst Sandbox</span>
                                                                    </div>
                                                                    <PreviewPlayground
                                                                        assetName={selectedAsset || ""}
                                                                        onBack={() => setView("results")}
                                                                        onStartNegotiation={() => setView("negotiate")}
                                                                    />
                                                                </motion.div>
                                                            )}

                                                            {view === "negotiate" && (
                                                                <motion.div
                                                                    key="negotiate-view"
                                                                    initial={{ opacity: 0, x: 20 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    exit={{ opacity: 0, x: -20 }}
                                                                    className="h-full flex flex-col min-h-0"
                                                                >
                                                                    <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                                                                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => setView("results")}>Matches</span>
                                                                        <ArrowRight className="h-3 w-3" />
                                                                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => setView("preview")}>Sandbox</span>
                                                                        <ArrowRight className="h-3 w-3" />
                                                                        <span className="text-foreground">Policy Analysis</span>
                                                                    </div>
                                                                    <NegotiationWorkspace
                                                                        assetName={selectedAsset || ""}
                                                                        onBack={() => setView("preview")}
                                                                    />
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
