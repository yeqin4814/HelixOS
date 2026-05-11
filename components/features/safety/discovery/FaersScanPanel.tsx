"use client"

import { useState } from "react"
import { Activity, AlertCircle, CalendarRange, CheckCircle2, Loader2, ScanSearch } from "lucide-react"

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

interface FaersScanPanelProps {
  products: MonitoredProduct[]
  onScanComplete: () => void
}

type ScanState = "idle" | "querying" | "importing" | "done" | "error"

function defaultDateRange() {
  const end = new Date()
  const start = new Date()
  start.setMonth(start.getMonth() - 3)
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  }
}

export function FaersScanPanel({ products, onScanComplete }: FaersScanPanelProps) {
  const activeProducts = products.filter((p) => p.status === "active")
  const [selectedProductId, setSelectedProductId] = useState<string>(activeProducts[0]?.id ?? "")
  const dates = defaultDateRange()
  const [startDate, setStartDate] = useState(dates.start)
  const [endDate, setEndDate] = useState(dates.end)
  const [scanState, setScanState] = useState<ScanState>("idle")
  const [resultSummary, setResultSummary] = useState<{
    productName: string
    matchedEventCount: number
    candidateCount: number
    sourceVersion: string
    matchedRows: FaersScanRow[]
    skippedDuplicateCount?: number
    belowThresholdCount?: number
  } | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [warningMessage, setWarningMessage] = useState<string | null>(null)

  const selectedProduct = activeProducts.find((p) => p.id === selectedProductId)

  const runScan = async () => {
    if (!selectedProductId || !startDate || !endDate) return

    setScanState("querying")
    setErrorMessage(null)
    setWarningMessage(null)
    setResultSummary(null)

    try {
      // Step 1: Query OpenFDA FAERS for real adverse event counts
      const queryParams = new URLSearchParams({
        productId: selectedProductId,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        bootstrap: "true",
      })
      const queryRes = await fetch(`/api/safety/faers-query?${queryParams}`, {
        credentials: "include",
      })
      if (!queryRes.ok) {
        const err = (await queryRes.json().catch(() => ({}))) as { error?: string }
        throw new Error(err.error ?? `FAERS query failed (${queryRes.status})`)
      }

      const queryData = (await queryRes.json()) as {
        rows: FaersScanRow[]
        productName: string
        scannedEventCount: number
        matchedEventCount: number
        warning?: string
      }

      if (queryData.warning) {
        setWarningMessage(queryData.warning)
      }

      if (queryData.rows.length === 0) {
        setScanState("done")
        setResultSummary({
          productName: queryData.productName,
          matchedEventCount: 0,
          candidateCount: 0,
          sourceVersion: `FAERS-${startDate.slice(0, 7)}-to-${endDate.slice(0, 7)}`,
          matchedRows: [],
        })
        return
      }

      // Step 2: Execute the import with real FAERS data
      setScanState("importing")

      const sourceVersion = `FAERS-${startDate.slice(0, 7)}-to-${endDate.slice(0, 7)}-${selectedProductId.slice(0, 8)}`
      const importPayload = {
        trigger: "manual" as const,
        sourceVersion,
        completedAt: new Date().toISOString(),
        importWindow: {
          start: new Date(startDate).toISOString(),
          end: new Date(endDate).toISOString(),
        },
        rows: queryData.rows.map((row) => ({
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

      if (!importRes.ok) {
        const err = (await importRes.json().catch(() => ({}))) as { error?: string }
        // 409 = duplicate window — treat as informational
        if (importRes.status === 409) {
          setWarningMessage(err.error ?? "This import window was already scanned. No new signals created.")
          setScanState("done")
          setResultSummary({
            productName: queryData.productName,
            matchedEventCount: queryData.matchedEventCount,
            candidateCount: 0,
            sourceVersion,
          })
          return
        }
        throw new Error(err.error ?? `Import failed (${importRes.status})`)
      }

      const importData = (await importRes.json()) as {
        summary: { createdCount: number; belowThresholdCount: number; skippedDuplicateCount: number }
        import: { sourceVersion: string }
      }

      setScanState("done")
      setResultSummary({
        productName: queryData.productName,
        matchedEventCount: queryData.matchedEventCount,
        candidateCount: importData.summary.createdCount,
        sourceVersion: importData.import.sourceVersion,
        matchedRows: queryData.rows,
        skippedDuplicateCount: importData.summary.skippedDuplicateCount,
        belowThresholdCount: importData.summary.belowThresholdCount,
      })

      onScanComplete()
    } catch (err) {
      setScanState("error")
      setErrorMessage(err instanceof Error ? err.message : "Unexpected error during FAERS scan.")
    }
  }

  const reset = () => {
    setScanState("idle")
    setResultSummary(null)
    setErrorMessage(null)
    setWarningMessage(null)
  }

  const isRunning = scanState === "querying" || scanState === "importing"

  return (
    <div className="rounded-[22px] border border-amber-200/60 bg-amber-50/50 p-5 dark:border-amber-400/15 dark:bg-amber-950/20">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-amber-700 dark:text-amber-400">
        <ScanSearch className="h-3.5 w-3.5" />
        FAERS live scan
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-stone-400">
        Query the OpenFDA FAERS database for adverse event signals on a monitored product. Matching events above the configured confidence threshold are imported as candidate signals.
      </p>

      {scanState === "done" && resultSummary ? (
        <div className="mt-4 space-y-3">
          <div className="flex items-start gap-3 rounded-[16px] border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-400/20 dark:bg-emerald-950/30">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                Scan complete — {resultSummary.productName}
              </p>
              <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                {resultSummary.matchedEventCount} FAERS event types matched ·{" "}
                {resultSummary.candidateCount} candidate signal{resultSummary.candidateCount !== 1 ? "s" : ""} imported ·{" "}
                <span className="font-mono">{resultSummary.sourceVersion}</span>
              </p>
              {resultSummary.matchedRows.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {resultSummary.matchedRows.slice(0, 4).map((row) => (
                    <div
                      key={row.eventId}
                      className="flex items-center justify-between gap-3 rounded-[12px] border border-emerald-200/70 bg-white/70 px-3 py-2 dark:border-emerald-400/15 dark:bg-white/[0.04]"
                    >
                      <div>
                        <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-100">{row.eventName ?? row.eventId}</p>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">FAERS signal match</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-100">{row.faersCount} reports</p>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
                          {Math.round(row.confidence * 100)}% confidence
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
              {resultSummary.candidateCount === 0 && (resultSummary.skippedDuplicateCount || resultSummary.belowThresholdCount) ? (
                <p className="mt-2 text-[11px] text-emerald-800 dark:text-emerald-300">
                  {resultSummary.skippedDuplicateCount ?? 0} duplicate window match{resultSummary.skippedDuplicateCount === 1 ? "" : "es"} skipped · {resultSummary.belowThresholdCount ?? 0} below threshold.
                </p>
              ) : null}
            </div>
          </div>
          {warningMessage ? (
            <div className="flex items-start gap-2 rounded-[14px] border border-amber-200 bg-amber-50 px-3 py-2.5 dark:border-amber-400/20 dark:bg-amber-950/30">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-xs text-amber-800 dark:text-amber-300">{warningMessage}</p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:bg-white/[0.07]"
          >
            Run another scan
          </button>
        </div>
      ) : scanState === "error" ? (
        <div className="mt-4 space-y-3">
          <div className="flex items-start gap-3 rounded-[16px] border border-red-200 bg-red-50 p-4 dark:border-red-400/20 dark:bg-red-950/30">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <p className="text-sm font-semibold text-red-800 dark:text-red-300">Scan failed</p>
              <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errorMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:bg-white/[0.07]"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {/* Product selector */}
          <div>
            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-stone-500">
              Monitored product
            </label>
            {activeProducts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-stone-400">
                No active products configured. Add a product in the Safety config before running a scan.
              </p>
            ) : (
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                disabled={isRunning}
                className="w-full rounded-[14px] border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-slate-400 focus:outline-none disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-100"
              >
                {activeProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}{p.activeIngredient ? ` (${p.activeIngredient})` : ""}
                  </option>
                ))}
              </select>
            )}
            {selectedProduct?.activeIngredient ? (
              <p className="mt-1 text-[10px] text-slate-400 dark:text-stone-500">
                Querying OpenFDA for: <span className="font-mono">{selectedProduct.activeIngredient}</span>
              </p>
            ) : null}
          </div>

          {/* Date range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-stone-500">
                <CalendarRange className="h-3 w-3" />
                Window start
              </label>
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={isRunning}
                className="w-full rounded-[14px] border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-slate-400 focus:outline-none disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-100"
              />
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-stone-500">
                <CalendarRange className="h-3 w-3" />
                Window end
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={isRunning}
                className="w-full rounded-[14px] border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-slate-400 focus:outline-none disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-100"
              />
            </div>
          </div>

          {/* Running state feedback */}
          {isRunning ? (
            <div className="flex items-center gap-2.5 rounded-[14px] border border-amber-200 bg-amber-50/80 px-4 py-3 dark:border-amber-400/20 dark:bg-amber-950/30">
              <Loader2 className="h-4 w-4 animate-spin text-amber-600 dark:text-amber-400" />
              <p className="text-xs text-amber-800 dark:text-amber-300">
                {scanState === "querying"
                  ? "Querying OpenFDA FAERS database…"
                  : "Importing candidate signals into Safety workspace…"}
              </p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={runScan}
            disabled={isRunning || !selectedProductId || activeProducts.length === 0}
            className="flex items-center gap-2 rounded-full bg-amber-600 px-5 py-2.5 text-[11px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-amber-500 dark:hover:bg-amber-600"
          >
            <Activity className="h-3.5 w-3.5" />
            {isRunning ? "Running scan…" : "Run FAERS scan"}
          </button>
        </div>
      )}
    </div>
  )
}
