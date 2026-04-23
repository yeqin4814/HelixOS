"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
    ChevronRight,
    ChevronLeft,
    ShieldCheck,
    FileText,
    Database,
    LayoutDashboard,
    Sparkles,
    Lock,
    CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
import { WizardStep } from "@/lib/evidence-center/types"
import { DoubleProgrammingDiff } from "@/components/features/evidence-center/double-programming-diff"
import { triggerEvidenceAgentAction, generateEvidenceAnalyticsObject } from "@/lib/actions/evidence-actions"
import { getSavedWorkflowStudyById, WorkflowElement } from "@/lib/evidence-center/workflow-studies"
import { initializeStudyNotebookAction } from "@/lib/actions/notebook-actions"
import { generateTraceId } from "@/packages/core/agents/src/lightning-telemetry"
import { useEvidenceStudy } from "@/lib/hooks/use-evidence-study"
import { useEvidenceAnalytics } from "@/lib/hooks/use-evidence-analytics"
import { GateReadinessReport } from "@/components/features/evidence-center/gate-readiness-report"
import { Badge } from "@/components/atomic/badge"

// Step Components
import { HypothesisLab } from "@/components/features/evidence-center/hypothesis-lab"
import { InSilicoWorkbench } from "@/components/features/evidence-center/in-silico-workbench"
import { AnalyticsExecutionLayer } from "@/components/features/evidence-center/components/analytics-execution-layer"
import { DataLayerContent } from "@/components/features/evidence-center/components/data-layer-content"
import { GovernanceLayerContent, ReportingLayerContent } from "@/components/features/evidence-center/components/governance-reporting-layer"


// Wizard Steps Mapping
const STEPS: WizardStep[] = [
    { id: "hypothesis", label: "Hypothesis Lab", icon: FileText, sub: "Refine & Synthesize" },
    { id: "simulation", label: "In Silico", icon: FileText, sub: "Validation & Power" },
    { id: "analytics", label: "Analytics", icon: LayoutDashboard, sub: "Causal Methods" },
    { id: "data", label: "Data Layer", icon: Database, sub: "Synthetic Twins" },
    { id: "governance", label: "Study Protocol", icon: ShieldCheck, sub: "Clean Room" },
    { id: "reporting", label: "Reporting", icon: Sparkles, sub: "CSR Drafting" }
]

type AnalyticsData = Omit<React.ComponentProps<typeof DoubleProgrammingDiff>, 'onReconcile'>

