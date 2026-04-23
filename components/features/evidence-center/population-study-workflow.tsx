"use client"

import { useEffect, useMemo, useState } from "react"
import { CheckCircle2, Sparkles, Bot, Wand2 } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { StakeholderType } from "@/lib/evidence-center/types"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { upsertWorkflowStudyAsync } from "@/lib/evidence-center/workflow-studies"
import { DatasetRecommendationCard } from "./dataset-recommendation-card"
import { AttritionVisualizer } from "./attrition-visualizer"
import { FeasibilityCertificate } from "./feasibility-certificate"
import { DatasetRecommendation, AttritionReport, FeasibilityCertificateData } from "@/lib/evidence-center/types"

type StepId = "template" | "objective" | "criteria" | "source" | "design"
type PicoElement = "population" | "intervention" | "comparator" | "outcome"

const ELEMENT_STEPS: Record<PicoElement, StepId[]> = {
    population: ["template", "objective", "criteria", "source"],
    intervention: ["template", "objective", "source", "design"],
    comparator: ["template", "objective", "source", "design"],
    outcome: ["template", "objective", "source", "design"],
}

interface StudyDraft {
    templateId: string
    studyObjective: string
    researchQuestion: string
    hypothesis: string
    detailA: string
    detailB: string
    selectedSourceId: string
}
type DraftField = keyof StudyDraft

interface AgentSuggestion {
    id: string
    agent: "Protocol Designer" | "Feasibility Analyst" | "Bias Sentinel"
    title: string
    rationale: string
    targetField: DraftField
    suggestedText: string
}

type ApplyMode = "replace" | "append" | "bulleted"

const defaultDraft: StudyDraft = {
    templateId: "",
    studyObjective: "",
    researchQuestion: "",
    hypothesis: "",
    detailA: "",
    detailB: "",
    selectedSourceId: "",
}


const focusTone: Record<StakeholderType, string> = {
    general: "cross-functional discovery",
    regulator: "regulatory-grade evidence",
    payer: "value and access decisions",
    hcp: "practice-level clinical utility",
    guideline: "standard of care evolution",
}

