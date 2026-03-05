"use client"

import { useState, useEffect, useMemo } from "react"
import {
    Sparkles,
    Users,
    Pill,
    Target,
    Activity,
    Send,
    Plus,
    Database,
    BarChart3,
    FileText as FileTextIcon,
    Search,
    ShieldCheck,
    Loader2,
    AlertCircle,
    Rocket,
    Repeat,
    Layers,
    Binary,
    Cpu,
    Play,
    FileCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useChat } from "@/lib/hooks/use-chat"
import { StakeholderPortal, PicoCard, StudyCard } from "@/components/domain/evidence-center"
import { GapHub } from "@/components/domain/evidence-center/gap-hub"
import { CausalInferenceEngine } from "@/components/domain/evidence-center/causal-inference-engine"
import { TemplateGallery } from "@/components/domain/evidence-center/study-templates"
import { motion, AnimatePresence } from "framer-motion"
import { SYNTHETIC_DATASETS } from "@/lib/evidence-center/synthetic-data"
import { calculateTTest } from "@/lib/evidence-center/stats-library"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { StakeholderType } from "@/lib/evidence-center/types"
import { STAKEHOLDER_CONFIGS } from "@/lib/evidence-center/stakeholder-configs"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { PopulationStudyWorkflow } from "@/components/domain/evidence-center/population-study-workflow"
import { LogicTerminal } from "@/components/domain/evidence-center/logic-terminal"
import { generateAnalyticLogic, ReconciledLogicBundle } from "@/lib/evidence-center/logic-generator"
import { ReportingHub } from "@/components/domain/evidence-center/reporting-hub"
import { generateCSRDraft, CSRDraft } from "@/lib/agents/reporting-agent"

type TabId = "canvas" | "sandbox" | "templates" | "gaps" | "causal" | "reporting"
type WorkflowElement = "population" | "intervention" | "comparator" | "outcome"

