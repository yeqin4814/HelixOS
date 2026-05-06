"use client"

import { useEffect, useMemo, useState } from "react"
import { BookMarked, Clock3, FileSearch, ShieldAlert } from "lucide-react"

import { PageHeader } from "@/components/atomic/page-header"
import { cn } from "@/lib/utils"

import { safetySignals } from "../safety-mock-data"
import {
  type SafetySignalDisplay,
  type SafetySignalDisplayState,
  computePipelineCounts,
  filterSignals,
} from "../types"
import { SignalPipelineFunnel } from "../pipeline/SignalPipelineFunnel"
import { SafetyQueueFilters } from "../queue/SafetyQueueFilters"
import { SignalQueue } from "../queue/SignalQueue"
import { SignalDetailPanel } from "../signal/SignalDetailPanel"
import { SignalEvidencePanel } from "../evidence/SignalEvidencePanel"
import { SignalAuditPanel } from "../audit/SignalAuditPanel"

// ---------------------------------------------------------------------------
// Adapter: mock record → display type
// ---------------------------------------------------------------------------
function fromMock(r: (typeof safetySignals)[number]): SafetySignalDisplay {
  return {
    id: r.id,
    product: r.product,
    event: r.event,
    state: r.status as SafetySignalDisplayState,
    assignee: r.assignee,
    sourceVersion: r.sourceVersion,
    sourcePeriod: r.sourcePeriod,
    priority: r.priority,
    disproportionalityLabel: r.disproportionalityLabel,
    disproportionalityValue: r.disproportionalityValue,
    literatureCount: r.literatureCount,
    lastRefresh: r.lastRefresh,
    summary: r.summary,
    rationale: r.rationale,
    evidence: r.evidence.map((e) => ({
      id: e.id,
      kind: e.kind,
      title: e.title,
      detail: e.detail,
      provenance: e.provenance,
      confidence: e.confidence,
      // Elicit-inspired: attach mock relevance data for literature items
      relevanceScore: e.kind === "literature" ? 4.1 : undefined,
      supportingQuote:
        e.kind === "literature"
          ? "Signal data extracted from the associated case narratives and literature references."
          : undefined,
    })),
    timeline: r.timeline.map((t) => ({
      id: t.id,
      actor: t.actor,
      action: t.action,
      timestamp: t.timestamp,
      note: t.note,
      source: t.actor.toLowerCase().includes("agent") ? "ai" : "human",
    })),
    ruleBreakdown: {
      ruleName: `${r.disproportionalityLabel} threshold rule`,
      metric: r.disproportionalityLabel,
      observedValue: r.disproportionalityValue,
      threshold: r.disproportionalityLabel === "PRR" ? "2.5" : "2.0",
    },
  }
}

