import { CheckCircle2, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

export interface NextStepGuide {
  eyebrow: string
  title: string
  detail: string
  primaryLabel: string
  onPrimary?: () => void
  secondaryLabel?: string
  onSecondary?: () => void
  steps: string[]
}

interface NextStepCardProps {
  activeTab: SafetyWorkspaceTab
  guide: NextStepGuide
}

export function NextStepCard({ activeTab, guide }: NextStepCardProps) {
  const stages: Array<{ tab: SafetyWorkspaceTab; label: string }> = [
    { tab: "discovery", label: "Discovery" },
    { tab: "review", label: "Review & Validate" },
    { tab: "reports", label: "Reports" },
  ]
  const activeIndex = stages.findIndex((stage) => stage.tab === activeTab)
  const handoff =
    activeTab === "discovery"
      ? "Hand off weighted candidates into Review & Validate once the scan completes."
      : activeTab === "review"
        ? "Move into Reports when evidence, rationale, and final disposition are stable."
        : "Return to Review & Validate if new evidence changes the narrative."

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white/95 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)]">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 dark:border-white/10">
        {stages.map((stage, index) => {
          const state = index === activeIndex ? "current" : index < activeIndex ? "completed" : "upcoming"

          return (
            <div key={stage.tab} className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em]",
                  state === "current"
                    ? "border-slate-900 bg-slate-950 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950"
                    : state === "completed"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200"
                      : "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-400",
                )}
              >
                {state === "completed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span>{index + 1}</span>}
                {stage.label}
              </span>
              {index < stages.length - 1 ? <span className="text-slate-300 dark:text-stone-700">/</span> : null}
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
            <Sparkles className="h-3.5 w-3.5" />
            {guide.eyebrow}
          </div>
          <h2 className="mt-3 font-serif text-[1.9rem] leading-tight text-slate-950 dark:text-stone-50">
            {guide.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">{guide.detail}</p>
        </div>

        <div className="shrink-0 space-y-3 lg:max-w-[320px]">
          <div className="rounded-[20px] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Stage handoff</p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{stages[activeIndex]?.label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">{handoff}</p>
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            <button
              type="button"
              onClick={guide.onPrimary}
              className="inline-flex items-center gap-2 rounded-full border border-slate-900 bg-slate-950 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.22em] text-white transition hover:bg-slate-800 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {guide.primaryLabel}
            </button>
            {guide.secondaryLabel ? (
              <button
                type="button"
                onClick={guide.onSecondary}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.22em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-white/16 dark:hover:bg-white/[0.08]"
              >
                {guide.secondaryLabel}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        {guide.steps.map((step, index) => (
          <div
            key={`${step}-${index}`}
            className={cn(
              "rounded-[20px] border px-4 py-4",
              index === 0
                ? "border-amber-300 bg-amber-50/85 dark:border-amber-400/20 dark:bg-amber-500/10"
                : "border-slate-200 bg-slate-50/85 dark:border-white/8 dark:bg-white/[0.03]",
            )}
          >
            <p className={cn(
              "text-[10px] font-black uppercase tracking-[0.22em]",
              index === 0 ? "text-amber-700 dark:text-amber-200" : "text-slate-400 dark:text-stone-500",
            )}>
              Step {index + 1}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-300">{step}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
