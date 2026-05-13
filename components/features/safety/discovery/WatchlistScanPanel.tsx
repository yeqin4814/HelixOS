"use client"

import { useEffect, useState } from "react"
import {
  Activity,
  AlertCircle,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Clock,
  DatabaseZap,
  Loader2,
  ScanSearch,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { type SafetyScanReviewItem } from "../types"

interface MonitoredProduct {
  id: string
  name: string
  activeIngredient?: string
  status: string
}

interface FaersScanRow {
  productId: string
  eventId: string
  eventName?: string
  faersCount: number
  confidence: number
}

interface PubMedResult {
  productId: string
  eventId: string
  eventName: string
  pubmedCount: number
  sampleIds: string[]
  confidence: number
  summary: string
  sampleLinks: Array<{
    pubmedId: string
    title: string
    journal?: string
    publicationDate?: string
    url: string
  }>
  followUpSteps: string[]
}

type ScanSchedule = "manual" | "daily" | "weekly" | "monthly"
type DrugScanState = "pending" | "scanning_faers" | "scanning_pubmed" | "importing" | "done" | "error"
type OverallState = "idle" | "running" | "done" | "error"

interface DrugScanProgress {
  productId: string
  productName: string
  state: DrugScanState
  faersMatched?: number
  pubmedMatched?: number
  candidatesImported?: number
  faersRows?: FaersScanRow[]
  pubmedResults?: PubMedResult[]
  error?: string
  warning?: string
}

interface ScanSummary {
  totalDrugsScanned: number
  totalFaersMatched: number
  totalPubMedMatched: number
  totalCandidatesImported: number
  sourceVersion: string
}

interface WatchlistScanPanelProps {
  products: MonitoredProduct[]
  onScanComplete: () => void
  onStageReviewItem?: (item: SafetyScanReviewItem) => void | Promise<void>
}

const SCHEDULE_STORAGE_KEY = "safety-scan-schedule"
const LAST_SCAN_STORAGE_KEY = "safety-last-scan-ts"

function defaultDateRange() {
  const end = new Date()
  const start = new Date()
  start.setMonth(start.getMonth() - 3)
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  }
}

function formatScheduleLabel(schedule: ScanSchedule): string {
  switch (schedule) {
    case "daily": return "Daily"
    case "weekly": return "Weekly"
    case "monthly": return "Monthly"
    default: return "Manual only"
  }
}

function nextScanLabel(schedule: ScanSchedule, lastScan?: string): string {
  if (schedule === "manual" || !lastScan) return "—"
  const last = new Date(lastScan)
  if (isNaN(last.getTime())) return "—"
  const next = new Date(last)
  if (schedule === "daily") next.setDate(next.getDate() + 1)
  if (schedule === "weekly") next.setDate(next.getDate() + 7)
  if (schedule === "monthly") next.setMonth(next.getMonth() + 1)
  return next.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
}

