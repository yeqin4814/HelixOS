"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { type SafetySignalDisplay } from "../types"

interface SignalQueueProps {
  signals: SafetySignalDisplay[]
  selectedId: string | undefined
  onSelect: (id: string) => void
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

export function SignalQueue({ signals, selectedId, onSelect }: SignalQueueProps) {
  if (signals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-stone-600">No signals</p>
        <p className="mt-2 max-w-xs text-sm text-stone-500">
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
          <motion.button
            key={signal.id}
            type="button"
            onClick={() => onSelect(signal.id)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              "w-full rounded-[24px] border p-4 text-left transition-all",
              isSelected
                ? "border-rose-400/40 bg-[linear-gradient(135deg,rgba(127,29,29,0.34),rgba(41,37,36,0.98))] shadow-[0_24px_60px_-36px_rgba(251,113,133,0.6)]"
                : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]",
            )}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                {/* Badges row */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-stone-300">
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
                </div>

                {/* Product / Event */}
                <div>
                  <h3 className="font-serif text-[20px] leading-tight text-stone-50">
                    {signal.product}
                    <span className="mx-2 text-stone-600">/</span>
                    <span className="text-stone-200">{signal.event}</span>
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-6 text-stone-400">{signal.summary}</p>
                </div>

                {/* Elicit-inspired rule breakdown */}
                {signal.ruleBreakdown && (
                  <div className="rounded-[14px] border border-white/8 bg-white/[0.03] px-3 py-2">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-stone-600">Detection rule</p>
                    <p className="mt-1 text-[11px] font-semibold text-stone-300">
                      {signal.ruleBreakdown.ruleName}
                      <span className="mx-1.5 text-stone-600">·</span>
                      {signal.ruleBreakdown.metric}{" "}
                      <span className="text-rose-300">{signal.ruleBreakdown.observedValue}</span>
                      <span className="mx-1 text-stone-600">vs</span>
                      threshold{" "}
                      <span className="text-stone-400">{signal.ruleBreakdown.threshold}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Stat column */}
              <div className="grid min-w-[200px] gap-1.5 text-sm text-stone-300 lg:grid-cols-1">
                <MiniStat label={signal.disproportionalityLabel} value={signal.disproportionalityValue} />
                <MiniStat label="Literature" value={`${signal.literatureCount} linked`} />
                <MiniStat label="Assignee" value={signal.assignee} />
                <MiniStat label="Refresh" value={signal.lastRefresh} />
              </div>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] border border-white/8 bg-black/20 px-3 py-2">
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-stone-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-stone-100">{value}</p>
    </div>
  )
}
