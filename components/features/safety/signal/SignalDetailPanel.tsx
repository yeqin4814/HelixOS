"use client"

import { ArrowUpRight, BadgeCheck, BellRing, FileClock, Microscope, Stethoscope } from "lucide-react"
import { useMemo } from "react"
import { type SafetySignalDisplay } from "../types"
import { buildAiAssessmentStub } from "../types"
import { AiAssessmentCard } from "./AiAssessmentCard"

interface SignalDetailPanelProps {
  signal: SafetySignalDisplay
}

export function SignalDetailPanel({ signal }: SignalDetailPanelProps) {
  const aiAssessment = useMemo(
    () => signal.aiAssessment ?? buildAiAssessmentStub(signal),
    [signal],
  )

  return (
    <section className="rounded-[28px] border border-white/10 bg-stone-950/72 p-5 shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-stone-500">Signal detail</p>
          <h2 className="mt-2 font-serif text-2xl text-stone-50">{signal.product}</h2>
          <p className="mt-1 text-sm text-stone-400">{signal.event}</p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-stone-200 transition hover:bg-white/[0.08]"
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
        <div className="mt-4 rounded-[20px] border border-white/8 bg-white/[0.03] p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-stone-500">Detection Rule</p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <RuleMetric label="Rule" value={signal.ruleBreakdown.ruleName} />
            <RuleMetric label="Metric" value={signal.ruleBreakdown.metric} />
            <RuleMetric label="Observed" value={signal.ruleBreakdown.observedValue} highlight />
            <RuleMetric label="Threshold" value={signal.ruleBreakdown.threshold} />
          </div>
        </div>
      )}

      {/* AI Assessment Card — Elicit pattern */}
      <div className="mt-5">
        <AiAssessmentCard
          text={aiAssessment.text}
          citations={aiAssessment.citations}
          rationale={signal.rationale}
        />
      </div>

      {/* Review controls */}
      <div className="mt-5 rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-stone-500">
          <Microscope className="h-3.5 w-3.5" />
          Review controls
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {getAvailableActions(signal.state).map((action) => (
            <button
              key={action.label}
              type="button"
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-stone-200 transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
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
    <div className="rounded-[20px] border border-white/8 bg-white/[0.03] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">{title}</p>
        <Icon className="h-4 w-4 text-stone-400" />
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-stone-100">{value}</p>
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
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-stone-600">{label}</p>
      <p
        className={
          highlight
            ? "mt-1 text-sm font-black text-rose-300"
            : "mt-1 text-sm font-semibold text-stone-300"
        }
      >
        {value}
      </p>
    </div>
  )
}

function getAvailableActions(state: SafetySignalDisplay["state"]) {
  switch (state) {
    case "candidate":
      return [{ label: "Assign reviewer" }, { label: "Move to in review" }, { label: "Dismiss (No Action)" }]
    case "in_review":
      return [
        { label: "Place in monitoring" },
        { label: "Escalate to committee" },
        { label: "Dismiss (No Action)" },
      ]
    case "monitor":
      return [{ label: "Confirm for escalation" }, { label: "Close with rationale" }]
    case "confirmed":
      return [{ label: "Generate Signal Dossier" }]
    case "closed":
      return [{ label: "Re-open signal" }]
    default:
      return []
  }
}
