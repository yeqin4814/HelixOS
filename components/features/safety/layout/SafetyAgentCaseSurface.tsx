"use client"

import { Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"

import { AiAssessmentCard } from "../signal/AiAssessmentCard"
import { SafetyAgentPanel, type SafetyAgentCaseEvent } from "../agent/SafetyAgentPanel"
import {
  type AmbientCaseEntry,
  buildAmbientCaseFollowUps,
  formatTranscriptSummaryLabel,
} from "../transcript/ambient-case-helpers"
import { type SafetySignalDisplay } from "../types"
import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyAgentCaseSurfaceProps {
  activeTab: SafetyWorkspaceTab
  activeCasePrompt: string | null
  candidateCount: number
  activeWatchlistCount: number
  visibleAmbientCaseEntries: AmbientCaseEntry[]
  transcriptRootCount: number
  transcriptReplyCount: number
  selectedSignal: SafetySignalDisplay | undefined
  literatureLoadingId: string | null
  draftLoadingId: string | null
  onScrollToCommandBar: () => void
  onResetAmbientCase: () => void
  onLaunchAmbientCaseFollowUp: (branch: { label: string; prompt: string }) => void
  onCaseEvent: (event: SafetyAgentCaseEvent) => void
  onRefreshLiterature: (signalId: string) => Promise<void>
  onGenerateAiDraft: (signalId: string) => Promise<void>
  onAcceptAgentAssessment: (signalId: string, assessment: string) => Promise<void>
}

export function SafetyAgentCaseSurface({
  activeTab,
  activeCasePrompt,
  candidateCount,
  activeWatchlistCount,
  visibleAmbientCaseEntries,
  transcriptRootCount,
  transcriptReplyCount,
  selectedSignal,
  literatureLoadingId,
  draftLoadingId,
  onScrollToCommandBar,
  onResetAmbientCase,
  onLaunchAmbientCaseFollowUp,
  onCaseEvent,
  onRefreshLiterature,
  onGenerateAiDraft,
  onAcceptAgentAssessment,
}: SafetyAgentCaseSurfaceProps) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white/95 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)]">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
            <Sparkles className="h-3.5 w-3.5" />
            Working case
          </div>
          <h2 className="mt-3 font-serif text-[1.9rem] leading-tight text-slate-950 dark:text-stone-50">
            Research is now running inside the case workspace.
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
            Keep the investigation in one place. The agent surface below shows provenance and next steps while the command bar stays available for follow-up narrowing.
          </p>
        </div>

        <div className="shrink-0 space-y-3 lg:max-w-[340px]">
          <div className="rounded-[20px] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Active question</p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{activeCasePrompt}</p>
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <button
              type="button"
              onClick={onScrollToCommandBar}
              className="inline-flex items-center gap-2 rounded-full border border-slate-900 bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950"
            >
              Continue in Safety Agent
            </button>
            <button
              type="button"
              onClick={onResetAmbientCase}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-200 dark:hover:bg-white/[0.06]"
            >
              Return to queue detail
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="rounded-[18px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
              Ran analysis
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">
              Ambient case handoff from Discovery
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-stone-500">
              Routed the launchpad query into the working case surface so provenance and follow-up actions stay attached to the same investigation.
            </p>
          </div>
          <div className="rounded-[18px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
              Sources considered
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">
              Portfolio context, queue counts, and agent workflow
            </p>
            <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-stone-500">
              {candidateCount} candidates in queue · {activeWatchlistCount} watched products · command-bar continuation available below
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[18px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
            Follow-up branches
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-300">
            Keep narrowing inside the same case surface instead of returning to the launchpad.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {buildAmbientCaseFollowUps(activeCasePrompt ?? "").map((branch) => (
              <button
                key={branch.label}
                type="button"
                onClick={() => onLaunchAmbientCaseFollowUp(branch)}
                className="rounded-full border border-sky-200 bg-sky-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-sky-800 transition hover:border-sky-300 hover:bg-sky-100 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-100 dark:hover:bg-sky-500/16"
              >
                {branch.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-[18px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                Research transcript
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-300">
                Each follow-up branches from the current analysis and keeps citation-visible replies inside the same case instead of resetting the investigation.
              </p>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-300">
              {formatTranscriptSummaryLabel(transcriptRootCount, transcriptReplyCount)}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {visibleAmbientCaseEntries.map((entry, index) => (
              <div
                key={entry.id}
                className={cn(
                  "space-y-3 rounded-[20px] border border-slate-200 bg-slate-50/70 p-3 dark:border-white/8 dark:bg-white/[0.03]",
                  entry.threadDepth ? "border-sky-200 bg-sky-50/40 dark:border-sky-400/20 dark:bg-sky-500/[0.06]" : null,
                )}
                style={entry.threadDepth ? { marginLeft: `${Math.min(entry.threadDepth, 3) * 20}px` } : undefined}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                      {entry.transcriptHeaderLabel ?? `Analysis ${index + 1}`}
                    </p>
                    {entry.threadReplyLabel ? (
                      <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-sky-700 dark:text-sky-200">
                        {entry.threadReplyLabel}
                      </p>
                    ) : null}
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-stone-100">{entry.prompt}</p>
                  </div>
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-100">
                    {entry.label}
                  </span>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-white/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                    Process breadcrumbs
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {entry.processSteps.map((step) => (
                      <span
                        key={`${entry.id}-${step}`}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-300"
                      >
                        {step}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_280px]">
                  <div className="rounded-[18px] border border-slate-200 bg-white/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                      Live query
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-200">{entry.query ?? entry.prompt}</p>
                  </div>
                  <div className="rounded-[18px] border border-slate-200 bg-white/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                      Step counts
                    </p>
                    <div className="mt-3 space-y-2">
                      {entry.stepCounts.map((step) => (
                        <div key={`${entry.id}-${step.label}`} className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-slate-600 dark:text-stone-300">{step.label}</span>
                          <span className="font-semibold text-slate-900 dark:text-stone-100">{step.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-white/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                    Applied filters
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {entry.filters.map((filter) => (
                      <span
                        key={`${entry.id}-${filter}`}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-300"
                      >
                        {filter}
                      </span>
                    ))}
                  </div>
                </div>
                <AiAssessmentCard heading={entry.label} text={entry.text} citations={entry.citations} rationale="Reviewer rationale captured after validation." />
                <div className="rounded-[18px] border border-slate-200 bg-white/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                    Source objects
                  </p>
                  <div className="mt-3 grid gap-3 md:grid-cols-3">
                    {entry.citations.map((citation) => (
                      <div key={`${entry.id}-${citation.id}`} className="rounded-[16px] border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 dark:text-stone-500">
                          {citation.sourceType.replace(/_/g, " ")}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-200">{citation.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <SafetyAgentPanel
          activeTab={activeTab}
          activeSignal={selectedSignal}
          onCaseEvent={onCaseEvent}
          onRefreshLiterature={onRefreshLiterature}
          onGenerateAiDraft={onGenerateAiDraft}
          onAssessmentAccepted={selectedSignal ? (assessment) => onAcceptAgentAssessment(selectedSignal.id, assessment) : undefined}
          literatureLoading={selectedSignal ? literatureLoadingId === selectedSignal.id : false}
          draftLoading={selectedSignal ? draftLoadingId === selectedSignal.id : false}
        />
      </div>
    </section>
  )
}
