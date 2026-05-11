"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { type SafetySignalDisplay } from "../types"

interface SignalQueueProps {
  signals: SafetySignalDisplay[]
  selectedId: string | undefined
  onSelect: (id: string) => void
  onAssignToMe: (id: string) => void
  onUnassign: (id: string) => void
  onMoveToInReview: (id: string) => void
}

const stateTone: Record<SafetySignalDisplay["state"], string> = {
  candidate: "bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-100",
  in_review: "bg-amber-200 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200",
  monitor: "bg-sky-200 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200",
  confirmed: "bg-emerald-200 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200",
  closed: "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-200",
}

const priorityTone: Record<SafetySignalDisplay["priority"], string> = {
  critical: "text-rose-700 dark:text-rose-300",
  high: "text-amber-700 dark:text-amber-300",
  medium: "text-sky-700 dark:text-sky-300",
}

export function SignalQueue({
  signals,
  selectedId,
  onSelect,
  onAssignToMe,
  onUnassign,
  onMoveToInReview,
}: SignalQueueProps) {
  if (signals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-600">No signals</p>
        <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-stone-500">
          No candidate signals match the current filters. Import FAERS data to generate candidates.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {signals.map((signal, index) => {
        const isSelected = signal.id === selectedId
        return (
          <motion.div
            key={signal.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              "w-full rounded-[24px] border p-4 text-left transition-all",
              isSelected
                ? "border-rose-300 bg-rose-50 shadow-rose-200/40 dark:border-rose-400/40 dark:bg-rose-500/10 dark:shadow-[0_24px_60px_-36px_rgba(251,113,133,0.35)]"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-white/8 dark:bg-white/[0.03] dark:hover:border-white/15 dark:hover:bg-white/[0.05]",
            )}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <button
                  type="button"
                  aria-label={`Select signal ${signal.id}`}
                  onClick={() => onSelect(signal.id)}
                  className="w-full text-left"
                >
                {/* Badges row */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-slate-600 dark:border-white/10 dark:text-stone-300">
                    {signal.id}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.22em]",
                      stateTone[signal.state],
                    )}
                  >
                    {signal.state.replace("_", " ")}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-black uppercase tracking-[0.22em]",
                      priorityTone[signal.priority],
                    )}
                  >
                    {signal.priority} priority
                  </span>
                  {signal.updatedFromImport ? (
                    <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/12 dark:text-amber-200">
                      Updated from import
                    </span>
                  ) : null}
                </div>

                {/* Product / Event */}
                <div>
                  <h3 className="font-serif text-[20px] leading-tight text-slate-900 dark:text-stone-50">
                    {signal.product}
                    <span className="mx-2 text-slate-300 dark:text-stone-600">/</span>
                    <span className="text-slate-600 dark:text-stone-200">{signal.event}</span>
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500 dark:text-stone-400">{signal.summary}</p>
                </div>

                {/* Elicit-inspired rule breakdown */}
                {signal.ruleBreakdown && (
                  <div className="rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/8 dark:bg-white/[0.03]">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-stone-600">Detection rule</p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-stone-300">
                      {signal.ruleBreakdown.ruleName}
                      <span className="mx-1.5 text-stone-600">·</span>
                      {signal.ruleBreakdown.metric}{" "}
                      <span className="text-rose-600 dark:text-rose-300">{signal.ruleBreakdown.observedValue}</span>
                      <span className="mx-1 text-slate-300 dark:text-stone-600">vs</span>
                      threshold{" "}
                      <span className="text-slate-500 dark:text-stone-400">{signal.ruleBreakdown.threshold}</span>
                    </p>
                  </div>
                )}
                </button>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-label={`Open detail for ${signal.id}`}
                    onClick={() => onSelect(signal.id)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
                  >
                    Open detail
                  </button>
                  {signal.assignee === 'Unassigned' ? (
                    <button
                      type="button"
                      aria-label={`Assign ${signal.id} to me`}
                      onClick={() => onAssignToMe(signal.id)}
                      className="rounded-full border border-sky-300 bg-sky-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-sky-800 transition hover:bg-sky-100 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-100 dark:hover:bg-sky-500/16"
                    >
                      Assign to me
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Unassign ${signal.id}`}
                      onClick={() => onUnassign(signal.id)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
                    >
                      Unassign
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Move ${signal.id} to in review`}
                    onClick={() => onMoveToInReview(signal.id)}
                    disabled={signal.assignee === 'Unassigned' || signal.state === 'in_review'}
                    className="rounded-full border border-rose-300 bg-rose-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-rose-800 transition enabled:hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-100 dark:enabled:hover:bg-rose-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
                  >
                    Move to in review
                  </button>
                </div>
              </div>

              {/* Stat column */}
              <div className="grid min-w-[200px] gap-1.5 text-sm text-slate-600 lg:grid-cols-1 dark:text-stone-300">
                <MiniStat label={signal.disproportionalityLabel} value={signal.disproportionalityValue} />
                <MiniStat label="Literature" value={`${signal.literatureCount} linked`} />
                <MiniStat label="Assignee" value={signal.assignee} />
                <MiniStat label="Refresh" value={signal.lastRefresh} />
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] border border-slate-200 bg-slate-50/80 px-3 py-2 dark:border-white/8 dark:bg-black/20">
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-stone-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-stone-100">{value}</p>
    </div>
  )
}