export default function NewStudyPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [currentStep, setCurrentStep] = useState(0)
    const [showScenario, setShowScenario] = useState(false)
    const [studyName, setStudyName] = useState("")
    const [studyDescription, setStudyDescription] = useState("")
    const [nameError, setNameError] = useState(false)
    const [selectedPicoType, setSelectedPicoType] = useState<WorkflowElement>("population")
    const [studyGrade, setStudyGrade] = useState<"exploratory" | "standard" | "regulatory">("standard")
    const [loadedStudyId, setLoadedStudyId] = useState<string | null>(null)
    const [loadedTemplateName, setLoadedTemplateName] = useState<string>("")

    // Analytics State
    const [selectedMethod, setSelectedMethod] = useState<"iptw" | "msm" | "gformula">("iptw")
    const [analyticsStatus, setAnalyticsStatus] = useState<"idle" | "generating" | "reconciling" | "completed">("idle")
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
    const activeAnalytics = useEvidenceAnalytics()
    const { study, isLoading: isStudyLoading, createStudy, updateStudy, advanceStage } = useEvidenceStudy(loadedStudyId || undefined)
    const [activeTraceId, setActiveTraceId] = useState(() => generateTraceId("wizard-study"))
    const [readinessReport, setReadinessReport] = useState<{ isOpen: boolean; missing: string[]; nextStage: string } | null>(null)
    const [isGenerating, setIsGenerating] = useState(false)

    const capturedPico = useMemo(() => {
        const art = study?.artifacts.find(a => a.type === 'pico')
        return art?.metadata || null
    }, [study])

    const handleGenerateAnalytics = async () => {
        setAnalyticsStatus("generating")

        try {
            const response = await generateEvidenceAnalyticsObject('researcherAgent',
                `Generate a double-programming comparison for a ${selectedMethod.toUpperCase()} study named "${studyName}" focused on ${selectedPicoType}. 
                 The description is: ${studyDescription}. 
                 Provide a primary R script and a validation Python script.`
            )

            setAnalyticsData(response.data)
            setAnalyticsStatus("reconciling")
        } catch (error) {
            console.error("Agent generation failed:", error)
            setAnalyticsStatus("idle")
        }
    }

    const handleReconcile = () => {
        setAnalyticsStatus("completed")
    }

    const handleGenerateScenario = async () => {
        setIsGenerating(true)
        try {
            await triggerEvidenceAgentAction('scenarioArchitectAgent',
                `Propose 5 protocol scenarios for a ${selectedPicoType} study named "${studyName}" with objective: ${studyDescription}.`
            )
            // For now, we still show the static scenarios but ensure the agent was called
            setShowScenario(true)
        } catch (error) {
            console.error("Scenario generation failed:", error)
        } finally {
            setIsGenerating(false)
        }
    }

    const nextStep = async () => {
        if (currentStep === 0) { 
            const picoArtifact = study?.artifacts.find((a: any) => a.type === 'pico')
            if (!studyName.trim() && !picoArtifact) {
                setNameError(true)
                return
            }
            setNameError(false)
            
            // Advance stage via gate system if possible
            if (study) {
                const res = await advanceStage("feasibility")
                if (res.success) {
                    setCurrentStep(currentStep + 1)
                } else {
                    console.error("Gate lock prevents advancement:", res.error)
                    if (res.missing) {
                        setReadinessReport({
                            isOpen: true,
                            missing: res.missing,
                            nextStage: "feasibility"
                        })
                    }
                }
            } else {
                // Fallback for draft flow
                setCurrentStep(currentStep + 1)
            }
            setShowScenario(false)
        } else if (currentStep < STEPS.length - 1) {
            const stageMapping: Record<number, any> = {
                1: "analytic_design",
                2: "execution_review",
                3: "governance",
                4: "reporting"
            }
            
            const nextStage = stageMapping[currentStep]
            if (nextStage && study) {
                const res = await advanceStage(nextStage)
                if (res.success || currentStep > 1) { // Current step 1 and 2 are more flexible in prototype
                     setCurrentStep(currentStep + 1)
                } else {
                    console.error("Gate lock prevents advancement:", res.error)
                    if (res.missing) {
                        setReadinessReport({
                            isOpen: true,
                            missing: res.missing,
                            nextStage: nextStage
                        })
                    }
                }
            } else {
                setCurrentStep(currentStep + 1)
            }
            setShowScenario(false)
        } else {
            // Final completion - redirect to workbench
            if (study?.id) {
                router.push(`/evidence-center?studyId=${study.id}`)
            } else {
                router.push(`/evidence-center`)
            }
        }
    }

    useEffect(() => {
        const source = searchParams.get("source")
        const studyId = searchParams.get("studyId")
        if (source !== "workflow" || !studyId) return
        const saved = getSavedWorkflowStudyById(studyId)
        if (!saved) return

        setStudyName(saved.title)
        setStudyDescription(saved.studyObjective)
        setSelectedPicoType(saved.element)
        setLoadedStudyId(saved.id)
        setLoadedTemplateName(saved.templateName)
    }, [searchParams])

    const picoTypeOptions: Array<{ id: WorkflowElement, label: string }> = useMemo(() => ([
        { id: "population", label: "Population" },
        { id: "intervention", label: "Intervention" },
        { id: "comparator", label: "Comparator" },
        { id: "outcome", label: "Outcome" },
    ]), [])

    return (
        <div className="min-h-full bg-background flex flex-col">
            {/* Wizard Header */}
            <header className="bg-card border-b border-border px-8 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Back to Studies
                    </Button>
                    <div className="h-4 w-[1px] bg-border mx-2" />
                    <div>
                        <h1 className="text-lg font-bold text-foreground">New RWE Study</h1>
                        <p className="text-[10px] text-muted-foreground font-semibold tracking-tight">Mission Control • Step {currentStep + 1} of {STEPS.length}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button onClick={nextStep} className="gap-2 transition-all shadow-sm">
                        {currentStep === STEPS.length - 1 ? "Complete Design" : "Next Phase"}
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar Navigation */}
                <aside className="w-80 border-r border-border bg-card p-6 overflow-y-auto hidden md:block shadow-sm">
                    <div className="space-y-1">
                        {STEPS.map((step, idx) => {
                            const isPast = idx < currentStep
                            const isCurrent = idx === currentStep
                            const StepIcon = step.icon

                            return (
                                <div
                                    key={step.id}
                                    className={cn(
                                        "relative flex items-start gap-4 p-4 rounded-xl transition-all mb-2",
                                        isCurrent ? "bg-primary/10 ring-1 ring-primary/20" : "hover:bg-muted/50"
                                    )}
                                >
                                    <div className={cn(
                                        "h-10 w-10 min-w-[40px] rounded-lg flex items-center justify-center border-2 transition-colors",
                                        isCurrent ? "border-primary bg-card text-primary" :
                                            isPast ? "border-emerald-500 bg-emerald-500/10 text-emerald-600" :
                                                "border-border bg-muted text-muted-foreground"
                                    )}>
                                        {isPast ? <CheckCircle2 className="h-5 w-5" /> : <StepIcon className="h-5 w-5" />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className={cn(
                                            "text-sm font-bold uppercase tracking-tight",
                                            isCurrent ? "text-foreground" : "text-muted-foreground"
                                        )}>
                                            {step.label}
                                        </span>
                                        <span className="text-xs text-muted-foreground font-medium">{step.sub}</span>
                                    </div>
                                    {isCurrent && <div className="absolute right-4 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-primary animate-pulse" />}
                                </div>
                            )
                        })}
                    </div>

                    <div className="mt-12 p-4 rounded-xl bg-muted/50 border border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Lock className="h-4 w-4 text-muted-foreground" />
                            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Protocol Status</h4>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                            Study design is currently <span className="text-primary font-bold italic underline">Unrestricted</span>. Prespecification firewall will lock upon SAP completion.
                        </p>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto bg-muted/30/30">
                    <div className="max-w-5xl mx-auto p-12">
                        {currentStep === 0 && (
                            <div className="space-y-8">
                                <section>
                                    <h2 className="text-[11px] font-black uppercase tracking-widest text-indigo-500 mb-4 flex items-center gap-2">
                                        <ShieldCheck className="h-3 w-3" /> Study Classification
                                    </h2>
                                    <div className="grid grid-cols-3 gap-4 mb-12">
                                        {(["exploratory", "standard", "regulatory"] as const).map((grade) => (
                                            <div 
                                                key={grade}
                                                onClick={() => setStudyGrade(grade)}
                                                className={cn(
                                                    "p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-3 group relative overflow-hidden",
                                                    studyGrade === grade 
                                                        ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" 
                                                        : "border-border bg-card hover:border-primary/40"
                                                )}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <Badge variant="outline" className={cn(
                                                        "text-[9px] font-black tracking-widest uppercase",
                                                        grade === "exploratory" ? "text-emerald-500 border-emerald-200 bg-emerald-50" :
                                                        grade === "regulatory" ? "text-rose-500 border-rose-200 bg-rose-50" :
                                                        "text-blue-500 border-blue-200 bg-blue-50"
                                                    )}>
                                                        {grade}
                                                    </Badge>
                                                    {studyGrade === grade && <CheckCircle2 className="h-4 w-4 text-primary" />}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-black text-foreground uppercase tracking-tighter">
                                                        {grade === "exploratory" ? "Agile Discovery" : 
                                                         grade === "regulatory" ? "Evidence Submission" : "Standard Research"}
                                                    </h4>
                                                    <p className="text-[10px] text-muted-foreground leading-relaxed mt-1">
                                                        {grade === "exploratory" ? "Internal feasibility & rapid hypothesis testing." :
                                                         grade === "regulatory" ? "FDA/EMA submission-grade clinical evidence." :
                                                         "Peer-review quality observational research."}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <h2 className="text-[11px] font-black uppercase tracking-widest text-indigo-500 mb-4 flex items-center gap-2">
                                        <Sparkles className="h-3 w-3" /> Agentic Onboarding
                                    </h2>
                                    <HypothesisLab 
                                        onComplete={async (pico, traceId) => {
                                            console.log("Hypothesis Captured:", pico)
                                            let currentId = study?.id
                                            
                                            // 1. Create Study if needed
                                            if (!study) {
                                                const derivedStudyName = pico.population?.trim() || pico.outcome?.trim() || "Untitled RWE Study"
                                                const newStudy = await createStudy(derivedStudyName)
                                                currentId = newStudy?.id
                                                setStudyName(derivedStudyName)
                                            }
 
                                            // 2. Sync PICO artifact & Grade
                                            if (currentId) {
                                                const picoArtifact = {
                                                    id: `pico-${currentId}`,
                                                    type: "pico",
                                                    name: "Study Spec (Wizard)",
                                                    uri: `internal://evidence/pico/${currentId}`,
                                                    source: "manual",
                                                    metadata: { ...pico, grade: studyGrade }
                                                }
                                                
                                                await updateStudy({
                                                    grade: studyGrade,
                                                    artifacts: [...(study?.artifacts || []), picoArtifact as any]
                                                })

                                                // 3. Initialize Research Notebook (Agentic Call via Action)
                                                console.log("🧪 Initiating agentic notebook creation...")
                                                const notebookRes = await initializeStudyNotebookAction(currentId, studyName)
                                                
                                                if (notebookRes.success && notebookRes.artifact) {
                                                    await updateStudy({
                                                        artifacts: [...(study?.artifacts || []), picoArtifact as any, notebookRes.artifact as any]
                                                    })
                                                    console.log("Research Notebook provisioned:", notebookRes.artifact.id)
                                                }
                                                
                                                const notebookResultText = await triggerEvidenceAgentAction('notebook-agent', 
                                                    `Confirm research notebook initialized for study: ${studyName} with grade: ${studyGrade}.`
                                                )
                                                console.log("Notebook Agent Response:", notebookResultText.text)
                                            }

                                            if (traceId) setActiveTraceId(traceId)
                                        }}
                                    />
                                </section>
                            </div>
                        )}
                        {currentStep === 1 && (
                            <div className="space-y-8">
                                <InSilicoWorkbench 
                                    pico={capturedPico}
                                    traceId={activeTraceId}
                                />
                            </div>
                        )}
                        {currentStep === 2 && (
                            <AnalyticsExecutionLayer
                                status={analyticsStatus}
                                selectedMethod={selectedMethod}
                                onMethodSelect={setSelectedMethod}
                                onGenerate={handleGenerateAnalytics}
                                data={analyticsData}
                                onReconcile={handleReconcile}
                            />
                        )}
                        {currentStep === 3 && <DataLayerContent />}
                        {currentStep === 4 && <GovernanceLayerContent grade={studyGrade} />}
                        {currentStep === 5 && <ReportingLayerContent />}
                        {currentStep > 5 && (
                            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
                                <div className="h-16 w-16 rounded-2xl bg-card border border-border flex items-center justify-center shadow-sm">
                                    <Sparkles className="h-8 w-8 text-muted-foreground/40" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-foreground">{STEPS[currentStep].label} Layer</h3>
                                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">This regulatory-grade module is currently being finalized by the AI Supervisor.</p>
                                </div>
                            </div>
                        )}
                    </div>
                    {/* Readiness Report Overlay */}
            {readinessReport && (
                <GateReadinessReport
                    isOpen={readinessReport.isOpen}
                    onClose={() => setReadinessReport(null)}
                    missing={readinessReport.missing}
                    currentStage={study?.stage || "intake"}
                    nextStage={readinessReport.nextStage}
                    onAssist={(artifact: string) => {
                        console.log("Assisting with", artifact)
                        // Trigger agentic help
                    }}
                />
            )}
        </main>
            </div>
        </div>
    )
}


