"use client"

import { useEffect, useMemo, useState } from "react"
import { CheckCircle2, Sparkles, Bot, Wand2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StakeholderType } from "@/lib/evidence-center/types"
import { cn } from "@/lib/utils"
import { upsertWorkflowStudy } from "@/lib/evidence-center/workflow-studies"

type StepId = "template" | "objective" | "criteria" | "design"
type PicoElement = "population" | "intervention" | "comparator" | "outcome"

const ELEMENT_STEPS: Record<PicoElement, StepId[]> = {
    population: ["template", "objective", "criteria"],
    intervention: ["template", "objective", "design"],
    comparator: ["template", "objective", "design"],
    outcome: ["template", "objective", "design"],
}

interface StudyDraft {
    templateId: string
    studyObjective: string
    researchQuestion: string
    hypothesis: string
    detailA: string
    detailB: string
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
}


const focusTone: Record<StakeholderType, string> = {
    general: "cross-functional discovery",
    regulator: "regulatory-grade evidence",
    payer: "value and access decisions",
    hcp: "practice-level clinical utility",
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
    stakeholderMode,
    element = "population",
    onClose,
}: {
    stakeholderMode: StakeholderType
    element?: PicoElement
    onClose: (savedStudyId?: string) => void
}) {
    const config = elementConfig[element]
    const storageKey = storageKeyFor(element)
    const studyMetaKey = studyMetaKeyFor(element)

    const [activeStep, setActiveStep] = useState<StepId>("template")
    const [draft, setDraft] = useState<StudyDraft>(defaultDraft)
    const [isDraftHydrated, setIsDraftHydrated] = useState(false)
    const [currentStudyId, setCurrentStudyId] = useState<string | null>(null)
    const [isAgentLoopRunning, setIsAgentLoopRunning] = useState(false)
    const [agentSuggestions, setAgentSuggestions] = useState<AgentSuggestion[]>([])
    const [applyMode, setApplyMode] = useState<ApplyMode>("append")
    const [lastDraftSnapshot, setLastDraftSnapshot] = useState<StudyDraft | null>(null)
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
        const savedMetaRaw = localStorage.getItem(studyMetaKey)
        if (savedMetaRaw) {
            try {
                const parsed = JSON.parse(savedMetaRaw) as { studyId?: string }
                if (parsed?.studyId) {
                    setCurrentStudyId(parsed.studyId)
                }
            } catch {
                // Ignore malformed metadata.
            }
        }
        setIsDraftHydrated(true)
    }, [storageKey, studyMetaKey])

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

    const closeWithSave = () => {
        persistDraft(draft)
        const selectedTemplate = templates.find((template) => template.id === draft.templateId)
        const savedStudy = upsertWorkflowStudy({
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
        })
        setCurrentStudyId(savedStudy.id)
        if (typeof window !== "undefined") {
            localStorage.setItem(studyMetaKey, JSON.stringify({ studyId: savedStudy.id }))
        }
        onClose(savedStudy.id)
    }

    const isLastStep = activeIndex === ELEMENT_STEPS[element].length - 1
    const runAgenticLoop = async () => {
        setIsAgentLoopRunning(true)
        await new Promise((resolve) => setTimeout(resolve, 650))
        setAgentSuggestions(buildAgenticSuggestions(element, activeStep, draft, stakeholderMode))
        setIsAgentLoopRunning(false)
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
            <div className="flex-none px-8 py-6 border-b border-border/40 bg-background/50 backdrop-blur-md z-10 space-y-5">
                <div className="flex items-start justify-between gap-4 pr-12">
                    <div className="space-y-1">
                        <h2 className="text-3xl font-black tracking-tight text-foreground leading-none" data-testid={`${element}-workflow-title`}>
                            {config.title}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Design {element} strategy with specifications tuned for <span className="text-primary font-bold italic">{focusTone[stakeholderMode]}</span>.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-2" data-testid={`${element}-workflow-steps`}>
                    {ELEMENT_STEPS[element].map((step, index) => (
                        <div
                            key={step}
                            className={cn(
                                "rounded-xl border px-3 py-2 text-[10px] font-black uppercase tracking-widest transition-all text-center",
                                index <= activeIndex
                                    ? "border-primary/30 bg-primary/10 text-primary shadow-sm"
                                    : "border-border bg-muted/30 text-muted-foreground/30"
                            )}
                        >
                            {index + 1}. {step}
                        </div>
                    ))}
                </div>
            </div>

            {/* 2. Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
                {activeStep === "template" && (
                    <section className="space-y-4" data-testid={`${element}-template-step`}>
                        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">{config.stepTitle}</h3>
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
                                            "text-left rounded-2xl border p-6 transition-all group relative overflow-hidden",
                                            selected ? "border-primary bg-primary/5 ring-1 ring-primary/20 shadow-lg" : "border-border bg-card hover:border-primary/40 hover:bg-accent/5 hover:shadow-md"
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-2 relative z-10">
                                            <h4 className="text-sm font-black text-foreground tracking-tight underline-offset-4 decoration-primary/30 underline">{template.name}</h4>
                                            {selected && <CheckCircle2 className="h-5 w-5 text-primary" />}
                                        </div>
                                        <p className="mt-3 text-xs text-muted-foreground leading-relaxed relative z-10 line-clamp-2">{template.description}</p>
                                        <div className="mt-4 pt-4 border-t border-border/30">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-primary/80 relative z-10">Optimized for: {template.bestFor}</p>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </section>
                )}

                {activeStep === "objective" && (
                    <section className="space-y-6" data-testid={`${element}-objective-step`}>
                        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">Study Objectives</h3>
                        <div className="space-y-3">
                            <label htmlFor={`${element}-objective`} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">Study Objective</label>
                            <textarea
                                id={`${element}-objective`}
                                data-testid={`${element}-objective-input`}
                                value={draft.studyObjective}
                                onChange={(event) => updateDraft(prev => ({ ...prev, studyObjective: event.target.value }))}
                                placeholder={config.objectivePlaceholder}
                                className="w-full min-h-[120px] rounded-2xl border border-border bg-card p-4 text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-inner"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-3">
                                <label htmlFor={`${element}-research-question`} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">Research Question</label>
                                <Input
                                    id={`${element}-research-question`}
                                    data-testid={`${element}-research-question-input`}
                                    value={draft.researchQuestion}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, researchQuestion: event.target.value }))}
                                    placeholder={`What ${element} decision should this study answer?`}
                                    className="bg-card h-12 rounded-xl focus:ring-4 focus:ring-primary/5 transition-all border-border"
                                />
                            </div>
                            <div className="space-y-3">
                                <label htmlFor={`${element}-hypothesis`} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">Hypothesis (Optional)</label>
                                <textarea
                                    id={`${element}-hypothesis`}
                                    data-testid={`${element}-hypothesis-input`}
                                    value={draft.hypothesis}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, hypothesis: event.target.value }))}
                                    placeholder="State expected effect direction and rationale."
                                    className="w-full min-h-[100px] rounded-2xl border border-border bg-card p-4 text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-inner"
                                />
                            </div>
                        </div>
                    </section>
                )}

                {(activeStep === "design" || activeStep === "criteria") && (
                    <section className="space-y-6" data-testid={`${element}-${activeStep}-step`}>
                        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">{config.designTitle}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label htmlFor={`${element}-detail-a`} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">{config.detailALabel}</label>
                                <textarea
                                    id={`${element}-detail-a`}
                                    data-testid={`${element}-detail-a-input`}
                                    value={draft.detailA}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, detailA: event.target.value }))}
                                    placeholder={config.detailAPlaceholder}
                                    className="w-full min-h-[180px] rounded-2xl border border-border bg-card p-4 text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-inner"
                                />
                            </div>
                            <div className="space-y-3">
                                <label htmlFor={`${element}-detail-b`} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">{config.detailBLabel}</label>
                                <textarea
                                    id={`${element}-detail-b`}
                                    data-testid={`${element}-detail-b-input`}
                                    value={draft.detailB}
                                    onChange={(event) => updateDraft(prev => ({ ...prev, detailB: event.target.value }))}
                                    placeholder={config.detailBPlaceholder}
                                    className="w-full min-h-[180px] rounded-2xl border border-border bg-card p-4 text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all focus:border-primary/40 shadow-inner"
                                />
                            </div>
                        </div>
                    </section>
                )}

                {/* Agentic Suggestion Loop Panel */}
                <section className="rounded-[2rem] border border-primary/20 bg-primary/5 p-8 space-y-6 shadow-inner relative overflow-hidden group" data-testid={`${element}-agentic-panel`}>
                    <div className="flex items-center justify-between gap-4 relative z-10">
                        <div className="flex items-center gap-5">
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                <Bot className="h-7 w-7" />
                            </div>
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary italic mb-1">Agentic Design Loop</h3>
                                <p className="text-xs font-bold text-muted-foreground/60 leading-tight max-w-sm">Protocol Designer, Feasibility Analyst, and Bias Sentinel review current segment.</p>
                            </div>
                        </div>
                        <Button
                            type="button"
                            size="lg"
                            onClick={runAgenticLoop}
                            disabled={isAgentLoopRunning}
                            data-testid={`${element}-agentic-run`}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-black text-[10px] uppercase tracking-widest px-8 h-12 shadow-xl shadow-primary/20"
                        >
                            {isAgentLoopRunning ? (
                                <>
                                    <Sparkles className="h-4 w-4 mr-2 animate-pulse" />
                                    Synchronizing agents...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="h-4 w-4 mr-2" />
                                    Invoke Analysis
                                </>
                            )}
                        </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 relative z-10 border-t border-primary/10 pt-6">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/70 mr-4">Text Merging Logic</span>
                        {([
                            { id: "append", label: "Append" },
                            { id: "bulleted", label: "Protocol List" },
                            { id: "replace", label: "Hard Replace" },
                        ] as const).map((mode) => (
                            <button
                                key={mode.id}
                                type="button"
                                onClick={() => setApplyMode(mode.id)}
                                className={cn(
                                    "rounded-xl border px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all",
                                    applyMode === mode.id
                                        ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                        : "border-border bg-card text-muted-foreground hover:border-primary/50"
                                )}
                            >
                                {mode.label}
                            </button>
                        ))}
                        {lastDraftSnapshot && (
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={undoSuggestion}
                                className="ml-auto rounded-xl border-dashed h-9 text-[10px] font-black uppercase"
                            >
                                Revert last change
                            </Button>
                        )}
                    </div>

                    {agentSuggestions.length > 0 && (
                        <div className="grid grid-cols-1 gap-4 relative z-10 pt-2 animate-in fade-in slide-in-from-top-4 duration-500">
                            {agentSuggestions.map((suggestion, index) => (
                                <div key={suggestion.id} className="rounded-3xl border border-primary/10 bg-card p-6 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all group/sugg" data-testid={`${element}-agentic-suggestion-${index}`}>
                                    <div className="flex items-start justify-between gap-6">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-primary" />
                                                <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">{suggestion.agent}</p>
                                            </div>
                                            <h4 className="text-base font-black text-foreground tracking-tight underline-offset-4 decoration-primary/20 underline decoration-2">{suggestion.title}</h4>
                                            <p className="text-xs text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-4 py-1">{suggestion.rationale}</p>
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={() => applySuggestion(suggestion)}
                                            className="font-black text-[10px] uppercase tracking-widest px-6 h-10 mt-2 bg-accent/10 hover:bg-accent/20 text-accent-foreground border-none"
                                            data-testid={`${element}-agentic-apply-${index}`}
                                        >
                                            Apply to Draft
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* 3. Sticky Footer */}
            <div className="flex-none px-8 py-6 border-t border-border/40 bg-background/95 backdrop-blur-md z-[20] shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
                <div className="flex items-center justify-between gap-4">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={goBack}
                        disabled={activeIndex === 0}
                        className="font-black h-12 px-6 text-xs uppercase tracking-widest hover:bg-muted"
                    >
                        Previous Step
                    </Button>
                    <div className="flex items-center gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeWithSave}
                            className="font-black h-12 px-6 text-xs uppercase tracking-widest border-border shadow-sm hover:bg-muted"
                        >
                            Save and Close
                        </Button>
                        <Button
                            type="button"
                            onClick={isLastStep ? closeWithSave : goNext}
                            disabled={(activeStep === "template" && !canProceedFromTemplate) || (activeStep === "objective" && !canProceedFromObjective)}
                            data-testid={`${element}-workflow-next`}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-black h-12 px-10 text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-primary/30 active:scale-95 transition-all"
                        >
                            {isLastStep ? `Finalize ${element} Design` : "Next Design Step"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