export function WatchlistScanPanel({ products, onScanComplete, onStageReviewItem }: WatchlistScanPanelProps) {
  const activeProducts = products.filter((p) => p.status === "active")
  const dates = defaultDateRange()
  const [startDate, setStartDate] = useState(dates.start)
  const [endDate, setEndDate] = useState(dates.end)
  const [sources, setSources] = useState({ faers: true, pubmed: true })
  const [schedule, setSchedule] = useState<ScanSchedule>(() => {
    if (typeof window === "undefined") return "manual"
    return (localStorage.getItem(SCHEDULE_STORAGE_KEY) as ScanSchedule) ?? "manual"
  })
  const [lastScanTs, setLastScanTs] = useState<string | undefined>(() => {
    if (typeof window === "undefined") return undefined
    return localStorage.getItem(LAST_SCAN_STORAGE_KEY) ?? undefined
  })
  const [overallState, setOverallState] = useState<OverallState>("idle")
  const [progress, setProgress] = useState<DrugScanProgress[]>([])
  const [summary, setSummary] = useState<ScanSummary | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(SCHEDULE_STORAGE_KEY, schedule)
    }
  }, [schedule])

  const updateDrugProgress = (productId: string, update: Partial<DrugScanProgress>) => {
    setProgress((prev) =>
      prev.map((entry) => (entry.productId === productId ? { ...entry, ...update } : entry)),
    )
  }

  const runScan = async () => {
    if (activeProducts.length === 0) return

    setOverallState("running")
    setErrorMessage(null)
    setSummary(null)
    setProgress(
      activeProducts.map((p) => ({
        productId: p.id,
        productName: p.name,
        state: "pending",
      })),
    )

    const sourceVersion = `SCAN-${startDate.slice(0, 7)}-to-${endDate.slice(0, 7)}-${Date.now().toString(36)}`
    let totalFaersMatched = 0
    let totalPubMedMatched = 0
    let totalCandidatesImported = 0
    let hadError = false

    for (const product of activeProducts) {
      let faersRows: FaersScanRow[] = []
      let pubmedResults: PubMedResult[] = []

      // ── FAERS ────────────────────────────────────────────────────────
      if (sources.faers) {
        updateDrugProgress(product.id, { state: "scanning_faers" })
        try {
          const params = new URLSearchParams({
            productId: product.id,
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
            bootstrap: "true",
          })
          const res = await fetch(`/api/safety/faers-query?${params}`, { credentials: "include" })
          if (res.ok) {
            const data = (await res.json()) as {
              rows: FaersScanRow[]
              matchedEventCount: number
              warning?: string
            }
            faersRows = data.rows ?? []
            totalFaersMatched += data.matchedEventCount ?? faersRows.length
            updateDrugProgress(product.id, {
              faersMatched: data.matchedEventCount ?? faersRows.length,
              faersRows,
              warning: data.warning,
            })
          }
        } catch {
          // non-fatal — continue to PubMed
        }
      }

      // ── PubMed ───────────────────────────────────────────────────────
      if (sources.pubmed) {
        updateDrugProgress(product.id, { state: "scanning_pubmed" })
        try {
          const params = new URLSearchParams({
            productId: product.id,
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
          })
          const res = await fetch(`/api/safety/pubmed-scan?${params}`, { credentials: "include" })
          if (res.ok) {
            const data = (await res.json()) as { results: PubMedResult[]; matchedEventCount: number; warning?: string }
            pubmedResults = data.results ?? []
            totalPubMedMatched += data.matchedEventCount ?? pubmedResults.length
            updateDrugProgress(product.id, {
              pubmedMatched: data.matchedEventCount ?? pubmedResults.length,
              pubmedResults,
              warning: data.warning,
            })
          }
        } catch {
          // non-fatal
        }
      }

      // ── Import FAERS candidates ──────────────────────────────────────
      if (faersRows.length > 0) {
        updateDrugProgress(product.id, { state: "importing" })
        try {
          const importPayload = {
            trigger: "manual" as const,
            sourceVersion: `${sourceVersion}-${product.id.slice(0, 8)}`,
            completedAt: new Date().toISOString(),
            importWindow: {
              start: new Date(startDate).toISOString(),
              end: new Date(endDate).toISOString(),
            },
            rows: faersRows.map((row) => ({
              productId: row.productId,
              eventId: row.eventId,
              faersCount: row.faersCount,
              confidence: row.confidence,
            })),
          }

          const importRes = await fetch("/api/safety/imports", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(importPayload),
          })

          if (importRes.ok) {
            const importData = (await importRes.json()) as {
              summary: { createdCount: number }
            }
            const imported = importData.summary?.createdCount ?? 0
            totalCandidatesImported += imported
            updateDrugProgress(product.id, { state: "done", candidatesImported: imported })
          } else if (importRes.status === 409) {
            // Duplicate window — not an error
            updateDrugProgress(product.id, { state: "done", candidatesImported: 0 })
          } else {
            updateDrugProgress(product.id, { state: "error", error: "Import failed" })
            hadError = true
          }
        } catch {
          updateDrugProgress(product.id, { state: "error", error: "Import request failed" })
          hadError = true
        }
      } else {
        updateDrugProgress(product.id, { state: "done", candidatesImported: 0 })
      }
    }

    const ts = new Date().toISOString()
    setLastScanTs(ts)
    if (typeof window !== "undefined") {
      localStorage.setItem(LAST_SCAN_STORAGE_KEY, ts)
    }

    setOverallState(hadError ? "error" : "done")
    setSummary({
      totalDrugsScanned: activeProducts.length,
      totalFaersMatched,
      totalPubMedMatched,
      totalCandidatesImported,
      sourceVersion,
    })

    onScanComplete()
  }

  const reset = () => {
    setOverallState("idle")
    setProgress([])
    setSummary(null)
    setErrorMessage(null)
  }

  const isRunning = overallState === "running"
  const hasProgressPanel = (overallState === "running" || overallState === "done" || overallState === "error") && progress.length > 0

  return (
    <>
      <div className="rounded-[20px] border border-border/60 bg-card/95 p-4 shadow-[0_12px_32px_-28px_rgba(15,23,42,0.18)] dark:bg-card/90">
      <div className="flex items-start justify-between gap-3 border-b border-border/50 pb-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
          <ScanSearch className="h-3.5 w-3.5" />
          Multi-Source Scan
          </div>
        </div>
        {activeProducts.length > 0 && (
          <span className="rounded-full border border-border/60 bg-background px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-foreground">
            {activeProducts.length} drug{activeProducts.length !== 1 ? "s" : ""} queued
          </span>
        )}
      </div>
      {activeProducts.length === 0 ? (
        <div className="mt-4 rounded-[16px] border border-dashed border-border/60 bg-background/40 py-6 text-center">
          <p className="text-sm text-muted-foreground">
            Add at least one active drug to the watchlist to run a scan.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-[16px] border border-border/60 bg-background/70 p-3">
            <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-start">
              <div className="space-y-2 rounded-[12px] border border-border/60 bg-card px-3 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                  Scan sources
                </p>
                <div className="flex flex-wrap gap-2">
                  <SourceToggle
                    label="FAERS / OpenFDA"
                    icon={DatabaseZap}
                    checked={sources.faers}
                    onChange={(v) => setSources((prev) => ({ ...prev, faers: v }))}
                    color="rose"
                  />
                  <SourceToggle
                    label="PubMed / NCBI"
                    icon={BookOpen}
                    checked={sources.pubmed}
                    onChange={(v) => setSources((prev) => ({ ...prev, pubmed: v }))}
                    color="sky"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-[12px] border border-border/60 bg-card px-3 py-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <CalendarRange className="h-4 w-4 text-muted-foreground" />
                    Date range
                  </div>
                  <div className="mt-3 space-y-2">
                    <label className="block rounded-[10px] border border-border/50 bg-background px-3 py-2.5">
                      <span className="block text-xs font-medium text-muted-foreground">From</span>
                      <input
                        id="wsp-start"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="mt-1.5 w-full bg-transparent text-base font-semibold text-foreground outline-none"
                      />
                    </label>
                    <label className="block rounded-[10px] border border-border/50 bg-background px-3 py-2.5">
                      <span className="block text-xs font-medium text-muted-foreground">To</span>
                      <input
                        id="wsp-end"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="mt-1.5 w-full bg-transparent text-base font-semibold text-foreground outline-none"
                      />
                    </label>
                  </div>
                </div>

                <div className="rounded-[12px] border border-border/60 bg-card px-3 py-3">
                  <label className="block text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      Auto-scan cadence
                    </span>
                    <select
                      aria-label="Auto-scan cadence"
                      value={schedule}
                      onChange={(event) => setSchedule(event.target.value as ScanSchedule)}
                      className="mt-3 w-full rounded-[10px] border border-border/60 bg-background px-3 py-2.5 text-sm font-semibold text-foreground outline-none transition focus:border-foreground/20"
                    >
                      <option value="manual">Manual only</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </label>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {schedule === "manual" ? "Runs only when triggered." : `Next: ${nextScanLabel(schedule, lastScanTs)}`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {overallState === "idle" && (
            <button
              type="button"
              onClick={runScan}
              disabled={!sources.faers && !sources.pubmed}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-[14px] border border-primary bg-primary px-5 py-3 text-[11px] font-black uppercase tracking-[0.22em] text-primary-foreground transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ScanSearch className="h-4 w-4" />
              Scan all active drugs now
            </button>
          )}

        </>
      )}
      </div>

      {hasProgressPanel ? (
        <div
          role="region"
          aria-label="Scan progress"
          className="xl:col-span-2 rounded-[20px] border border-border/60 bg-card/95 p-4 shadow-[0_12px_32px_-28px_rgba(15,23,42,0.18)] dark:bg-card/90"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/50 pb-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
                Scan progress
              </p>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                Review live FAERS and PubMed returns in one wide intake surface, then push the items that matter into Review & Validate.
              </p>
            </div>
            {summary ? (
              <div className="flex flex-wrap gap-2">
                {sources.faers ? <StatPill label="FAERS events" value={summary.totalFaersMatched} color="rose" /> : null}
                {sources.pubmed ? <StatPill label="PubMed hits" value={summary.totalPubMedMatched} color="sky" /> : null}
                <StatPill label="Candidates imported" value={summary.totalCandidatesImported} color="emerald" />
              </div>
            ) : null}
          </div>

          <div className="mt-4 space-y-3">
            {progress.map((entry) => (
              <DrugProgressRow key={entry.productId} entry={entry} onStageReviewItem={onStageReviewItem} />
            ))}
          </div>

          {overallState === "done" && summary ? (
            <div className="mt-4 rounded-[16px] border border-emerald-200/70 bg-emerald-50/70 p-4 dark:border-emerald-400/20 dark:bg-emerald-950/30">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    Scan complete · {summary.totalDrugsScanned} drug{summary.totalDrugsScanned !== 1 ? "s" : ""} scanned
                  </p>
                  <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                    Use the row-level actions above to add FAERS or PubMed findings into the review intake, or open the matching imported candidate when one already exists.
                  </p>
                  {summary.totalCandidatesImported > 0 ? (
                    <div className="mt-3 flex items-center gap-1.5 rounded-[12px] border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-400/20 dark:bg-amber-500/10">
                      <Sparkles className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" />
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-800 dark:text-amber-200">
                        Agent-weighted by confidence · Candidates routed to Review & Validate
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className="mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
              >
                Run another scan
              </button>
            </div>
          ) : null}

          {overallState === "error" ? (
            <div className="mt-4 flex items-start gap-3 rounded-[16px] border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-400/20 dark:bg-rose-950/30">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <div>
                <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                  Scan completed with errors
                </p>
                {summary ? (
                  <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                    {summary.totalCandidatesImported} candidate{summary.totalCandidatesImported !== 1 ? "s" : ""} imported before errors. Check the full-width progress rows above for details.
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={reset}
                  className="mt-2 text-[10px] font-black uppercase tracking-[0.2em] text-rose-700 underline-offset-2 hover:underline dark:text-rose-400"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  )
}

function SourceToggle({
  label,
  icon: Icon,
  checked,
  onChange,
  color,
}: {
  label: string
  icon: typeof DatabaseZap
  checked: boolean
  onChange: (v: boolean) => void
  color: "rose" | "sky"
}) {
  const activeClasses = {
    rose: "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200",
    sky: "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-200",
  }

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full items-center gap-2 rounded-[10px] border px-2.5 py-2 text-[10px] font-black uppercase tracking-[0.16em] transition",
        checked
          ? activeClasses[color]
          : "border-border/60 bg-card text-muted-foreground hover:border-foreground/15 hover:bg-muted",
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {label}
      <span className={cn("ml-auto h-3.5 w-3.5 rounded border transition", checked ? "border-current bg-current/80" : "border-current/40 bg-transparent")} />
    </button>
  )
}

function DrugProgressRow({
  entry,
  onStageReviewItem,
}: {
  entry: DrugScanProgress
  onStageReviewItem?: (item: SafetyScanReviewItem) => void | Promise<void>
}) {
  const stateLabel: Record<DrugScanState, string> = {
    pending: "Queued",
    scanning_faers: "Scanning FAERS…",
    scanning_pubmed: "Scanning PubMed…",
    importing: "Importing candidates…",
    done: "Done",
    error: "Error",
  }

  const stateColor: Record<DrugScanState, string> = {
    pending: "text-slate-400 dark:text-stone-600",
    scanning_faers: "text-rose-600 dark:text-rose-400",
    scanning_pubmed: "text-sky-600 dark:text-sky-400",
    importing: "text-amber-600 dark:text-amber-400",
    done: "text-emerald-600 dark:text-emerald-400",
    error: "text-rose-600 dark:text-rose-400",
  }

  const isActive = entry.state === "scanning_faers" || entry.state === "scanning_pubmed" || entry.state === "importing"

  const stageFaersItem = (row: FaersScanRow) => {
    if (!onStageReviewItem) {
      return
    }

    void onStageReviewItem({
      id: `faers-${entry.productId}-${row.eventId}`,
      productId: entry.productId,
      product: entry.productName,
      eventId: row.eventId,
      event: row.eventName ?? row.eventId,
      sourceType: "faers",
      sourceLabel: "FAERS live scan",
      summary: `${row.faersCount} FAERS reports matched ${entry.productName} with ${row.eventName ?? row.eventId}. Route this signal into reviewer triage while the import context is still fresh.`,
      confidence: row.confidence,
      faersCount: row.faersCount,
      followUpSteps: [
        "Open the matching candidate in Review & Validate if import created one.",
        "If no candidate exists yet, keep this intake row visible until the reviewer confirms whether it should become a managed case.",
      ],
      createdAt: new Date().toISOString(),
    })
  }

  const stagePubMedItem = (result: PubMedResult) => {
    if (!onStageReviewItem) {
      return
    }

    void onStageReviewItem({
      id: `pubmed-${entry.productId}-${result.eventId}`,
      productId: entry.productId,
      product: entry.productName,
      eventId: result.eventId,
      event: result.eventName,
      sourceType: "pubmed",
      sourceLabel: "PubMed literature scan",
      summary: result.summary,
      confidence: result.confidence,
      pubmedCount: result.pubmedCount,
      sampleLinks: result.sampleLinks,
      followUpSteps: result.followUpSteps,
      createdAt: new Date().toISOString(),
    })
  }

  return (
    <div className="rounded-[14px] border border-border/60 bg-background/70 px-4 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {entry.state === "done" ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          ) : entry.state === "error" ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
          ) : isActive ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-sky-500" />
          ) : (
            <Activity className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          )}
          <span className="text-sm font-semibold text-foreground">{entry.productName}</span>
        </div>
        <div className="flex items-center gap-3">
          {entry.faersMatched !== undefined && (
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-rose-600 dark:text-rose-400">
              {entry.faersMatched} FAERS
            </span>
          )}
          {entry.pubmedMatched !== undefined && (
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-sky-600 dark:text-sky-400">
              {entry.pubmedMatched} PubMed
            </span>
          )}
          {entry.candidatesImported !== undefined && (
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-emerald-600 dark:text-emerald-400">
              {entry.candidatesImported} imported
            </span>
          )}
          <span className={cn("text-[10px] font-black uppercase tracking-[0.15em]", stateColor[entry.state])}>
            {stateLabel[entry.state]}
          </span>
        </div>
      </div>
      {entry.warning ? (
        <div className="mt-2 flex items-start gap-2 rounded-[12px] border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-400/20 dark:bg-amber-500/10">
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-[10px] text-amber-800 dark:text-amber-200">{entry.warning}</p>
        </div>
      ) : null}
      {entry.faersRows?.length ? (
        <div className="mt-2 space-y-2 rounded-[12px] border border-rose-200/70 bg-rose-50/60 px-3 py-3 dark:border-rose-400/15 dark:bg-rose-500/10">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-rose-700 dark:text-rose-300">FAERS matches</p>
          {entry.faersRows.slice(0, 3).map((row) => (
            <div key={row.eventId} className="rounded-[10px] border border-rose-200/70 bg-white/70 px-3 py-2 dark:border-rose-400/15 dark:bg-white/[0.04]">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900 dark:text-rose-100">
                <span className="font-semibold">{row.eventName ?? row.eventId}</span>
                <span>{row.faersCount} reports · {Math.round(row.confidence * 100)}%</span>
              </div>
              {onStageReviewItem ? (
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => stageFaersItem(row)}
                    className="rounded-full border border-rose-300 bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-rose-800 transition hover:bg-rose-100 dark:border-rose-400/20 dark:bg-white/[0.04] dark:text-rose-100 dark:hover:bg-white/[0.08]"
                  >
                    Add to review table
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
      {entry.pubmedResults?.length ? (
        <div className="mt-2 space-y-3 rounded-[12px] border border-sky-200/70 bg-sky-50/60 px-3 py-3 dark:border-sky-400/15 dark:bg-sky-500/10">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-700 dark:text-sky-300">PubMed evidence</p>
          {entry.pubmedResults.slice(0, 2).map((result) => (
            <div key={result.eventId} className="space-y-2 rounded-[10px] border border-sky-200/70 bg-white/70 px-3 py-2 dark:border-sky-400/15 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-sky-950 dark:text-sky-100">{result.eventName}</p>
                <span className="text-[10px] font-black uppercase tracking-[0.14em] text-sky-700 dark:text-sky-300">
                  {result.pubmedCount} hits
                </span>
              </div>
              <p className="text-xs leading-5 text-sky-900 dark:text-sky-100">{result.summary}</p>
              {result.sampleLinks.map((link) => (
                <a
                  key={link.pubmedId}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-[10px] border border-sky-200/70 bg-white px-3 py-2 text-xs text-sky-900 transition hover:border-sky-300 hover:bg-sky-50 dark:border-sky-400/15 dark:bg-white/[0.04] dark:text-sky-100 dark:hover:bg-white/[0.07]"
                >
                  <span className="font-semibold">{link.title}</span>
                  <span className="mt-1 block text-[10px] uppercase tracking-[0.14em] text-sky-700 dark:text-sky-300">
                    PMID {link.pubmedId}{link.journal ? ` · ${link.journal}` : ''}{link.publicationDate ? ` · ${link.publicationDate}` : ''}
                  </span>
                </a>
              ))}
              {result.followUpSteps.length ? (
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-sky-700 dark:text-sky-300">Follow-up steps</p>
                  {result.followUpSteps.map((step) => (
                    <p key={step} className="text-xs leading-5 text-sky-900 dark:text-sky-100">{step}</p>
                  ))}
                </div>
              ) : null}
              {onStageReviewItem ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => stagePubMedItem(result)}
                    className="rounded-full border border-sky-300 bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-sky-800 transition hover:bg-sky-100 dark:border-sky-400/20 dark:bg-white/[0.04] dark:text-sky-100 dark:hover:bg-white/[0.08]"
                  >
                    Add to review table
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function StatPill({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color: "rose" | "sky" | "emerald"
}) {
  const colorClasses = {
    rose: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200",
    sky: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200",
  }

  return (
    <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em]", colorClasses[color])}>
      {value} {label}
    </span>
  )
}
