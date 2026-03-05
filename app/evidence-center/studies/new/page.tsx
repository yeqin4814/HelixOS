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
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { WizardStep } from "@/lib/evidence-center/types"
import { DoubleProgrammingDiff } from "@/components/domain/evidence-center"
import { triggerEvidenceAgentAction, generateEvidenceAnalyticsObject } from "@/lib/actions/evidence-actions"
import { getSavedWorkflowStudyById, WorkflowElement } from "@/lib/evidence-center/workflow-studies"

// Wizard Steps Mapping
const STEPS: WizardStep[] = [
    { id: "design", label: "Study Design", icon: FileText, sub: "RWE & Protocol" },
    { id: "analytics", label: "Analytics", icon: LayoutDashboard, sub: "Causal Methods" },
    { id: "data", label: "Data Layer", icon: Database, sub: "Synthetic Twins" },
    { id: "governance", label: "Governance", icon: ShieldCheck, sub: "Clean Room" },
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
    const [isGenerating, setIsGenerating] = useState(false)
    const [selectedPicoType, setSelectedPicoType] = useState<WorkflowElement>("population")
    const [loadedStudyId, setLoadedStudyId] = useState<string | null>(null)
    const [loadedTemplateName, setLoadedTemplateName] = useState<string>("")

    // Analytics State
    const [selectedMethod, setSelectedMethod] = useState<"iptw" | "msm" | "gformula">("iptw")
    const [analyticsStatus, setAnalyticsStatus] = useState<"idle" | "generating" | "reconciling" | "completed">("idle")
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)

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

    const nextStep = () => {
        if (currentStep === 0) { // Original step 0 for name validation
            if (!studyName.trim()) {
                setNameError(true)
                return
            }
            setNameError(false)
            setCurrentStep(currentStep + 1)
            setShowScenario(false)
        } else if (currentStep < STEPS.length - 1) {
            setCurrentStep(currentStep + 1)
            setShowScenario(false)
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
        <div className="min-h-full bg-[#F8FAFC] flex flex-col">
            {/* Wizard Header */}
            <header className="bg-card border-b border-[#E2E8F0] px-8 py-4 flex items-center justify-between sticky top-0 z-10">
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
                        <h1 className="text-lg font-bold text-[#1E293B]">New RWE Study</h1>
                        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Mission Control • Step {currentStep + 1} of {STEPS.length}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button onClick={nextStep} className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white gap-2 transition-all shadow-sm shadow-purple-200">
                        {currentStep === STEPS.length - 1 ? "Complete Design" : "Next Phase"}
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar Navigation */}
                <aside className="w-80 border-r border-[#E2E8F0] bg-card p-6 overflow-y-auto hidden md:block shadow-sm">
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
                                        isCurrent ? "bg-[#F5F3FF] ring-1 ring-[#DDD6FE]" : "hover:bg-muted/50"
                                    )}
                                >
                                    <div className={cn(
                                        "h-10 w-10 min-w-[40px] rounded-lg flex items-center justify-center border-2 transition-colors",
                                        isCurrent ? "border-[#8B5CF6] bg-card text-[#8B5CF6]" :
                                            isPast ? "border-[#10B981] bg-[#ECFDF5] text-[#10B981]" :
                                                "border-[#E2E8F0] bg-muted text-muted-foreground"
                                    )}>
                                        {isPast ? <CheckCircle2 className="h-5 w-5" /> : <StepIcon className="h-5 w-5" />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className={cn(
                                            "text-sm font-bold uppercase tracking-tight",
                                            isCurrent ? "text-[#1E293B]" : "text-muted-foreground"
                                        )}>
                                            {step.label}
                                        </span>
                                        <span className="text-xs text-muted-foreground font-medium">{step.sub}</span>
                                    </div>
                                    {isCurrent && <div className="absolute right-4 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[#8B5CF6] animate-pulse" />}
                                </div>
                            )
                        })}
                    </div>

                    <div className="mt-12 p-4 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]">
                        <div className="flex items-center gap-2 mb-2">
                            <Lock className="h-4 w-4 text-[#64748B]" />
                            <h4 className="text-xs font-bold uppercase tracking-widest text-[#475569]">Governance Status</h4>
                        </div>
                        <p className="text-[11px] text-[#64748B] leading-relaxed">
                            Study design is currently <span className="text-[#8B5CF6] font-bold italic underline">Unrestricted</span>. Prespecification firewall will lock upon SAP completion.
                        </p>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto bg-muted/30/30">
                    <div className="max-w-5xl mx-auto p-12">
                        {currentStep === 0 && (
                            showScenario ? (
                                <ScenarioContent onBack={() => setShowScenario(false)} />
                            ) : (
                                <div className="space-y-6">
                                    <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h2 className="text-sm font-black uppercase tracking-wider text-indigo-700">Study Design Focus</h2>
                                                <p className="text-xs text-muted-foreground mt-1">Select PICO type to anchor this study design step.</p>
                                                {loadedStudyId && (
                                                    <p data-testid="loaded-study-banner" className="mt-2 text-[11px] font-semibold text-indigo-700">
                                                        Loaded from saved draft: {loadedStudyId} {loadedTemplateName ? `• Template: ${loadedTemplateName}` : ""}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {picoTypeOptions.map((option) => (
                                                <button
                                                    key={option.id}
                                                    type="button"
                                                    data-testid={`new-study-pico-${option.id}`}
                                                    onClick={() => setSelectedPicoType(option.id)}
                                                    className={cn(
                                                        "rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors",
                                                        selectedPicoType === option.id
                                                            ? "border-indigo-400 bg-indigo-100 text-indigo-700"
                                                            : "border-border bg-card text-muted-foreground hover:border-indigo-300"
                                                    )}
                                                >
                                                    {option.label}
                                                </button>
                                            ))}
                                        </div>
                                    </section>

                                    <StudyDesignContent
                                        onGenerate={handleGenerateScenario}
                                        studyName={studyName}
                                        setStudyName={(val) => {
                                            setStudyName(val)
                                            if (val.trim()) setNameError(false)
                                        }}
                                        studyDescription={studyDescription}
                                        setStudyDescription={setStudyDescription}
                                        nameError={nameError}
                                        isGenerating={isGenerating}
                                        selectedPicoType={selectedPicoType}
                                    />
                                </div>
                            )
                        )}
                        {currentStep === 1 && (
                            <AnalyticsExecutionLayer
                                status={analyticsStatus}
                                selectedMethod={selectedMethod}
                                onMethodSelect={setSelectedMethod}
                                onGenerate={handleGenerateAnalytics}
                                data={analyticsData}
                                onReconcile={handleReconcile}
                            />
                        )}
                        {currentStep === 2 && <DataLayerContent />}
                        {currentStep === 3 && <GovernanceLayerContent />}
                        {currentStep === 4 && <ReportingLayerContent />}
                        {currentStep > 4 && (
                            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
                                <div className="h-16 w-16 rounded-2xl bg-card border border-border flex items-center justify-center shadow-sm">
                                    <Sparkles className="h-8 w-8 text-muted-foreground/40" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-[#1E293B]">{STEPS[currentStep].label} Layer</h3>
                                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">This regulatory-grade module is currently being finalized by the AI Supervisor.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    )
}

import { ScenarioContent } from "@/components/domain/evidence-center/components/scenario-content"
import { StudyDesignContent } from "@/components/domain/evidence-center/components/study-design-content"
import { AnalyticsExecutionLayer } from "@/components/domain/evidence-center/components/analytics-execution-layer"
import { DataLayerContent } from "@/components/domain/evidence-center/components/data-layer-content"
import { GovernanceLayerContent, ReportingLayerContent } from "@/components/domain/evidence-center/components/governance-reporting-layer"
