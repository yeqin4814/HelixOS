"use client"

import * as React from "react"
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Gauge,
  Handshake,
  Loader2,
  Network,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  phaseLabelSequence,
  type DataCouncilAssessmentResult,
  type StreamingFamily,
} from "@/lib/agents/data-council/stream-contract"
import type { PartnershipStatus } from "@/lib/domain/partnerships/partnership-status-service"

/**
 * Data Strategy Agent conversation surface.
 *
 * Presentational sibling of `QualityAgentPanel`. The agent streams phase
 * transitions (intake→classifying→evaluating→synthesizing) then a final
 * synthesized response, optionally carrying a banded partnership status. The
 * status is rendered from the structured field — never inferred from prose
 * (verdict-boundary rule).
 *
 * State (conversation + streaming) is owned by the launcher page so this stays
 * a pure render of props (SRP).
 */

export type DataCouncilTurnStatus = "running" | "complete" | "error"

export type DataCouncilTurn = {
  id: string
  query: string
  status: DataCouncilTurnStatus
  /** Which family's phase vocabulary to render (defaults to alliance). */
  family?: StreamingFamily
  /** 1-based index of the active streaming phase. */
  activeStep: number
  activeLabel?: string
  result?: DataCouncilAssessmentResult
  errorMessage?: string
  completedAt?: string
}

const STATUS_STYLES: Record<PartnershipStatus, string> = {
  Optimal:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Growing: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  "At-Risk": "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
}

// ─── Suggested Actions ────────────────────────────────────────────────────────

type DataStrategySuggestion = {
  id: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}

type DataStrategySuggestionCategory = {
  id: string
  label: string
  shortLabel: string
  icon: React.ComponentType<{ className?: string }>
  suggestions: DataStrategySuggestion[]
}