const elementConfig: Record<PicoElement, {
    title: string
    stepTitle: string
    objectivePlaceholder: string
    designTitle: string
    detailALabel: string
    detailAPlaceholder: string
    detailBLabel: string
    detailBPlaceholder: string
    templates: Array<{ id: string, name: string, description: string, bestFor: string }>
}> = {
    population: {
        title: "Population Study Design",
        stepTitle: "Choose Population Template",
        objectivePlaceholder: "Define the primary population objective.",
        designTitle: "Inclusion & Exclusion Criteria",
        detailALabel: "Inclusion Criteria",
        detailAPlaceholder: "e.g., Adults >= 18 with confirmed diagnosis and 12-month baseline.",
        detailBLabel: "Exclusion Criteria",
        detailBPlaceholder: "e.g., Prior exposure conflicts, severe missing baseline data.",
        templates: [
            { id: "population-discovery", name: "Population Discovery Blueprint", description: "Balanced template for cohort framing and eligibility design.", bestFor: "Cross-functional framing" },
            { id: "population-target-trial", name: "Target Trial-Aligned Population", description: "Anchors index date and baseline windows to causal design.", bestFor: "Bias mitigation" },
        ],
    },
    intervention: {
        title: "Intervention Study Design",
        stepTitle: "Choose Intervention Template",
        objectivePlaceholder: "Define the intervention exposure objective.",
        designTitle: "Design Specifications",
        detailALabel: "Exposure Definition",
        detailAPlaceholder: "e.g., Drug + dose + route + administration window.",
        detailBLabel: "Adherence/Continuation Rules",
        detailBPlaceholder: "e.g., Grace period, persistence threshold, switching rules.",
        templates: [
            { id: "intervention-regimen", name: "Therapy Regimen Framework", description: "Defines intervention episodes, start windows, and treatment granularity.", bestFor: "Treatment-pattern precision" },
            { id: "intervention-pragmatic", name: "Pragmatic Exposure Template", description: "Optimizes for realistic treatment pathways in routine practice.", bestFor: "Real-world pathway modeling" },
        ],
    },
    comparator: {
        title: "Comparator Study Design",
        stepTitle: "Choose Comparator Template",
        objectivePlaceholder: "Define comparator strategy and decision rationale.",
        designTitle: "Design Specifications",
        detailALabel: "Comparator Definition",
        detailAPlaceholder: "e.g., Active comparator, standard-of-care, or historical benchmark.",
        detailBLabel: "Alignment & Matching Strategy",
        detailBPlaceholder: "e.g., Matching/weighting, baseline balance checks, index alignment.",
        templates: [
            { id: "comparator-active", name: "Active Comparator Template", description: "Selects clinically meaningful alternative treatment cohorts.", bestFor: "Decision-grade comparative evidence" },
            { id: "comparator-soc", name: "Standard-of-Care Comparator", description: "Defines routine care baselines and allowable treatment heterogeneity.", bestFor: "Market access and HTA use" },
        ],
    },
    outcome: {
        title: "Outcome Study Design",
        stepTitle: "Choose Outcome Template",
        objectivePlaceholder: "Define primary and secondary endpoint objectives.",
        designTitle: "Design Specifications",
        detailALabel: "Endpoint Specification",
        detailAPlaceholder: "e.g., Primary endpoint, hierarchy, and operational definitions.",
        detailBLabel: "Time Windows & Censoring",
        detailBPlaceholder: "e.g., Follow-up duration, censoring events, and analysis windows.",
        templates: [
            { id: "outcome-hierarchy", name: "Endpoint Hierarchy Blueprint", description: "Structures primary/secondary endpoints with pre-specified hierarchy.", bestFor: "Regulatory and publication readiness" },
            { id: "outcome-pragmatic", name: "Pragmatic Outcomes Template", description: "Optimizes endpoint capture for routine-care data availability.", bestFor: "Feasibility and interpretability" },
        ],
    },
}

const MOCK_RECOMMENDATIONS: DatasetRecommendation[] = [
    {
        asset: {
            id: "optum-ehr",
            title: "Optum EHR - Oncology Focus",
            domain: "Clinical",
            type: "Dataset",
            description: "De-identified longitudinal EHR data covering 100M+ lives with deep oncology clinical rich data.",
            trustScore: 98,
            freshness: "Monthly",
            owner: "Real World Data Team",
            tier: "Gold",
            standards: ["OMOP", "ICD-10"]
        },
        matchScore: 94,
        matchReason: "High coverage of oncology biomarkers (EGFR, ALK) and treatment lines.",
        overlapVariables: ["Diagnosis Code", "Treatment Start", "Biomarker Status", "OS"],
        missingVariables: ["PROs"],
        scientificRationale: "This dataset provides the most granular clinical evidence for secondary endpoints in NSCLC, despite missing patient-reported outcomes."
    },
    {
        asset: {
            id: "marketscan-claims",
            title: "IBM MarketScan - Commercial",
            domain: "Commercial",
            type: "Dataset",
            description: "Large-scale US claims data focused on commercial and medicare populations.",
            trustScore: 92,
            freshness: "Quarterly",
            owner: "RWE Core",
            tier: "Silver",
            standards: ["HL7"]
        },
        matchScore: 82,
        matchReason: "Exhaustive claims history for cost-neutrality and HTA submissions.",
        overlapVariables: ["Healthcare Cost", "Comorbidities", "Pharmacy Claims"],
        missingVariables: ["Clinical Staging", "Lab Values"],
        scientificRationale: "Ideal for economic modeling and payer landscape analysis, though clinical depth is limited for regulatory-grade evidence."
    }
]

