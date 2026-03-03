"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Sparkles,
    Send,
    Target,
    Zap,
    ArrowRight,
    Search,
    Cpu,
    X,
    Activity,
    ShieldCheck,
    Key,
    ExternalLink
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

// Fit Calculator (Mock logic based on performance scores for demonstration)
const calculateFit = (model: any) => {
    if (!model.scores) return 85;
    return Math.round((model.scores.reasoning * 0.4) + (model.scores.extraction * 0.4) + (model.scores.speed * 0.2));
}

// Reusable inline agent status indicator
const AgentIndicator = ({ name, label, active, color = "primary" }: { name: string; label: string; active: boolean; color?: "primary" | "emerald" }) => (
    <div className="flex items-center gap-3">
        <div className={cn("h-1.5 w-1.5 rounded-full", active ? `bg-${color} animate-pulse` : "bg-muted-foreground/30")} />
        <div className="flex flex-col leading-none">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight leading-none">{name}</span>
            <span className={cn("text-[9px] font-semibold uppercase tracking-tighter", active ? `text-${color}` : "text-muted-foreground/40")}>{label}</span>
        </div>
    </div>
)

const QualityDimension = ({ label, score }: { label: string; score: number }) => (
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

const AIModelCard = ({ model, index, onDeploy }: { model: any, index: number, onDeploy: (model: any) => void }) => {
    const fit = calculateFit(model);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative flex flex-col rounded-2xl p-6 border border-border hover:border-primary/30 bg-muted/5 hover:bg-background transition-[border-color,background-color,box-shadow,transform] duration-300 shadow-sm hover:shadow-xl overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                <Target className="h-24 w-24" />
            </div>

            <div className="flex items-start justify-between mb-6 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10 group-hover:bg-primary group-hover:text-white transition-[background-color,color] duration-500">
                        <Cpu className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-foreground tracking-tight">{model.name}</h4>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{model.provider} • {model.type}</p>
                    </div>
                </div>
                <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 border border-emerald-500/20 font-black text-xs tabular-nums">
                    {fit}%
                </div>
            </div>

            <p className="text-[13px] text-muted-foreground/80 leading-relaxed mb-6 font-medium line-clamp-2 relative z-10">
                Optimized for {model.objectives?.join(', ').toLowerCase() || 'general'} objective matching. Delivers high performance with a {model.contextWindow / 1000}k context window.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-4 relative z-10">
                <div className="p-3 rounded-xl bg-muted/30 border border-border/50 text-center">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 block mb-1">Context</span>
                    <span className="text-sm font-black text-foreground">{model.contextWindow / 1000}k</span>
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/50 text-center">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 block mb-1">Cost / 1k</span>
                    <span className="text-sm font-black text-foreground">${model.costPer1k.toFixed(3)}</span>
                </div>
            </div>

            {model.scores && (
                <div className="mt-2 mb-6 p-3 rounded-xl bg-muted/20 border border-border/50 flex flex-col gap-3 relative z-10">
                    <div className="flex items-center gap-2 mb-1">
                        <ShieldCheck className="h-3 w-3 text-primary" />
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-primary">Performance Profile</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                        <QualityDimension label="Reasoning" score={model.scores.reasoning} />
                        <QualityDimension label="Extraction" score={model.scores.extraction} />
                        <QualityDimension label="Speed" score={model.scores.speed} />
                        <QualityDimension label="Safety" score={model.guardrails?.clinicalSafety || 95} />
                    </div>
                </div>
            )}

            <div className="flex items-center gap-2 mt-auto relative z-10 w-full pt-4 border-t border-border focus:outline-none">
                <button
                    onClick={() => onDeploy(model)}
                    className="flex-1 inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-[transform,background-color,color] duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-3 text-xs gap-1.5 bg-primary text-white shadow-sm hover:scale-[1.03] active:scale-95"
                >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Developer Blueprint
                </button>
            </div>
        </motion.div>
    )
}

