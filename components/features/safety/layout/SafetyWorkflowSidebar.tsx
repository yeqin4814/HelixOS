import { CheckCircle2, FileText, FlaskConical, LayoutPanelLeft, SearchCheck } from "lucide-react"
import { cn } from "@/lib/utils"

import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyWorkflowSidebarProps {
  activeTab: SafetyWorkspaceTab
  onSelectTab: (tab: SafetyWorkspaceTab) => void
  activeWatchlistCount: number
  reviewQueueCount: number
  reportReadyCount: number
}

export function SafetyWorkflowSidebar({
  activeTab,
  onSelectTab,
  activeWatchlistCount,
  reviewQueueCount,
  reportReadyCount,
}: SafetyWorkflowSidebarProps) {
  const items: Array<{
    tab: SafetyWorkspaceTab
    label: string
    description: string
    count: number
    icon: typeof SearchCheck
  }> = [
    {
      tab: "discovery",
      label: "Discovery",
      description: "Watch list, scan controls, and newly detected signals.",
      count: activeWatchlistCount,
      icon: SearchCheck,
    },
    {
      tab: "review",
      label: "Review & Validate",
      description: "Queue-first triage, ownership, and evidence-backed validation.",
      count: reviewQueueCount,
      icon: FlaskConical,
    },
    {
      tab: "reports",
      label: "Reports",
      description: "Narrative output, exports, and audit-ready deliverables.",
      count: reportReadyCount,
      icon: FileText,
    },
  ]

  const activeIndex = items.findIndex((item) => item.tab === activeTab)

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/92 p-4 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">
        <LayoutPanelLeft className="h-3.5 w-3.5" />
        Safety workflow
      </div>

      <div className="mt-4 space-y-2">
        {items.map((item, index) => {
          const Icon = item.icon
          const isActive = activeTab === item.tab
          const isComplete = index < activeIndex

          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => onSelectTab(item.tab)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "w-full rounded-[20px] border px-4 py-4 text-left transition",
                isActive
                  ? "border-slate-900 bg-slate-950 text-white shadow-[0_20px_40px_-26px_rgba(15,23,42,0.65)] dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950"
                  : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-white/8 dark:bg-white/[0.03] dark:text-stone-200 dark:hover:border-white/16 dark:hover:bg-white/[0.06]",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center gap-1.5">
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-black uppercase tracking-[0.18em]",
                        isActive
                          ? "border-white/15 bg-white/10 text-white dark:border-stone-900/10 dark:bg-stone-950/10 dark:text-stone-950"
                          : isComplete
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/12 dark:text-emerald-200"
                            : "border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-white/[0.05] dark:text-stone-400",
                      )}
                    >
                      {isComplete ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    {index < items.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-8 w-px rounded-full",
                          index < activeIndex ? "bg-emerald-300 dark:bg-emerald-400/30" : "bg-slate-200 dark:bg-white/10",
                        )}
                      />
                    ) : null}
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 rounded-[14px] border p-2",
                      isActive
                        ? "border-white/15 bg-white/10 dark:border-stone-900/10 dark:bg-stone-950/10"
                        : "border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.05]",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{item.label}</p>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.16em]",
                          isActive
                            ? "bg-white/12 text-white dark:bg-stone-950/12 dark:text-stone-900"
                            : isComplete
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
                              : "bg-slate-200 text-slate-600 dark:bg-white/[0.06] dark:text-stone-400",
                        )}
                      >
                        {isActive ? "Current" : isComplete ? "Ready" : "Upcoming"}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-1 text-xs leading-5",
                        isActive ? "text-white/72 dark:text-stone-800" : "text-slate-500 dark:text-stone-400",
                      )}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em]",
                    isActive
                      ? "bg-white/12 text-white dark:bg-stone-950/12 dark:text-stone-900"
                      : "bg-slate-200 text-slate-700 dark:bg-white/[0.08] dark:text-stone-300",
                  )}
                >
                  {item.count}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/8 dark:bg-white/[0.03]">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">
          Workflow status
        </p>
        <div className="mt-3 space-y-2">
          {items.map((item, index) => {
            const state = index === activeIndex ? "current" : index < activeIndex ? "completed" : "upcoming"

            return (
              <div
                key={`${item.tab}-status`}
                className={cn(
                  "flex items-center justify-between rounded-[16px] border px-3 py-2.5 text-sm",
                  state === "current"
                    ? "border-slate-900 bg-white text-slate-900 dark:border-stone-100 dark:bg-white/[0.06] dark:text-stone-100"
                    : state === "completed"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-400/15 dark:bg-emerald-500/8 dark:text-emerald-200"
                      : "border-slate-200 bg-transparent text-slate-500 dark:border-white/8 dark:text-stone-400",
                )}
              >
                <span className="font-medium">{item.label}</span>
                <span className="text-[10px] font-black uppercase tracking-[0.18em]">
                  {state === "current" ? "In focus" : state === "completed" ? "Prepared" : "Next"}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
