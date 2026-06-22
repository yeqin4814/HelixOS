"use client"

import * as React from "react"
import {
    Activity,
    AlertTriangle,
    CheckCircle2,
    Database,
    Loader2,
    Sparkles,
    Target,
    Wrench,
    XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import type {
    QualityAssessmentResult,
    QualityPhase,
} from "@/lib/agents/quality/quality-orchestrator"
import type { QualityStatus } from "@/lib/domain/quality/quality-status-service"

/**
 * Quality Agent conversation surface (M8 Phase 3).
 *
 * Presentational sibling of `GovernancePanel`. The quality agent streams
 * NODE-TRANSITION phases (intake→classifying→gathering→synthesizing) then a
 * single STRUCTURED verdict (score + deterministic pass/warn/fail status +
 * findings + recommendation). The status is rendered from the structured field
 * — never inferred from prose (verdict-boundary rule, M8 §5).
 *
 * State (conversation + streaming) is owned by the launcher page so this stays
 * a pure render of props (SRP).
 */

export type QualityTurnStatus = "running" | "complete" | "error"

export type QualityTurn = {
    id: string
    query: string
    status: QualityTurnStatus
    /** 1-based index of the active streaming phase. */
    activeStep: number
    activeLabel?: string
    result?: QualityAssessmentResult
    errorMessage?: string
    completedAt?: string
}

type QualitySuggestion = {
    id: string
    title: string
    description: string
    icon: React.ComponentType<{ className?: string }>
}

type QualitySuggestionCategory = {
    id: string
    label: string
    shortLabel: string
    icon: React.ComponentType<{ className?: string }>
    suggestions: QualitySuggestion[]
}

// The 3 quality intents (Measure / Assess fit / Remediate) — mirrors the
// orchestrator's intent taxonomy and gives the empty state a starting point.
export const QUALITY_SUGGESTION_CATEGORIES: QualitySuggestionCategory[] = [
    {
        id: "measure",
        label: "Measure",
        shortLabel: "Measure",
        icon: Activity,
        suggestions: [
            {
                id: "measure-dataset",
                title: "Measure a dataset",
                description: "Measure intrinsic quality for the oncology EHR dataset",
                icon: Database,
            },
            {
                id: "measure-completeness",
                title: "Completeness profile",
                description: "Profile completeness and timeliness for the claims feed",
                icon: Activity,
            },
        ],
    },
    {
        id: "assess-fit",
        label: "Assess fit",
        shortLabel: "Assess fit",
        icon: Target,
        suggestions: [
            {
                id: "fit-regulatory",
                title: "Regulatory fit",
                description: "Assess fit-for-purpose of the CRM dataset for a regulatory submission",
                icon: Target,
            },
            {
                id: "fit-cohort",
                title: "Cohort fit",
                description: "Assess fit of the EHR dataset for a longitudinal cohort study",
                icon: Target,
            },
        ],
    },
    {
        id: "remediate",
        label: "Remediate",
        shortLabel: "Remediate",
        icon: Wrench,
        suggestions: [
            {
                id: "remediate-plan",
                title: "Plan remediation",
                description: "Plan remediation for the open completeness issues in the claims feed",
                icon: Wrench,
            },
            {
                id: "remediate-prioritize",
                title: "Prioritize fixes",
                description: "Prioritize remediation actions by impact on the trust index",
                icon: Wrench,
            },
        ],
    },
]

// Working phases shown as the streaming progress checklist (excludes the
// terminal "complete" phase, which is represented by the verdict card).
const PROGRESS_PHASES: ReadonlyArray<{ phase: QualityPhase; label: string }> = [
    { phase: "intake", label: "Receiving request" },
    { phase: "classifying", label: "Classifying quality intent" },
    { phase: "gathering", label: "Gathering evidence from sub-agents" },
    { phase: "synthesizing", label: "Synthesizing quality assessment" },
]

const STATUS_STYLES: Record<
    QualityStatus,
    { label: string; icon: React.ComponentType<{ className?: string }>; badge: string }
> = {
    pass: {
        label: "Pass",
        icon: CheckCircle2,
        badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    warn: {
        label: "Warn",
        icon: AlertTriangle,
        badge: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    fail: {
        label: "Fail",
        icon: XCircle,
        badge: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    },
}

function QualityTurnCard({
    turn,
    onRunAgain,
}: {
    turn: QualityTurn
    onRunAgain: (query: string) => void
}) {
    const result = turn.result

    if (turn.status === "error") {
        return (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 dark:border-rose-500/30 dark:bg-rose-500/10">
                <p className="text-[12px] font-semibold text-rose-800 dark:text-rose-300">Run failed</p>
                <p className="mt-1 text-[12px] text-rose-700 dark:text-rose-400">
                    {turn.errorMessage ?? "Quality orchestration failed."}
                </p>
                <div className="mt-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => onRunAgain(turn.query)}>
                        Retry
                    </Button>
                </div>
            </div>
        )
    }

    if (turn.status === "running" || !result) {
        return (
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 dark:border-blue-500/30 dark:bg-blue-500/10">
                <p className="mb-2 text-[12px] font-medium text-blue-800 dark:text-blue-300">Working…</p>
                <ol className="space-y-1.5">
                    {PROGRESS_PHASES.map(({ phase, label }, idx) => {
                        const stepNumber = idx + 1
                        const isDone = stepNumber < turn.activeStep
                        const isActive = stepNumber === turn.activeStep
                        const renderLabel = isActive && turn.activeLabel ? turn.activeLabel : label
                        return (
                            <li key={phase} className="flex items-center gap-2 text-[12px]">
                                <span
                                    className={cn(
                                        "inline-flex h-4 w-4 items-center justify-center rounded-full",
                                        isDone
                                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                            : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400",
                                        isActive && "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                                    )}
                                >
                                    {isActive ? (
                                        <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                                    ) : isDone ? (
                                        "✓"
                                    ) : (
                                        ""
                                    )}
                                </span>
                                <span className={cn("text-slate-500 dark:text-slate-500", (isDone || isActive) && "text-slate-800 dark:text-slate-200")}>
                                    {renderLabel}
                                </span>
                            </li>
                        )
                    })}
                </ol>
            </div>
        )
    }

    // Structured verdict card.
    const statusStyle = STATUS_STYLES[result.status]
    const StatusIcon = statusStyle.icon
    return (
        <div className="relative overflow-hidden rounded-2xl border border-indigo-200/60 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-5 dark:border-indigo-500/30 dark:from-indigo-950/40 dark:via-slate-900 dark:to-cyan-950/40">
            <div className="pointer-events-none absolute -top-20 -right-12 h-44 w-44 rounded-full bg-indigo-500/15 blur-3xl" />

            <div className="relative mb-4 flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-indigo-700 dark:text-indigo-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Quality Agent</span>
                        {turn.completedAt && (
                            <span className="text-[10px] font-medium text-indigo-600/70 dark:text-indigo-300/70">· {turn.completedAt}</span>
                        )}
                    </div>
                    <p className="text-[13px] text-slate-700 dark:text-slate-300">{result.recommendation}</p>
                </div>

                <div className="flex items-center gap-2">
                    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-widest", statusStyle.badge)}>
                        <StatusIcon className="h-3 w-3" /> {statusStyle.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-300/60 bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-slate-700 tabular-nums dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Score {result.score}/100
                    </span>
                </div>
            </div>

            {result.findings.length > 0 && (
                <ul className="relative mt-2 space-y-1.5 text-[13px] text-slate-700 dark:text-slate-300">
                    {result.findings.map((finding, idx) => (
                        <li key={`${idx}-${finding.slice(0, 24)}`} className="flex items-start gap-2">
                            <span className="mt-0.5 inline-block h-1.5 w-1.5 rounded-full bg-blue-500" aria-hidden="true" />
                            <span>{finding}</span>
                        </li>
                    ))}
                </ul>
            )}

            <div className="relative mt-4 flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => onRunAgain(turn.query)}>
                    Run again
                </Button>
            </div>
        </div>
    )
}

export function QualityAgentPanel({
    conversation,
    onSuggestionRun,
    onRunAgain,
}: {
    conversation: QualityTurn[]
    onSuggestionRun: (query: string) => void
    onRunAgain: (query: string) => void
}) {
    const [activeCategory, setActiveCategory] = React.useState<string>(
        QUALITY_SUGGESTION_CATEGORIES[0]?.id ?? "measure"
    )

    if (conversation.length === 0) {
        const currentCategory = QUALITY_SUGGESTION_CATEGORIES.find((cat) => cat.id === activeCategory)

        return (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-4">
                    <p className="mb-3 text-[12px] font-semibold text-slate-700 dark:text-slate-300">Suggested Actions</p>
                    <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
                        {QUALITY_SUGGESTION_CATEGORIES.map((cat) => {
                            const isActive = activeCategory === cat.id
                            const CategoryIcon = cat.icon
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={cn(
                                        "flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12px] font-medium transition-colors",
                                        isActive
                                            ? "border-blue-500 text-blue-600 dark:border-blue-400 dark:text-blue-300"
                                            : "border-transparent text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                                    )}
                                >
                                    <CategoryIcon className="h-3.5 w-3.5" />
                                    <span>{cat.shortLabel}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {currentCategory && (
                    <div className="grid gap-2 sm:grid-cols-2">
                        {currentCategory.suggestions.map((suggestion) => {
                            const SuggestionIcon = suggestion.icon
                            return (
                                <button
                                    key={suggestion.id}
                                    type="button"
                                    onClick={() => onSuggestionRun(suggestion.description)}
                                    className="group flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left transition-all hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-blue-500 dark:hover:bg-slate-800/80"
                                    title={suggestion.description}
                                >
                                    <div className="mt-0.5 shrink-0 rounded-lg bg-slate-200 p-1.5 text-slate-600 group-hover:bg-blue-200 group-hover:text-blue-600 dark:bg-slate-700 dark:text-slate-400 dark:group-hover:bg-blue-600 dark:group-hover:text-blue-300">
                                        <SuggestionIcon className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-200">{suggestion.title}</p>
                                        <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">{suggestion.description}</p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {conversation.map((turn) => (
                <div key={turn.id} className="space-y-2">
                    <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl bg-slate-800 px-3.5 py-2 text-[13px] text-white shadow-sm dark:bg-slate-700">
                            {turn.query}
                        </div>
                    </div>
                    <QualityTurnCard turn={turn} onRunAgain={onRunAgain} />
                </div>
            ))}
        </div>
    )
}