export function ModelConcierge({ isOpen, onClose, onModelsFound }: ModelConciergeProps) {
    const [step, setStep] = useState<ConciergeStep>("INTENT")
    const [intent, setIntent] = useState("")
    const [aiResponse, setAiResponse] = useState("")
    const [reasoning, setReasoning] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [recommendedModels, setRecommendedModels] = useState<any[]>([])
    const [view, setView] = useState<"results" | "blueprint">("results")
    const [selectedModel, setSelectedModel] = useState<any>(null)

    if (!isOpen) return null;

    const handleIntentSubmit = async () => {
        if (!intent.trim()) return

        setStep("SYNTHESIS")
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

            // Sort by fit (mocked correlation for now)
            const sortedData = [...data].sort((a, b) => calculateFit(b) - calculateFit(a));
            setRecommendedModels(sortedData)

            // Next semantic agent status
            setReasoning([reasoningSteps[0], reasoningSteps[1]])

            setTimeout(() => {
                setReasoning(reasoningSteps)
            }, 300)

            setTimeout(() => {
                setAiResponse(`Strategic synthesis complete. Based on your objective, I've identified **${sortedData[0]?.name}** as the optimal primary engine, with ${sortedData.length > 1 ? `**${sortedData[1]?.name}** as a high-performance alternative.` : 'no secondary matches meeting the threshold.'}`);
                onModelsFound(sortedData)
                setView("results")
                setStep("ANALYSIS")
                setIsLoading(false)
            }, 600)

        } catch (error) {
            console.error("Concierge failed:", error)
            setIsLoading(false)
            setStep("INTENT")
            setView("results")
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-8">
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
                        className="relative w-full max-w-4xl h-[85vh] bg-background border border-border rounded-2xl shadow-2xl overflow-hidden flex mx-auto"
                    >
                        {/* Main Content Area */}
                        <div className="flex-1 flex flex-col relative overflow-hidden bg-background shadow-xl shadow-black/5">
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
                                            className="flex flex-col gap-10 w-full"
                                        >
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
                                                                    <span>Ranked Models</span>
                                                                    <ArrowRight className="h-3 w-3" />
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-600 tracking-widest">
                                                                <Activity className="h-3.5 w-3.5" />
                                                                REAL-TIME RANKING
                                                            </div>
                                                        </div>

                                                        {/* AI Synthesis */}
                                                        {aiResponse && (
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 10 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                className="p-5 rounded-2xl glass border border-primary/20 bg-primary/5 shadow-inner"
                                                            >
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <Sparkles className="h-4 w-4 text-primary" />
                                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary">AI Concierge Synthesis</span>
                                                                </div>
                                                                <div className="flex items-start justify-between">
                                                                    <p className="text-sm text-foreground/90 leading-relaxed italic pr-4">
                                                                        {aiResponse}
                                                                    </p>
                                                                    <button
                                                                        onClick={() => setStep("INTENT")}
                                                                        className="text-[10px] shrink-0 font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"
                                                                    >
                                                                        <ArrowRight className="h-3 w-3 rotate-180" />
                                                                        Adjust
                                                                    </button>
                                                                </div>
                                                            </motion.div>
                                                        )}

                                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                            {recommendedModels.map((model, i) => (
                                                                <AIModelCard
                                                                    key={model.id}
                                                                    model={model}
                                                                    index={i}
                                                                    onDeploy={(selected) => {
                                                                        setSelectedModel(selected)
                                                                        setView("blueprint")
                                                                    }}
                                                                />
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}

                                                {view === "blueprint" && selectedModel && (
                                                    <motion.div
                                                        key="blueprint-view"
                                                        initial={{ opacity: 0, x: 20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: -20 }}
                                                        className="h-full flex flex-col min-h-0 space-y-8"
                                                    >
                                                        <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                                                            <button type="button" className="hover:text-primary transition-colors" onClick={() => setView("results")}>Ranked Models</button>
                                                            <ArrowRight className="h-3 w-3" />
                                                            <span className="text-foreground">Developer Blueprint</span>
                                                        </div>

                                                        <div className="flex items-center gap-4 px-2">
                                                            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                                                                <Cpu className="h-6 w-6 text-emerald-500" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-2xl font-black tracking-tight text-foreground">Developer Blueprint</h3>
                                                                <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-[0.2em]">Ready for Integration with {selectedModel.name}</p>
                                                            </div>
                                                        </div>

                                                        <div className="rounded-2xl bg-muted/20 border border-border overflow-hidden">
                                                            <div className="px-8 py-4 bg-muted/40 border-b border-border flex items-center justify-between">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="h-2 w-2 rounded-full bg-red-500" />
                                                                    <div className="h-2 w-2 rounded-full bg-amber-500" />
                                                                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                                                    <span className="ml-4 text-[11px] font-mono text-muted-foreground/40">{selectedModel.id}_deployment.ts</span>
                                                                </div>
                                                                <Button size="sm" variant="ghost" className="text-[10px] font-bold uppercase tracking-widest text-primary">Copy Snippet</Button>
                                                            </div>
                                                            <div className="p-10 font-mono text-sm leading-relaxed text-muted-foreground">
                                                                <pre className="whitespace-pre-wrap">
                                                                    {`import { HelixAgent } from '@helix/sdk';\n\n// Initialize optimal model as recommended by Concierge\nconst agent = new HelixAgent({\n  modelId: "${selectedModel.id}",\n  objective: "${intent}",\n  guardrails: true,\n  auditTrace: true\n});\n\nconst stream = await agent.execute({\n  prompt: "Synthesize target trial data...",\n  format: "clinical_sdtm"\n});`}
                                                                </pre>
                                                            </div>
                                                        </div>

                                                        <div className="flex justify-center gap-4 pt-4">
                                                            <Button onClick={onClose} className="rounded-2xl px-12 py-7 h-auto text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-transform bg-primary text-primary-foreground">
                                                                Deploy to Workspace
                                                            </Button>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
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
