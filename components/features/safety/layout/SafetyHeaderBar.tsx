"use client"

import { BookMarked, Clock3, FileSearch, ShieldAlert } from "lucide-react"

import { PageHeader } from "@/components/atomic/page-header"

import { MetricCard } from "./MetricCard"
import { SafetyCanvasHero } from "./SafetyCanvasHero"
import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyHeaderBarProps {
  variant: "canvas" | "page"
  activeTab: SafetyWorkspaceTab
  setActiveTab: (tab: SafetyWorkspaceTab, signalIdOverride?: string | null) => void
  activeWatchlistCount: number
  openCount: number
  candidateCount: number
  reportReadyCount: number
  onOpenCommandBar: () => void
}

export function SafetyHeaderBar({
  variant,
  activeTab,
  setActiveTab,
  activeWatchlistCount,
  openCount,
  candidateCount,
  reportReadyCount,
  onOpenCommandBar,
}: SafetyHeaderBarProps) {
  if (variant === "canvas") {
    return (
      <SafetyCanvasHero
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeWatchlistCount={activeWatchlistCount}
        openCount={openCount}
        candidateCount={candidateCount}
        reportReadyCount={reportReadyCount}
        onOpenCommandBar={onOpenCommandBar}
      />
    )
  }

  return (
    <PageHeader
      title="Safety"
      secondaryTitle="Workspace"
      description="Evidence-first pharmacovigilance workflow with guided next actions for discovery, review, validation, and reporting."
      badge="PV Signal Desk"
      badgeVariant="amber"
      icon={ShieldAlert}
      className="rounded-[28px] border border-slate-200 bg-white/88 px-6 py-6 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03] dark:shadow-[0_24px_80px_-32px_rgba(0,0,0,0.8)]"
    >
      <div className="flex flex-wrap gap-3">
        <MetricCard label="Open review" value={String(openCount)} sublabel="signals" icon={FileSearch} tone="rose" />
        <MetricCard label="Fresh import" value="03:18" sublabel="UTC" icon={Clock3} tone="amber" />
        <MetricCard label="Citation trace" value="97%" sublabel="usable" icon={BookMarked} tone="sky" />
      </div>
    </PageHeader>
  )
}