export default function EvidenceCenterPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState<TabId>("canvas")
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null)
    const [isExecuting, setIsExecuting] = useState(false)
    const [queryResult, setQueryResult] = useState<{ count: number; avg: number } | null>(null)
    const [queryError, setQueryError] = useState<string | null>(null)
    const [activeWorkflowElement, setActiveWorkflowElement] = useState<WorkflowElement | null>(null)
    const [isLogicTerminalOpen, setIsLogicTerminalOpen] = useState(false)
    const [activeLogicBundle, setActiveLogicBundle] = useState<ReconciledLogicBundle | null>(null)
    const [csrDraft, setCsrDraft] = useState<CSRDraft | null>(null)

    // Stakeholder Mode State
    const [isFocusModalOpen, setIsFocusModalOpen] = useState(false)
    const [stakeholderMode, setStakeholderMode] = useState<StakeholderType>(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('helix_evidence_mode') as StakeholderType | null;
            if (stored && Object.prototype.hasOwnProperty.call(STAKEHOLDER_CONFIGS, stored)) {
                return stored
            }
        }
        return 'general'
    })

    const config = STAKEHOLDER_CONFIGS[stakeholderMode]

    const handleStakeholderSelect = (type: StakeholderType) => {
        setStakeholderMode(type)
        localStorage.setItem('helix_evidence_mode', type)
        setIsFocusModalOpen(false)
    }

    const initialGreeting = stakeholderMode === 'regulator'
        ? "Calibrated for Regulatory Evidence Mode. How can I help with your study today?"
        : stakeholderMode === 'payer'
            ? "Calibrated for Payer Evidence Mode. How can I help with your study today?"
            : stakeholderMode === 'hcp'
                ? "Calibrated for Medical Evidence Mode. How can I help with your study today?"
                : "General focus is active. I can help you frame study options across regulatory, payer, and HCP perspectives. Where do you want to start?";

    const { history, setHistory, input, setInput, send } = useChat([
        { role: "assistant", content: initialGreeting }
    ]);

    useEffect(() => {
        const greeting = stakeholderMode === 'regulator'
            ? "Calibrated for Regulatory Evidence Mode. How can I help with your study today?"
            : stakeholderMode === 'payer'
                ? "Calibrated for Payer Evidence Mode. How can I help with your study today?"
                : stakeholderMode === 'hcp'
                    ? "Calibrated for Medical Evidence Mode. How can I help with your study today?"
                    : "General focus is active. I can help you frame study options across regulatory, payer, and HCP perspectives. Where do you want to start?";

        setHistory([{ role: "assistant", content: greeting }]);
    }, [stakeholderMode, setHistory]);

    const handleSend = () => send(input)

    // Performance: Memoize statistical analysis to prevent redundant calculations
    const statsResult = useMemo(() => calculateTTest([12, 14, 15, 12, 13], [18, 20, 22, 19, 21]), []);

    const runSyntheaQuery = async () => {
        setIsExecuting(true)
        setQueryResult(null)
        setQueryError(null)
        try {
            const res = await fetch('/api/rwe/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ queryId: "prediabetes_patient_condition_counts" })
            });
            const data = await res.json();
            if (data.results) {
                setQueryResult({
                    count: data.results.length,
                    avg: data.results.reduce((acc: number, curr: { cond_count: number }) => acc + curr.cond_count, 0) / data.results.length
                })
            } else if (data.error) {
                setQueryError(data.error)
            }
        } catch (e) {
            setQueryError(e instanceof Error ? e.message : "Failed to execute clinical logic")
            console.error("Query failed", e)
        } finally {
            setIsExecuting(false)
        }
    }

    return (
        <div className="flex h-full bg-background overflow-hidden text-foreground font-sans">
            <Dialog open={isFocusModalOpen} onOpenChange={setIsFocusModalOpen}>
                <DialogContent className="w-[92vw] max-w-5xl border-border bg-background p-6 sm:p-8">
                    <DialogTitle className="sr-only">Select Research Objective</DialogTitle>
                    <DialogDescription className="sr-only">
                        Choose a focus for the Evidence Center workbench: General, Regulator, Payer, or HCP.
                    </DialogDescription>
                    <StakeholderPortal onSelect={handleStakeholderSelect} />
                </DialogContent>
            </Dialog>

            <Dialog open={activeWorkflowElement !== null} onOpenChange={(open) => {
                if (!open) setActiveWorkflowElement(null)
            }}>
                <DialogContent className="w-[94vw] max-w-4xl border-border bg-background p-6 sm:p-8">
                    <DialogTitle className="sr-only">
                        {activeWorkflowElement ? `${activeWorkflowElement} Study Design Workflow` : "Study Design Workflow"}
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Multi-step PICO study design with template selection and objective drafting.
                    </DialogDescription>
                    {activeWorkflowElement && (
                        <PopulationStudyWorkflow
                            stakeholderMode={stakeholderMode}
                            element={activeWorkflowElement}
                            onClose={(savedStudyId) => {
                                setActiveWorkflowElement(null)
                                if (savedStudyId) {
                                    router.push(`/evidence-center/studies?highlight=${encodeURIComponent(savedStudyId)}`)
                                }
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={isLogicTerminalOpen} onOpenChange={(open) => {
                if (!open) setIsLogicTerminalOpen(false)
            }}>
                <DialogContent className="w-[98vw] max-w-[1400px] h-[90vh] border-border bg-background p-0 overflow-hidden rounded-[2rem] shadow-2xl">
                    <DialogTitle className="sr-only">Logic Terminal: Double Programming Reconciliation</DialogTitle>
                    <DialogDescription className="sr-only">
                        Mandatory technical gate to reconcile primary R logic against Python validation.
                    </DialogDescription>
                    {activeLogicBundle && (
                        <LogicTerminal
                            studyId={activeLogicBundle.studyId}
                            studyName="Comparative Effectiveness: Daratumumab vs SoC"
                            primaryScript={activeLogicBundle.primary}
                            validationScript={activeLogicBundle.validation}
                            discrepancies={activeLogicBundle.discrepancies}
                            onExecute={(log) => {
                                console.log(log)
                                setIsLogicTerminalOpen(false)
                                setActiveTab("causal")
                            }}
                            onCancel={() => setIsLogicTerminalOpen(false)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Left Sidebar - Navigation / Context */}
            <div className="w-64 border-r border-border bg-card flex flex-col shadow-sm">
                <div className="p-6 space-y-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Rocket className="h-3.5 w-3.5 text-indigo-600" />
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                {config.label} Focus
                            </h2>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                data-testid="switch-focus-button"
                                onClick={() => setIsFocusModalOpen(true)}
                                className="h-5 w-5 text-muted-foreground hover:text-indigo-600"
                                title="Switch focus"
                            >
                                <Repeat className="h-3.5 w-3.5" />
                                <span className="sr-only">Switch focus</span>
                            </Button>
                        </div>
                        <p className="text-xs font-bold text-foreground tracking-tight">Active Strategic Objective</p>
                    </div>

                    <nav className="space-y-1">
                        <button
                            data-testid="tab-canvas"
                            onClick={() => setActiveTab("canvas")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "canvas" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-500/20" : "text-muted-foreground hover:text-indigo-600 hover:bg-muted"}`}
                        >
                            <Target className="h-4 w-4" />
                            Study Canvas
                        </button>
                        <button
                            data-testid="tab-sandbox"
                            onClick={() => setActiveTab("sandbox")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "sandbox" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-500/20" : "text-muted-foreground hover:text-indigo-600 hover:bg-muted"}`}
                        >
                            <Database className="h-4 w-4" />
                            Data Sandbox
                        </button>
                        <button
                            data-testid="tab-templates"
                            onClick={() => setActiveTab("templates")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "templates" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-500/20" : "text-muted-foreground hover:text-indigo-600 hover:bg-muted"}`}
                        >
                            <FileTextIcon className="h-4 w-4" />
                            Protocol Library
                        </button>
                        <button
                            data-testid="tab-gaps"
                            onClick={() => setActiveTab("gaps")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "gaps" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-sm border border-amber-500/20" : "text-muted-foreground hover:text-amber-600 hover:bg-muted"}`}
                        >
                            <Layers className="h-4 w-4" />
                            Evidence Gap Hub
                        </button>
                        <button
                            data-testid="tab-causal"
                            onClick={() => setActiveTab("causal")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "causal" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-500/20" : "text-muted-foreground hover:text-emerald-600 hover:bg-muted"}`}
                        >
                            <Binary className="h-4 w-4" />
                            Causal Inference
                        </button>
                        <button
                            data-testid="tab-reporting"
                            onClick={() => setActiveTab("reporting")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "reporting" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-500/20" : "text-muted-foreground hover:text-indigo-600 hover:bg-muted"}`}
                        >
                            <FileCheck className="h-4 w-4" />
                            Reporting Terminal
                        </button>
                    </nav>

                    <div className="space-y-4 pt-4 border-t border-border">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Collaborating Agents</h3>
                        <div className="space-y-2">
                            {(config?.type === 'regulator'
                                ? [{ name: "Scribe", role: "Documentation" }, { name: "Analyst", role: "Biostatistics" }]
                                : [{ name: "Scribe", role: "Documentation" }, { name: "Analyst", role: "Research" }]
                            ).map((agent) => (
                                <div key={agent.name} className="flex items-center gap-3 group">
                                    <div className="w-8 h-8 rounded-lg bg-muted border border-border flex items-center justify-center text-[10px] font-bold text-muted-foreground group-hover:border-indigo-300 transition-colors font-mono">
                                        {agent.name[0]}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-foreground">{agent.name}</p>
                                        <div className="flex items-center gap-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            <span className="text-[8px] font-black text-muted-foreground uppercase tracking-tighter">Ready</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-border">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Live Pool</h3>
                        <div className="p-3 rounded-xl bg-muted/50 border border-border space-y-1">
                            <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Total N-Count</div>
                            <div className="text-lg font-black text-foreground tracking-tighter">35,502</div>
                            <div className="flex items-center gap-1">
                                <Activity className="h-2 w-2 text-emerald-500" />
                                <span className="text-[7px] font-bold text-emerald-600 uppercase">Streaming Certified</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-auto p-4 border-t border-border bg-muted/30" />
            </div>

            {/* Main Area */}
            <div className="flex-1 flex flex-col relative bg-background">
                <main className="flex-1 overflow-auto p-8 lg:p-12">
                    <div className="max-w-6xl mx-auto h-full">
                        {activeTab === "canvas" && (
                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                                            stakeholderMode === 'regulator' ? "bg-indigo-100 text-indigo-700 border border-indigo-200" :
                                                stakeholderMode === 'payer' ? "bg-emerald-100 text-emerald-700 border border-emerald-200" :
                                                    stakeholderMode === 'hcp'
                                                        ? "bg-violet-100 text-violet-700 border border-violet-200"
                                                        : "bg-muted text-muted-foreground border border-border"
                                        )}>
                                            {config.objectiveTitle}
                                        </div>
                                    </div>
                                    <h1 className="text-4xl font-black text-foreground tracking-tighter">
                                        Research Design <span className="text-muted-foreground/40">Canvas</span>
                                    </h1>
                                    <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
                                        {stakeholderMode === 'regulator'
                                            ? "Target Trial Emulation (TTE) workflow enabled. Mapping real-world data to a hypothetical trial protocol for causal inference."
                                            : stakeholderMode === 'payer'
                                                ? "Value-based assessment active. Benchmarking evidence against clinical endpoints and cost-effectiveness thresholds."
                                                : stakeholderMode === 'hcp'
                                                    ? "High-integrity clinical research portal. Coordinating evidence generation for peer-reviewed medical communications."
                                                    : "General evidence workbench mode. Explore balanced hypotheses before specializing toward regulator, payer, or HCP priorities."}
                                    </p>
                                </div>

                                <div className="pt-2 pb-6">
                                    <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">E2E Lifecycle Tracking</h2>
                                    <div className="flex gap-2">
                                        <div className="flex-1 rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-center">
                                            <div className="text-[8px] font-black uppercase text-indigo-500 mb-1">Phase 1</div>
                                            <div className="text-[10px] md:text-xs font-bold text-indigo-700">Protocol Design</div>
                                        </div>
                                        <div className="w-4 flex items-center justify-center opacity-50"><Target className="h-3 w-3 text-muted-foreground/40" /></div>
                                        <div className="flex-1 rounded-xl bg-muted/50 border border-border p-3 text-center opacity-50">
                                            <div className="text-[8px] font-black uppercase text-muted-foreground mb-1">Phase 2</div>
                                            <div className="text-[10px] md:text-xs font-bold text-foreground">Data Feasibility</div>
                                        </div>
                                        <div className="w-4 flex items-center justify-center opacity-50"><Target className="h-3 w-3 text-muted-foreground/40" /></div>
                                        <div className="flex-1 rounded-xl bg-muted/50 border border-border p-3 text-center opacity-50">
                                            <div className="text-[8px] font-black uppercase text-muted-foreground mb-1">Phase 3</div>
                                            <div className="text-[10px] md:text-xs font-bold text-foreground">Analytics</div>
                                        </div>
                                        <div className="w-4 flex items-center justify-center opacity-50"><Target className="h-3 w-3 text-muted-foreground/40" /></div>
                                        <div className="flex-1 rounded-xl bg-muted/50 border border-border p-3 text-center opacity-50">
                                            <div className="text-[8px] font-black uppercase text-muted-foreground mb-1">Phase 4</div>
                                            <div className="text-[10px] md:text-xs font-bold text-foreground">Communication</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                                    <PicoCard
                                        icon={Users}
                                        title="Population"
                                        description={stakeholderMode === 'regulator'
                                            ? "Oncology MM Cohort"
                                            : stakeholderMode === 'payer'
                                                ? "High-Risk Cost Cohort"
                                                : stakeholderMode === 'hcp'
                                                    ? "Multi-morbid Elderly"
                                                    : "Cross-stakeholder Discovery Cohort"}
                                        color="indigo-600"
                                        standards={["OMOP", "RxNorm"]}
                                        onClick={() => setActiveWorkflowElement("population")}
                                        testId="pico-population-card"
                                    />
                                    <PicoCard
                                        icon={Pill}
                                        title="Intervention"
                                        description="Daratumumab + SoC"
                                        color="emerald-600"
                                        standards={["RxNorm", "NDC"]}
                                        onClick={() => setActiveWorkflowElement("intervention")}
                                        testId="pico-intervention-card"
                                    />
                                    <PicoCard
                                        icon={Target}
                                        title="Comparator"
                                        description="Standard of Care"
                                        color="amber-600"
                                        standards={["RxNorm"]}
                                        onClick={() => setActiveWorkflowElement("comparator")}
                                        testId="pico-comparator-card"
                                    />
                                    <PicoCard
                                        icon={Activity}
                                        title="Outcome"
                                        description={stakeholderMode === 'regulator'
                                            ? "PFS / OS"
                                            : stakeholderMode === 'payer'
                                                ? "HCRU / Cost-Effectiveness"
                                                : stakeholderMode === 'hcp'
                                                    ? "PROs / QoL"
                                                    : "Clinical + Economic + Operational Endpoints"}
                                        color="violet-600"
                                        standards={stakeholderMode === 'regulator' ? ["SDTM", "ADaM"] : ["OMOP"]}
                                        onClick={() => setActiveWorkflowElement("outcome")}
                                        testId="pico-outcome-card"
                                    />
                                </div>

                                <div className="mt-12 p-8 rounded-[2rem] bg-card border border-border relative overflow-hidden group shadow-lg">
                                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                                        <Cpu className="h-40 w-40 text-primary" />
                                    </div>
                                    <div className="relative z-10 space-y-6 max-w-xl">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck className="h-4 w-4 text-primary" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary italic">Technical Readiness Protocol</span>
                                        </div>
                                        <h3 className="text-3xl font-black text-foreground tracking-tighter leading-tight drop-shadow-md">
                                            Design Locked? Proceed to <span className="text-primary">Technical Engine</span>
                                        </h3>
                                        <p className="text-sm text-muted-foreground font-bold leading-relaxed opacity-90">
                                            Execute the **Structured Pipeline Engine**. This will initiate the **Double Programming** reconciliation gate. The Analyst Agent will synthesize the R/Python validation logic for your current design.
                                        </p>
                                        <Button
                                            onClick={async () => {
                                                setIsExecuting(true)
                                                // Simulated Agent Synthesis Time
                                                await new Promise(resolve => setTimeout(resolve, 1500))
                                                const bundle = generateAnalyticLogic("EVD-001", "Daratumumab Study")
                                                setActiveLogicBundle(bundle)
                                                setIsExecuting(false)
                                                setIsLogicTerminalOpen(true)
                                            }}
                                            disabled={isExecuting}
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 font-black text-xs uppercase tracking-widest px-10 py-7 h-auto rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 group/btn"
                                        >
                                            {isExecuting ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin mr-3" />
                                                    Analyst Agent Synthesizing...
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="h-4 w-4 mr-3 group-hover/btn:translate-x-1 transition-transform" />
                                                    Run Statistical Engine
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>

                                <div className="pt-12 space-y-4">
                                    <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Recent Evidence Generation</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <StudyCard title="GLP-1 Comparative Effectiveness" status="active" phase="Analysis" updated="2h ago" standards={["OMOP"]} />
                                        <StudyCard title="Synthea: Prediabetes Comorbidity RWE" status="active" phase="EASL Logic Applied" updated="Just now" standards={["OMOP", "FHIR"]} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "sandbox" && (
                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <h1 data-testid="analytics-title" className="text-3xl font-bold tracking-tight">Analytical Sandbox</h1>
                                    <p className="text-muted-foreground">Perform real-time statistical tests on live synthetic patient data.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Data Source Selection */}
                                    <div className="md:col-span-2 space-y-4">
                                        <h3 className="text-sm font-semibold flex items-center gap-2">
                                            <Search className="h-4 w-4 text-primary" />
                                            Active Synthetic Datasets
                                        </h3>
                                        <div className="grid grid-cols-1 gap-3">
                                            {SYNTHETIC_DATASETS.map((ds, i) => (
                                                <div
                                                    key={i}
                                                    onClick={() => setSelectedDataset(ds.name)}
                                                    className={cn(
                                                        "p-4 rounded-xl border transition-all cursor-pointer group",
                                                        selectedDataset === ds.name ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card hover:border-primary"
                                                    )}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <div className="text-sm font-bold group-hover:text-primary transition-colors">{ds.name}</div>
                                                                {ds.standards && ds.standards.length > 0 && (
                                                                    <div className="flex gap-1">
                                                                        {ds.standards.map((s, idx) => (
                                                                            <span key={idx} className={cn(
                                                                                "flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                                                                                ["CDISC", "SDTM", "ADaM"].includes(s)
                                                                                    ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                                                                    : "bg-indigo-500/10 text-indigo-600 border border-indigo-500/20"
                                                                            )}>
                                                                                {["CDISC", "SDTM", "ADaM"].includes(s) && <Sparkles className="h-2 w-2" />}
                                                                                {s}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-muted-foreground mt-1">{ds.description}</p>
                                                            {ds.name.includes("Synthea") && (
                                                                <div className="flex items-center gap-2 mt-2">
                                                                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 text-[8px] font-black uppercase tracking-tighter">
                                                                        EASL Certified
                                                                    </span>
                                                                    <span
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            router.push('/command-center?tab=mission-control');
                                                                        }}
                                                                        className="text-[8px] font-bold text-muted-foreground font-mono hover:text-indigo-500"
                                                                    >
                                                                        model-synthea-prediabetes
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="text-[10px] font-mono bg-muted px-2 py-1 rounded">
                                                            N={ds.patientCount.toLocaleString()}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Quick Stats Result */}
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold flex items-center gap-2">
                                            <BarChart3 className="h-4 w-4 text-emerald-500" />
                                            Sandbox Inference
                                        </h3>
                                        {selectedDataset?.includes("Synthea") ? (
                                            <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 space-y-4">
                                                <div className="space-y-1">
                                                    <div className="text-[10px] font-bold uppercase text-indigo-600/60 tracking-wider font-mono">
                                                        Synthea Certified Logic Execution
                                                    </div>
                                                    <div className="text-lg font-black text-indigo-900 leading-tight">
                                                        Prediabetes Screening Study
                                                    </div>
                                                </div>

                                                {queryResult ? (
                                                    <div className="p-4 bg-card/50 rounded-xl border border-indigo-500/20 space-y-3">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase">Target Cohort</span>
                                                            <span className="text-sm font-black text-indigo-600">{queryResult.count} Patients</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase">Avg Condition Density</span>
                                                            <span className="text-sm font-black text-indigo-600">{queryResult.avg.toFixed(1)} / Pat</span>
                                                        </div>
                                                        <div className="pt-2 border-t border-indigo-500/20 flex items-center gap-2">
                                                            <ShieldCheck className="h-3 w-3 text-emerald-500" />
                                                            <span className="text-[9px] font-bold text-emerald-600 uppercase">Logic Verified via EASL</span>
                                                        </div>
                                                    </div>
                                                ) : queryError ? (
                                                    <div className="p-4 bg-red-500/5 rounded-xl border border-red-500/20 space-y-2">
                                                        <div className="flex items-center gap-2">
                                                            <AlertCircle className="h-3 w-3 text-red-500" />
                                                            <span className="text-[10px] font-bold text-red-600 uppercase">EASL Error</span>
                                                        </div>
                                                        <p className="text-[11px] font-medium text-red-900 leading-tight">{queryError}</p>
                                                        <Button
                                                            onClick={runSyntheaQuery}
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 text-[10px] font-bold uppercase tracking-tight text-red-600 hover:bg-red-500/10 px-0"
                                                        >
                                                            Retry Execution
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <Button
                                                        onClick={runSyntheaQuery}
                                                        disabled={isExecuting}
                                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[11px] uppercase tracking-wider py-6"
                                                    >
                                                        {isExecuting ? (
                                                            <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Executing EASL Model...</>
                                                        ) : (
                                                            "Run Certified Query"
                                                        )}
                                                    </Button>
                                                )}

                                                <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                                                    Execution utilizes the <span className="font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1 rounded">model-synthea-prediabetes</span> logic codified in the Governance layer.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-4 text-foreground">
                                                <div className="space-y-1">
                                                    <div className="text-[10px] font-bold uppercase text-emerald-600/60 tracking-wider font-mono">
                                                        {statsResult.testName}
                                                    </div>
                                                    <div className="text-2xl font-bold text-emerald-700">
                                                        P={statsResult.pValue.toFixed(4)}
                                                    </div>
                                                </div>
                                                <p className="text-xs leading-relaxed text-emerald-800/80 italic">
                                                    "{statsResult.interpretation}"
                                                </p>
                                                <div className="pt-2 border-t border-emerald-500/10">
                                                    <div className="flex justify-between text-[10px] font-mono text-emerald-600">
                                                        <span>STAT: {statsResult.statistic.toFixed(2)}</span>
                                                        <span>DF: {statsResult.df}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "templates" && (
                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <h1 data-testid="library-title" className="text-3xl font-bold tracking-tight">Protocol & Template Library</h1>
                                    <p className="text-muted-foreground">Accelerate study design with regulatory-grade SAP and Publication templates.</p>
                                </div>

                                <div className="space-y-8">
                                    <section className="space-y-4">
                                        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Statistical Analysis Plans (SAP)</h2>
                                        <TemplateGallery type="sap" onSelect={(id) => console.log("Selected SAP:", id)} />
                                    </section>
                                    <section className="space-y-4">
                                        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Publication Output Templates</h2>
                                        <TemplateGallery type="publication" onSelect={(id) => console.log("Selected Pub:", id)} />
                                    </section>
                                </div>
                            </div>
                        )}

                        {activeTab === "gaps" && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <div className="space-y-2">
                                    <h1 className="text-3xl font-black tracking-tight text-foreground">Evidence <span className="text-amber-500">Gap Hub</span></h1>
                                    <p className="text-muted-foreground text-sm italic">Autonomous identification of data scarcity and population under-representation across prioritized RWE objectives.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="md:col-span-2 space-y-6">
                                        <div className="p-1 rounded-2xl bg-muted/50 flex gap-1">
                                            <button className="flex-1 py-1.5 px-3 rounded-xl bg-card text-[10px] font-black uppercase tracking-widest text-foreground shadow-sm border border-border">Systemic Gaps</button>
                                            <button className="flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground">Population Bias</button>
                                            <button className="flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground">Missing Biomarkers</button>
                                        </div>

                                        <div className="space-y-3">
                                            {[
                                                { title: "Missing PD-L1 Status", severity: "High", domain: "Oncology", impact: "Causal confounding in NSCLC population." },
                                                { title: "Sample Attrition: Taiwan Regional", severity: "Med", domain: "Demographics", impact: "Reduced power for sub-national analysis." },
                                                { title: "Missing Comorbidity Baseline", severity: "High", domain: "Clinical", impact: "Prevents PSM balance on cardiovascular risk." }
                                            ].map((gap, i) => (
                                                <div key={i} className="p-4 rounded-xl border border-border bg-card hover:border-amber-300 transition-colors cursor-pointer group shadow-sm">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <div className={cn("px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                                                                gap.severity === "High" ? "bg-red-50 text-red-600 border border-red-100" : "bg-amber-50 text-amber-600 border border-amber-100")}>
                                                                {gap.severity} Severity
                                                            </div>
                                                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{gap.domain}</span>
                                                        </div>
                                                        <span className="text-[10px] font-mono text-muted-foreground/40">#GAP-{(102 + i).toString()}</span>
                                                    </div>
                                                    <h3 className="font-black text-foreground mb-1 group-hover:text-amber-600 transition-colors uppercase tracking-tight">{gap.title}</h3>
                                                    <p className="text-xs text-muted-foreground italic leading-relaxed">{gap.impact}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-4">
                                            <h3 className="text-[10px] font-black uppercase tracking-widest text-amber-600">Gap Intensity Map</h3>
                                            <div className="h-40 bg-card/50 rounded-xl border border-amber-500/20 flex flex-col items-center justify-center gap-2 p-4">
                                                <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-800 uppercase">
                                                    <span>Data Reliability</span>
                                                    <span>82%</span>
                                                </div>
                                                <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-amber-500 w-[82%]" />
                                                </div>
                                                <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-800 uppercase mt-2">
                                                    <span>Pop representation</span>
                                                    <span>68%</span>
                                                </div>
                                                <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-amber-500 w-[68%]" />
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-amber-700/70 italic leading-relaxed">
                                                EASL identifies a 15% increase in population representation gap for the Taiwan cohort since last refresh.
                                            </p>
                                        </div>

                                        <div className="p-6 rounded-2xl bg-muted border border-border space-y-4 shadow-xl">
                                            <div className="flex items-center gap-2">
                                                <ShieldCheck className="h-4 w-4 text-indigo-400" />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic">Policy-Anchored remediation</span>
                                            </div>
                                            <h4 className="text-sm font-black tracking-tight leading-tight text-foreground">Apply Part 11 remediation to missing Taiwan demographics?</h4>
                                            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-widest py-6 h-auto">
                                                Invoke Remediation Loop
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "causal" && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <div className="space-y-2">
                                    <h1 className="text-3xl font-black tracking-tight text-foreground">Causal Inference <span className="text-emerald-500">Engine</span></h1>
                                    <p className="text-muted-foreground text-sm italic">Target Trial Emulation (TTE) results utilizing Doubly Robust Estimators for Real-World Evidence (RWE).</p>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2 space-y-6">
                                        {/* Hazard Ratio Plot UI */}
                                        <div className="p-8 rounded-3xl border border-border bg-card shadow-sm relative overflow-hidden group">
                                            <div className="flex justify-between items-center mb-8">
                                                <h3 className="text-[12px] font-black uppercase tracking-widest text-muted-foreground">Treatment Effect: Hazard Ratio (OS)</h3>
                                                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Doubly Robust</span>
                                                </div>
                                            </div>

                                            <div className="relative h-48 flex items-center justify-center">
                                                <div className="absolute inset-0 flex items-center">
                                                    <div className="w-full h-px border-t border-dashed border-border" />
                                                </div>
                                                <div className="absolute left-[33.33%] h-full w-px border-l border-border/50" />
                                                <div className="absolute left-[50%] h-full w-[2px] bg-muted-foreground opacity-20" /> {/* Line of Null Effect: 1.0 */}

                                                {/* The Forest Plot Representation */}
                                                <div className="relative flex items-center">
                                                    <div className="w-48 h-[2px] bg-emerald-500" />
                                                    <div className="absolute left-1/2 -ml-3 w-6 h-6 rounded-lg bg-emerald-600 shadow-lg border-4 border-background transform hover:scale-125 transition-transform cursor-crosshair" />
                                                </div>

                                                <div className="absolute bottom-0 w-full flex justify-between text-[10px] font-black font-mono text-muted-foreground pt-4">
                                                    <span>0.25</span>
                                                    <span>0.50</span>
                                                    <span>0.72 (HR)</span>
                                                    <span>1.0</span>
                                                    <span>1.50</span>
                                                </div>
                                            </div>

                                            <div className="mt-8 flex justify-around border-t border-border/50 pt-6">
                                                <div className="text-center">
                                                    <div className="text-xs font-black text-foreground">0.72</div>
                                                    <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Hazard Ratio</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-xs font-black text-foreground">[0.65, 0.81]</div>
                                                    <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">95% Confidence Interval</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-xs font-black text-foreground">&lt; 0.001</div>
                                                    <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">P-Value</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-6 rounded-2xl bg-muted/50 border border-border shadow-xl">
                                                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Cohort Balance Score</div>
                                                <div className="text-3xl font-black text-foreground tracking-tighter">0.984</div>
                                                <p className="text-[10px] text-muted-foreground italic mt-2">Post-PSM/IPTW weights indicate excellent covariate overlap across groups.</p>
                                            </div>
                                            <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
                                                <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Attrition Summary</div>
                                                <div className="flex items-end gap-2">
                                                    <span className="text-3xl font-black text-foreground tracking-tighter">2,402</span>
                                                    <span className="text-xs font-bold text-red-500 mb-1">-12%</span>
                                                </div>
                                                <p className="text-[10px] text-muted-foreground italic mt-2">Excluded due to lack of overlap or missing baseline covariates.</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="p-6 rounded-2xl border border-border bg-card space-y-4 group">
                                            <div className="flex items-center gap-2">
                                                <Activity className="h-4 w-4 text-amber-500" />
                                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Balance Matrix (SMD)</h3>
                                            </div>
                                            <div className="space-y-3">
                                                {['Age', 'Packs/Year', 'Baseline BMI', 'Comorbidity Score'].map((feature, i) => (
                                                    <div key={i} className="space-y-1">
                                                        <div className="flex justify-between items-center text-[10px] font-bold">
                                                            <span className="text-foreground">{feature}</span>
                                                            <span className="text-emerald-600">SMD &lt; 0.1</span>
                                                        </div>
                                                        <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                                                            <div className="h-full bg-emerald-500" style={{ width: `${90 + (i * 2)}%` }} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-1 rounded-2xl bg-primary/5 border border-primary/20 p-6 space-y-4">
                                            <h3 className="text-[10px] font-black uppercase tracking-widest text-primary italic">EASL Interpretation</h3>
                                            <p className="text-xs text-foreground/80 leading-relaxed font-bold">
                                                Clinical effect remains robust after adjusting for socio-economic variables. Propose generating Regulatory Narrative for submission?
                                            </p>
                                            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-widest py-3">
                                                Draft Submission Report
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <AnimatePresence mode="wait">
                            {activeTab === "gaps" && (
                                <motion.div
                                    key="gaps"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <GapHub />
                                </motion.div>
                            )}

                            {activeTab === "causal" && (
                                <motion.div
                                    key="causal"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <CausalInferenceEngine onGenerateReport={() => {
                                        const draft = generateCSRDraft("EVD-001", "Daratumumab Comparative Effectiveness", { hr: 0.72, pValue: "< 0.001" })
                                        setCsrDraft(draft)
                                        setActiveTab("reporting")
                                    }} />
                                </motion.div>
                            )}

                            {activeTab === "reporting" && (
                                <motion.div
                                    key="reporting"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="h-[calc(100vh-140px)]">
                                        <ReportingHub
                                            report={csrDraft || generateCSRDraft("EVD-001", "Daratumumab Study", { hr: 0.72, pValue: "< 0.001" })}
                                            onDownload={() => alert("Regulatory Package Compiled Successfully.")}
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </main>
            </div>

            {/* AI Chat Sidebar */}
            <div className="w-80 border-l border-border bg-card flex flex-col shadow-sm">
                <div className="p-4 border-b border-border bg-card">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground">Strategic Agent</h3>
                            <p className="text-sm font-black text-foreground tracking-tight">Helix Co-Pilot</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-4 space-y-4">
                    {history.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm shadow-sm ${msg.role === "user"
                                ? "bg-indigo-600 text-white rounded-tr-sm"
                                : "bg-card border border-border rounded-tl-sm text-muted-foreground"
                                }`}>
                                <p data-testid="ai-message" className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-border bg-card">
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            placeholder="Ask Research Co-Pilot…"
                            className="w-full h-11 pl-4 pr-12 rounded-xl border border-border bg-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="absolute right-1 top-1 h-9 w-9 rounded-lg hover:bg-indigo-50 text-indigo-600"
                        >
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div >
    )
}
