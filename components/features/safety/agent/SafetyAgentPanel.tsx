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

import { useState, useCallback } from "react"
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

import { type SafetySignalDisplay } from "../types"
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
  /** Called when user accepts an agent-pushed assessment */
  onAssessmentAccepted?: (assessment: string) => void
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
  onAssessmentAccepted,
}: SafetyAgentPanelProps) {
  // Legacy hook kept for quick-action context awareness
  const { quickActions } = useSafetyAgent(activeTab, activeSignal)

  const { agent } = useAgent({ agentId: "safety-agent" })
  const agentState = agent.state as Record<string, unknown> | null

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
    render: ({ args, status, respond }) => (
      <LiteratureScreeningDecision
        args={args as Parameters<typeof LiteratureScreeningDecision>[0]["args"]}
        status={status}
        respond={respond}
      />
    ),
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
      return (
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
    render: ({ name, parameters, status, result }) => (
      <EvidenceExtractionStep
        name={name}
        parameters={parameters}
        status={status}
        result={result}
      />
    ),
  })

  const agentNextAction = agentState?.suggestedAction as string | undefined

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
                  ? (agentState?.step as string | undefined) ?? "Reasoning…"
                  : activeSignal
                    ? `${activeSignal.product} / ${activeSignal.event}`
                    : "Ready"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 dark:border-amber-500/20 dark:bg-amber-500/8">
            <Sparkles className="h-3 w-3 text-amber-400/80" />
            <span className="text-[9px] font-black uppercase tracking-[0.22em] text-amber-800 dark:text-amber-300">
              Suggest-only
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
            Select a signal to begin agent-assisted review. Use the command bar below to search, screen, or analyze the portfolio.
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