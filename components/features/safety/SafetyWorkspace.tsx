"use client"

import { useMemo, useState } from "react"
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  BellRing,
  BookMarked,
  Clock3,
  FileClock,
  FileSearch,
  Microscope,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react"
import { motion } from "framer-motion"

import { PageHeader } from "@/components/atomic/page-header"
import { cn } from "@/lib/utils"

import { safetySignals, type SafetySignalRecord } from "./safety-mock-data"

const tabs = [
  { id: "queue", label: "Queue" },
  { id: "monitoring", label: "Monitoring" },
  { id: "exports", label: "Exports" },
] as const

const statusTone: Record<SafetySignalRecord["status"], string> = {
  candidate: "bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-100",
  in_review: "bg-amber-200 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200",
  monitor: "bg-sky-200 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200",
  confirmed: "bg-emerald-200 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200",
  closed: "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-200",
}

const priorityTone: Record<SafetySignalRecord["priority"], string> = {
  critical: "text-rose-700 dark:text-rose-300",
  high: "text-amber-700 dark:text-amber-300",
  medium: "text-sky-700 dark:text-sky-300",
}

const evidenceTone: Record<string, string> = {
  faers: "border-rose-500/20 bg-rose-500/8",
  literature: "border-sky-500/20 bg-sky-500/8",
  internal: "border-amber-500/20 bg-amber-500/8",
}

