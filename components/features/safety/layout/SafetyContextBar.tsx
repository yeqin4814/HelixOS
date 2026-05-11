"use client"

import { Bot, X } from "lucide-react"

import { cn } from "@/lib/utils"

import { type SafetySignalDisplay } from "../types"
import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyContextBarProps {
  activeTab: SafetyWorkspaceTab
  signal?: SafetySignalDisplay
  summary: string
  onReleaseSignal: () => void
}

const stateTone: Record<NonNullable<SafetySignalDisplay["state"]>, string> = {
  candidate: "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-400/20 dark:bg-rose-500/12 dark:text-rose-100",
  in_review: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/12 dark:text-amber-100",
  monitor: "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/12 dark:text-sky-100",
  confirmed: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/12 dark:text-emerald-100",
  closed: "border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-stone-300",
}

const stageLabel: Record<SafetyWorkspaceTab, string> = {
  discovery: "Discovery",
  review: "Review & Validate",
  reports: "Reports",
}

export function SafetyContextBar({ activeTab, signal, summary, onReleaseSignal }: SafetyContextBarProps) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-white/90 px-4 py-3 shadow-premium backdrop-blur dark:border-white/10 dark:bg-stone-950/78 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">Current focus</p>
          <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200">
            {stageLabel[activeTab]}
          </span>
          {signal ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 dark:border-white/10 dark:bg-transparent dark:text-stone-300">
                  {signal.id}
                </span>
                <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em]", stateTone[signal.state])}>
                  {signal.state.replace("_", " ")}
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-stone-100">
                  {signal.product}
                  <span className="mx-2 text-slate-300 dark:text-stone-600">/</span>
                  <span className="text-slate-600 dark:text-stone-300">{signal.event}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
                <Bot className="h-3.5 w-3.5" />
                {summary}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500 dark:text-stone-500">No signal selected. Use the center workflow brief or the left-side stage menu to choose the next action.</p>
          )}
        </div>

        <button
          type="button"
          onClick={onReleaseSignal}
          disabled={!signal}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-700 transition enabled:hover:border-slate-300 enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:enabled:hover:border-white/20 dark:enabled:hover:bg-white/[0.08] dark:disabled:text-stone-500"
        >
          <X className="h-3.5 w-3.5" />
          Clear focus
        </button>
      </div>
    </div>
  )
}