"use client"

import { useState, useCallback, memo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Sparkles,
    Send,
    Target,
    Zap,
    ArrowRight,
    ShieldCheck,
    Activity,
    Search,
    BrainCircuit,
    ChevronRight,
    MessageSquare,
    Cpu,
    X
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"
import { ReasoningTrace } from "@/components/domain/semantic/ReasoningTrace"

interface ModelConciergeProps {
    isOpen: boolean;
    onClose: () => void;
    onModelsFound: (models: any[]) => void;
}

type ConciergeStep = "INTENT" | "SYNTHESIS" | "ANALYSIS" | "BLUEPRINT"
type AgentState = "CURATING" | "EVALUATING" | "GUARDING" | "IDLE"

const PerformanceBar = ({ label, score, color = "bg-primary" }: { label: string, score: number, color?: string }) => (
    <div className="space-y-1.5 flex-1">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
            <span>{label}</span>
            <span className="text-foreground/80">{score}%</span>
        </div>
        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                className={cn("h-full rounded-full", color)}
            />
        </div>
    </div>
)

const ComparisonRow = ({ label, values }: { label: string, values: any[] }) => (
    <div className="grid grid-cols-3 gap-4 py-3 border-b border-border/50 items-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{label}</span>
        {values.map((v, i) => (
            <span key={i} className="text-[11px] font-bold text-foreground/80 text-center">
                {typeof v === 'number' && label !== 'Cost' ? `${v}%` : label === 'Cost' ? `$${v.toFixed(4)}` : v}
            </span>
        ))}
    </div>
)

export function ModelConcierge({ isOpen, onClose, onModelsFound }: ModelConciergeProps) {
    const [step, setStep] = useState<ConciergeStep>("INTENT")
    const [agentState, setAgentState] = useState<AgentState>("IDLE")
    const [intent, setIntent] = useState("")
    const [aiResponse, setAiResponse] = useState("")
    const [reasoning, setReasoning] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [recommendedModels, setRecommendedModels] = useState<any[]>([])
    const [comparisonData, setComparisonData] = useState<any[]>([])

    if (!isOpen) return null;

    const handleIntentSubmit = async () => {
        if (!intent.trim()) return

        setStep("SYNTHESIS")
        setAgentState("CURATING")
        setIsLoading(true)

        try {
            console.log("[CONCIERGE] Dispatching recommendation action...");
            const reasoningSteps = [
                { id: "1", agent: "Market Curator", status: "Scanning Registry for Life Sciences Alignment...", duration: "120ms" },
                { id: "2", agent: "Performance Evaluator", status: "Ranking Benchmarks by Reasoning Density...", duration: "150ms" },
                { id: "3", agent: "Policy Guardian", status: "Verifying HIPAA/GDPR Compliance Shields...", duration: "190ms" }
            ]
            setReasoning([reasoningSteps[0]])

            // Dispatch Recommendation
            const data = await dispatchSemanticAction('RecommendModelByObjective', { intent });
            setRecommendedModels(data)

            // Next semantic agent status
            setReasoning([reasoningSteps[0], reasoningSteps[1]])
            setAgentState("EVALUATING")

            // Dispatch Comparison for top 2
            const topIds = data.slice(0, 2).map((m: any) => m.id);
            const comparison = await dispatchSemanticAction('CompareModelsByPerformance', { modelIds: topIds });
            setComparisonData(comparison)

            setReasoning(reasoningSteps)
            setAgentState("GUARDING")

            setTimeout(() => {
                const modelNames = data.map((m: any) => m.name).join(", ");
                setAiResponse(`Strategic synthesis complete. Based on your objective, I've identified **${data[0]?.name}** as the optimal primary engine, with ${data.length > 1 ? `**${data[1]?.name}** as a high-performance alternative.` : 'no secondary matches meeting the threshold.'}`);
                onModelsFound(data)
                setStep("ANALYSIS")
                setIsLoading(false)
            }, 600)

        } catch (error) {
            console.error("Concierge failed:", error)
            setIsLoading(false)
            setStep("INTENT")
            setAgentState("IDLE")
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-6xl h-[85vh] bg-background border border-border rounded-2xl shadow-2xl overflow-hidden flex"
                    >
                        {/* Left Panel - Persistent Context & Trace */}
                        <div className="w-[280px] border-r border-border bg-slate-950/5 p-6 flex flex-col h-full shrink-0 z-20 hidden md:flex">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-lg shadow-primary/20 flex shrink-0">
                                    <BrainCircuit className="h-4 w-4" />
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
                                    <div className={cn("h-1.5 w-1.5 rounded-full", agentState === "CURATING" ? "bg-primary animate-pulse" : "bg-muted-foreground/30")} />
                                    <div className="flex flex-col leading-none">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">Curator</span>
                                        <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", agentState === "CURATING" ? "text-primary" : "text-muted-foreground/40")}>{agentState === "CURATING" ? "Active" : "Id. Catalog"}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-1.5 w-1.5 rounded-full", agentState === "EVALUATING" ? "bg-primary animate-pulse" : "bg-muted-foreground/30")} />
                                    <div className="flex flex-col leading-none">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">Evaluator</span>
                                        <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", agentState === "EVALUATING" ? "text-primary" : "text-muted-foreground/40")}>{agentState === "EVALUATING" ? "Active" : "Wait"}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-1.5 w-1.5 rounded-full", agentState === "GUARDING" ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/30")} />
                                    <div className="flex flex-col leading-none">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">Guardian</span>
                                        <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", agentState === "GUARDING" ? "text-emerald-500" : "text-slate-700")}>{agentState === "GUARDING" ? "Shielded" : "Standby"}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content Area */}
                        <div className="flex-1 flex flex-col relative overflow-hidden bg-background border-l border-border/50 rounded-tl-2xl rounded-bl-2xl shadow-xl shadow-black/5">
                            {/* Modal Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20 z-10">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-lg shadow-primary/20 flex">
                                        <Zap className="h-4 w-4 fill-white" />
                                    </div>
                                    <div className="flex flex-col items-start leading-tight">
                                        <span className="text-[9px] font-bold uppercase tracking-widest opacity-80 text-muted-foreground">Concierge</span>
                                        <h2 className="text-xs font-bold tracking-tight text-foreground">Model Context Support</h2>
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest leading-none">Autonomous System Active</span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="rounded-full p-2 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-10 no-scrollbar">
                                <AnimatePresence mode="wait">
                                    {step === "INTENT" && (
                                        <motion.div
                                            key="intent"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="space-y-10 max-w-3xl mx-auto py-10"
                                        >
                                            <div className="space-y-8">
                                                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary">
                                                    <Sparkles className="h-3.5 w-3.5" />
                                                    <span className="text-[10px] font-black uppercase tracking-[0.1em]">Strategic Discovery</span>
                                                </div>

                                                <h2 className="text-4xl font-heading font-black tracking-tight leading-[1.1] text-foreground">
                                                    What&apos;s the <span className="text-primary italic">business or research objective</span> you have in mind?
                                                </h2>

                                                <p className="text-[14px] text-muted-foreground font-medium max-w-2xl">
                                                    Describe your objectives in natural language. Concierge agent will help find the right model(s) in registry for reuse or expansion as appropriate.
                                                </p>

                                                <div className="relative group">
                                                    <textarea
                                                        data-testid="concierge-input"
                                                        value={intent}
                                                        onChange={(e) => setIntent(e.target.value)}
                                                        placeholder="e.g. I need a model for high-precision genomics extraction with low latency..."
                                                        className="w-full h-48 bg-muted/30 border border-border rounded-2xl p-8 text-xl font-medium resize-none focus:outline-none focus:border-primary/50 transition-all placeholder:text-muted-foreground/30 text-foreground shadow-sm"
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                                e.preventDefault()
                                                                handleIntentSubmit()
                                                            }
                                                        }}
                                                    />
                                                    <button
                                                        data-testid="submit-intent"
                                                        onClick={handleIntentSubmit}
                                                        disabled={!intent.trim() || isLoading}
                                                        className="absolute bottom-6 right-6 h-16 w-16 bg-primary text-white rounded-2xl shadow-xl shadow-primary/20 flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-50"
                                                    >
                                                        <Send className="h-6 w-6" />
                                                    </button>
                                                </div>

                                                <div className="space-y-3">
                                                    <span className="text-[11px] font-black text-muted-foreground/40 uppercase tracking-widest pl-2">Strategy Templates:</span>
                                                    <div className="flex flex-wrap gap-3">
                                                        {["Genomics Sequence Design", "Clinical Trial Protocol Simulation", "High-Throughput Molecule Extraction"].map(preset => (
                                                            <button
                                                                key={preset}
                                                                onClick={() => setIntent(preset)}
                                                                className="px-6 py-3 rounded-2xl border border-border hover:border-primary/40 hover:bg-primary/5 text-xs font-bold text-muted-foreground transition-all active:scale-95"
                                                            >
                                                                {preset}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === "SYNTHESIS" && (
                                        <motion.div
                                            key="synthesis"
                                            initial={{ opacity: 0, scale: 0.98 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="space-y-8 max-w-2xl mx-auto py-20"
                                        >
                                            <div className="flex flex-col items-center text-center space-y-6">
                                                <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center relative">
                                                    <Activity className="h-10 w-10 text-primary animate-pulse" />
                                                    <div className="absolute inset-0 border-2 border-primary/20 rounded-3xl animate-ping" />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-black tracking-tight text-foreground mb-2">Agentic Orchestration</h3>
                                                    <p className="text-[11px] text-muted-foreground/60 font-bold uppercase tracking-[0.2em] px-10">Cross-referencing Objectives with Global Helix Benchmarks</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-center mt-10 space-y-4">
                                                <div className="px-6 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
                                                    <ShieldCheck className="h-4 w-4" />
                                                    Live Reasoning Active
                                                </div>

                                                {/* Show reasoning dynamically during synthesis wait screen */}
                                                {reasoning.length > 0 && (
                                                    <div className="w-full max-w-md mx-auto scale-110">
                                                        <ReasoningTrace
                                                            agentResults={reasoning.reduce((acc, step) => {
                                                                acc[step.id] = { agent: step.agent, output: step.status };
                                                                return acc;
                                                            }, {} as any)}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === "ANALYSIS" && (
                                        <motion.div
                                            key="analysis"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="space-y-10"
                                        >
                                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                                {/* Left: Summary and Primary Pick */}
                                                <div className="lg:col-span-12 space-y-8">
                                                    <div className="p-8 rounded-2xl border border-primary/20 bg-primary/5 shadow-inner relative overflow-hidden">
                                                        <div className="absolute top-0 right-0 p-10 opacity-[0.03]">
                                                            <Target className="h-32 w-32" />
                                                        </div>
                                                        <div className="flex items-start gap-8 z-10 relative">
                                                            <div className="h-16 w-16 rounded-xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/30">
                                                                <Zap className="h-8 w-8 text-white fill-white" />
                                                            </div>
                                                            <div className="flex-1 space-y-6">
                                                                <div className="flex items-center justify-between">
                                                                    <span data-testid="synthesis-complete" className="text-xs font-black uppercase tracking-[0.2em] text-primary">Strategic Decision Engine</span>
                                                                    <button
                                                                        onClick={() => setStep("INTENT")}
                                                                        className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"
                                                                    >
                                                                        <ArrowRight className="h-3 w-3 rotate-180" />
                                                                        Adjust Objective
                                                                    </button>
                                                                </div>
                                                                <p className="text-lg font-semibold leading-relaxed text-foreground/90">
                                                                    {aiResponse}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Column 1: Performance Scorecard */}
                                                <div className="lg:col-span-5 space-y-6">
                                                    <div className="p-8 rounded-[2.5rem] bg-slate-900 border border-slate-800 space-y-8">
                                                        <div className="flex items-center gap-3">
                                                            <Activity className="h-5 w-5 text-primary" />
                                                            <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-white">Model Performance Profile</h4>
                                                        </div>

                                                        <div className="space-y-6">
                                                            <PerformanceBar label="Logic Density" score={recommendedModels[0]?.scores?.reasoning || 0} />
                                                            <PerformanceBar label="Extraction Accuracy" score={recommendedModels[0]?.scores?.extraction || 0} color="bg-emerald-500" />
                                                            <PerformanceBar label="Latency Index" score={recommendedModels[0]?.scores?.speed || 0} color="bg-amber-500" />
                                                            <PerformanceBar label="Clinical Safety" score={recommendedModels[0]?.guardrails?.clinicalSafety || 0} color="bg-cyan-500" />
                                                        </div>

                                                        <div className="pt-6 border-t border-slate-800 grid grid-cols-2 gap-4">
                                                            <div className="space-y-1">
                                                                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Pricing</span>
                                                                <p className="text-lg font-black text-white">${recommendedModels[0]?.costPer1k}/1k</p>
                                                            </div>
                                                            <div className="space-y-1">
                                                                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Context</span>
                                                                <p className="text-lg font-black text-white">{recommendedModels[0]?.contextWindow.toLocaleString()}k</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Column 2: Comparative Benchmarking */}
                                                <div className="lg:col-span-7 space-y-6">
                                                    <div className="p-8 rounded-2xl bg-muted/20 border border-border/50 flex flex-col h-full">
                                                        <div className="flex items-center justify-between mb-8">
                                                            <div className="flex items-center gap-3">
                                                                <Search className="h-5 w-5 text-primary" />
                                                                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground">Comparative Analysis</h4>
                                                            </div>
                                                            <ShieldCheck className="h-5 w-5 text-emerald-500" />
                                                        </div>

                                                        <div className="flex-1 space-y-1">
                                                            <div className="grid grid-cols-3 gap-4 pb-4 border-b border-border">
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/30">Metric</span>
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary text-center">Primary</span>
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-center">Alt Case</span>
                                                            </div>
                                                            {comparisonData.length > 0 && (
                                                                <>
                                                                    <ComparisonRow label="Reasoning" values={comparisonData.map(c => c.reasoning)} />
                                                                    <ComparisonRow label="Extraction" values={comparisonData.map(c => c.extraction)} />
                                                                    <ComparisonRow label="Speed" values={comparisonData.map(c => c.speed)} />
                                                                    <ComparisonRow label="Cost" values={comparisonData.map(c => c.cost)} />
                                                                    <ComparisonRow label="Safety" values={comparisonData.map(c => c.safety)} />
                                                                </>
                                                            )}
                                                        </div>

                                                        <div className="mt-8">
                                                            <Button
                                                                onClick={() => setStep("BLUEPRINT")}
                                                                variant="secondary"
                                                                className="w-full rounded-xl py-6 h-auto text-[11px] font-black uppercase tracking-[0.2em] bg-muted hover:bg-muted/80 text-foreground border-none group"
                                                            >
                                                                Generate Implementation Blueprint
                                                                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === "BLUEPRINT" && (
                                        <motion.div
                                            key="blueprint"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="space-y-10 py-10"
                                        >
                                            <div className="flex items-center justify-between px-2">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                                                        <Cpu className="h-6 w-6 text-emerald-500" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-2xl font-black tracking-tight text-foreground">Developer Blueprint</h3>
                                                        <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-[0.2em]">Ready for Integration with {recommendedModels[0]?.name}</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => setStep("ANALYSIS")}
                                                    className="text-[11px] font-bold text-muted-foreground hover:text-foreground uppercase tracking-widest transition-colors"
                                                >
                                                    ← Back to Benchmarks
                                                </button>
                                            </div>

                                            <div className="rounded-2xl bg-muted/20 border border-border overflow-hidden">
                                                <div className="px-8 py-4 bg-muted/40 border-b border-border flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                                                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                                        <span className="ml-4 text-[11px] font-mono text-muted-foreground/40">{recommendedModels[0]?.id}_deployment.ts</span>
                                                    </div>
                                                    <Button size="sm" variant="ghost" className="text-[10px] font-bold uppercase tracking-widest text-primary">Copy Snippet</Button>
                                                </div>
                                                <div className="p-10 font-mono text-sm leading-relaxed text-muted-foreground">
                                                    <pre className="whitespace-pre-wrap">
                                                        {`import { HelixAgent } from '@helix/sdk';\n\n// Initialize optimal model as recommended by Concierge\nconst agent = new HelixAgent({\n  modelId: "${recommendedModels[0]?.id}",\n  objective: "${intent}",\n  guardrails: true,\n  auditTrace: true\n});\n\nconst stream = await agent.execute({\n  prompt: "Synthesize target trial data...",\n  format: "clinical_sdtm"\n});`}
                                                    </pre>
                                                </div>
                                            </div>

                                            <div className="flex justify-center gap-4">
                                                <Button onClick={onClose} className="rounded-2xl px-12 py-7 h-auto text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20">
                                                    Deploy to Workspace
                                                </Button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