export function SafetyWorkspace() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>("queue")
  const [selectedId, setSelectedId] = useState(safetySignals[0]?.id)

  const selectedSignal = useMemo(
    () => safetySignals.find((signal) => signal.id === selectedId) ?? safetySignals[0],
    [selectedId],
  )

  return (
    <div className="min-h-[calc(100vh-theme(spacing.20))] bg-[radial-gradient(circle_at_top_left,_rgba(127,29,29,0.16),_transparent_34%),radial-gradient(circle_at_85%_15%,_rgba(120,53,15,0.12),_transparent_30%),linear-gradient(180deg,_rgba(28,25,23,1)_0%,_rgba(12,10,9,1)_100%)] text-stone-50">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 xl:px-8">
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
            <MetricCard label="Open review" value="14" sublabel="signals" icon={FileSearch} tone="rose" />
            <MetricCard label="Fresh import" value="03:18" sublabel="UTC" icon={Clock3} tone="amber" />
            <MetricCard label="Citation trace" value="97%" sublabel="usable" icon={BookMarked} tone="sky" />
          </div>
        </PageHeader>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-stone-950/70 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] transition-all",
                    isActive
                      ? "bg-stone-100 text-stone-950 shadow-[0_10px_30px_-12px_rgba(255,255,255,0.7)]"
                      : "bg-white/[0.04] text-stone-300 hover:bg-white/[0.08] hover:text-stone-100",
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-stone-400">
            <span className="rounded-full border border-white/10 px-3 py-2">Preview mode: shared persona access</span>
            <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-amber-200">PV roles planned next</span>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.2fr_1.05fr_0.85fr]">
          <section className="rounded-[28px] border border-white/10 bg-stone-950/72 p-4 shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-stone-500">Candidate queue</p>
                <h2 className="mt-2 font-serif text-2xl text-stone-50">Signals awaiting first-pass review</h2>
              </div>
              <div className="rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-rose-200">
                3 active items
              </div>
            </div>

            <div className="mb-4 grid gap-2 md:grid-cols-3">
              <FilterChip label="Product" value="All monitored" />
              <FilterChip label="Status" value="Open only" />
              <FilterChip label="Source" value="Latest version" />
            </div>

            <div className="space-y-3">
              {safetySignals.map((signal, index) => {
                const isSelected = signal.id === selectedSignal.id
                return (
                  <motion.button
                    key={signal.id}
                    type="button"
                    onClick={() => setSelectedId(signal.id)}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06 }}
                    className={cn(
                      "w-full rounded-[24px] border p-4 text-left transition-all",
                      isSelected
                        ? "border-rose-400/40 bg-[linear-gradient(135deg,rgba(127,29,29,0.34),rgba(41,37,36,0.98))] shadow-[0_24px_60px_-36px_rgba(251,113,133,0.6)]"
                        : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]",
                    )}
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-stone-300">
                            {signal.id}
                          </span>
                          <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.22em]", statusTone[signal.status])}>
                            {signal.status.replace("_", " ")}
                          </span>
                          <span className={cn("text-[10px] font-black uppercase tracking-[0.22em]", priorityTone[signal.priority])}>
                            {signal.priority} priority
                          </span>
                        </div>

                        <div>
                          <h3 className="font-serif text-[22px] leading-tight text-stone-50">
                            {signal.product}
                            <span className="mx-2 text-stone-600">/</span>
                            <span className="text-stone-200">{signal.event}</span>
                          </h3>
                          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-400">{signal.summary}</p>
                        </div>
                      </div>

                      <div className="grid min-w-[210px] gap-2 text-right text-sm text-stone-300 sm:grid-cols-2 lg:grid-cols-1 lg:text-left">
                        <StatPair label={signal.disproportionalityLabel} value={signal.disproportionalityValue} />
                        <StatPair label="Evidence" value={`${signal.literatureCount} linked`} />
                        <StatPair label="Assignee" value={signal.assignee} />
                        <StatPair label="Refresh" value={signal.lastRefresh} />
                      </div>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-stone-950/72 p-5 shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-stone-500">Signal detail</p>
                <h2 className="mt-2 font-serif text-2xl text-stone-50">{selectedSignal.product}</h2>
                <p className="mt-1 text-sm text-stone-400">{selectedSignal.event}</p>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-stone-200 transition hover:bg-white/[0.08]"
              >
                Open full review
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailMetric title="Source version" value={selectedSignal.sourceVersion} icon={FileClock} />
              <DetailMetric title="Source period" value={selectedSignal.sourcePeriod} icon={BellRing} />
              <DetailMetric title="Current assignee" value={selectedSignal.assignee} icon={Stethoscope} />
              <DetailMetric title="Next action" value={selectedSignal.status === "candidate" ? "Assign for review" : "Review evidence"} icon={BadgeCheck} />
            </div>

            <div className="mt-5 rounded-[24px] border border-amber-500/15 bg-[linear-gradient(180deg,rgba(120,53,15,0.18),rgba(28,25,23,0.3))] p-4">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                AI-assisted reviewer draft
              </div>
              <p className="mt-3 text-sm leading-6 text-stone-200">
                Machine-generated summary is visually separated from reviewer-authored rationale. The current draft highlights disproportionality growth, linked pulmonary evidence, and the need for medical review before escalation.
              </p>
              <div className="mt-4 rounded-[18px] border border-white/10 bg-stone-950/55 p-4 text-sm leading-6 text-stone-400">
                Reviewer rationale: {selectedSignal.rationale ?? "No reviewer rationale recorded yet. This scaffold leaves a visible slot for named-reviewer rationale before any controlled transition."}
              </div>
            </div>

            <div className="mt-5 rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-stone-500">
                <Microscope className="h-3.5 w-3.5" />
                Review controls
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  "Move to in_review",
                  "Place in monitor",
                  "Confirm for escalation",
                  "Close with rationale",
                ].map((action) => (
                  <button
                    key={action}
                    type="button"
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-stone-200 transition hover:border-white/20 hover:bg-white/[0.08]"
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-5">
            <div className="rounded-[28px] border border-white/10 bg-stone-950/72 p-5 shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-stone-500">
                <BookMarked className="h-3.5 w-3.5" />
                Evidence and provenance
              </div>
              <div className="mt-4 space-y-3">
                {selectedSignal.evidence.map((item) => (
                  <div key={item.id} className={cn("rounded-[22px] border p-4", evidenceTone[item.kind])}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-300">{item.kind}</p>
                      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">{item.confidence} confidence</p>
                    </div>
                    <h3 className="mt-2 font-serif text-lg text-stone-50">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-stone-300">{item.detail}</p>
                    <p className="mt-3 text-xs leading-5 text-stone-500">{item.provenance}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-stone-950/72 p-5 shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-stone-500">
                <AlertTriangle className="h-3.5 w-3.5" />
                Audit history
              </div>
              <div className="mt-4 space-y-3">
                {selectedSignal.timeline.map((entry) => (
                  <div key={entry.id} className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-black text-stone-100">{entry.action}</p>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-500">{entry.timestamp}</p>
                    </div>
                    <p className="mt-1 text-xs font-black uppercase tracking-[0.16em] text-amber-200">{entry.actor}</p>
                    <p className="mt-2 text-sm leading-6 text-stone-400">{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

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
    <div className={cn("min-w-[130px] rounded-[20px] border border-white/10 bg-gradient-to-br px-4 py-3", toneClass)}>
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

function FilterChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] border border-white/8 bg-white/[0.03] px-3 py-3">
      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-stone-200">{value}</p>
    </div>
  )
}

function StatPair({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] border border-white/8 bg-black/20 px-3 py-2.5">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-stone-100">{value}</p>
    </div>
  )
}

function DetailMetric({ title, value, icon: Icon }: { title: string; value: string; icon: typeof ShieldAlert }) {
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
