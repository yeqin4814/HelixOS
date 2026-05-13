"use client"

import { ShieldAlert, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"

import { SignalPipelineFunnel } from "../pipeline/SignalPipelineFunnel"
import { SafetyQueueFilters } from "../queue/SafetyQueueFilters"
import { SignalQueue } from "../queue/SignalQueue"
import {
  type PipelineStageCount,
  type SafetyScanReviewItem,
  type SafetySignalDisplay,
  type SafetySignalDisplayState,
} from "../types"

interface ReviewValidateTabProps {
  signals: SafetySignalDisplay[]
  selectedId?: string
  products: string[]
  events: string[]
  assignees: string[]
  sourcePeriods: string[]
  pipelineCounts: PipelineStageCount[]
  scanReviewItems: SafetyScanReviewItem[]
  importSummary?: {
    candidateCount: number
    skippedDuplicateCount: number
    sourceVersion: string
  } | null
  filters: {
    state?: SafetySignalDisplayState
    product?: string
    event?: string
    assignee?: string
    sourcePeriod?: string
    updatedFromImportOnly: boolean
  }
  onSelect: (signalId: string) => void
  onAssignToMe: (signalId: string) => void
  onUnassign: (signalId: string) => void
  onMoveToInReview: (signalId: string) => void
  onRefreshLiterature: (signalId: string) => void
  onGenerateAiDraft: (signalId: string) => void
  onOpenReports: () => void
  onOpenScanReviewItem: (item: SafetyScanReviewItem) => void
  onDismissScanReviewItem: (itemId: string) => void
  literatureLoading: boolean
  onStateChange: (state: SafetySignalDisplayState | undefined) => void
  onProductChange: (product: string | undefined) => void
  onEventChange: (event: string | undefined) => void
  onAssigneeChange: (assignee: string | undefined) => void
  onSourcePeriodChange: (sourcePeriod: string | undefined) => void
  onUpdatedFromImportChange: (updatedOnly: boolean) => void
}

export function ReviewValidateTab({
  signals,
  selectedId,
  products,
  events,
  assignees,
  sourcePeriods,
  pipelineCounts,
  scanReviewItems,
  importSummary,
  filters,
  onSelect,
  onAssignToMe,
  onUnassign,
  onMoveToInReview,
  onRefreshLiterature,
  onGenerateAiDraft,
  onOpenReports,
  onOpenScanReviewItem,
  onDismissScanReviewItem,
  literatureLoading,
  onStateChange,
  onProductChange,
  onEventChange,
  onAssigneeChange,
  onSourcePeriodChange,
  onUpdatedFromImportChange,
}: ReviewValidateTabProps) {
  const activeSignal = signals.find((signal) => signal.id === selectedId)
  const tierCounts = (["critical", "high", "medium"] as const)
    .map((tier) => ({ tier, count: signals.filter((signal) => signal.priority === tier).length }))
    .filter((entry) => entry.count > 0)
  const recentDetections = signals.slice(0, 3)
  const notebookSteps = [
    "Paper sources",
    "Abstract screening",
    "Recommended abstracts",
    "Extraction definition",
    "Extraction results",
  ]
  const primaryReviewAction = activeSignal
    ? activeSignal.assignee === "Unassigned"
      ? {
          label: "Assign to me",
          detail: "Claim ownership before the candidate can move into active review.",
          onClick: () => onAssignToMe(activeSignal.id),
        }
      : activeSignal.state === "candidate"
        ? {
            label: "Move to in review",
            detail: "Promote the claimed candidate into the active evidence workspace.",
            onClick: () => onMoveToInReview(activeSignal.id),
          }
        : {
            label: "Continue evidence review",
            detail: "The case is already active. Keep the queue visible while you validate the evidence set.",
            onClick: () => onSelect(activeSignal.id),
          }
    : null
  const reviewConstraints = activeSignal
    ? activeSignal.assignee === "Unassigned"
      ? ["Assignment is required before this case can move beyond triage."]
      : activeSignal.state === "candidate"
        ? ["The signal is claimed but still waiting for a move into active review."]
        : []
    : ["Select a candidate from the queue to open the active evidence workspace."]
  const activeCaseWorkflow = activeSignal
    ? [
        {
          title: "Ownership",
          status: activeSignal.assignee === "Unassigned" ? "Needs action" : `Owned by ${activeSignal.assignee}`,
          detail:
            activeSignal.assignee === "Unassigned"
              ? "Claim the case before evidence review becomes the primary workspace."
              : "Ownership is explicit, so reviewer actions and rationale stay attributable.",
        },
        {
          title: "Evidence readiness",
          status: activeSignal.literatureCount > 0 || activeSignal.evidence.length > 0 ? "In view" : "Thin",
          detail:
            activeSignal.literatureCount > 0 || activeSignal.evidence.length > 0
              ? `${activeSignal.literatureCount} linked paper${activeSignal.literatureCount === 1 ? "" : "s"} and ${activeSignal.evidence.length} evidence block${activeSignal.evidence.length === 1 ? "" : "s"} are available for review.`
              : "Refresh literature or open the evidence rail before escalating this case.",
        },
        {
          title: "Narrative readiness",
          status: activeSignal.aiAssessment || activeSignal.rationale ? "Draftable" : "Pending synthesis",
          detail:
            activeSignal.aiAssessment || activeSignal.rationale
              ? "Draft material exists, so the reviewer can keep validation and narrative work aligned."
              : "No accepted synthesis is attached yet. Stay in evidence review until the case is coherent enough to draft.",
        },
      ]
    : []
  const canLaunchDraftHandoff = Boolean(activeSignal && activeSignal.assignee !== "Unassigned" && activeSignal.state !== "candidate")
  const latestTimelineEntry = activeSignal?.timeline.at(-1)
  const rationaleExcerpt = activeSignal?.rationale
    ? activeSignal.rationale.length > 140
      ? `${activeSignal.rationale.slice(0, 140).trimEnd()}...`
      : activeSignal.rationale
    : null
  const readinessHighlight = activeSignal
    ? activeSignal.state === "candidate"
      ? {
          title: "Blocking next move",
          detail: "Move the case into active review before protected transitions or report handoff become meaningful.",
          className: "border-amber-200 bg-amber-50/90 text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100",
        }
      : activeSignal.rationale
        ? {
            title: "Ready for protected transitions",
            detail: "Reviewer rationale is present, so monitor, confirm, and close decisions can be recorded without a missing-context gap.",
            className: "border-emerald-200 bg-emerald-50/90 text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-100",
          }
        : {
            title: "Blocking next move",
            detail: "Reviewer rationale is still missing before monitor, confirm, or close actions should be used.",
            className: "border-rose-200 bg-rose-50/90 text-rose-900 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-100",
          }
    : null
  const reviewReadiness = activeSignal
    ? [
        {
          label: "Current state",
          value: activeSignal.state.replaceAll("_", " "),
        },
        {
          label: "Reviewer rationale",
          value: activeSignal.rationale ? "Present" : "Missing",
        },
        {
          label: "AI draft",
          value: activeSignal.aiAssessment ? "Present" : "Missing",
        },
        {
          label: "Transition readiness",
          value:
            activeSignal.state === "candidate"
              ? "Move to in review first"
              : activeSignal.rationale
                ? "Protected transitions ready"
                : "Rationale required",
        },
      ]
    : []

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white/92 p-4 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
      <div className="mb-4 rounded-[24px] border border-slate-200 bg-slate-50/92 p-5 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">Evidence workspace shell</p>
            <h2 className="mt-2 font-serif text-2xl text-foreground">Review evidence in one durable case workspace.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-stone-400">
              Keep the queue visible, anchor synthesis on the selected signal, and expose one clear next move based on ownership and review state.
            </p>
          </div>
          <div className="rounded-[20px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Active case</p>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {activeSignal ? `${activeSignal.product} / ${activeSignal.event}` : "No case selected"}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
              {activeSignal
                ? activeSignal.summary
                : "Choose a candidate to open the evidence workspace without losing the surrounding queue."}
            </p>
            {primaryReviewAction ? (
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={primaryReviewAction.onClick}
                  className="rounded-full border border-slate-900 bg-slate-950 px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-slate-800 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
                >
                  {primaryReviewAction.label}
                </button>
                <p className="text-xs leading-5 text-slate-500 dark:text-stone-400">{primaryReviewAction.detail}</p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <div className="flex flex-wrap gap-2">
              {notebookSteps.map((step) => (
                <span
                  key={`shell-${step}`}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300"
                >
                  {step}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-[18px] border border-amber-200 bg-amber-50/90 px-4 py-3 dark:border-amber-400/20 dark:bg-amber-500/10">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">Constraints</p>
            <div className="mt-2 space-y-2">
              {reviewConstraints.map((constraint) => (
                <p key={constraint} className="text-sm leading-6 text-amber-900 dark:text-amber-100">{constraint}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-[20px] border border-slate-200 bg-white/85 p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Active case workflow</p>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
                Keep the review zone explicit about what is blocking progress on the selected case before reviewers leave the queue context.
              </p>
            </div>
            {primaryReviewAction ? (
              <button
                type="button"
                onClick={primaryReviewAction.onClick}
                className="rounded-full border border-slate-900 bg-slate-950 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-slate-800 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
              >
                {primaryReviewAction.label}
              </button>
            ) : null}
          </div>

          {activeSignal ? (
            <>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {activeCaseWorkflow.map((step) => (
                  <div key={step.title} className="rounded-[18px] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">{step.title}</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{step.status}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">{step.detail}</p>
                  </div>
                ))}
              </div>

              <div
                role="region"
                aria-label="Review readiness"
                className="mt-4 rounded-[18px] border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">Review readiness</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
                      Surface review state, rationale coverage, and draft status before the reviewer opens a protected transition in the detail rail.
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                  {readinessHighlight ? (
                    <div className={cn("rounded-[16px] border p-4", readinessHighlight.className)}>
                      <p className="text-[10px] font-black uppercase tracking-[0.16em]">{readinessHighlight.title}</p>
                      <p className="mt-2 text-sm leading-6">{readinessHighlight.detail}</p>
                    </div>
                  ) : null}
                  <div className="rounded-[16px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400 dark:text-stone-500">Latest action</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">
                      {latestTimelineEntry?.action ?? "No reviewer activity yet"}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
                      {latestTimelineEntry?.note ?? "Select and work a case to keep the latest reviewer action visible here."}
                    </p>
                  </div>
                </div>
                {rationaleExcerpt ? (
                  <div className="mt-3 rounded-[16px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400 dark:text-stone-500">Rationale excerpt</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-300">{rationaleExcerpt}</p>
                  </div>
                ) : null}
                <div className="mt-4 grid gap-3 md:grid-cols-4">
                  {reviewReadiness.map((entry) => (
                    <div key={entry.label} className="rounded-[16px] border border-slate-200 bg-white/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400 dark:text-stone-500">{entry.label}</p>
                      <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{entry.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {canLaunchDraftHandoff ? (
                <div
                  role="region"
                  aria-label="Narrative handoff"
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-400/20 dark:bg-emerald-500/10"
                >
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-200">Narrative handoff</p>
                    <p className="mt-2 text-sm leading-6 text-emerald-900 dark:text-emerald-100">
                      The case is already active. Generate a citation-backed draft or move directly into the report workspace without abandoning the queue.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onRefreshLiterature(activeSignal.id)}
                      disabled={literatureLoading}
                      className="rounded-full border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 transition enabled:hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-100 dark:enabled:hover:bg-amber-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
                    >
                      {literatureLoading ? "Refreshing literature..." : "Refresh literature"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onGenerateAiDraft(activeSignal.id)}
                      className="rounded-full border border-emerald-700 bg-emerald-700 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-emerald-600 dark:border-emerald-200 dark:bg-emerald-200 dark:text-emerald-950 dark:hover:bg-emerald-100"
                    >
                      Generate AI draft
                    </button>
                    <button
                      type="button"
                      onClick={onOpenReports}
                      className="rounded-full border border-emerald-300 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-900 transition hover:border-emerald-400 hover:bg-emerald-100 dark:border-emerald-300/30 dark:bg-transparent dark:text-emerald-100 dark:hover:bg-emerald-400/10"
                    >
                      Open reports
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <p className="mt-4 rounded-[18px] border border-dashed border-slate-200 bg-slate-50/60 px-4 py-4 text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-500">
              Select a signal to unlock the active review workflow and see what is blocking the next move.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-[24px] border border-border/60 bg-card/95 p-5 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.14)] dark:bg-card/90">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-muted-foreground">Evidence notebook</p>
            <h2 className="mt-2 font-serif text-2xl text-foreground">Signals awaiting first-pass review</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="rounded-full border border-border/60 bg-card px-3 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-foreground transition hover:border-foreground/15 hover:bg-muted">
              Create alert
            </button>
            <button type="button" className="rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-primary-foreground transition hover:opacity-90">
              Share
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {notebookSteps.map((step) => (
            <button
              key={step}
              type="button"
              className="rounded-full border border-border/60 bg-card px-3 py-2 text-[11px] font-medium text-muted-foreground transition hover:border-foreground/15 hover:bg-muted hover:text-foreground"
            >
              {step}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]">
          <span className={cn(
            "rounded-full border px-3 py-2",
            signals.length > 0 ? "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200" : "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-400",
          )}>
            {signals.length} {signals.length === 1 ? "item" : "items"}
          </span>
          <span className="rounded-full border border-slate-200 bg-white/85 px-3 py-2 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300">
            View only
          </span>
          {importSummary ? (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-2 text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100">
              {importSummary.sourceVersion} · {importSummary.candidateCount} candidates · {importSummary.skippedDuplicateCount} duplicates skipped
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
          <div className="rounded-[20px] border border-slate-200 bg-white/75 px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <SignalPipelineFunnel
              stages={pipelineCounts}
              activeState={filters.state}
              onStageClick={(state) => onStateChange(state as SafetySignalDisplayState | undefined)}
            />
          </div>

          <div className="rounded-[20px] border border-slate-200 bg-slate-50/88 px-4 py-4 dark:border-white/8 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-stone-500">
              <ShieldAlert className="h-3.5 w-3.5" />
              Synthesis status
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-300">
              Paper sourcing, screening, and extraction should stay visible while the queue remains available for first-pass safety triage.
            </p>
            {signals.some((signal) => signal.updatedFromImport) ? (
              <div className="mt-3">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-amber-700 dark:text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Updated by latest import
                </div>
                {tierCounts.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tierCounts.map(({ tier, count }) => {
                      const tierColor = {
                        critical: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200",
                        high: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200",
                        medium: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200",
                      }[tier]

                      return (
                        <span key={tier} className={cn("rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em]", tierColor)}>
                          {count} {tier}
                        </span>
                      )
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-[22px] border border-slate-200 bg-white/82 p-4 dark:border-white/8 dark:bg-white/[0.03]">
        <div className="mb-4 rounded-[20px] border border-slate-200 bg-slate-50/88 px-4 py-4 dark:border-white/8 dark:bg-white/[0.03]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Context</p>
              <h3 className="mt-2 text-base font-semibold text-foreground">Recent detections</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-stone-400">Quick context for the newest signals before you work the full queue.</p>
            </div>
            <span className="rounded-full border border-slate-200 bg-white/85 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300">
              {recentDetections.length} shown
            </span>
          </div>

          {recentDetections.length > 0 ? (
            <div className="mt-4 grid gap-2 lg:grid-cols-3">
              {recentDetections.map((signal) => (
                <button
                  key={`${signal.id}-recent-detection`}
                  type="button"
                  onClick={() => onSelect(signal.id)}
                  className="rounded-[16px] border border-slate-200 bg-white px-3 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.06]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">{signal.id}</p>
                    <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 dark:text-stone-400">{signal.priority}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{signal.product}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-stone-400">{signal.event}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-stone-400">{signal.summary}</p>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Refine queue</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-stone-400">Use stage, ownership, and import freshness only when you need to narrow the worklist.</p>
          </div>
        </div>
        <SafetyQueueFilters
          stateFilter={filters.state}
          productFilter={filters.product}
          eventFilter={filters.event}
          assigneeFilter={filters.assignee}
          sourcePeriodFilter={filters.sourcePeriod}
          updatedFromImportOnly={filters.updatedFromImportOnly}
          onStateChange={onStateChange}
          onProductChange={onProductChange}
          onEventChange={onEventChange}
          onAssigneeChange={onAssigneeChange}
          onSourcePeriodChange={onSourcePeriodChange}
          onUpdatedFromImportChange={onUpdatedFromImportChange}
          products={products}
          events={events}
          assignees={assignees}
          sourcePeriods={sourcePeriods}
        />
      </div>

      <div className="mt-4">
        {scanReviewItems.length > 0 ? (
          <div
            role="region"
            aria-label="Scan intake"
            className="mb-4 rounded-[22px] border border-slate-200 bg-white/82 p-4 dark:border-white/8 dark:bg-white/[0.03]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Scan intake</p>
                <h3 className="mt-2 text-base font-semibold text-foreground">Returned PubMed and FAERS findings waiting for triage.</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-stone-400">
                  Keep scan findings visible in the review workspace before they become durable case work.
                </p>
              </div>
              <span className="rounded-full border border-slate-200 bg-white/85 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300">
                {scanReviewItems.length} staged
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {scanReviewItems.map((item) => {
                const matchingSignal = signals.find((signal) => signal.product === item.product && signal.event === item.event)

                return (
                  <div
                    key={item.id}
                    className="rounded-[18px] border border-slate-200 bg-slate-50/88 px-4 py-4 dark:border-white/10 dark:bg-white/[0.04]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200">
                            {item.sourceLabel}
                          </span>
                          {item.faersCount !== undefined ? (
                            <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-rose-800 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
                              {item.faersCount} FAERS reports
                            </span>
                          ) : null}
                          {item.pubmedCount !== undefined ? (
                            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200">
                              {item.pubmedCount} PubMed hits
                            </span>
                          ) : null}
                          <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 dark:text-stone-400">
                            {Math.round(item.confidence * 100)}% confidence
                          </span>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-stone-100">
                          {item.product} / {item.event}
                        </p>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-stone-400">{item.summary}</p>
                        {item.followUpSteps.length > 0 ? (
                          <div className="mt-3 space-y-1">
                            {item.followUpSteps.slice(0, 2).map((step) => (
                              <p key={step} className="text-xs leading-5 text-slate-500 dark:text-stone-400">{step}</p>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenScanReviewItem(item)}
                          className="rounded-full border border-slate-900 bg-slate-950 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-slate-800 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
                        >
                          {matchingSignal ? "Open matching candidate" : "Keep in review table"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDismissScanReviewItem(item.id)}
                          className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : null}

        <SignalQueue
          signals={signals}
          selectedId={selectedId}
          onSelect={onSelect}
          onAssignToMe={onAssignToMe}
          onUnassign={onUnassign}
          onMoveToInReview={onMoveToInReview}
        />
      </div>
    </section>
  )
}