// ---------------------------------------------------------------------------
// Hook: fetch signal list from Safety API, fall back to mock on empty/error
// ---------------------------------------------------------------------------
function useSafetySignals() {
  const [signals] = useState<SafetySignalDisplay[]>(() =>
    safetySignals.map(fromMock),
  )
  const [dataSource, setDataSource] = useState<"mock" | "api">("mock")

  useEffect(() => {
    let cancelled = false
    fetch("/api/safety/signals", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { signals?: unknown[] } | null) => {
        if (cancelled) return
        // Only swap to API data if the response is non-empty
        if (data?.signals && Array.isArray(data.signals) && data.signals.length > 0) {
          // TODO (Phase 10): map SafetyCandidateSignal[] to SafetySignalDisplay[]
          setDataSource("api")
        }
      })
      .catch(() => {
        // Silently keep mock data — API may not be authenticated in dev
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { signals, dataSource }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function SafetyWorkspace() {
  const { signals, dataSource } = useSafetySignals()
  const [selectedId, setSelectedId] = useState<string>(signals[0]?.id ?? "")
  const [stateFilter, setStateFilter] = useState<SafetySignalDisplayState | undefined>()
  const [productFilter, setProductFilter] = useState<string | undefined>()

  const products = useMemo(
    () => Array.from(new Set(signals.map((s) => s.product))).sort(),
    [signals],
  )

  const filteredSignals = useMemo(() => {
    let result = filterSignals(signals, stateFilter)
    if (productFilter) result = result.filter((s) => s.product === productFilter)
    return result
  }, [signals, stateFilter, productFilter])

  const pipelineCounts = useMemo(() => computePipelineCounts(signals), [signals])

  const selectedSignal = useMemo(
    () => filteredSignals.find((s) => s.id === selectedId) ?? filteredSignals[0] ?? signals[0],
    [filteredSignals, selectedId, signals],
  )

  const openCount = signals.filter((s) => s.state === "in_review" || s.state === "candidate").length

  return (
    <div className="min-h-[calc(100vh-theme(spacing.20))] bg-[radial-gradient(circle_at_top_left,_rgba(127,29,29,0.16),_transparent_34%),radial-gradient(circle_at_85%_15%,_rgba(120,53,15,0.12),_transparent_30%),linear-gradient(180deg,_rgba(28,25,23,1)_0%,_rgba(12,10,9,1)_100%)] text-stone-50">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 xl:px-8">
        {/* Header */}
        <PageHeader
          title="Safety"
          secondaryTitle="Workspace"
          description="Reviewer-first pharmacovigilance surface for candidate signal triage, literature-backed assessment, and traceable AI-assisted summaries."
          badge="PV Signal Desk"
          badgeVariant="amber"
          icon={ShieldAlert}
          className="rounded-[28px] border border-white/10 bg-white/[0.03] px-6 py-6 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.8)] backdrop-blur-xl"
        >
          <div className="flex flex-wrap gap-3">
            <MetricCard label="Open review" value={String(openCount)} sublabel="signals" icon={FileSearch} tone="rose" />
            <MetricCard label="Fresh import" value="03:18" sublabel="UTC" icon={Clock3} tone="amber" />
            <MetricCard label="Citation trace" value="97%" sublabel="usable" icon={BookMarked} tone="sky" />
          </div>
        </PageHeader>

        {/* Pipeline funnel + filters bar */}
        <div className="rounded-[24px] border border-white/10 bg-stone-950/70 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur">
          {/* Elicit-inspired pipeline funnel */}
          <div className="mb-3 flex items-center justify-between gap-4">
            <SignalPipelineFunnel
              stages={pipelineCounts}
              activeState={stateFilter}
              onStageClick={(state) => setStateFilter(state as SafetySignalDisplayState | undefined)}
            />
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
              {dataSource === "mock" && (
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-amber-200">
                  Dev preview · mock data
                </span>
              )}
              <span className="rounded-full border border-white/10 px-3 py-1.5">
                PV role gated
              </span>
            </div>
          </div>
        </div>

        {/* Three-column review workspace */}
        <div className="grid gap-5 xl:grid-cols-[1.2fr_1.05fr_0.85fr]">
          {/* Queue column */}
          <section className="rounded-[28px] border border-white/10 bg-stone-950/72 p-4 shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-stone-500">
                  Candidate queue
                </p>
                <h2 className="mt-2 font-serif text-2xl text-stone-50">
                  Signals awaiting first-pass review
                </h2>
              </div>
              <div
                className={cn(
                  "rounded-full border px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em]",
                  filteredSignals.length > 0
                    ? "border-rose-500/20 bg-rose-500/10 text-rose-200"
                    : "border-white/10 bg-white/[0.03] text-stone-400",
                )}
              >
                {filteredSignals.length} {filteredSignals.length === 1 ? "item" : "items"}
              </div>
            </div>

            <SafetyQueueFilters
              stateFilter={stateFilter}
              productFilter={productFilter}
              onStateChange={setStateFilter}
              onProductChange={setProductFilter}
              products={products}
            />

            <SignalQueue
              signals={filteredSignals}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </section>

          {/* Detail panel */}
          {selectedSignal ? (
            <SignalDetailPanel signal={selectedSignal} />
          ) : (
            <div className="flex items-center justify-center rounded-[28px] border border-white/10 bg-stone-950/72 p-5">
              <p className="text-sm text-stone-500">Select a signal to review</p>
            </div>
          )}

          {/* Evidence + Audit column */}
          <section className="space-y-5">
            {selectedSignal && (
              <>
                <SignalEvidencePanel signal={selectedSignal} />
                <SignalAuditPanel
                  signalId={selectedSignal.id}
                  fallbackTimeline={selectedSignal.timeline}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Shared sub-components
// ---------------------------------------------------------------------------
function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  sublabel: string
  icon: typeof ShieldAlert
  tone: "rose" | "amber" | "sky"
}) {
  const toneClass = {
    rose: "from-rose-500/22 to-rose-800/12 text-rose-100",
    amber: "from-amber-400/22 to-amber-800/12 text-amber-100",
    sky: "from-sky-400/22 to-sky-800/12 text-sky-100",
  }[tone]

  return (
    <div
      className={cn(
        "min-w-[130px] rounded-[20px] border border-white/10 bg-gradient-to-br px-4 py-3",
        toneClass,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em]">{label}</p>
        <Icon className="h-4 w-4" />
      </div>
      <div className="mt-3 flex items-end gap-2">
        <span className="text-2xl font-black tracking-tight">{value}</span>
        <span className="pb-1 text-[10px] font-black uppercase tracking-[0.18em] text-white/60">{sublabel}</span>
      </div>
    </div>
  )
}