const MOCK_ATTRITION_REPORT: AttritionReport = {
    originalCount: 1254000,
    finalCount: 18450,
    steps: [
        {
            label: "Inclusion: Age >= 18",
            description: "Adult population restriction.",
            remainingCount: 940000,
            attritionPercent: 0.75
        },
        {
            label: "Inclusion: NSCLC Diagnosis (ICD-10 C34)",
            description: "Deep clinical match for lung cancer registry.",
            remainingCount: 125000,
            attritionPercent: 0.1
        },
        {
            label: "Exclusion: Prior Immunotherapy",
            description: "Treatment naive requirement for current cohort.",
            remainingCount: 22000,
            attritionPercent: 0.017,
            isExclusion: true
        },
        {
            label: "Exclusion: Missing Biomarker Baseline",
            description: "Data completeness check for EGFR/ALK/PD-L1.",
            remainingCount: 18450,
            attritionPercent: 0.014,
            isExclusion: true
        }
    ]
}

function storageKeyFor(element: PicoElement) {
    return `helix_${element}_study_draft`
}

function studyMetaKeyFor(element: PicoElement) {
    return `helix_${element}_study_meta`
}

function buildAgenticSuggestions(
    element: PicoElement,
    step: StepId,
    draft: StudyDraft,
    stakeholderMode: StakeholderType
): AgentSuggestion[] {
    const context = focusTone[stakeholderMode]
    const baseObjective = draft.studyObjective.trim() || `Define a ${context} objective for ${element} strategy.`
    const baseQuestion = draft.researchQuestion.trim() || `How should ${element} be specified to support ${context}?`

    if (step === "template") {
        return [
            {
                id: "template-protocol",
                agent: "Protocol Designer",
                title: "Template selection rationale",
                rationale: "Align the template to the decision audience and analysis endpoint maturity.",
                targetField: "studyObjective",
                suggestedText: "Anchor the template choice to primary decision use and pre-specify measurable success criteria.",
            },
            {
                id: "template-feasibility",
                agent: "Feasibility Analyst",
                title: "Feasibility guardrail",
                rationale: "Pre-commit to minimum cohort completeness before advancing.",
                targetField: "researchQuestion",
                suggestedText: "Include explicit feasibility thresholds for coverage, follow-up, and coding completeness.",
            },
        ]
    }

    if (step === "objective") {
        return [
            {
                id: "objective-protocol",
                agent: "Protocol Designer",
                title: "Objective precision",
                rationale: "Clarify decision intent and measurable effect direction.",
                targetField: "studyObjective",
                suggestedText: "Specify the expected effect direction and the decision this result will change.",
            },
            {
                id: "objective-bias",
                agent: "Bias Sentinel",
                title: "Bias preemption note",
                rationale: "Reduce risk of time-zero and misclassification bias through explicit objective wording.",
                targetField: "hypothesis",
                suggestedText: `${element} definition and timing choices will reduce confounding risk while preserving interpretability for ${context}.`,
            },
        ]
    }

    if (step === "criteria" || step === "design") {
        return [
            {
                id: "design-protocol",
                agent: "Protocol Designer",
                title: step === "criteria" ? "Eligibility precision" : "Design specification completeness",
                rationale: "Ensure operational clarity before analysis execution.",
                targetField: "detailA",
                suggestedText: "- Add explicit operational rule IDs\n- Define unit of analysis and time anchor",
            },
            {
                id: "design-feasibility",
                agent: "Feasibility Analyst",
                title: "Execution readiness",
                rationale: "Design should include feasibility and fallback rules.",
                targetField: "detailB",
                suggestedText: "- Add fallback handling for sparse data\n- Add minimum sample requirements by subgroup",
            },
            {
                id: "design-bias",
                agent: "Bias Sentinel",
                title: "Sensitivity analysis prompt",
                rationale: "Document at least one robustness check to support confidence.",
                targetField: "hypothesis",
                suggestedText: "Include at least one sensitivity analysis to test robustness against measurement and selection bias.",
            },
        ]
    }

    return []
}

