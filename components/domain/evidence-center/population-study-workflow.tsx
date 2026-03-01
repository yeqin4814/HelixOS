"use client"

import { useEffect, useMemo, useState } from "react"
import { CheckCircle2, Sparkles, Bot, Wand2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StakeholderType } from "@/lib/evidence-center/types"
import { cn } from "@/lib/utils"
import { upsertWorkflowStudy } from "@/lib/evidence-center/workflow-studies"

type StepId = "template" | "objective" | "design"
type PicoElement = "population" | "intervention" | "comparator" | "outcome"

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

const STEP_ORDER: StepId[] = ["template", "objective", "design"]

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
                suggestedText: `${baseObjective} Anchor the template choice to primary decision use and pre-specify measurable success criteria.`,
            },
            {
                id: "template-feasibility",
                agent: "Feasibility Analyst",
                title: "Feasibility guardrail",
                rationale: "Pre-commit to minimum cohort completeness before advancing.",
                targetField: "researchQuestion",
                suggestedText: `${baseQuestion} Include explicit feasibility thresholds for coverage, follow-up, and coding completeness.`,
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
                suggestedText: `${baseObjective} Specify the expected effect direction and the decision this result will change.`,
            },
            {
                id: "objective-bias",
                agent: "Bias Sentinel",
                title: "Bias preemption note",
                rationale: "Reduce risk of time-zero and misclassification bias through explicit objective wording.",
                targetField: "hypothesis",
                suggestedText: `Hypothesis: ${element} definition and timing choices will reduce confounding risk while preserving interpretability for ${context}.`,
            },
        ]
    }

    return [
        {
            id: "design-protocol",
            agent: "Protocol Designer",
            title: "Design specification completeness",
            rationale: "Ensure operational clarity before analysis execution.",
            targetField: "detailA",
            suggestedText: `${draft.detailA || ""}\n- Add explicit operational rule IDs\n- Define unit of analysis and time anchor`,
        },
        {
            id: "design-feasibility",
            agent: "Feasibility Analyst",
            title: "Execution readiness",
            rationale: "Design should include feasibility and fallback rules.",
            targetField: "detailB",
            suggestedText: `${draft.detailB || ""}\n- Add fallback handling for sparse data\n- Add minimum sample requirements by subgroup`,
        },
        {
            id: "design-bias",
            agent: "Bias Sentinel",
            title: "Sensitivity analysis prompt",
            rationale: "Document at least one robustness check to support confidence.",
            targetField: "hypothesis",
            suggestedText: `${draft.hypothesis || "Hypothesis"} Include at least one sensitivity analysis to test robustness against measurement and selection bias.`,
        },
    ]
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
    const activeIndex = STEP_ORDER.indexOf(activeStep)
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
        const nextStep = STEP_ORDER[Math.min(activeIndex + 1, STEP_ORDER.length - 1)]
        setActiveStep(nextStep)
    }

    const goBack = () => {
        const previousStep = STEP_ORDER[Math.max(activeIndex - 1, 0)]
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

    const isLastStep = activeStep === "design"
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
        <div className="space-y-6">
            <div className="space-y-2">
                <h2 className="text-2xl font-black tracking-tight text-slate-900" data-testid={`${element}-workflow-title`}>
                    {config.title}
                </h2>
                <p className="text-sm text-slate-600">
                    Design {element} strategy with templates, objectives, and specifications tuned for {focusTone[stakeholderMode]}. Progress auto-saves to your local draft.
                </p>
            </div>

            <div className="grid grid-cols-3 gap-2" data-testid={`${element}-workflow-steps`}>
                {STEP_ORDER.map((step, index) => (
                    <div
                        key={step}
                        className={cn(
                            "rounded-xl border px-3 py-2 text-xs font-bold uppercase tracking-wider",
                            index <= activeIndex
                                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                                : "border-slate-200 bg-slate-50 text-slate-400"
                        )}
                    >
                        {index + 1}. {step}
                    </div>
                ))}
            </div>

            {activeStep === "template" && (
                <section className="space-y-3" data-testid={`${element}-template-step`}>
                    <h3 className="text-sm font-black uppercase tracking-wider text-slate-600">{config.stepTitle}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {templates.map((template) => {
                            const selected = draft.templateId === template.id
                            return (
                                <button
                                    key={template.id}
                                    type="button"
                                    data-testid={`${element}-template-${template.id}`}
                                    onClick={() => updateDraft(prev => ({ ...prev, templateId: template.id }))}
                                    className={cn(
                                        "text-left rounded-2xl border p-4 transition-colors",
                                        selected ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-white hover:border-indigo-300"
                                    )}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <h4 className="text-sm font-bold text-slate-900">{template.name}</h4>
                                        {selected && <CheckCircle2 className="h-4 w-4 text-indigo-600" />}
                                    </div>
                                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">{template.description}</p>
                                    <p className="mt-2 text-[11px] font-semibold text-indigo-700">Best for: {template.bestFor}</p>
                                </button>
                            )
                        })}
                    </div>
                </section>
            )}

            {activeStep === "objective" && (
                <section className="space-y-4" data-testid={`${element}-objective-step`}>
                    <h3 className="text-sm font-black uppercase tracking-wider text-slate-600">Study Objectives</h3>
                    <div className="space-y-2">
                        <label htmlFor={`${element}-objective`} className="text-xs font-bold uppercase tracking-wider text-slate-500">Study Objective</label>
                        <textarea
                            id={`${element}-objective`}
                            data-testid={`${element}-objective-input`}
                            value={draft.studyObjective}
                            onChange={(event) => updateDraft(prev => ({ ...prev, studyObjective: event.target.value }))}
                            placeholder={config.objectivePlaceholder}
                            className="w-full min-h-[96px] rounded-xl border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor={`${element}-research-question`} className="text-xs font-bold uppercase tracking-wider text-slate-500">Research Question</label>
                        <Input
                            id={`${element}-research-question`}
                            data-testid={`${element}-research-question-input`}
                            value={draft.researchQuestion}
                            onChange={(event) => updateDraft(prev => ({ ...prev, researchQuestion: event.target.value }))}
                            placeholder={`What ${element} decision should this study answer?`}
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor={`${element}-hypothesis`} className="text-xs font-bold uppercase tracking-wider text-slate-500">Hypothesis (Optional)</label>
                        <textarea
                            id={`${element}-hypothesis`}
                            data-testid={`${element}-hypothesis-input`}
                            value={draft.hypothesis}
                            onChange={(event) => updateDraft(prev => ({ ...prev, hypothesis: event.target.value }))}
                            placeholder="State expected effect direction and rationale."
                            className="w-full min-h-[84px] rounded-xl border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>
                </section>
            )}

            {activeStep === "design" && (
                <section className="space-y-4" data-testid={`${element}-design-step`}>
                    <h3 className="text-sm font-black uppercase tracking-wider text-slate-600">Design Specifications</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor={`${element}-detail-a`} className="text-xs font-bold uppercase tracking-wider text-slate-500">{config.detailALabel}</label>
                            <textarea
                                id={`${element}-detail-a`}
                                data-testid={`${element}-detail-a-input`}
                                value={draft.detailA}
                                onChange={(event) => updateDraft(prev => ({ ...prev, detailA: event.target.value }))}
                                placeholder={config.detailAPlaceholder}
                                className="w-full min-h-[128px] rounded-xl border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor={`${element}-detail-b`} className="text-xs font-bold uppercase tracking-wider text-slate-500">{config.detailBLabel}</label>
                            <textarea
                                id={`${element}-detail-b`}
                                data-testid={`${element}-detail-b-input`}
                                value={draft.detailB}
                                onChange={(event) => updateDraft(prev => ({ ...prev, detailB: event.target.value }))}
                                placeholder={config.detailBPlaceholder}
                                className="w-full min-h-[128px] rounded-xl border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                        </div>
                    </div>
                </section>
            )}

            <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-4" data-testid={`${element}-agentic-panel`}>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                            <Bot className="h-4 w-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black uppercase tracking-wider text-indigo-700">Agentic Design Loop</h3>
                            <p className="text-xs text-slate-600">Protocol Designer, Feasibility Analyst, and Bias Sentinel review this step.</p>
                        </div>
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        onClick={runAgenticLoop}
                        disabled={isAgentLoopRunning}
                        data-testid={`${element}-agentic-run`}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                        {isAgentLoopRunning ? (
                            <>
                                <Sparkles className="h-3.5 w-3.5 mr-1 animate-pulse" />
                                Running...
                            </>
                        ) : (
                            <>
                                <Wand2 className="h-3.5 w-3.5 mr-1" />
                                Run Agent Loop
                            </>
                        )}
                    </Button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">Apply Mode</span>
                    {([
                        { id: "append", label: "Append" },
                        { id: "replace", label: "Replace" },
                        { id: "bulleted", label: "Bulleted" },
                    ] as const).map((mode) => (
                        <button
                            key={mode.id}
                            type="button"
                            onClick={() => setApplyMode(mode.id)}
                            className={cn(
                                "rounded-md border px-2 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors",
                                applyMode === mode.id
                                    ? "border-indigo-300 bg-indigo-100 text-indigo-700"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200"
                            )}
                        >
                            {mode.label}
                        </button>
                    ))}
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={undoSuggestion}
                        disabled={!lastDraftSnapshot}
                        className="ml-auto"
                    >
                        Undo last apply
                    </Button>
                </div>

                {agentSuggestions.length > 0 && (
                    <div className="space-y-2">
                        {agentSuggestions.map((suggestion, index) => (
                            <div key={suggestion.id} className="rounded-xl border border-indigo-100 bg-white p-3" data-testid={`${element}-agentic-suggestion-${index}`}>
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <p className="text-[11px] font-black uppercase tracking-wider text-indigo-600">{suggestion.agent}</p>
                                        <h4 className="text-sm font-bold text-slate-900">{suggestion.title}</h4>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => applySuggestion(suggestion)}
                                        data-testid={`${element}-agentic-apply-${index}`}
                                    >
                                        Apply
                                    </Button>
                                </div>
                                <p className="mt-2 text-xs text-slate-600">{suggestion.rationale}</p>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="ghost" onClick={goBack} disabled={activeIndex === 0}>
                    Back
                </Button>
                <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" onClick={closeWithSave}>
                        Save and close
                    </Button>
                    <Button
                        type="button"
                        onClick={isLastStep ? closeWithSave : goNext}
                        disabled={(activeStep === "template" && !canProceedFromTemplate) || (activeStep === "objective" && !canProceedFromObjective)}
                        data-testid={`${element}-workflow-next`}
                    >
                        {isLastStep ? "Finish" : "Next"}
                    </Button>
                </div>
            </div>
        </div>
    )
}
