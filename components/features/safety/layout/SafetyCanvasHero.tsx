import { cn } from "@/lib/utils"

import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyCanvasHeroProps {
  activeTab: SafetyWorkspaceTab
  onSelectTab: (tab: SafetyWorkspaceTab) => void
  activeWatchlistCount: number
  openCount: number
  candidateCount: number
  reportReadyCount: number
}

export function SafetyCanvasHero({
  activeTab,
  onSelectTab,
  activeWatchlistCount,
  openCount,
  candidateCount,
  reportReadyCount,
}: SafetyCanvasHeroProps) {
  const metrics =
    activeTab === "discovery"
      ? [
          { label: "Watched", value: String(activeWatchlistCount), tone: "sky" as const },
          { label: "Fresh candidates", value: String(candidateCount), tone: "amber" as const },
          { label: "Report ready", value: String(reportReadyCount), tone: "emerald" as const },
        ]
      : activeTab === "review"
        ? [
            { label: "Open review", value: String(openCount), tone: "sky" as const },
            { label: "Candidates", value: String(candidateCount), tone: "amber" as const },
            { label: "Report ready", value: String(reportReadyCount), tone: "emerald" as const },
          ]
        : [
            { label: "Ready signals", value: String(reportReadyCount), tone: "emerald" as const },
            { label: "Open review", value: String(openCount), tone: "sky" as const },
            { label: "Candidates", value: String(candidateCount), tone: "amber" as const },
          ]

  return (
    <section className="rounded-[24px] border border-border/60 bg-card/95 px-5 py-4 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.14)] dark:bg-card/90">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CanvasTabStrip activeTab={activeTab} onSelectTab={onSelectTab} />
        <div className="flex flex-wrap items-center gap-2">
          {metrics.map((metric) => (
            <CanvasMetricPill key={metric.label} label={metric.label} value={metric.value} tone={metric.tone} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CanvasTabStrip({
  activeTab,
  onSelectTab,
}: {
  activeTab: SafetyWorkspaceTab
  onSelectTab: (tab: SafetyWorkspaceTab) => void
}) {
  const tabs: Array<{ tab: SafetyWorkspaceTab; label: string }> = [
    { tab: "discovery", label: "Discovery" },
    { tab: "review", label: "Review & Validate" },
    { tab: "reports", label: "Reports" },
  ]

  return (
    <nav aria-label="Safety workspace tabs" className="flex flex-wrap items-center gap-2">
      {tabs.map((item) => {
        const isActive = item.tab === activeTab
        return (
          <button
            key={item.tab}
            type="button"
            onClick={() => onSelectTab(item.tab)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] transition",
              isActive
                ? "border-sky-500 bg-sky-500 text-white shadow-[0_20px_50px_-24px_rgba(14,165,233,0.45)]"
                : "border-white/70 bg-white/70 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300",
            )}
          >
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}

function CanvasMetricPill({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: "sky" | "amber" | "emerald"
}) {
  const toneClass = {
    sky: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200",
    amber: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200",
  }[tone]

  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5", toneClass)}>
      <span className="text-[9px] font-black uppercase tracking-[0.18em]">{label}</span>
      <span className="text-[11px] font-black tracking-tight">{value}</span>
    </span>
  )
}
