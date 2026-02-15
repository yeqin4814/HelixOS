"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
    BarChart3,
    Code2,
    Dna,
    Info,
    Library as LibIcon
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { WizardStep } from "@/lib/evidence-center/types"
import { DoubleProgrammingDiff } from "@/components/domain/evidence-center"

// Wizard Steps Mapping
const STEPS: WizardStep[] = [
    { id: "design", label: "Study Design", icon: FileText, sub: "TTE & Protocol" },
    { id: "analytics", label: "Analytics", icon: LayoutDashboard, sub: "Causal Methods" },
    { id: "data", label: "Data Layer", icon: Database, sub: "Synthetic Twins" },
    { id: "governance", label: "Governance", icon: ShieldCheck, sub: "Clean Room" },
    { id: "reporting", label: "Reporting", icon: Sparkles, sub: "CSR Drafting" }
]

type AnalyticsData = Omit<React.ComponentProps<typeof DoubleProgrammingDiff>, 'onReconcile'>

export default function NewStudyPage() {
    const router = useRouter()
    const [currentStep, setCurrentStep] = useState(0)
    const [showScenario, setShowScenario] = useState(false)
    const [studyName, setStudyName] = useState("")
    const [studyDescription, setStudyDescription] = useState("")
    const [nameError, setNameError] = useState(false)
    const [isGenerating, setIsGenerating] = useState(false)

    // Analytics State
    const [selectedMethod, setSelectedMethod] = useState<"iptw" | "msm" | "gformula">("iptw")
    const [analyticsStatus, setAnalyticsStatus] = useState<"idle" | "generating" | "reconciling" | "completed">("idle")
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)

    const handleGenerateAnalytics = async () => {
        setAnalyticsStatus("generating")
        // Simulate Agentic Double Programming
        await new Promise(resolve => setTimeout(resolve, 4000))

        // Mocking the agent response metadata based on the enhanced causal-inference.ts
        const mockData = {
            methodName: selectedMethod === "iptw" ? "Inverse Probability of Treatment Weighting" :
                selectedMethod === "msm" ? "Marginal Structural Model" : "G-Formula Standardization",
            primaryScript: {
                language: 'R',
                description: 'Primary script using weightit for robust propensity weighting.',
                code: `library(weightit)\n# Estimating weights for ${studyName}\nps <- weightit(treat ~ age + sex + hba1c, \n               data = df, \n               method = "ps", \n               estimand = "ATE")\n\n# Assessing balance\nbalance <- bal.tab(ps, un = TRUE)\nprint(summary(ps))`,
            },
            validationScript: {
                language: 'Python',
                description: 'Validation script using CausalLib to verify weighting consistency.',
                code: `from causallib.estimation import IPW\nfrom sklearn.linear_model import LogisticRegression\n\n# Validation for ${studyName}\nipw = IPW(LogisticRegression())\nipw.fit(X, y)\n\n# Compute weights and check overlap\nweights = ipw.compute_weights(X, y)\nprint(f"Mean weight: {weights.mean()}")`,
            },
            rationale: `Double programming for ${selectedMethod.toUpperCase()} ensures that the covariate balance logic is verified across different statistical ecosystems (R vs Python).`
        }

        setAnalyticsData(mockData)
        setAnalyticsStatus("reconciling")
    }

    const handleReconcile = () => {
        setAnalyticsStatus("completed")
    }

    const handleGenerateScenario = async () => {
        setIsGenerating(true)
        // Simulate agentic thought process
        await new Promise(resolve => setTimeout(resolve, 3000))
        setIsGenerating(false)
        setShowScenario(true)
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

    return (
        <div className="min-h-full bg-[#F8FAFC] flex flex-col">
            {/* Wizard Header */}
            <header className="bg-white border-b border-[#E2E8F0] px-8 py-4 flex items-center justify-between sticky top-0 z-10">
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
                <aside className="w-80 border-r border-[#E2E8F0] bg-white p-6 overflow-y-auto hidden md:block shadow-sm">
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
                                        isCurrent ? "border-[#8B5CF6] bg-white text-[#8B5CF6]" :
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
                <main className="flex-1 overflow-y-auto bg-slate-50/30">
                    <div className="max-w-5xl mx-auto p-12">
                        {currentStep === 0 && (
                            showScenario ?
                                <ScenarioContent onBack={() => setShowScenario(false)} /> :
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
                                />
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
                                <div className="h-16 w-16 rounded-2xl bg-white border border-border flex items-center justify-center shadow-sm">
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

function StudyDesignContent({
    onGenerate,
    studyName,
    setStudyName,
    studyDescription,
    setStudyDescription,
    nameError,
    isGenerating
}: {
    onGenerate: () => void,
    studyName: string,
    setStudyName: (val: string) => void,
    studyDescription: string,
    setStudyDescription: (val: string) => void,
    nameError?: boolean,
    isGenerating?: boolean
}) {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 1: Target Trial Emulation</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Define the hypothetical randomized trial you are emulating to ensure causal rigor and avoid common pitfalls like immortal time bias.
                </p>
            </section>

            {/* Study Identity Section */}
            <div className="p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm space-y-6">
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                        <label className={cn(
                            "text-xs font-bold uppercase tracking-widest transition-colors",
                            nameError ? "text-red-500" : "text-[#64748B]"
                        )}>
                            Study Name {nameError && <span className="lowercase font-medium ml-2 text-red-400 opacity-80">(Required to proceed)</span>}
                        </label>
                        <Input
                            value={studyName}
                            onChange={(e) => setStudyName(e.target.value)}
                            placeholder="e.g., GLP-1 vs SGLT2i Cardiovascular Risk Study"
                            className={cn(
                                "h-12 text-lg font-semibold bg-slate-50/50 border-slate-200 focus:bg-white transition-all shadow-none",
                                nameError && "border-red-300 bg-red-50/10 focus:border-red-500 focus:ring-red-500/10"
                            )}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-[#64748B]">Description</label>
                        <textarea
                            value={studyDescription}
                            onChange={(e) => setStudyDescription(e.target.value)}
                            placeholder="Describe the research objective and scientific rationale..."
                            className="w-full min-h-[100px] p-4 rounded-xl text-sm bg-slate-50/50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6] transition-all outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2 p-6 rounded-2xl border-2 border-[#E2E8F0] bg-white group hover:border-[#8B5CF6]/50 transition-all cursor-pointer shadow-sm hover:shadow-md">
                    <div className="flex items-start justify-between mb-4">
                        <div className="h-12 w-12 rounded-xl bg-[#F5F3FF] flex items-center justify-center text-[#8B5CF6]">
                            <LayoutDashboard className="h-6 w-6" />
                        </div>
                        <span className="text-[10px] font-bold bg-[#F5F3FF] text-[#8B5CF6] px-2 py-1 rounded-full uppercase tracking-tighter">Regulatory Grade</span>
                    </div>
                    <h3 className="text-lg font-bold mb-1 text-[#1E293B]">Causal Estimand Framework</h3>
                    <p className="text-sm text-muted-foreground">Specify Eligibility, Treatment Assignment, and Outcomes using the TTE framework.</p>
                </div>

                <div className="p-6 rounded-2xl border border-[#E2E8F0] bg-white space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#64748B]">Eligibility Criteria</h4>
                        <span className="h-5 w-5 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[10px] font-bold text-[#3B82F6]">3</span>
                    </div>
                    <div className="space-y-3">
                        {["Age ≥ 18 years", "Confirmed T2D Diagnosis", "6+ mo continuous enrollment"].map((rule, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-[#F8FAFC] border border-[#EFF6FF] text-sm font-medium text-[#475569]">
                                <CheckCircle2 className="h-4 w-4 text-[#3B82F6]" />
                                {rule}
                            </div>
                        ))}
                    </div>
                    <Button variant="ghost" className="w-full text-[#8B5CF6] text-xs font-bold hover:bg-[#F5F3FF] border border-dashed border-[#DDD6FE] mt-2"> + Add Inclusion Criterion</Button>
                </div>

                <div className="p-6 rounded-2xl border border-[#E2E8F0] bg-white space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#64748B]">Exclusion Criteria</h4>
                        <span className="h-5 w-5 rounded-full bg-[#FEF2F2] flex items-center justify-center text-[10px] font-bold text-[#EF4444]">3</span>
                    </div>
                    <div className="space-y-3">
                        {["Pregnancy", "End-stage renal disease", "Active participation in RCT"].map((rule, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-[#FDF2F2] border border-[#FEE2E2] text-sm font-medium text-[#991B1B]">
                                <div className="h-2 w-2 rounded-full bg-[#EF4444]" />
                                {rule}
                            </div>
                        ))}
                    </div>
                    <Button variant="ghost" className="w-full text-[#EF4444] text-xs font-bold hover:bg-[#FEF2F2] border border-dashed border-[#FECACA] mt-2"> + Add Exclusion Criterion</Button>
                </div>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/10 to-indigo-50 border border-[#8B5CF6]/20 flex gap-6 shadow-sm relative overflow-hidden group">
                <div className="absolute right-0 top-0 h-32 w-32 bg-white/20 rounded-full -mr-16 -mt-16 blur-3xl" />
                <div className="h-12 w-12 min-w-[48px] rounded-xl bg-[#8B5CF6] flex items-center justify-center text-white shadow-lg shadow-purple-200">
                    <Sparkles className="h-6 w-6" />
                </div>
                <div className="space-y-2 relative z-10">
                    <h4 className="text-md font-bold text-[#1E293B]">Cognitive Anchor: Agentic Proposal</h4>
                    <div className="mt-8 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 p-1 bg-blue-100 rounded-full">
                                <Info className="h-4 w-4 text-blue-600" />
                            </div>
                            <p className="text-sm text-[#64748B]">
                                I suggest a **Multi-Path Scenario** for the SAP. Based on ICH E6(R2), anchoring to Section 5.1.1 would strengthen the design. I have drafted 5 protocol scenarios for your review.
                            </p>
                        </div>
                        <Button
                            onClick={onGenerate}
                            disabled={isGenerating}
                            className="mt-4 w-full bg-[#006A9E] hover:bg-[#005a87] text-white flex items-center justify-center gap-2"
                        >
                            {isGenerating ? (
                                <>
                                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Analyzing Scenarios...
                                </>
                            ) : "Generate Scenarios"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ScenarioContent({ onBack }: { onBack: () => void }) {
    const scenarios = [
        { id: "v1", name: "Stringent Inclusion", description: "Narrow population focus to minimize confounding.", highlight: "Highest Bias Protection" },
        { id: "v2", name: "Relaxed Criteria", description: "Broad population to maximize real-world feasibility.", highlight: "Maximum Feasibility" },
        { id: "v3", name: "Adaptive Biomarker", description: "Sub-group stratification based on genetic markers.", highlight: "Best Regulatory Fit" },
        { id: "v4", name: "Longitudinal Focus", description: "Extended follow-up with conservative censoring.", highlight: "Long-term Durability" },
        { id: "v5", name: "Real-World Integration", description: "Leverages EHR-native proxies for secondary endpoints.", highlight: "Efficient Data Flow" },
    ]

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-[#1E293B]">Multi-Path Scenario Selection</h2>
                    <p className="text-[#64748B]">Review and select the most appropriate protocol design for your study.</p>
                </div>
                <Button variant="outline" onClick={onBack}>
                    Back to Canvas
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {scenarios.map((scenario) => (
                    <div key={scenario.id} className="group relative bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 transition-all hover:border-[#006A9E] hover:shadow-lg">
                        <div className="flex items-start justify-between mb-4">
                            <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded uppercase tracking-wider">
                                {scenario.id}
                            </span>
                            <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                        </div>
                        <h3 className="text-lg font-bold text-[#1E293B] mb-2">{scenario.name}</h3>
                        <p className="text-sm text-[#64748B] mb-6 leading-relaxed">
                            {scenario.description}
                        </p>
                        <div className="mt-auto pt-4 border-t border-[#E2E8F0]">
                            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                {scenario.highlight}
                            </span>
                        </div>
                        <Button className="mt-4 w-full bg-white border border-[#E2E8F0] text-[#1E293B] hover:bg-[#006A9E] hover:text-white transition-colors">
                            Select Scenario
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    )
}

function AnalyticsExecutionLayer({
    status,
    selectedMethod,
    onMethodSelect,
    onGenerate,
    data,
    onReconcile
}: {
    status: "idle" | "generating" | "reconciling" | "completed",
    selectedMethod: "iptw" | "msm" | "gformula",
    onMethodSelect: (val: "iptw" | "msm" | "gformula") => void,
    onGenerate: () => void,
    data: AnalyticsData | null,
    onReconcile: () => void
}) {
    if (status === "reconciling" && data) {
        return <DoubleProgrammingDiff {...data} onReconcile={onReconcile} />
    }

    if (status === "completed") {
        return (
            <div className="flex flex-col items-center justify-center py-20 animate-in fade-in zoom-in duration-500">
                <div className="h-20 w-20 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 mb-6 shadow-lg shadow-emerald-100">
                    <CheckCircle2 className="h-10 w-10" />
                </div>
                <h3 className="text-2xl font-bold text-[#1E293B]">Analytics Design Reconciled</h3>
                <p className="text-[#64748B] max-w-sm text-center mt-2 mb-8">
                    Primary and validation scripts have been aligned. The analytics logic is now locked and ready for the Data Layer.
                </p>
                <div className="flex gap-4">
                    <Button variant="outline" onClick={() => onMethodSelect("iptw")}>Reset Design</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 2: Analytics Execution</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Shift from basic statistics to robust causal inference. The platform automates regulatory-grade methods with built-in sensitivity analysis and Double Programming validation.
                </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <BarChart3 className="h-5 w-5" />
                        </div>
                        <h3 className="font-bold text-[#1E293B]">Causal Inference Methods</h3>
                    </div>
                    <div className="space-y-3">
                        {[
                            { id: "iptw", label: "IPTW Weighting", desc: "Automated propensity score weighting for broader inference." },
                            { id: "msm", label: "Marginal Structural Models", desc: "Handle time-varying confounders and treatments." },
                            { id: "gformula", label: "G-Formula", desc: "Standardized causal estimand prediction." }
                        ].map((m) => (
                            <div
                                key={m.id}
                                onClick={() => onMethodSelect(m.id as "iptw" | "msm" | "gformula")}
                                className={cn(
                                    "p-4 rounded-2xl border transition-all cursor-pointer group select-none",
                                    selectedMethod === m.id
                                        ? "bg-blue-50 border-blue-300 ring-1 ring-blue-100"
                                        : "bg-slate-50/50 border-[#E2E8F0] hover:border-blue-200"
                                )}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className={cn(
                                        "text-sm font-bold",
                                        selectedMethod === m.id ? "text-blue-900" : "text-[#1E293B]"
                                    )}>{m.label}</span>
                                    <div className={cn(
                                        "h-4 w-4 rounded-full border-2 transition-all",
                                        selectedMethod === m.id ? "border-blue-500 bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "border-slate-300"
                                    )} />
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">{m.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm flex flex-col justify-between space-y-8 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 h-32 w-32 bg-emerald-50/50 rounded-full -mr-16 -mt-16 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="space-y-6 relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                                <Code2 className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-[#1E293B]">Double Programming</h3>
                        </div>

                        <p className="text-sm text-muted-foreground leading-relaxed italic">
                            The Causal Inference Agent will generate separate **R** (Primary) and **Python** (Validation) scripts to ensure methodological consistency.
                        </p>

                        <div className="p-5 rounded-2xl bg-slate-900 text-slate-300 font-mono text-[11px] space-y-2 relative overflow-hidden border border-slate-700 shadow-inner">
                            <div className="text-slate-500"># IPTW Weighting Analysis</div>
                            <div>{"library(weightit)"}</div>
                            <div className="text-emerald-400 opacity-60">{"# [Agentic Logic Staging]"}</div>
                        </div>
                    </div>

                    <Button
                        onClick={onGenerate}
                        disabled={status === "generating"}
                        className="w-full bg-[#1E293B] hover:bg-[#0F172A] text-white font-bold h-14 rounded-2xl shadow-lg relative overflow-hidden"
                    >
                        {status === "generating" ? (
                            <div className="flex items-center gap-3">
                                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Synchronizing Scripts...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4" />
                                Generate Analytics Logic
                            </div>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    )
}




function DataLayerContent() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 3: Data Layer & Synthetic Sandbox</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Address data privacy and control arm limitations. Generate high-fidelity synthetic data or deploy pre-validated Digital Twins for counterfactual analysis.
                </p>
            </section>

            <div className="grid grid-cols-2 gap-8">
                <div className="p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                                <Dna className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-[#1E293B]">Synthetic Patient Data</h3>
                        </div>
                        <span className="text-[10px] font-bold bg-[#8B5CF6]/10 text-[#8B5CF6] px-2 py-1 rounded-md uppercase">GAN/VAE Powered</span>
                    </div>

                    <p className="text-xs text-muted-foreground">Generate a feasibility sandbox using generative models to test your protocol without PHI access.</p>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-[#1E293B]">Enable Synthetic Sandbox</span>
                                <span className="text-[10px] text-muted-foreground">Create 5,000 synthetic patient records</span>
                            </div>
                            <div className="h-6 w-11 bg-[#8B5CF6] rounded-full relative">
                                <div className="absolute right-1 top-1 h-4 w-4 bg-white rounded-full shadow-sm" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 rounded-xl border border-[#E2E8F0] bg-white text-center">
                                <div className="text-xs font-bold text-[#1E293B]">98.2%</div>
                                <div className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Fidelity Score</div>
                            </div>
                            <div className="p-3 rounded-xl border border-[#E2E8F0] bg-white text-center">
                                <div className="text-xs font-bold text-[#1E293B]">&lt; 0.1%</div>
                                <div className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Leakage Risk</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                <LibIcon className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-[#1E293B]">Digital Twin Library</h3>
                        </div>
                        <span className="text-[10px] font-bold bg-[#3B82F6]/10 text-[#3B82F6] px-2 py-1 rounded-md uppercase">Counterfactuals</span>
                    </div>

                    <div className="space-y-3">
                        {[
                            { name: "T2D Cardiovascular Model v4", type: "Oncology", status: "Validated" },
                            { name: "Renal Function Emulator", type: "Chronic Disease", status: "Validated" },
                            { name: "New Twin Generation", type: "Custom", status: "Agentic" }
                        ].map((twin, i) => (
                            <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-[#E2E8F0] hover:bg-slate-50 transition-colors cursor-pointer group">
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold text-[#1E293B] group-hover:text-[#8B5CF6] transition-colors">{twin.name}</span>
                                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">{twin.type}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 uppercase italic tracking-widest">{twin.status}</span>
                                    <ChevronRight className="h-4 w-4 text-slate-300" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

function GovernanceLayerContent() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 4: Governance & Clean Room</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Enforce strictly prespecified research. The &quot;Clean Room Supervisor&quot; locks the study design before any outcome data exposure.
                </p>
            </section>

            <div className="max-w-3xl mx-auto space-y-8">
                <div className="p-12 rounded-[40px] bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-2xl relative overflow-hidden text-center border-4 border-slate-700">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
                    <div className="relative z-10 flex flex-col items-center gap-6">
                        <div className="h-24 w-24 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center border-2 border-[#8B5CF6]/50 shadow-[0_0_50px_rgba(139,92,246,0.3)] group cursor-pointer hover:scale-110 transition-transform">
                            <Lock className="h-10 w-10 text-[#A78BFA]" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black uppercase tracking-tighter">Activate Clean Room Lockdown</h3>
                            <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                                Once activated, the SAP and TTE Protocol will be **Immutable**. Any outcome data access will be logged to an encrypted audit trail.
                            </p>
                        </div>
                        <Button className="mt-4 bg-[#A78BFA] hover:bg-[#8B5CF6] text-slate-900 font-black h-14 px-12 rounded-2xl text-lg uppercase tracking-widest shadow-xl">
                            Lock & Execute Study
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ReportingLayerContent() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4 text-center max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B5CF6]/10 text-[#8B5CF6] mb-2">
                    <Sparkles className="h-3 w-3" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Final Phase</span>
                </div>
                <h2 className="text-3xl font-black text-[#1E293B] tracking-tight">Regulatory Output Generation</h2>
                <p className="text-muted-foreground leading-relaxed text-[16px]">
                    Drafting submission-quality artifacts aligned with global RWE standards.
                </p>
            </section>
        </div>
    )
}
