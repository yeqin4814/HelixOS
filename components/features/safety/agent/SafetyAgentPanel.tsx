"use client"

/**
 * SafetyAgentPanel — Elicit-inspired agent activity surface.
 *
 * DESIGN TRANSFORMATION:
 *   Before: "Commentary / Agent chat" sidebar toggle — chat bubble pattern
 *   After:  Embedded agent workflow surface — Elicit's "watch the agent work" pattern
 *
 * CopilotKit hooks:
 *   useAgent            — shared state + running status
 *   useHumanInTheLoop   — HITL literature screening (blocks agent until human decides)
 *   useFrontendTool     — agent pushes partial assessment to the UI
 *   useRenderTool       — renders extraction step streaming
 */

import { useState, useCallback, useEffect } from "react"
import {
  BookMarked,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react"
import { z } from "zod"
import { cn } from "@/lib/utils"
import {
  useAgent,
  useHumanInTheLoop,
  useFrontendTool,
  useRenderTool,
} from "@copilotkit/react-core/v2"

import { type AiCitation, type SafetySignalDisplay } from "../types"
import { parseSafetyAgentState } from "./agent-state"
import {
  type SafetyAgentSuggestion,
  useSafetyAgent,
} from "./use-safety-agent"
import {
  type SafetyWorkspaceTab,
} from "../layout/use-safety-workspace-state"
import { AgentWorkflowStepper } from "./AgentWorkflowStepper"

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface SafetyAgentPanelProps {
  activeTab: SafetyWorkspaceTab
  activeSignal?: SafetySignalDisplay
  onRefreshLiterature?: (signalId: string) => void
  onGenerateAiDraft?: (signalId: string) => void
  /** Called when user accepts an agent-pushed assessment */
  onAssessmentAccepted?: (assessment: string) => void
  /** Called when a real agent tool payload should be persisted into the case transcript */
  onCaseEvent?: (event: SafetyAgentCaseEvent) => void
  literatureLoading?: boolean
  draftLoading?: boolean
}

export interface SafetyAgentCaseEvent {
  id: string
  label: string
  prompt: string
  text: string
  citations: AiCitation[]
  processSteps: string[]
  query?: string
  filters?: string[]
  stepCounts?: Array<{ label: string; value: string }>
}

function CaseTranscriptReporter({
  event,
  onReport,
}: {
  event: SafetyAgentCaseEvent | null
  onReport?: (event: SafetyAgentCaseEvent) => void
}) {
  useEffect(() => {
    if (event && onReport) {
      onReport(event)
    }
  }, [event?.id])

  return null
}

function buildToolEventId(prefix: string, parts: Array<string | undefined>) {
  const normalized = parts
    .filter((value): value is string => Boolean(value && value.trim().length > 0))
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)

  return normalized ? `${prefix}-${normalized}` : prefix
}

function buildAssessmentCaseEvent({
  content,
  isFinal,
  status,
  query,
  filters,
  stepCounts,
}: {
  content?: string
  isFinal?: boolean
  status: string
  query?: string
  filters: string[]
  stepCounts: Array<{ label: string; value: string }>
}): SafetyAgentCaseEvent | null {
  const normalizedContent = content?.trim()
  if (!normalizedContent || (!isFinal && status !== "complete")) {
    return null
  }

  const id = buildToolEventId("assessment", [query, normalizedContent])

  return {
    id,
    label: "Assessment ready",
    prompt: query ?? "Active safety case",
    query,
    text: normalizedContent,
    citations: [
      {
        id: `${id}-assessment`,
        sourceType: "literature",
        label: "Safety agent pushed assessment",
      },
      {
        id: `${id}-workflow`,
        sourceType: "import_batch",
        label: "Active working case context",
      },
    ],
    processSteps: ["Received tool output", "Assessment ready"],
    filters,
    stepCounts,
  }
}

