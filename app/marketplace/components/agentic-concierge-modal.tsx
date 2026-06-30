"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "framer-motion"
import {
    X,
    Sparkles,
    ArrowRight,
    Activity,
    Plus,
    Bot,
    ShieldCheck
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { IntentCanvas } from "@/app/agentic-marketplace/components/intent-canvas"
import { marketplaceConciergeAction } from "@/lib/actions/marketplace-actions"
import { ReasoningTrace } from "@/components/features/semantic/ReasoningTrace"
import { AssetCard } from "./asset-card"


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

type ConciergeStep = "INTENT" | "ANALYSIS" | "EXPLORATION"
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

const createConciergeThreadId = () => `market-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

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

// Reusable inline agent status indicator
const AgentIndicator = ({ name, label, active, color = "amber" }: { name: string; label: string; active: boolean; color?: "amber" | "emerald" }) => (
    <div className="flex items-center gap-3" aria-live="polite">
        <div className={cn("h-1.5 w-1.5 rounded-full", active ? `bg-${color}-500 animate-pulse` : "bg-muted-foreground/30")} />
        <div className="flex flex-col leading-none">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">{name}</span>
            <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", active ? `text-${color}-500` : "text-muted-foreground/40")}>{label}</span>
        </div>
    </div>
)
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
    const conciergeThreadIdRef = useRef(createConciergeThreadId())
    const sessionVersionRef = useRef(0)
    const activeRequestIdRef = useRef(0)
    const modalRef = useRef<HTMLDivElement>(null)
    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

    const resetSession = useCallback(() => {
        timersRef.current.forEach(clearTimeout)
        timersRef.current = []
        sessionVersionRef.current += 1
        activeRequestIdRef.current += 1
        conciergeThreadIdRef.current = createConciergeThreadId()
    }, [])

    // Handle external asset triggering (Deep Linking)
    useEffect(() => {
        if (isOpen && asset) {
            resetSession()

            const contextualIntent = `Contextual Handoff: ${asset.title || asset.name || 'Selected Asset'}`

            setIntent(contextualIntent)
            setStep("ANALYSIS")
            setView("results")
            setAgentState("IDLE")
            setRequirements([])
            setNewRequirement("")
            setSelectedAsset(null)
            setAiResponse("")
            setSemanticState(null)
            setIsLoading(false)
            setReasoning([])

            setMappedResults([
                {
                    id: asset.id,
                    name: asset.title || asset.name || "Target Asset",
                    type: asset.type || "Contextual Match",
                    description: asset.description || "Analysis in progress...",
                    tags: asset.tags || ["contextual", "pre-verified"],
                    region: asset.region || "Global",
                    fit: 95,
                    quality: "Pre-verified Context",
                    policyStatus: "Open Access",
                    hasAccess: true,
                    pharmaQuality: asset.pharmaQuality || {
                        volume: 90,
                        reliability: 95,
                        usability: 85,
                        compliance: 100
                    }
                }
            ])
        } else if (isOpen && !asset) {
            // Reset for a genuinely fresh session instead of reusing prior constraints/thread state.
            resetSession()

            setStep("INTENT")
            setView("results")
            setIntent("")
            setRequirements([])
            setNewRequirement("")
            setSelectedAsset(null)
            setMappedResults([])
            setAiResponse("")
            setSemanticState(null)
            setIsLoading(false)
            setReasoning([])
            setAgentState("IDLE")
        }
    }, [asset, isOpen, resetSession])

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

        // Clear any pending timers from previous calls
        timersRef.current.forEach(clearTimeout)
        timersRef.current = []

        const requestId = activeRequestIdRef.current + 1
        activeRequestIdRef.current = requestId
        const sessionVersion = sessionVersionRef.current
        const threadId = conciergeThreadIdRef.current

        const isStaleRequest = () => (
            activeRequestIdRef.current !== requestId ||
            sessionVersionRef.current !== sessionVersion ||
            conciergeThreadIdRef.current !== threadId
        )

        setIsLoading(true)
        setAgentState("CURATING")
        setStep("ANALYSIS")
        setView("results")
        setAiResponse("")

        const reasoningSteps = [
            { id: "1", agent: "Market Curator", status: "Scanning Registry for Quality Alignment…", duration: "1ms" },
            { id: "2", agent: "Performance Evaluator", status: "Ranking Assets by Evidence Density…", duration: "1ms" },
            { id: "3", agent: "Policy Guardian", status: "Verifying Compliance & IP Constraints…", duration: "1ms" }
        ]
        setReasoning(reasoningSteps) // Instant populate all steps for speed

        const query = `${currentIntent}. Additional constraints: ${currentReqs.join(", ")}`
        setMappedResults(MOCK_ASSETS)

        // Show evaluating very briefly for UX pop
        setAgentState("EVALUATING")

        const releaseLoadingTimer = window.setTimeout(() => {
            if (isStaleRequest()) return

            setIsLoading(false)
            setAgentState("IDLE")
        }, 1200)

        // Run orchestration in the background — populate AI synthesis when done
        marketplaceConciergeAction(query, threadId).then((result: any) => {
            if (isStaleRequest()) return

            if (result.success) {
                setAiResponse(result.text || "")
                setSemanticState(result.state)

                // Map real graph assets to the UI if available
                if (result.state?.assets && result.state.assets.length > 0) {
                    const mappedAssets = result.state.assets.map((asset: any) => {
                        const score = result.state.scores?.[asset.id] || 0.85;
                        return {
                            id: asset.id,
                            name: asset.title || asset.name,
                            type: asset.type === 'EHR' ? 'Certified Data Product' : 'Data Asset',
                            description: asset.description,
                            tags: asset.tags || [asset.type?.toLowerCase() || 'data'],
                            region: asset.region || 'Global',
                            fit: Math.round(score * 100),
                            quality: `${(90 + Math.random() * 8).toFixed(1)}% Trust`,
                            policyStatus: asset.status === 'Available' ? 'Open Access' : 'Conditional',
                            hasAccess: asset.status === 'Licensed',
                            pharmaQuality: asset.pharmaQuality || {
                                volume: 80 + Math.random() * 20,
                                reliability: 85 + Math.random() * 15,
                                usability: 90 + Math.random() * 10,
                                compliance: 100
                            }
                        } as Asset;
                    });
                    setMappedResults(mappedAssets);
                }
            } else {
                setAiResponse("The concierge encountered a brief interruption. Results shown are from the local catalog.")
            }
        }).catch((err: any) => {
            if (isStaleRequest()) return

            console.warn("[CONCIERGE] Orchestrator call failed:", err)
            setAiResponse("The concierge encountered a brief interruption. Results shown are from the local catalog.")
        }).finally(() => {
            if (isStaleRequest()) return

            clearTimeout(releaseLoadingTimer)

            // Clear remaining timers to ensure IDLE is the final state
            timersRef.current.forEach(clearTimeout)
            timersRef.current = []
            setIsLoading(false)
            setAgentState("IDLE") // Instantly interactive
        })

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
        // No fake delay! Speedy UX.
        setView("preview")
        setStep("EXPLORATION")
        setAgentState("IDLE")
    }, [])

    const handleBrokerHandoff = useCallback((asset: string) => {
        setSelectedAsset(asset)
        setAgentState("VALIDATING_BROKER")
        // No fake delay! Speedy UX.
        setView("negotiate")
        setStep("EXPLORATION")
        setAgentState("IDLE")
    }, [])

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-8"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="concierge-panel-title"
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/30 backdrop-blur-md"
                    />

                    <motion.div
                        ref={modalRef}
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-6xl h-[85vh] bg-background border border-border rounded-lg shadow-2xl overflow-hidden flex"
                    >
                        {/* Left Panel - Persistent Context & Trace */}
                        <div className="w-[320px] border-r border-border bg-slate-950/5 p-6 flex flex-col h-full shrink-0 z-20 hidden md:flex">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shadow-lg shadow-amber-500/20 flex shrink-0">
                                    <Bot className="h-4 w-4" />
                                </div>
                                <div className="flex flex-col leading-tight">
                                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-80 text-muted-foreground">Marketplace</span>
                                    <h2 id="concierge-panel-title" className="text-sm font-black tracking-tight text-foreground">Concierge</h2>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto no-scrollbar pb-4 flex flex-col gap-6">
                                {step !== "INTENT" && (
                                    <div className="flex flex-col gap-6">
                                        <div className="p-4 rounded-lg bg-muted/30 border border-border flex flex-col gap-3">
                                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Business/Research Objective</h3>
                                            <p className="text-[12px] font-semibold text-foreground leading-relaxed">
                                                "{intent}"
                                            </p>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => { setStep("INTENT"); setAgentState("IDLE"); }}
                                                className="text-[10px] font-bold uppercase tracking-widest text-primary p-0 hover:bg-transparent h-auto justify-start flex-shrink-0"
                                            >
                                                ← Refine Original Statement
                                            </Button>
                                        </div>

                                        <div className="flex flex-col gap-4">
                                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Defined Requirements</h3>
                                            <div className="flex flex-col gap-2">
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
                                                <div className="flex items-center gap-2 mt-2">
                                                    <input
                                                        value={newRequirement}
                                                        onChange={(e) => setNewRequirement(e.target.value)}
                                                        onKeyDown={(e) => e.key === "Enter" && addRequirement()}
                                                        placeholder="Add requirement…"
                                                        className="flex-1 bg-muted/40 border border-border rounded-lg px-3 py-2 text-[11px] font-medium focus:outline-none focus:border-primary/50 transition-[border-color,background-color] placeholder:text-muted-foreground/30"
                                                    />
                                                    <button
                                                        disabled={!newRequirement.trim() || agentState === "EVALUATING"}
                                                        onClick={addRequirement}
                                                        aria-label="Add constraint"
                                                        className="h-8 w-8 bg-primary text-white rounded-lg flex items-center justify-center shadow-xl shadow-primary/20 disabled:opacity-50 hover:scale-105 active:scale-95 transition-all"
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="w-full h-px bg-border/50" />
                                    </div>
                                )}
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
                                <AgentIndicator
                                    name="Curator"
                                    label={agentState === "CURATING" ? "Thinking" : "Id. Catalog"}
                                    active={agentState === "CURATING"}
                                />
                                <AgentIndicator
                                    name="Analyst"
                                    label={agentState === "VALIDATING_ANALYST" ? "Validating" : "Wait"}
                                    active={agentState === "VALIDATING_ANALYST" || view === "preview"}
                                />
                                <AgentIndicator
                                    name="Broker"
                                    label={agentState === "VALIDATING_BROKER" ? "Scanning" : view === "negotiate" ? "Negot." : "Standby"}
                                    active={agentState === "VALIDATING_BROKER" || view === "negotiate"}
                                    color="emerald"
                                />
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
                                            {agentState === "GUARDING" && "Applying Data Policies…"}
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
                                                <div className="w-full">
                                                    {/* Results Panel */}
                                                    <div className="flex-1 flex flex-col gap-8 w-full">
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


                                                                    <div className="relative">
                                                                        {/* Verification Status Banner (Non-Blocking) */}
                                                                        <AnimatePresence>
                                                                            {agentState !== "IDLE" && (
                                                                                <motion.div
                                                                                    initial={{ height: 0, opacity: 0 }}
                                                                                    animate={{ height: "auto", opacity: 1 }}
                                                                                    exit={{ height: 0, opacity: 0 }}
                                                                                    className="mb-8 overflow-hidden"
                                                                                >
                                                                                    <div className="flex items-center gap-4 p-4 bg-primary/5 border border-primary/10 rounded-lg shadow-sm relative overflow-hidden group">
                                                                                        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent animate-shimmer" />
                                                                                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                                                                            <ShieldCheck className="h-5 w-5 animate-pulse" />
                                                                                        </div>
                                                                                        <div className="flex flex-col">
                                                                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/80">Active Verification</span>
                                                                                            <span className="text-[11px] font-bold text-primary uppercase mt-0.5 tracking-widest">
                                                                                                {agentState === "CURATING" && "Synthesizing Intent Context…"}
                                                                                                {agentState === "EVALUATING" && "Projecting ROI & Fit…"}
                                                                                                {agentState === "GUARDING" && "Running Policy Simulation…"}
                                                                                            </span>
                                                                                        </div>
                                                                                    </div>
                                                                                </motion.div>
                                                                            )}
                                                                        </AnimatePresence>

                                                                        <div className={cn(
                                                                            "grid grid-cols-1 lg:grid-cols-2 gap-6 transition-all duration-500",
                                                                            agentState !== "IDLE" ? "opacity-80 grayscale-[20%]" : "opacity-100 grayscale-0"
                                                                        )}>
                                                                            {mappedResults.map((asset, i) => (
                                                                                <AssetCard
                                                                                    key={asset.id}
                                                                                    asset={asset}
                                                                                    index={i}
                                                                                    agentState={agentState}
                                                                                    selectedAsset={selectedAsset}
                                                                                    onAnalystHandoff={handleAnalystHandoff}
                                                                                    onBrokerHandoff={handleBrokerHandoff}
                                                                                />
                                                                            ))}
                                                                        </div>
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
                                                                        <button type="button" className="hover:text-primary transition-colors" onClick={() => setView("results")}>Matches</button>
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
                                                                        <button type="button" className="hover:text-primary transition-colors" onClick={() => setView("results")}>Matches</button>
                                                                        <ArrowRight className="h-3 w-3" />
                                                                        <button type="button" className="hover:text-primary transition-colors" onClick={() => setView("preview")}>Sandbox</button>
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