export function PopulationStudyWorkflow({
    stakeholderMode = 'general',
    element = "population",
    onClose,
    onStepChange,
    studyId,
}: {
    stakeholderMode: StakeholderType
    element?: PicoElement
    onClose: (savedStudyId?: string) => void
    onStepChange?: (step: StepId) => void
    studyId?: string
}) {
    const config = elementConfig[element]
    const storageKey = storageKeyFor(element)
    const studyMetaKey = studyMetaKeyFor(element)

    const [activeStep, setActiveStep] = useState<StepId>("template")

    useEffect(() => {
        onStepChange?.(activeStep)
    }, [activeStep, onStepChange])
    const [draft, setDraft] = useState<StudyDraft>(defaultDraft)
    const [isDraftHydrated, setIsDraftHydrated] = useState(false)
    const [currentStudyId, setCurrentStudyId] = useState<string | null>(studyId || null)
    const [isAgentLoopRunning, setIsAgentLoopRunning] = useState(false)
    const [agentSuggestions, setAgentSuggestions] = useState<AgentSuggestion[]>([])
    const [applyMode, setApplyMode] = useState<ApplyMode>("append")
    const [lastDraftSnapshot, setLastDraftSnapshot] = useState<StudyDraft | null>(null)
    const [showCertificate, setShowCertificate] = useState(false)
    const activeIndex = ELEMENT_STEPS[element].indexOf(activeStep)
    const templates = useMemo(() => config.templates, [config.templates])

    const persistDraft = (value: StudyDraft) => {
        if (typeof window === "undefined") return
        localStorage.setItem(storageKey, JSON.stringify(value))
    }

    const updateDraft = (updater: (previous: StudyDraft) => StudyDraft) => {
        setDraft((previous) => {
            const next = updater(previous)
            persistDraft(next)
            return next
        })
    }

    useEffect(() => {
        if (typeof window === "undefined") return
        const saved = localStorage.getItem(storageKey)
        if (saved) {
            try {
                const parsed = JSON.parse(saved) as StudyDraft
                setDraft({ ...defaultDraft, ...parsed })
            } catch {
                // Ignore malformed draft.
            }
        }
        
        // Hydrate study ID metadata
        const savedMetaRaw = localStorage.getItem(studyMetaKey)
        if (savedMetaRaw && !studyId) {
            try {
                const parsed = JSON.parse(savedMetaRaw) as { studyId?: string }
                if (parsed?.studyId) {
                    setCurrentStudyId(parsed.studyId)
                }
            } catch {
                // Ignore malformed metadata.
            }
        } else if (studyId) {
            setCurrentStudyId(studyId)
        }

        // --- NEW: API Hydration for Persistent State ---
        const fetchRemoteDraft = async (id: string) => {
            try {
                const response = await fetch(`/api/evidence/studies/${id}/workflow`)
                if (response.ok) {
                    const { workflow } = await response.json()
                    if (workflow) {
                        setDraft({
                            templateId: workflow.templateId || "",
                            studyObjective: workflow.studyObjective || "",
                            researchQuestion: workflow.researchQuestion || "",
                            hypothesis: workflow.hypothesis || "",
                            detailA: workflow.detailA || "",
                            detailB: workflow.detailB || "" ,
                            selectedSourceId: workflow.selectedSourceId || "",
                        })
                    }
                }
            } catch (error) {
                console.error("[PopulationStudyWorkflow] Failed to sync remote state:", error)
            }
        }

        if (studyId) {
            fetchRemoteDraft(studyId)
        }
        
        setIsDraftHydrated(true)
    }, [storageKey, studyMetaKey, studyId])

    useEffect(() => {
        if (!isDraftHydrated) return
        persistDraft(draft)
    }, [draft, isDraftHydrated])

    const canProceedFromTemplate = draft.templateId.length > 0
    const canProceedFromObjective = draft.studyObjective.trim().length > 0

    const goNext = () => {
        if (activeStep === "template" && !canProceedFromTemplate) return
        if (activeStep === "objective" && !canProceedFromObjective) return
        const nextStep = ELEMENT_STEPS[element][Math.min(activeIndex + 1, ELEMENT_STEPS[element].length - 1)]
        setActiveStep(nextStep)
    }

    const goBack = () => {
        const previousStep = ELEMENT_STEPS[element][Math.max(activeIndex - 1, 0)]
        setActiveStep(previousStep)
    }

    const closeWithSave = async () => {
        persistDraft(draft)
        const selectedTemplate = templates.find((template) => template.id === draft.templateId)
        const savedStudy = await upsertWorkflowStudyAsync({
            studyId: currentStudyId || undefined,
            element,
            stakeholderMode,
            templateId: draft.templateId,
            templateName: selectedTemplate?.name,
            studyObjective: draft.studyObjective,
            researchQuestion: draft.researchQuestion,
            hypothesis: draft.hypothesis,
            detailA: draft.detailA,
            detailB: draft.detailB,
            selectedSourceId: draft.selectedSourceId,
        })
        
        if (savedStudy && savedStudy.id) {
            setCurrentStudyId(savedStudy.id)
            if (typeof window !== "undefined") {
                localStorage.setItem(studyMetaKey, JSON.stringify({ studyId: savedStudy.id }))
            }
            onClose(savedStudy.id)
        } else {
            console.error("[PopulationStudyWorkflow] Failed to save study")
            onClose() // Fallback to close without ID
        }
    }

    const isLastStep = activeIndex === ELEMENT_STEPS[element].length - 1
    const runAgenticLoop = async () => {
        setIsAgentLoopRunning(true)
        try {
            const res = await fetch('/api/evidence/suggestions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ element, step: activeStep, draft, stakeholderMode })
            })
            const data = await res.json()
            if (data.suggestions) {
                setAgentSuggestions(data.suggestions)
            }
        } catch (error) {
            console.error("Failed to fetch agent suggestions", error)
        } finally {
            setIsAgentLoopRunning(false)
        }
    }

    const applySuggestion = (suggestion: AgentSuggestion) => {
        setLastDraftSnapshot(draft)
        updateDraft((previous) => ({
            ...previous,
            [suggestion.targetField]: mergeSuggestion(previous[suggestion.targetField], suggestion.suggestedText, applyMode),
        }))
    }

    const undoSuggestion = () => {
        if (!lastDraftSnapshot) return
        setDraft(lastDraftSnapshot)
        persistDraft(lastDraftSnapshot)
        setLastDraftSnapshot(null)
    }

    const mergeSuggestion = (current: string, suggested: string, mode: ApplyMode): string => {
        if (mode === "replace") return suggested
        if (mode === "append") {
            return current.trim().length === 0 ? suggested : `${current.trim()}\n${suggested}`
        }
        const bullets = suggested
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => (line.startsWith("- ") ? line : `- ${line}`))
            .join("\n")
        return current.trim().length === 0 ? bullets : `${current.trim()}\n${bullets}`
    }

    return (
        <div className="flex flex-col h-full w-full overflow-hidden bg-background">
            {/* 1. Sticky Header */}
            <div className="flex-none px-10 py-6 border-b border-border bg-background/40 backdrop-blur-3xl z-10 space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                            <span className="text-[10px] font-semibold text-primary/80">Active Protocol Design</span>
                        </div>
                        <h2 className="text-xl font-bold tracking-tight text-foreground" data-testid={`${element}-workflow-title`}>
                            {config.title}
                        </h2>
                        <p className="text-sm text-muted-foreground font-medium max-w-2xl">
                            Refining {element} strategy optimized for <span className="text-primary font-semibold">{focusTone[stakeholderMode]}</span>.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 p-1 rounded-xl bg-muted/50 border border-border w-fit" data-testid={`${element}-workflow-steps`}>
                    {ELEMENT_STEPS[element].map((step, index) => {
                        const isCompleted = index < activeIndex;
                        const isActive = index === activeIndex;
                        return (
                            <div
                                key={step}
                                className={cn(
                                    "px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-300",
                                    isActive
                                        ? "bg-white text-primary shadow-sm border border-border"
                                        : isCompleted
                                            ? "text-primary/70"
                                            : "text-muted-foreground/40"
                                )}
                            >
                                {step}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* 2. Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
                {activeStep === "template" && (
                    <section className="space-y-4" data-testid={`${element}-template-step`}>
                        <h3 className="text-[10px] font-semibold text-muted-foreground/60">{config.stepTitle}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {templates.map((template) => {
                                const selected = draft.templateId === template.id
                                return (
                                    <button
                                        key={template.id}
                                        type="button"
                                        data-testid={`${element}-template-${template.id}`}
                                        onClick={() => updateDraft(prev => ({ ...prev, templateId: template.id }))}
                                        className={cn(
                                            "text-left rounded-xl border p-5 transition-all group relative overflow-hidden",
                                            selected ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card hover:border-primary/40 hover:bg-muted/50"
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-2 relative z-10">
                                            <h4 className="text-sm font-bold text-foreground tracking-tight">{template.name}</h4>
                                            {selected && <CheckCircle2 className="h-4 w-4 text-primary" />}
                                        </div>
                                        <p className="mt-2 text-xs text-muted-foreground leading-relaxed relative z-10 line-clamp-2">{template.description}</p>
                                        <div className="mt-4 pt-4 border-t border-border">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-primary/80 relative z-10">Best for: {template.bestFor}</p>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </section>
                )}

                {activeStep === "objective" && (
                    <section className="space-y-6" data-testid={`${element}-objective-step`}>
                        <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">Study Objectives</h3>
                        <div className="space-y-2">
                            <label htmlFor={`${element}-objective`} className="text-[10px] font-semibold text-muted-foreground/60">Study Objective</label>
                            <textarea
                                id={`${element}-objective`}
                                data-testid={`${element}-objective-input`}
                                value={draft.studyObjective}
                                onChange={(event) => updateDraft(prev => ({ ...prev, studyObjective: event.target.value }))}
                                placeholder={config.objectivePlaceholder}
                                className="w-full min-h-[120px] rounded-lg border border-border bg-card p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-sm"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <label htmlFor={`${element}-research-question`} className="text-[10px] font-semibold text-muted-foreground/60">Research Question</label>
                                <Input
                                    id={`${element}-research-question`}
                                    data-testid={`${element}-research-question-input`}
                                    value={draft.researchQuestion}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, researchQuestion: event.target.value }))}
                                    placeholder={`What ${element} decision should this study answer?`}
                                    className="bg-card h-10 rounded-lg border-border shadow-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor={`${element}-hypothesis`} className="text-[10px] font-semibold text-muted-foreground/60">Hypothesis (Optional)</label>
                                <textarea
                                    id={`${element}-hypothesis`}
                                    data-testid={`${element}-hypothesis-input`}
                                    value={draft.hypothesis}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, hypothesis: event.target.value }))}
                                    placeholder="State expected effect direction and rationale."
                                    className="w-full min-h-[100px] rounded-lg border border-border bg-card p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-sm"
                                />
                            </div>
                        </div>
                    </section>
                )}

                {(activeStep === "design" || activeStep === "criteria") && (
                    <section className="space-y-6" data-testid={`${element}-${activeStep}-step`}>
                        <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">{config.designTitle}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor={`${element}-detail-a`} className="text-[10px] font-semibold text-muted-foreground/60">{config.detailALabel}</label>
                                <textarea
                                    id={`${element}-detail-a`}
                                    data-testid={`${element}-detail-a-input`}
                                    value={draft.detailA}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, detailA: event.target.value }))}
                                    placeholder={config.detailAPlaceholder}
                                    className="w-full min-h-[180px] rounded-lg border border-border bg-card p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor={`${element}-detail-b`} className="text-[10px] font-semibold text-muted-foreground/60">{config.detailBLabel}</label>
                                <textarea
                                    id={`${element}-detail-b`}
                                    data-testid={`${element}-detail-b-input`}
                                    value={draft.detailB}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, detailB: event.target.value }))}
                                    placeholder={config.detailBPlaceholder}
                                    className="w-full min-h-[180px] rounded-lg border border-border bg-card p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-sm"
                                />
                            </div>
                        </div>

                        {/* Attrition Panel */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-border/50">
                             <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <Bot className="h-4 w-4 text-primary" />
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary/80">Virtual Feasibility Insight</h4>
                                </div>
                                <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 space-y-3">
                                    <p className="text-xs font-semibold text-foreground">Estimated Analytic Power</p>
                                    <p className="text-xs text-muted-foreground leading-relaxed italic">
                                        "Based on current criteria, your analytic cohort is estimated at <span className="text-primary font-bold">18,450</span> patients. 
                                        The largest drop-off is due to the <b>NSCLC Diagnosis</b> filter (-85%). Recommended to verify coding mapping if count is below expectations."
                                    </p>
                                </div>
                             </div>
                             
                             <div className="bg-muted/10 rounded-2xl p-6 border border-border/50">
                                <AttritionVisualizer report={MOCK_ATTRITION_REPORT} />
                             </div>
                        </div>
                    </section>
                )}

                {activeStep === "source" && (
                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">Source Selection & Feasibility</h3>
                                <p className="text-sm font-medium text-foreground">Marketplace Concierge recommended these high-fidelity sources derived from your study objectives.</p>
                            </div>
                            <Badge variant="outline" className="rounded-full bg-primary/5 text-primary border-primary/20 gap-2 px-4 py-1">
                                <Sparkles className="h-3 w-3" />
                                Concierge Active
                            </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                            {MOCK_RECOMMENDATIONS.map((recommendation) => (
                                <DatasetRecommendationCard 
                                    key={recommendation.asset.id}
                                    recommendation={recommendation}
                                    isSelected={draft.selectedSourceId === recommendation.asset.id}
                                    onSelect={(id) => updateDraft(prev => ({ ...prev, selectedSourceId: id }))}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* Agentic Suggestion Loop Panel */}
                <section className="rounded-xl border border-border bg-muted/30 p-8 space-y-6 shadow-sm relative overflow-hidden group" data-testid={`${element}-agentic-panel`}>
                    <div className="flex items-center justify-between gap-4 relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/10 transition-transform group-hover:scale-105">
                                <Bot className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-1">Agentic Design Loop</h3>
                                <p className="text-xs font-medium text-muted-foreground/60 leading-tight max-w-sm">AI reviews protocol specifications.</p>
                            </div>
                        </div>
                        <Button
                            type="button"
                            size="lg"
                            onClick={runAgenticLoop}
                            disabled={isAgentLoopRunning}
                            data-testid={`${element}-agentic-run`}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-[10px] uppercase tracking-wider px-6 h-10 rounded-lg shadow-sm"
                        >
                            {isAgentLoopRunning ? (
                                <>
                                    <Sparkles className="h-3 w-3 mr-2 animate-pulse" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="h-3 w-3 mr-2" />
                                    Invoke Analysis
                                </>
                            )}
                        </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 relative z-10 border-t border-border pt-6">
                        <span className="text-[10px] font-semibold text-muted-foreground mr-2">Merging Strategy</span>
                        {([
                            { id: "append", label: "Append" },
                            { id: "bulleted", label: "List" },
                            { id: "replace", label: "Replace" },
                        ] as const).map((mode) => (
                            <button
                                key={mode.id}
                                type="button"
                                onClick={() => setApplyMode(mode.id)}
                                className={cn(
                                    "rounded-lg border px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all duration-300",
                                    applyMode === mode.id
                                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                        : "border-border bg-background text-muted-foreground hover:border-primary/50"
                                )}
                            >
                                {mode.label}
                            </button>
                        ))}
                        {lastDraftSnapshot && (
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={undoSuggestion}
                                className="ml-auto rounded-lg h-8 text-[10px] font-bold uppercase tracking-wider text-primary"
                            >
                                Undo
                            </Button>
                        )}
                    </div>

                    {agentSuggestions.length > 0 && (
                        <div className="grid grid-cols-1 gap-4 relative z-10 pt-4">
                            {agentSuggestions.map((suggestion, index) => (
                                <div key={suggestion.id} className="rounded-xl border border-border bg-card p-6 shadow-sm hover:border-primary/20 transition-all group/sugg" data-testid={`${element}-agentic-suggestion-${index}`}>
                                    <div className="flex items-start justify-between gap-6">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-primary" />
                                                <p className="text-[10px] font-semibold text-primary/80">{suggestion.agent}</p>
                                            </div>
                                            <h4 className="text-lg font-bold text-foreground tracking-tight group-hover/sugg:text-primary transition-colors">{suggestion.title}</h4>
                                            <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1.5 font-medium">{suggestion.rationale}</p>
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={() => applySuggestion(suggestion)}
                                            variant="secondary"
                                            className="font-bold text-[10px] uppercase tracking-wider px-4 h-9 rounded-lg shadow-sm"
                                            data-testid={`${element}-agentic-apply-${index}`}
                                        >
                                            Apply
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* 3. Feasibility Certificate Overlay */}
            {showCertificate && (
                <div className="absolute inset-0 z-[50] p-12 bg-background/80 backdrop-blur-md">
                    <FeasibilityCertificate 
                        data={{
                            studyId: currentStudyId || "WF-DRAFT-999",
                            studyTitle: draft.studyObjective || "New Population Study",
                            generatedAt: new Date().toLocaleDateString(),
                            datasetName: MOCK_RECOMMENDATIONS.find(r => r.asset.id === draft.selectedSourceId)?.asset.title || "Optum Oncology EHR",
                            ffpScore: 92,
                            ffpBreakdown: {
                                clinical: 94,
                                technical: 88,
                                regulatory: 95
                            },
                            analyticSample: MOCK_ATTRITION_REPORT.finalCount,
                            recommendation: "Go",
                            rationale: "The selected dataset provides comprehensive longitudinal follow-up and confirmed biomarker staging. The sample size of 18,450 is sufficient for a 1:1 propensity match with current intervention cohorts (estimated power > 0.9). No critical compliance gaps were identified in the source metadata.",
                            criticalGaps: ["PRO coverage is < 15%", "Estimated follow-up window < 12 months for 12% of cohort"]
                        }}
                        onClose={() => setShowCertificate(false)}
                    />
                </div>
            )}

            {/* 4. Sticky Footer */}
            <div className="flex-none px-8 py-4 border-t border-border bg-background/95 backdrop-blur-md z-[20] shadow-sm">
                <div className="flex items-center justify-between gap-4">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={goBack}
                        disabled={activeIndex === 0}
                        className="font-bold h-10 px-4 text-[10px] uppercase tracking-wider"
                    >
                        Back
                    </Button>
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeWithSave}
                            className="font-bold h-10 px-4 text-[10px] uppercase tracking-wider border-border shadow-sm"
                        >
                            Save & Close
                        </Button>
                        <Button
                            type="button"
                            onClick={isLastStep ? () => setShowCertificate(true) : goNext}
                            disabled={(activeStep === "template" && !canProceedFromTemplate) || (activeStep === "objective" && !canProceedFromObjective)}
                            data-testid={`${element}-workflow-next`}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 px-6 text-[10px] uppercase tracking-wider shadow-sm transition-all"
                        >
                            {isLastStep ? `Generate Feasibility Report` : "Next Step"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
