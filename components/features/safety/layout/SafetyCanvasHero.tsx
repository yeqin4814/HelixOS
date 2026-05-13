import { cn } from "@/lib/utils"

import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyCanvasHeroProps {
  activeTab: SafetyWorkspaceTab
  onSelectTab: (tab: SafetyWorkspaceTab) => void
  activeWatchlistCount: number
  openCount: number
  candidateCount: number
  reportReadyCount: number
  onOpenCommandBar: () => void
}

export function SafetyCanvasHero({
  activeTab,
  onSelectTab,
  activeWatchlistCount,
  openCount,
  candidateCount,
  reportReadyCount,
  onOpenCommandBar,
}: SafetyCanvasHeroProps) {
  const heroContent =
    activeTab === "discovery"
      ? {
          eyebrow: "Intent-driven safety canvas",
          title: "Start with a question. Let the workspace reveal only what the review needs next.",
          description:
            "Discovery stays quiet until you ask for a scan, a cohort, or a signal. Once you focus a candidate, the evidence rail appears and follows your train of thought across tabs.",
          commandLabel: "Command canvas",
          commandDetail:
            "Use the Safety Agent as the primary entry point. The grid below adapts to the query instead of forcing every control on screen up front.",
          actionLabel: "Open command bar",
          promptExample: "Analyze the latest 50 spontaneous reports for hepatotoxicity associated with Drug X",
          footerNote: "Jump to the Safety Agent prompt and let the workspace fan out around the active question.",
          suggestions: [
            "Analyze the latest FAERS import for hepatotoxicity tied to Cortegra.",
            "Show only candidates with strong disproportionality and literature support.",
            "Draft a regulatory-ready summary for signals already moved into review.",
          ],
          metrics: [
            { label: "Watched", value: String(activeWatchlistCount), tone: "sky" as const },
            { label: "Fresh candidates", value: String(candidateCount), tone: "amber" as const },
            { label: "Report ready", value: String(reportReadyCount), tone: "emerald" as const },
          ],
        }
      : activeTab === "review"
        ? {
            eyebrow: "Review canvas",
            title: "Triage the queue first. Open evidence only when a signal earns deeper review.",
            description:
              "Review keeps the candidate queue in view while the evidence rail stays contextual. Assignment, state changes, and evidence work stay anchored on the selected signal instead of scattering across dashboard cards.",
            commandLabel: "Review stance",
            commandDetail:
              "Use the queue as the primary surface. Filters narrow the worklist, and selecting a signal opens the supporting evidence rail without hiding the surrounding candidates.",
            actionLabel: "Focus review queue",
            promptExample: "Prioritize the current queue by assignment status, import freshness, and evidence strength",
            footerNote: "Stay anchored on the queue. Selection should add context, not replace the worklist.",
            suggestions: [
              "Show only unassigned critical candidates refreshed by the last import.",
              "Keep the queue visible while I review the highest-priority Cortegra signal.",
              "Prepare a concise reviewer handoff for anything already in active review.",
            ],
            metrics: [
              { label: "Open review", value: String(openCount), tone: "sky" as const },
              { label: "Candidates", value: String(candidateCount), tone: "amber" as const },
              { label: "Report ready", value: String(reportReadyCount), tone: "emerald" as const },
            ],
          }
        : {
            eyebrow: "Narrative canvas",
            title: "Draft the narrative last. Keep citations, rationale, and export actions in one place.",
            description:
              "Reports is the final-mile surface. It should stay calm until a signal is selected, then keep the draft, reviewer rationale, and export actions anchored to that single piece of work.",
            commandLabel: "Narrative stance",
            commandDetail:
              "Use Reports after triage, not before it. The selected signal holds the drafting context while the side rail preserves evidence, audit traceability, and final export actions.",
            actionLabel: "Focus narrative draft",
            promptExample: "Prepare a reviewer-ready narrative for the selected Cortegra signal with visible citations and export options",
            footerNote: "Treat Reports as the final pass. If a signal is not ready to write, go back to queue and evidence work first.",
            suggestions: [
              "Draft a reviewer-ready summary for the selected signal and keep citations visible.",
              "Check whether the current rationale is strong enough for export.",
              "Generate the final PDF only after the evidence rail feels complete.",
            ],
            metrics: [
              { label: "Ready signals", value: String(reportReadyCount), tone: "emerald" as const },
              { label: "Open review", value: String(openCount), tone: "sky" as const },
              { label: "Candidates", value: String(candidateCount), tone: "amber" as const },
            ],
          }

  return (
    <section className="rounded-[32px] border border-border/60 bg-card/95 px-6 py-6 shadow-[0_40px_120px_-56px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:bg-card/90">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <CanvasTabStrip activeTab={activeTab} onSelectTab={onSelectTab} />
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          {heroContent.metrics.map((metric) => (
            <CanvasMetricPill key={metric.label} label={metric.label} value={metric.value} tone={metric.tone} />
          ))}
        </div>
      </div>

      <div className="mt-8 max-w-4xl">
        <p className="text-[11px] font-black uppercase tracking-[0.28em] text-primary">
          {heroContent.eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-[2.6rem] leading-[1.04] text-foreground">
          {heroContent.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          {heroContent.description}
        </p>
      </div>

      <div className="mt-8 rounded-[28px] border border-border/60 bg-background p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
              {heroContent.commandLabel}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {heroContent.commandDetail}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCommandBar}
            className="rounded-full border border-primary bg-primary px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-primary-foreground transition hover:opacity-90"
          >
            {heroContent.actionLabel}
          </button>
        </div>

        <div className="mt-4 rounded-[22px] border border-border/60 bg-muted/30 px-5 py-4 text-sm text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          <span className="text-primary">&gt;</span> {heroContent.promptExample}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {heroContent.suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={onOpenCommandBar}
              className="rounded-full border border-border/60 bg-card px-3 py-2 text-left text-xs leading-5 text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <p className="mt-4 text-[11px] text-muted-foreground">{heroContent.footerNote}</p>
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
