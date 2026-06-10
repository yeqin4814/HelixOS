"use client"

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
  onRefreshLiterature?: (signalId: string) => void
  onGenerateAiDraft?: (signalId: string) => void
  onOpenReports?: () => void
  literatureLoading?: boolean
  onOpenScanReviewItem: (item: SafetyScanReviewItem) => void
  onDismissScanReviewItem: (itemId: string) => void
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
  onOpenScanReviewItem,
  onDismissScanReviewItem,
  onStateChange,
  onProductChange,
  onEventChange,
  onAssigneeChange,
  onSourcePeriodChange,
  onUpdatedFromImportChange,
}: ReviewValidateTabProps) {
  return (
    <section className="space-y-4">
      <div className="rounded-[24px] border border-border/60 bg-card/95 p-5 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.14)] dark:bg-card/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-muted-foreground">Review notebook</p>
            <h2 className="mt-2 font-serif text-2xl text-foreground">Triage queue</h2>
          </div>
          {importSummary ? (
            <span className="rounded-full border border-border/60 bg-muted/40 px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
              {importSummary.sourceVersion} · {importSummary.candidateCount} candidates · {importSummary.skippedDuplicateCount} duplicates skipped
            </span>
          ) : null}
        </div>

        <div className="mt-4 rounded-[18px] border border-border/60 bg-card px-4 py-4">
          <SignalPipelineFunnel
            stages={pipelineCounts}
            activeState={filters.state}
            onStageClick={(state) => onStateChange(state as SafetySignalDisplayState | undefined)}
          />
        </div>
      </div>

      <div className="rounded-[20px] border border-border/60 bg-muted/30 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">Refine queue</p>
            <p className="mt-1 text-sm text-muted-foreground">Use stage, ownership, and import freshness only when you need to narrow the worklist.</p>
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
            className="mb-4 rounded-[22px] border border-border/60 bg-muted/30 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">Scan intake</p>
                <h3 className="mt-2 text-base font-semibold text-foreground">Returned PubMed and FAERS findings waiting for triage.</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Keep scan findings visible in the review workspace before they become durable case work.
                </p>
              </div>
              <span className="rounded-full border border-border/60 bg-card/80 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-foreground">
                {scanReviewItems.length} staged
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {scanReviewItems.map((item) => {
                const matchingSignal = signals.find((signal) => signal.product === item.product && signal.event === item.event)

                return (
                  <div
                    key={item.id}
                    className="rounded-[18px] border border-border/60 bg-card px-4 py-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-border/60 bg-muted/40 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-foreground">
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
                          <span className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                            {Math.round(item.confidence * 100)}% confidence
                          </span>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-foreground">
                          {item.product} / {item.event}
                        </p>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{item.summary}</p>
                        {item.followUpSteps.length > 0 ? (
                          <div className="mt-3 space-y-1">
                            {item.followUpSteps.slice(0, 2).map((step) => (
                              <p key={step} className="text-xs leading-5 text-muted-foreground">{step}</p>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenScanReviewItem(item)}
                          className="rounded-full border border-primary bg-primary px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-primary-foreground transition hover:opacity-90"
                        >
                          {matchingSignal ? "Open matching candidate" : "Keep in review table"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDismissScanReviewItem(item.id)}
                          className="rounded-full border border-border/60 bg-card px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-foreground transition hover:border-foreground/15 hover:bg-muted"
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