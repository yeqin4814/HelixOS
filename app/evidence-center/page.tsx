"use client"

import { useState, useEffect } from "react"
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
    Repeat
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useChat } from "@/lib/hooks/use-chat"
import { StakeholderPortal, PicoCard, StudyCard } from "@/components/domain/evidence-center"
import { TemplateGallery } from "@/components/domain/evidence-center/study-templates"
import { SYNTHETIC_DATASETS } from "@/lib/evidence-center/synthetic-data"
import { calculateTTest } from "@/lib/evidence-center/stats-library"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { StakeholderType } from "@/lib/evidence-center/types"
import { STAKEHOLDER_CONFIGS } from "@/lib/evidence-center/stakeholder-configs"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { PopulationStudyWorkflow } from "@/components/domain/evidence-center/population-study-workflow"

type TabId = "canvas" | "sandbox" | "templates"
type WorkflowElement = "population" | "intervention" | "comparator" | "outcome"

export default function EvidenceCenterPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState<TabId>("canvas")
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null)
    const [isExecuting, setIsExecuting] = useState(false)
    const [queryResult, setQueryResult] = useState<{ count: number; avg: number } | null>(null)
    const [queryError, setQueryError] = useState<string | null>(null)
    const [activeWorkflowElement, setActiveWorkflowElement] = useState<WorkflowElement | null>(null)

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

    // Mock statistical analysis for sandbox
    const statsResult = calculateTTest([12, 14, 15, 12, 13], [18, 20, 22, 19, 21])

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
        <div className="flex h-full bg-slate-50 overflow-hidden text-slate-900 font-sans">
            <Dialog open={isFocusModalOpen} onOpenChange={setIsFocusModalOpen}>
                <DialogContent className="w-[92vw] max-w-5xl border-slate-200 bg-slate-50 p-6 sm:p-8">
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
                <DialogContent className="w-[94vw] max-w-4xl border-slate-200 bg-slate-50 p-6 sm:p-8">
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

            {/* Left Sidebar - Navigation / Context */}
            <div className="w-64 border-r border-slate-200 bg-white flex flex-col shadow-sm">
                <div className="p-6 space-y-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Rocket className="h-3.5 w-3.5 text-indigo-600" />
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                                {config.label} Focus
                            </h2>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                data-testid="switch-focus-button"
                                onClick={() => setIsFocusModalOpen(true)}
                                className="h-5 w-5 text-slate-400 hover:text-indigo-600"
                                title="Switch focus"
                            >
                                <Repeat className="h-3.5 w-3.5" />
                                <span className="sr-only">Switch focus</span>
                            </Button>
                        </div>
                        <p className="text-xs font-bold text-slate-900 tracking-tight">Active Strategic Objective</p>
                    </div>

                    <nav className="space-y-1">
                        <button
                            data-testid="tab-canvas"
                            onClick={() => setActiveTab("canvas")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "canvas" ? "bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100" : "text-slate-500 hover:text-indigo-600 hover:bg-slate-50"}`}
                        >
                            <Target className="h-4 w-4" />
                            Study Canvas
                        </button>
                        <button
                            data-testid="tab-sandbox"
                            onClick={() => setActiveTab("sandbox")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "sandbox" ? "bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100" : "text-slate-500 hover:text-indigo-600 hover:bg-slate-50"}`}
                        >
                            <Database className="h-4 w-4" />
                            Data Sandbox
                        </button>
                        <button
                            data-testid="tab-templates"
                            onClick={() => setActiveTab("templates")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === "templates" ? "bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100" : "text-slate-500 hover:text-indigo-600 hover:bg-slate-50"}`}
                        >
                            <FileTextIcon className="h-4 w-4" />
                            Protocol Library
                        </button>
                    </nav>

                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Collaborating Agents</h3>
                        <div className="space-y-2">
                            {(config?.type === 'regulator'
                                ? [{ name: "Scribe", role: "Documentation" }, { name: "Analyst", role: "Biostatistics" }]
                                : [{ name: "Scribe", role: "Documentation" }, { name: "Analyst", role: "Research" }]
                            ).map((agent) => (
                                <div key={agent.name} className="flex items-center gap-3 group">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 group-hover:border-indigo-300 transition-colors font-mono">
                                        {agent.name[0]}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-700">{agent.name}</p>
                                        <div className="flex items-center gap-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Ready</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Pool</h3>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total N-Count</div>
                            <div className="text-lg font-black text-slate-900 tracking-tighter">35,502</div>
                            <div className="flex items-center gap-1">
                                <Activity className="h-2 w-2 text-emerald-500" />
                                <span className="text-[7px] font-bold text-emerald-600 uppercase">Streaming Certified</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-auto p-4 border-t border-slate-100 bg-slate-50/50" />
            </div>

            {/* Main Area */}
            <div className="flex-1 flex flex-col relative bg-white">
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
                                                        : "bg-slate-100 text-slate-700 border border-slate-200"
                                        )}>
                                            {config.objectiveTitle}
                                        </div>
                                    </div>
                                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                                        Research Design <span className="text-slate-300">Canvas</span>
                                    </h1>
                                    <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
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
                                    <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">E2E Lifecycle Tracking</h2>
                                    <div className="flex gap-2">
                                        <div className="flex-1 rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-center">
                                            <div className="text-[8px] font-black uppercase text-indigo-500 mb-1">Phase 1</div>
                                            <div className="text-[10px] md:text-xs font-bold text-indigo-700">Protocol Design</div>
                                        </div>
                                        <div className="w-4 flex items-center justify-center opacity-50"><Target className="h-3 w-3 text-slate-300" /></div>
                                        <div className="flex-1 rounded-xl bg-slate-50 border border-slate-200 p-3 text-center opacity-50">
                                            <div className="text-[8px] font-black uppercase text-slate-500 mb-1">Phase 2</div>
                                            <div className="text-[10px] md:text-xs font-bold text-slate-700">Data Feasibility</div>
                                        </div>
                                        <div className="w-4 flex items-center justify-center opacity-50"><Target className="h-3 w-3 text-slate-300" /></div>
                                        <div className="flex-1 rounded-xl bg-slate-50 border border-slate-200 p-3 text-center opacity-50">
                                            <div className="text-[8px] font-black uppercase text-slate-500 mb-1">Phase 3</div>
                                            <div className="text-[10px] md:text-xs font-bold text-slate-700">Analytics</div>
                                        </div>
                                        <div className="w-4 flex items-center justify-center opacity-50"><Target className="h-3 w-3 text-slate-300" /></div>
                                        <div className="flex-1 rounded-xl bg-slate-50 border border-slate-200 p-3 text-center opacity-50">
                                            <div className="text-[8px] font-black uppercase text-slate-500 mb-1">Phase 4</div>
                                            <div className="text-[10px] md:text-xs font-bold text-slate-700">Communication</div>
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

                                <div className="pt-12 space-y-4">
                                    <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Recent Evidence Generation</h2>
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
                                                                        className="text-[8px] font-bold text-slate-400 font-mono hover:text-indigo-500"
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
                                                    <div className="p-4 bg-white/50 rounded-xl border border-indigo-100 space-y-3">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Target Cohort</span>
                                                            <span className="text-sm font-black text-indigo-600">{queryResult.count} Patients</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Avg Condition Density</span>
                                                            <span className="text-sm font-black text-indigo-600">{queryResult.avg.toFixed(1)} / Pat</span>
                                                        </div>
                                                        <div className="pt-2 border-t border-indigo-100 flex items-center gap-2">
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

                                                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                                                    Execution utilizes the <span className="font-mono bg-indigo-100 text-indigo-700 px-1 rounded">model-synthea-prediabetes</span> logic codified in the Governance layer.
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
                    </div>
                </main>
            </div>

            {/* AI Chat Sidebar */}
            <div className="w-80 border-l border-slate-200 bg-slate-50 flex flex-col shadow-sm">
                <div className="p-4 border-b border-slate-200 bg-white">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-[10px] uppercase tracking-wider text-slate-400">Strategic Agent</h3>
                            <p className="text-sm font-black text-slate-900 tracking-tight">Helix Co-Pilot</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-4 space-y-4">
                    {history.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm shadow-sm ${msg.role === "user"
                                ? "bg-indigo-600 text-white rounded-tr-sm"
                                : "bg-white border border-slate-200 rounded-tl-sm text-slate-600"
                                }`}>
                                <p data-testid="ai-message" className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-slate-200 bg-white">
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            placeholder="Ask Research Co-Pilot…"
                            className="w-full h-11 pl-4 pr-12 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
        </div>
    )
}