function buildEvidenceCaseEvent({
  studyTitle,
  studyType,
  finding,
  confidence,
  sourceQuote,
  result,
  status,
  query,
  filters,
}: {
  studyTitle?: string
  studyType?: string
  finding?: string
  confidence?: string
  sourceQuote?: string
  result?: string
  status: string
  query?: string
  filters: string[]
}): SafetyAgentCaseEvent | null {
  if (status !== "complete") {
    return null
  }

  const normalizedTitle = studyTitle?.trim()
  const normalizedFinding = finding?.trim()
  const normalizedQuote = sourceQuote?.trim()
  const normalizedResult = result?.trim()

  if (!normalizedTitle && !normalizedFinding && !normalizedQuote && !normalizedResult) {
    return null
  }

  const id = buildToolEventId("evidence", [query, normalizedTitle, normalizedFinding, normalizedResult])
  const text = [
    normalizedTitle ? `${normalizedTitle}.` : null,
    normalizedFinding ? `Finding: ${normalizedFinding}.` : null,
    normalizedQuote ? `Source quote: "${normalizedQuote}".` : null,
    normalizedResult ? `Result: ${normalizedResult}.` : null,
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ")

  return {
    id,
    label: "Evidence extracted",
    prompt: query ?? "Active safety case",
    query,
    text,
    citations: [
      {
        id: `${id}-study`,
        sourceType: "literature",
        label: normalizedTitle ?? "Extracted evidence object",
      },
      ...(confidence
        ? [
            {
              id: `${id}-confidence`,
              sourceType: "detection_rule" as const,
              label: `Confidence ${confidence}`,
            },
          ]
        : []),
    ],
    processSteps: ["Ran extraction", "Captured evidence object"],
    filters: [
      ...filters,
      ...(studyType?.trim() ? [`Study type: ${studyType.trim()}`] : []),
    ],
    stepCounts: [
      { label: "Evidence objects", value: "1" },
      ...(confidence ? [{ label: "Confidence", value: confidence }] : []),
    ],
  }
}

function buildScreeningCaseEvent({
  title,
  aiRecommendation,
  rationale,
  pmid,
  relevanceScore,
  status,
  query,
  filters,
}: {
  title?: string
  aiRecommendation?: string
  rationale?: string
  pmid?: string
  relevanceScore?: number
  status: string
  query?: string
  filters: string[]
}): SafetyAgentCaseEvent | null {
  const normalizedTitle = title?.trim()
  if (!normalizedTitle) {
    return null
  }

  const normalizedStatus = status.trim().toLowerCase()
  const id = buildToolEventId("screening", [query, normalizedTitle, normalizedStatus])
  const prompt = query ?? `Screen literature item: ${normalizedTitle}`
  const text = [
    `Literature screening checkpoint for ${normalizedTitle}.`,
    aiRecommendation ? `Agent recommendation: ${aiRecommendation}.` : null,
    typeof relevanceScore === "number" ? `Relevance score: ${relevanceScore.toFixed(1)}/5.` : null,
    rationale?.trim() ? `Rationale: ${rationale.trim()}.` : null,
    pmid?.trim() ? `PMID ${pmid.trim()}.` : null,
    normalizedStatus === "complete" ? "Screening decision captured." : "Waiting for reviewer decision.",
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ")

  return {
    id,
    label: normalizedStatus === "complete" ? "Literature screened" : "Literature screening",
    prompt,
    query,
    text,
    citations: [
      {
        id: `${id}-paper`,
        sourceType: "literature",
        label: normalizedTitle,
      },
      ...(pmid?.trim()
        ? [
            {
              id: `${id}-pmid`,
              sourceType: "import_batch" as const,
              label: `PMID ${pmid.trim()}`,
            },
          ]
        : []),
    ],
    processSteps: normalizedStatus === "complete"
      ? ["Rendered HITL checkpoint", "Captured reviewer decision"]
      : ["Rendered HITL checkpoint", "Awaiting reviewer decision"],
    filters,
    stepCounts: [
      { label: "Screened items", value: "1" },
      ...(typeof relevanceScore === "number"
        ? [{ label: "Relevance score", value: relevanceScore.toFixed(1) }]
        : []),
    ],
  }
}

// ---------------------------------------------------------------------------
// HITL screening card — Elicit paper screening pattern
// Rendered by useHumanInTheLoop when backend calls "screen_literature"
// ---------------------------------------------------------------------------

function LiteratureScreeningDecision({
  args,
  status,
  respond,
}: {
  args: {
    title?: string
    abstract?: string
    relevanceScore?: number
    aiRecommendation?: string
    rationale?: string
    pmid?: string
  }
  status: string
  respond?: ((result: unknown) => Promise<void>) | undefined
}) {
  const [exclusionReason, setExclusionReason] = useState("")
  const [expanded, setExpanded] = useState(false)

  const handleDecide = useCallback(
    async (decision: "include" | "exclude") => {
      if (!respond) return
      await respond({
        decision,
        exclusionReason: decision === "exclude" ? exclusionReason : undefined,
        pmid: args.pmid,
      })
    },
    [respond, exclusionReason, args.pmid],
  )

  const score = args.relevanceScore ?? 0
  const isCompleted = status === "Complete"

  return (
    <div
      className={cn(
        "rounded-[20px] border p-4 transition",
        isCompleted
          ? "border-stone-700/40 bg-white/[0.02]"
          : "border-sky-500/20 bg-sky-500/6",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black uppercase tracking-[0.22em] text-stone-500">
              Literature screening
            </span>
            {args.pmid && (
              <span className="text-[9px] font-black text-stone-600">PMID {args.pmid}</span>
            )}
          </div>
          <p className="mt-1 text-sm font-semibold leading-5 text-stone-100">
            {args.title ?? "Untitled reference"}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span
            className={cn(
              "rounded-full border px-2 py-1 text-[10px] font-black",
              score >= 4
                ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                : score >= 2.5
                  ? "border-amber-500/30 bg-amber-500/12 text-amber-300"
                  : "border-stone-700/40 bg-white/[0.03] text-stone-500",
            )}
          >
            {score.toFixed(1)}/5
          </span>
          <span className="pv-ai-label text-[9px] font-black uppercase tracking-[0.18em] text-stone-600">
            [AI]
          </span>
        </div>
      </div>

      {args.aiRecommendation && (
        <div
          className={cn(
            "mt-3 flex items-center gap-2 rounded-[12px] border px-3 py-2",
            args.aiRecommendation === "include"
              ? "border-emerald-500/20 bg-emerald-500/8 text-emerald-300"
              : "border-rose-500/20 bg-rose-500/8 text-rose-300",
          )}
        >
          {args.aiRecommendation === "include" ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <XCircle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">
            Agent suggests: {args.aiRecommendation}
          </span>
        </div>
      )}

      {args.rationale && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-stone-500 hover:text-stone-400"
          >
            {expanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
            Rationale
          </button>
          {expanded && (
            <blockquote className="mt-2 rounded-[12px] border-l-2 border-sky-500/30 bg-sky-500/5 px-3 py-2">
              <p className="text-[11px] italic leading-5 text-sky-200">&ldquo;{args.rationale}&rdquo;</p>
            </blockquote>
          )}
        </div>
      )}

      {status === "Executing" && respond && (
        <div className="mt-4 space-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleDecide("include")}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/12 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Include
            </button>
            <button
              type="button"
              onClick={() => handleDecide("exclude")}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/12 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-rose-300 transition hover:bg-rose-500/20"
            >
              <XCircle className="h-3.5 w-3.5" />
              Exclude
            </button>
          </div>
          <input
            type="text"
            value={exclusionReason}
            onChange={(e) => setExclusionReason(e.target.value)}
            placeholder="Exclusion reason (if excluding)…"
            className="w-full rounded-[14px] border border-white/8 bg-stone-950/60 px-3 py-2 text-[11px] text-stone-300 outline-none placeholder:text-stone-600"
          />
        </div>
      )}

      {isCompleted && (
        <div className="mt-3 text-[10px] font-black uppercase tracking-[0.18em] text-stone-600">
          Screened · {args.aiRecommendation ?? "reviewed"}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Evidence extraction step — rendered by useRenderTool when agent extracts
// ---------------------------------------------------------------------------

function EvidenceExtractionStep({
  name,
  parameters,
  status,
  result,
}: {
  name: string
  parameters: {
    studyTitle?: string
    finding?: string
    confidence?: string
    sourceQuote?: string
  }
  status: string
  result?: string
}) {
  const isComplete = status === "complete"
  return (
    <div className={cn(
      "rounded-[18px] border p-3.5 transition",
      isComplete ? "border-sky-500/20 bg-sky-500/6" : "border-white/6 bg-white/[0.025]",
    )}>
      <div className="flex items-center gap-2">
        {isComplete ? (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
        ) : (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-stone-500" />
        )}
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">{name}</span>
      </div>
      {parameters.studyTitle && (
        <p className="mt-2 text-sm font-semibold leading-5 text-stone-200">{parameters.studyTitle}</p>
      )}
      {isComplete && parameters.finding && (
        <p className="mt-1.5 text-[11px] leading-5 text-stone-400">
          <span className="font-bold text-stone-300">Finding:</span> {parameters.finding}
        </p>
      )}
      {isComplete && parameters.sourceQuote && (
        <blockquote className="mt-2 rounded-[10px] border-l-2 border-sky-500/30 bg-sky-500/5 px-2.5 py-1.5">
          <p className="text-[10px] italic leading-5 text-sky-300">&ldquo;{parameters.sourceQuote}&rdquo;</p>
        </blockquote>
      )}
      {result && <p className="mt-2 text-[10px] text-emerald-400">{result}</p>}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main panel
// ---------------------------------------------------------------------------

export function SafetyAgentPanel({
  activeTab,
  activeSignal,
  onRefreshLiterature,
  onGenerateAiDraft,
  onAssessmentAccepted,
  onCaseEvent,
  literatureLoading = false,
  draftLoading = false,
}: SafetyAgentPanelProps) {
  // Legacy hook kept for quick-action context awareness
  const { quickActions } = useSafetyAgent(activeTab, activeSignal)

  const { agent } = useAgent({ agentId: "safety-agent" })
  const agentState = parseSafetyAgentState(agent.state)
  const analysisQuery =
    agentState.query ??
    (activeSignal
      ? `product:"${activeSignal.product}" AND event:"${activeSignal.event}" AND source_period:"${activeSignal.sourcePeriod}"`
      : undefined)
  const appliedFilters =
    agentState.filters.length > 0
      ? agentState.filters
      : activeSignal
      ? [
          `State: ${activeSignal.state.replace("_", " ")}`,
          `Assignee: ${activeSignal.assignee}`,
          `Source: ${activeSignal.sourceVersion}`,
        ]
      : []
  const analysisStepCounts =
    agentState.stepCounts.length > 0
      ? agentState.stepCounts
      : activeSignal
      ? [
          { label: "Search hits", value: String(activeSignal.literatureCount) },
          { label: "Screened items", value: String((activeSignal.literatureLinks ?? []).length) },
          { label: "Evidence blocks", value: String(activeSignal.evidence.length) },
          { label: "Citations", value: String(activeSignal.aiAssessment?.citations.length ?? 0) },
        ]
      : []

  // HITL: Backend calls "screen_literature" → renders inline Elicit-style card
  useHumanInTheLoop({
    agentId: "safety-agent",
    name: "screen_literature",
    description: "Ask the PV reviewer to screen a literature item for signal relevance.",
    parameters: z.object({
      title: z.string().describe("Paper title"),
      abstract: z.string().optional(),
      relevanceScore: z.number().min(0).max(5).optional(),
      aiRecommendation: z.enum(["include", "exclude"]).optional(),
      rationale: z.string().optional(),
      pmid: z.string().optional(),
    }),
    render: ({ args, status, respond }) => {
      const caseEvent = buildScreeningCaseEvent({
        title: args.title,
        aiRecommendation: args.aiRecommendation,
        rationale: args.rationale,
        pmid: args.pmid,
        relevanceScore: args.relevanceScore,
        status,
        query: analysisQuery,
        filters: appliedFilters,
      })

      return (
        <>
          <CaseTranscriptReporter event={caseEvent} onReport={onCaseEvent} />
          <LiteratureScreeningDecision
            args={args as Parameters<typeof LiteratureScreeningDecision>[0]["args"]}
            status={status}
            respond={respond}
          />
        </>
      )
    },
  })

  // Frontend tool: Agent pushes assessment content to the UI
  useFrontendTool({
    agentId: "safety-agent",
    name: "push_assessment",
    description: "Push streaming AI assessment update to the Safety workspace.",
    parameters: z.object({
      content: z.string(),
      isFinal: z.boolean().optional(),
    }),
    render: ({ args, status }) => {
      if (!args.content) return null
      const caseEvent = buildAssessmentCaseEvent({
        content: args.content,
        isFinal: args.isFinal,
        status,
        query: analysisQuery,
        filters: appliedFilters,
        stepCounts: analysisStepCounts,
      })
      return (
        <>
          <CaseTranscriptReporter event={caseEvent} onReport={onCaseEvent} />
          <div className="rounded-[16px] border border-amber-500/15 bg-amber-500/6 p-3.5">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="pv-ai-label text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
                {args.isFinal ? "Assessment ready" : "Drafting…"}
                {status !== "complete" && <Loader2 className="ml-2 inline h-3 w-3 animate-spin" />}
              </span>
            </div>
            <p className="text-sm leading-6 text-stone-200">{args.content}</p>
            {args.isFinal && onAssessmentAccepted && (
              <button
                type="button"
                onClick={() => onAssessmentAccepted(args.content ?? "")}
                className="mt-3 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300 transition hover:bg-emerald-500/20"
              >
                Accept assessment
              </button>
            )}
          </div>
        </>
      )
    },
  })

  // Streaming tool: Renders evidence extraction steps as they arrive
  useRenderTool({
    agentId: "safety-agent",
    name: "extract_evidence",
    parameters: z.object({
      studyTitle: z.string().optional(),
      studyType: z.string().optional(),
      population: z.string().optional(),
      finding: z.string().optional(),
      confidence: z.enum(["high", "medium", "low"]).optional(),
      sourceQuote: z.string().optional(),
    }),
    render: ({ name, parameters, status, result }) => {
      const caseEvent = buildEvidenceCaseEvent({
        studyTitle: parameters.studyTitle,
        studyType: parameters.studyType,
        finding: parameters.finding,
        confidence: parameters.confidence,
        sourceQuote: parameters.sourceQuote,
        result,
        status,
        query: analysisQuery,
        filters: appliedFilters,
      })

      return (
        <>
          <CaseTranscriptReporter event={caseEvent} onReport={onCaseEvent} />
          <EvidenceExtractionStep
            name={name}
            parameters={parameters}
            status={status}
            result={result}
          />
        </>
      )
    },
  })

  const agentNextAction = agentState?.insight ?? agentState?.stepDetail ?? undefined
  const sourceClasses = Array.from(new Set([
    activeSignal?.sourceVersion ? "Import batch" : null,
    activeSignal?.disproportionalityLabel ? "Detection rule" : null,
    activeSignal?.literatureCount ? "Literature" : null,
    activeSignal?.faersAnalysis ? "FAERS cases" : null,
  ].filter((value): value is string => Boolean(value))))
  const sourcesConsideredCount =
    (activeSignal?.literatureLinks?.length ?? 0) +
    (activeSignal?.evidence.length ?? 0) +
    (activeSignal?.aiAssessment?.citations.length ?? 0)
  return (
    <section className="space-y-4">
      {/* Header: agent identity + live status */}
      <div className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/[0.05]">
              <Bot className="h-4 w-4 text-slate-700 dark:text-stone-300" />
              {agent.isRunning && (
                <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
                </span>
              )}
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
                Safety Agent
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-stone-100">
                {agent.isRunning
                  ? agentState?.workflowStep ?? agentState?.stepDetail ?? "Reasoning…"
                  : activeSignal
                    ? `${activeSignal.product} / ${activeSignal.event}`
                    : "Ready"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 dark:border-amber-500/20 dark:bg-amber-500/8">
            <Sparkles className="h-3 w-3 text-amber-400/80" />
            <span className="text-[9px] font-black uppercase tracking-[0.22em] text-amber-800 dark:text-amber-300">
              Reviewer-guided
            </span>
          </div>
        </div>

        {/* Workflow stepper embedded in panel */}
        <div className="mt-4 overflow-x-auto">
          <AgentWorkflowStepper
            completedSteps={activeSignal ? inferCompletedSteps(activeSignal) : []}
            currentStep={
              activeTab === "review" ? "assess" : activeTab === "reports" ? "export" : "screen"
            }
          />
        </div>
      </div>

      {/* Signal context */}
      {activeSignal && (
        <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.025]">
          <div className="flex items-start gap-3">
            <BookMarked className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400/70" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
                Active signal
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-stone-100">
                {activeSignal.product}
                <span className="mx-2 text-slate-300 dark:text-stone-600">/</span>
                <span className="text-slate-600 dark:text-stone-300">{activeSignal.event}</span>
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-stone-500">
                {activeSignal.disproportionalityLabel} {activeSignal.disproportionalityValue}
                <span className="mx-2 text-slate-300 dark:text-stone-700">·</span>
                {activeSignal.literatureCount} papers
                <span className="mx-2 text-slate-300 dark:text-stone-700">·</span>
                {activeSignal.state}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeSignal && (
        <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.025]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
                Ran analysis
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">
                {activeSignal.product} / {activeSignal.event}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-stone-500">
                Searched {activeSignal.sourcePeriod} from {activeSignal.sourceVersion} and kept the active review scoped to the selected product-event pair.
              </p>
            </div>
            <div className="rounded-[18px] border border-slate-200 bg-white/90 px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                Sources considered
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-stone-100">
                {sourcesConsideredCount}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-stone-500">
                {activeSignal.literatureCount} literature hits · {activeSignal.evidence.length} evidence blocks
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {sourceClasses.map((sourceClass) => (
              <span
                key={sourceClass}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300"
              >
                {sourceClass}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-5 text-slate-500 dark:text-stone-500">
            Last literature refresh {activeSignal.lastRefresh}. Keep reviewer acceptance separate from machine-authored draft generation.
          </p>
        </div>
      )}

      {activeSignal && analysisQuery && (
        <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.025]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
                Analysis trace
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">
                Concrete query and counts behind the current agent context.
              </p>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300">
              {activeTab === "reports" ? "Report trace" : activeTab === "review" ? "Review trace" : "Discovery trace"}
            </span>
          </div>

          <div className="mt-4 rounded-[18px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
              Query
            </p>
            <p className="mt-2 break-words text-sm leading-6 text-slate-700 dark:text-stone-300">
              {analysisQuery}
            </p>
          </div>

          <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="rounded-[18px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                Applied filters
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {appliedFilters.map((filter) => (
                  <span
                    key={filter}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-300"
                  >
                    {filter}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[18px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                Step counts
              </p>
              <div className="mt-3 space-y-2">
                {analysisStepCounts.map((entry) => (
                  <div key={entry.label} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-600 dark:text-stone-300">{entry.label}</span>
                    <span className="font-semibold text-slate-900 dark:text-stone-100">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSignal && (
        <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.025]">
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
            Agent actions
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
            Run evidence-scoped agent workflows from the rail while keeping reviewer approval and state transitions under human control.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onRefreshLiterature?.(activeSignal.id)}
              disabled={literatureLoading}
              className="rounded-full border border-sky-300 bg-sky-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-sky-800 transition enabled:hover:bg-sky-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-100 dark:enabled:hover:bg-sky-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
            >
              {literatureLoading ? "Refreshing literature..." : "Refresh literature"}
            </button>
            <button
              type="button"
              onClick={() => onGenerateAiDraft?.(activeSignal.id)}
              disabled={draftLoading}
              className="rounded-full border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 transition enabled:hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-100 dark:enabled:hover:bg-amber-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
            >
              {draftLoading ? "Generating draft..." : activeTab === "reports" ? "Generate report draft" : "Generate AI draft"}
            </button>
          </div>
        </div>
      )}

      {/* Agent suggested next action */}
      {agentNextAction && !agent.isRunning && (
        <div className="rounded-[22px] border border-sky-500/15 bg-sky-500/6 p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-sky-400">
            Agent suggestion
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-300">{agentNextAction}</p>
        </div>
      )}

      {/* Empty state */}
      {!activeSignal && !agent.isRunning && (
        <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.025]">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-stone-600">
            No signal selected
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-500">
            Select a signal to start evidence-scoped review. Until then, the agent can only provide ambient portfolio guidance from the command bar below.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {quickActions.slice(0, 3).map((action) => (
              <span
                key={action.id}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-600 dark:border-white/8 dark:bg-white/[0.03] dark:text-stone-600"
              >
                {action.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Helper — infer completed workflow steps from signal state
// ---------------------------------------------------------------------------

function inferCompletedSteps(signal: SafetySignalDisplay): string[] {
  const steps: string[] = ["detect"]
  if ((signal.literatureLinks ?? []).length > 0) steps.push("screen")
  if (signal.evidence.length > 1) steps.push("extract")
  if (signal.aiAssessment) steps.push("assess")
  if (signal.lastExportArtifact) steps.push("export")
  return steps
}