"use client"

import { ArrowUpRight, BadgeCheck, BellRing, FileClock, Microscope, Stethoscope } from "lucide-react"
import { useMemo, useState } from "react"
import { type SafetySignalDisplay } from "../types"
import { buildAiAssessmentStub } from "../types"
import { AiAssessmentCard } from "./AiAssessmentCard"

interface SignalDetailPanelProps {
  signal: SafetySignalDisplay
  onAssignToMe?: (id: string) => void
  onUnassign?: (id: string) => void
  onMoveToInReview?: (id: string) => void
  onProtectedStateChange?: (signalId: string, nextState: "monitor" | "confirmed" | "closed", rationale: string) => void
  onRefreshLiterature?: (id: string) => void
  onGenerateAiDraft?: (id: string) => void
  onReviewLiterature?: (signalId: string, literatureId: string, status: "accepted" | "rejected") => void
  onGenerateExport?: (id: string, format: "PDF" | "DOCX") => void
  currentReviewerLabel?: string
  literatureLoading?: boolean
  draftLoading?: boolean
  exportLoading?: "PDF" | "DOCX" | null
}

export function SignalDetailPanel({
  signal,
  onAssignToMe,
  onUnassign,
  onMoveToInReview,
  onProtectedStateChange,
  onRefreshLiterature,
  onGenerateAiDraft,
  onReviewLiterature,
  onGenerateExport,
  currentReviewerLabel,
  literatureLoading,
  draftLoading,
  exportLoading,
}: SignalDetailPanelProps) {
  const [pendingProtectedAction, setPendingProtectedAction] = useState<ProtectedAction | null>(null)
  const [transitionRationale, setTransitionRationale] = useState("")
  const aiAssessment = useMemo(
    () => signal.aiAssessment ?? buildAiAssessmentStub(signal),
    [signal],
  )

  const reviewerLabel = currentReviewerLabel ?? "pv-reviewer-1"

  const handleProtectedActionClick = (action: ProtectedAction) => {
    setPendingProtectedAction(action)
    setTransitionRationale(signal.rationale ?? "")
  }

  const confirmProtectedAction = () => {
    if (!pendingProtectedAction || !transitionRationale.trim()) {
      return
    }

    onProtectedStateChange?.(signal.id, pendingProtectedAction.toState, transitionRationale.trim())
    setPendingProtectedAction(null)
    setTransitionRationale("")
  }

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white/95 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-400 dark:text-stone-500">Signal detail</p>
          <h2 className="mt-2 font-serif text-2xl text-slate-900 dark:text-stone-50">{signal.product}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-stone-400">{signal.event}</p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:bg-white/[0.08]"
        >
          Full review
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Metadata grid */}
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailMetric title="Source version" value={signal.sourceVersion} icon={FileClock} />
        <DetailMetric title="Source period" value={signal.sourcePeriod} icon={BellRing} />
        <DetailMetric title="Assignee" value={signal.assignee} icon={Stethoscope} />
        <DetailMetric
          title="Next action"
          value={signal.state === "candidate" ? "Assign for review" : "Review evidence"}
          icon={BadgeCheck}
        />
      </div>

      {/* Rule breakdown — Elicit: detection criteria shown per signal */}
      {signal.ruleBreakdown && (
        <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">Detection Rule</p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <RuleMetric label="Rule" value={signal.ruleBreakdown.ruleName} />
            <RuleMetric label="Metric" value={signal.ruleBreakdown.metric} />
            <RuleMetric label="Observed" value={signal.ruleBreakdown.observedValue} highlight />
            <RuleMetric label="Threshold" value={signal.ruleBreakdown.threshold} />
          </div>
        </div>
      )}

      {signal.faersAnalysis ? (
        <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">FAERS signal scorecard</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-stone-400">
                {signal.faersAnalysis.totalReports} reports analysed
                {signal.faersAnalysis.dateFrom && signal.faersAnalysis.dateTo
                  ? ` · ${signal.faersAnalysis.dateFrom} to ${signal.faersAnalysis.dateTo}`
                  : ''}
                {signal.faersAnalysis.seriousOnly ? ' · serious only' : ''}
              </p>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {signal.faersAnalysis.signals.map((entry, index) => (
              <div key={entry.reaction} className="rounded-[16px] border border-slate-200 bg-white/80 px-3 py-3 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300">
                        #{index + 1}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 dark:text-stone-100">{entry.reaction}</p>
                      <span
                        className={entry.isStrongSignal
                          ? "rounded-full border border-emerald-300 bg-emerald-50 px-2 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-100"
                          : entry.isSignal
                            ? "rounded-full border border-sky-300 bg-sky-50 px-2 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-sky-800 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-100"
                            : "rounded-full border border-slate-200 bg-slate-100 px-2 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300"
                        }
                      >
                        {entry.isStrongSignal ? 'Strong signal' : entry.isSignal ? 'Signal' : 'Monitor'}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 dark:text-stone-400">
                      <span>{entry.count} cases</span>
                      <span>PRR {entry.prr.toFixed(1)}</span>
                      <span>ROR {entry.ror.toFixed(1)}</span>
                      <span>IC025 {entry.ic025.toFixed(1)}</span>
                      {entry.fdrPValue !== undefined ? <span>FDR {entry.fdrPValue.toFixed(3)}</span> : null}
                    </div>
                  </div>
                  <div className="text-right text-[10px] font-medium text-slate-500 dark:text-stone-400">
                    <p>95% ROR CI</p>
                    <p className="mt-1 font-black uppercase tracking-[0.12em] text-slate-700 dark:text-stone-200">
                      {entry.rorLower95.toFixed(1)} - {entry.rorUpper95.toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

        <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">Linked literature</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-stone-400">Signal-scoped PubMed and PMC evidence for reviewer triage.</p>
          </div>
          <button
            type="button"
            onClick={() => onRefreshLiterature?.(signal.id)}
            disabled={literatureLoading}
            className="rounded-full border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 transition enabled:hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-100 dark:enabled:hover:bg-amber-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
          >
            {literatureLoading ? 'Refreshing literature...' : 'Refresh literature'}
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {(signal.literatureLinks ?? []).length > 0 ? (
            signal.literatureLinks?.map((link) => (
              <div key={link.id} className="rounded-[18px] border border-slate-200 bg-slate-50/80 p-4 dark:border-white/8 dark:bg-stone-950/55">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-stone-100">{link.title}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-slate-400 dark:text-stone-500">
                      {link.pubmedId ? `PMID ${link.pubmedId}` : 'PMID unavailable'}
                      {link.pmcId ? ` · ${link.pmcId}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300">
                    {link.status}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onReviewLiterature?.(signal.id, link.id, 'accepted')}
                    className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-100 dark:hover:bg-emerald-500/16"
                  >
                    Accept literature {link.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onReviewLiterature?.(signal.id, link.id, 'rejected')}
                    className="rounded-full border border-rose-300 bg-rose-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-rose-800 transition hover:bg-rose-100 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-100 dark:hover:bg-rose-500/16"
                  >
                    Reject literature {link.title}
                  </button>
                </div>
              </div>
            ))
          ) : (
              <p className="rounded-[18px] border border-dashed border-slate-200 bg-slate-50/60 px-4 py-4 text-sm text-slate-500 dark:border-white/10 dark:bg-stone-950/35 dark:text-stone-500">
              No linked literature yet. Refresh literature to attach signal-scoped PubMed or PMC evidence.
            </p>
          )}
        </div>
      </div>

      {/* AI Assessment Card — Elicit pattern */}
      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-stone-500">AI summary draft</p>
            <p className="mt-1 text-xs text-stone-400">Machine-authored draft remains separate from reviewer rationale.</p>
          </div>
          <button
            type="button"
            onClick={() => onGenerateAiDraft?.(signal.id)}
            disabled={draftLoading}
            className="rounded-full border border-sky-300 bg-sky-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-sky-800 transition enabled:hover:bg-sky-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-100 dark:enabled:hover:bg-sky-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
          >
            {draftLoading ? 'Generating draft...' : 'Generate AI draft'}
          </button>
        </div>
        <AiAssessmentCard
          text={aiAssessment.text}
          citations={aiAssessment.citations}
          rationale={signal.rationale}
        />
      </div>

      <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">Reviewer export</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-stone-400">Generate pilot-ready PDF or DOCX reviewer summaries for the selected signal.</p>
          </div>
          {signal.lastExportArtifact ? (
            <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-100">
              {signal.lastExportArtifact.fileName}
            </span>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onGenerateExport?.(signal.id, 'PDF')}
            disabled={Boolean(exportLoading)}
            className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-800 transition enabled:hover:bg-emerald-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-100 dark:enabled:hover:bg-emerald-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
          >
            {exportLoading === 'PDF' ? 'Generating PDF...' : 'Generate PDF export'}
          </button>
          <button
            type="button"
            onClick={() => onGenerateExport?.(signal.id, 'DOCX')}
            disabled={Boolean(exportLoading)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition enabled:hover:border-slate-300 enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:enabled:hover:border-white/20 dark:enabled:hover:bg-white/[0.08] dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
          >
            {exportLoading === 'DOCX' ? 'Generating DOCX...' : 'Generate DOCX export'}
          </button>
        </div>
      </div>

      {/* Review controls */}
      <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
          <Microscope className="h-3.5 w-3.5" />
          Review controls
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {signal.assignee === 'Unassigned' ? (
            <button
              type="button"
              onClick={() => onAssignToMe?.(signal.id)}
              className="rounded-full border border-sky-300 bg-sky-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-sky-800 transition hover:bg-sky-100 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-100 dark:hover:bg-sky-500/16"
            >
              Assign to me
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onUnassign?.(signal.id)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
            >
              Unassign
            </button>
          )}
          <button
            type="button"
            onClick={() => onMoveToInReview?.(signal.id)}
            disabled={signal.assignee === 'Unassigned' || signal.state === 'in_review'}
            className="rounded-full border border-rose-300 bg-rose-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-rose-800 transition enabled:hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-100 dark:enabled:hover:bg-rose-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
          >
            Move to in review
          </button>
          {getAvailableActions(signal.state).map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => ("toState" in action ? handleProtectedActionClick(action) : undefined)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
            >
              {action.label}
            </button>
          ))}
        </div>
        {pendingProtectedAction ? (
          <div className="mt-4 rounded-[18px] border border-amber-200 bg-amber-50/90 p-4 dark:border-amber-400/20 dark:bg-amber-500/10">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-700 dark:text-amber-100">Protected transition</p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{pendingProtectedAction.description}</p>
            <p className="mt-2 text-xs text-slate-600 dark:text-stone-400">Decision will be recorded as {reviewerLabel}.</p>
            <label className="mt-4 block text-[10px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-stone-400" htmlFor={`transition-rationale-${signal.id}`}>
              Reviewer rationale
            </label>
            <textarea
              id={`transition-rationale-${signal.id}`}
              value={transitionRationale}
              onChange={(event) => setTransitionRationale(event.target.value)}
              className="mt-2 min-h-24 w-full rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-amber-400 dark:border-white/10 dark:bg-stone-950/60 dark:text-stone-100"
              placeholder="Capture the reviewer rationale for this protected state change."
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={confirmProtectedAction}
                disabled={!transitionRationale.trim()}
                className="rounded-full border border-slate-900 bg-slate-950 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white transition enabled:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:enabled:hover:bg-stone-200"
              >
                {pendingProtectedAction.confirmLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingProtectedAction(null)
                  setTransitionRationale("")
                }}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:bg-white/[0.08]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

interface ProtectedAction {
  label: string
  description: string
  confirmLabel: string
  toState: "monitor" | "confirmed" | "closed"
}

function DetailMetric({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: string
  icon: typeof FileClock
}) {
  return (
    <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">{title}</p>
        <Icon className="h-4 w-4 text-slate-400 dark:text-stone-400" />
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-slate-800 dark:text-stone-100">{value}</p>
    </div>
  )
}

function RuleMetric({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div>
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-stone-600">{label}</p>
      <p
        className={
          highlight
            ? "mt-1 text-sm font-black text-rose-600 dark:text-rose-300"
            : "mt-1 text-sm font-semibold text-slate-700 dark:text-stone-300"
        }
      >
        {value}
      </p>
    </div>
  )
}

function getAvailableActions(state: SafetySignalDisplay["state"]): Array<{ label: string } | ProtectedAction> {
  switch (state) {
    case "candidate":
      return [{ label: "Assign reviewer" }, { label: "Move to in review" }, { label: "Dismiss (No Action)" }]
    case "in_review":
      return [
        {
          label: "Place in monitoring",
          description: "Capture why this case should remain in the monitored portfolio before leaving active review.",
          confirmLabel: "Confirm move to monitoring",
          toState: "monitor",
        },
        {
          label: "Escalate to committee",
          description: "Capture the evidence-backed rationale for confirming this case for escalation.",
          confirmLabel: "Confirm escalation",
          toState: "confirmed",
        },
        {
          label: "Dismiss (No Action)",
          description: "Capture why the current evidence supports closing this case.",
          confirmLabel: "Confirm closure",
          toState: "closed",
        },
      ]
    case "monitor":
      return [
        {
          label: "Confirm for escalation",
          description: "Capture why monitoring evidence is now sufficient to confirm this case.",
          confirmLabel: "Confirm escalation",
          toState: "confirmed",
        },
        {
          label: "Close with rationale",
          description: "Capture why the monitored case can be closed.",
          confirmLabel: "Confirm closure",
          toState: "closed",
        },
      ]
    case "confirmed":
      return [{ label: "Generate Signal Dossier" }]
    case "closed":
      return [{ label: "Re-open signal" }]
    default:
      return []
  }
}