const DATA_STRATEGY_SUGGESTION_CATEGORIES: DataStrategySuggestionCategory[] = [
  {
    id: "audit",
    label: "Portfolio Audit",
    shortLabel: "Audit",
    icon: BarChart3,
    suggestions: [
      {
        id: "dup-spend",
        title: "Audit Acquisition",
        description: "Audit our cardiovascular claims acquisition for duplicate spend",
        icon: PiggyBank,
      },
      {
        id: "ffp-oncology",
        title: "FFP Assessment",
        description: "Assess fit-for-purpose for oncology synthetic control arm data",
        icon: Stethoscope,
      },
      {
        id: "rights-check",
        title: "Check License Rights",
        description: "Check if our IQVIA license cross-functional rights cover the immunology EMR request",
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: "gaps",
    label: "Coverage & Gaps",
    shortLabel: "Gaps",
    icon: Target,
    suggestions: [
      {
        id: "critical-gaps",
        title: "Critical Gaps",
        description: "Show all critical therapeutic area data gaps ranked by Unmet Need Index",
        icon: AlertTriangle,
      },
      {
        id: "cross-brand",
        title: "Cross-brand Bundles",
        description: "Find cross-brand procurement bundles where multiple teams share the same data need",
        icon: Network,
      },
      {
        id: "pipeline-foresight",
        title: "Pipeline Foresight",
        description: "Flag pipeline milestones at risk due to insufficient data coverage",
        icon: TrendingUp,
      },
    ],
  },
  {
    id: "strategy",
    label: "Strategy & Partners",
    shortLabel: "Strategy",
    icon: Gauge,
    suggestions: [
      {
        id: "strategy-board",
        title: "Strategy Board",
        description: "Open the fused data strategy board and recommend sourcing decisions",
        icon: Gauge,
      },
      {
        id: "partner-score",
        title: "Score Partnership",
        description: "Score the Flatiron Health partnership readiness using the Radar framework",
        icon: Handshake,
      },
      {
        id: "roi-attribution",
        title: "ROI Attribution",
        description: "Show ROI multiple and value attribution for our current licensed datasets",
        icon: TrendingUp,
      },
    ],
  },
]

function SuggestionsPanel({ onSuggestionRun }: { onSuggestionRun: (query: string) => void }) {
  const [activeCategory, setActiveCategory] = React.useState<string>(
    DATA_STRATEGY_SUGGESTION_CATEGORIES[0]?.id ?? "audit"
  )
  const currentCategory = DATA_STRATEGY_SUGGESTION_CATEGORIES.find(
    (cat) => cat.id === activeCategory
  )

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-3 text-[12px] font-semibold text-slate-700 dark:text-slate-300">Suggested Actions</p>

      {/* Tab navigation */}
      <div className="mb-4 flex gap-1 border-b border-slate-200 dark:border-slate-700" role="tablist">
        {DATA_STRATEGY_SUGGESTION_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id
          const CategoryIcon = cat.icon
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-1.5 border-b-2 px-2 pb-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60",
                isActive
                  ? "border-amber-500 text-amber-700 dark:border-amber-400 dark:text-amber-300"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              <CategoryIcon className="h-3 w-3" aria-hidden="true" />
              {cat.shortLabel}
            </button>
          )
        })}
      </div>

      {/* Suggestion list */}
      {currentCategory && (
        <ul className="space-y-1.5" role="tabpanel">
          {currentCategory.suggestions.map((suggestion) => {
            const SuggestionIcon = suggestion.icon
            return (
              <li key={suggestion.id}>
                <button
                  type="button"
                  onClick={() => onSuggestionRun(suggestion.description)}
                  title={suggestion.description}
                  className="group flex w-full items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2.5 text-left transition-colors hover:border-slate-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-slate-700 dark:hover:bg-slate-800"
                >
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-500 transition-colors group-hover:bg-amber-50 group-hover:text-amber-600 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-amber-500/10 dark:group-hover:text-amber-300">
                    <SuggestionIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-200">
                      {suggestion.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {suggestion.description}
                    </p>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function PhaseTrace({ turn }: { turn: DataCouncilTurn }) {
  // Render the phase checklist in the run's own family vocabulary so a portfolio
  // (audit / FFP / TA) run never narrates alliance vendor-partnership work.
  const labels = phaseLabelSequence(turn.family ?? "alliance")
  return (
    <ol className="mt-3 space-y-1.5" aria-label="Agent progress">
      {labels.map((label, idx) => {
        const step = idx + 1
        const isDone = turn.status === "complete" || step < turn.activeStep
        const isActive = turn.status === "running" && step === turn.activeStep
        return (
          <li
            key={label}
            className={cn(
              "flex items-center gap-2 text-[12px]",
              isDone
                ? "text-emerald-600 dark:text-emerald-400"
                : isActive
                  ? "text-slate-800 dark:text-slate-100"
                  : "text-slate-400 dark:text-slate-500"
            )}
          >
            {isDone ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : isActive ? (
              <Loader2
                className="h-3.5 w-3.5 shrink-0 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-current opacity-40"
                aria-hidden="true"
              />
            )}
            {label}
          </li>
        )
      })}
    </ol>
  )
}

function TurnCard({ turn }: { turn: DataCouncilTurn }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-start gap-2">
        <Handshake
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
          aria-hidden="true"
        />
        <p className="text-[14px] font-medium leading-snug text-slate-800 dark:text-slate-100">
          {turn.query}
        </p>
      </div>

      {turn.status !== "error" && <PhaseTrace turn={turn} />}

      {turn.status === "complete" && turn.result && (
        <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          {typeof turn.result.score === "number" && turn.result.status && (
            <div className="mb-2 flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  STATUS_STYLES[turn.result.status]
                )}
              >
                {turn.result.status}
              </span>
              <span className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
                {turn.result.score}/100
              </span>
            </div>
          )}
          <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
            {turn.result.response}
          </p>
          {turn.completedAt && (
            <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">
              Completed {turn.completedAt}
            </p>
          )}
        </div>
      )}

      {turn.status === "error" && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-[12px] text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {turn.errorMessage ?? "The agent failed to respond."}
        </div>
      )}
    </div>
  )
}

export function DataCouncilAgentPanel({
  conversation,
  onSuggestionRun,
}: {
  conversation: DataCouncilTurn[]
  onSuggestionRun: (query: string) => void
}) {
  if (conversation.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-900/40">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
          <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
          Data Strategy Agent
        </div>
        <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
          Audit acquisitions, assess data gaps, or run a portfolio strategy analysis.
        </p>
        <div className="mt-4">
          <SuggestionsPanel onSuggestionRun={onSuggestionRun} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {conversation.map((turn) => (
        <TurnCard key={turn.id} turn={turn} />
      ))}
    </div>
  )
}
