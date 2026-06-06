"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, Gauge, Sparkles } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { useToast } from "@/components/atomic/toast"
import { useEvidencePortfolio } from "@/components/features/evidence-center/hooks/use-evidence-portfolio"

type CalibrationSignal = {
  id: string
  title: string
  source: string
  confidence: "High" | "Medium"
  expiryRule: string
  falsificationTrigger: string
}

const CALIBRATION_SIGNALS: CalibrationSignal[] = [
  {
    id: "calib-payer-tightening",
    title: "Payer restrictions will tighten within two policy cycles",
    source: "Top-3 plan draft bulletins and PBM advisory notes",
    confidence: "High",
    expiryRule: "Expire signal if no convergent policy language appears by the second draft cycle.",
    falsificationTrigger: "Falsification trigger: final payer policy relaxes sequencing criteria below current baseline.",
  },
  {
    id: "calib-guideline-cutoff",
    title: "Guideline evidence cutoff will move earlier than prior cycle",
    source: "Committee operations memo and secretariat scheduling update",
    confidence: "Medium",
    expiryRule: "Expire signal if advisory calendar keeps prior evidence lock timing for one full cycle.",
    falsificationTrigger: "Falsification trigger: published agenda confirms unchanged submission cutoff window.",
  },
  {
    id: "calib-registry-parity",
    title: "Competitor registry expansion will erode persistence differentiation",
    source: "Investigator protocol amendment notice and abstract pipeline timing",
    confidence: "Medium",
    expiryRule: "Expire signal if enrollment scope is not expanded before mid-cycle checkpoint.",
    falsificationTrigger: "Falsification trigger: protocol amendment removes comparative persistence endpoints.",
  },
]

export default function CalibrationRoundtablePage() {
  const { selectedTA, selectedProduct } = useEvidencePortfolio()
  const { showToast } = useToast()

  const [trackedSignalIds, setTrackedSignalIds] = useState<string[]>([])
  const [generated, setGenerated] = useState(false)
  const [showExpiryRules, setShowExpiryRules] = useState(false)
  const [showFalsificationTriggers, setShowFalsificationTriggers] = useState(false)

  const trackedSignals = useMemo(
    () => CALIBRATION_SIGNALS.filter((signal) => trackedSignalIds.includes(signal.id)),
    [trackedSignalIds],
  )

  const toggleSignal = (signalId: string) => {
    setTrackedSignalIds((current) =>
      current.includes(signalId) ? current.filter((id) => id !== signalId) : [...current, signalId],
    )
  }

  const handleGenerateCalibrationLog = () => {
    if (trackedSignalIds.length === 0) {
      showToast({
        type: "info",
        title: "Track at least one signal",
        description: "Select one or more prediction signals before generating calibration logs.",
      })
      return
    }

    setGenerated(true)
    setShowExpiryRules(false)
    setShowFalsificationTriggers(false)

    showToast({
      type: "success",
      title: "Calibration log generated",
      description: `Generated calibration ledger for ${trackedSignalIds.length} tracked signal${trackedSignalIds.length > 1 ? "s" : ""}.`,
    })
  }

  return (
    <div className="flex h-full flex-col gap-4 px-4 pb-8 pt-3 md:px-6">
      <div className="w-full rounded-[28px] border border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(11,18,32,0.98),rgba(9,14,26,0.95))] dark:shadow-[0_24px_60px_rgba(2,6,23,0.5)]">
        <div className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1.2fr)_320px]">
          <section className="grid gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[18px] border border-slate-200/80 bg-white/90 px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
              <Link
                href="/evidence-center/foresight"
                className="inline-flex h-8 items-center rounded-full border border-slate-200 bg-white px-3 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
              >
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Foresight
              </Link>
              <div className="font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                {selectedTA} · {selectedProduct}
              </div>
            </div>

            <div className="grid gap-3 rounded-[22px] border border-slate-200/80 bg-white/85 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.04)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-sans text-[12px] font-black uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Calibration Roundtable · Prediction Ledger
                </div>
                <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                  {trackedSignalIds.length} tracked
                </Badge>
              </div>

              <ul aria-label="Calibration signals" className="grid gap-2">
                {CALIBRATION_SIGNALS.map((signal) => {
                  const isTracked = trackedSignalIds.includes(signal.id)

                  return (
                    <li key={signal.id} className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.03]">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-sans text-sm font-bold text-slate-900 dark:text-slate-100">
                            {signal.title}
                          </p>
                          <p className="mt-1 font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                            Source: {signal.source}
                          </p>
                        </div>
                        <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                          {signal.confidence}
                        </Badge>
                      </div>

                      <div className="mt-3">
                        <Button
                          type="button"
                          aria-pressed={isTracked}
                          onClick={() => toggleSignal(signal.id)}
                          className="h-11 rounded-full border border-slate-200 bg-white px-3 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-700 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                        >
                          {isTracked ? "Tracked" : "Track signal"}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  onClick={handleGenerateCalibrationLog}
                  className="h-11 rounded-full bg-blue-600 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 active:scale-[0.96] motion-reduce:transform-none motion-reduce:transition-none"
                >
                  Generate calibration log
                </Button>
              </div>
            </div>
          </section>

          <aside className="grid content-start gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
            <div className="flex items-center gap-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Calibration output
            </div>

            {!generated ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-3 font-sans text-xs leading-5 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                Track prediction signals and generate a calibration ledger with confidence posture, expiry rules, and falsification triggers.
              </div>
            ) : (
              <article aria-live="polite" className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-sans text-xs font-black uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
                      Calibration ledger
                    </p>
                    <p className="mt-1 font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                      Current confidence posture: 71% weighted reliability.
                    </p>
                  </div>
                  <Gauge className="h-4 w-4 text-blue-500" aria-hidden="true" />
                </div>

                <p className="mt-2 font-sans text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                  Weighting rule: prioritize recent validated predictions while discounting expired and unresolved hypotheses.
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    aria-pressed={showExpiryRules}
                    onClick={() => setShowExpiryRules((value) => !value)}
                    className="h-11 rounded-full border border-slate-200 bg-white px-2.5 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-600 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                  >
                    {showExpiryRules ? "Hide expiry rules" : "Show expiry rules"}
                  </Button>
                  <Button
                    type="button"
                    aria-pressed={showFalsificationTriggers}
                    onClick={() => setShowFalsificationTriggers((value) => !value)}
                    className="h-11 rounded-full border border-slate-200 bg-white px-2.5 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-600 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                  >
                    {showFalsificationTriggers ? "Hide falsification triggers" : "Show falsification triggers"}
                  </Button>
                </div>

                {showExpiryRules ? (
                  <ul className="mt-2 grid gap-1" aria-label="Expiry rules">
                    {trackedSignals.map((signal) => (
                      <li
                        key={signal.id}
                        className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-2 py-1.5 font-sans text-[11px] leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300"
                      >
                        Expiry rule: {signal.expiryRule}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {showFalsificationTriggers ? (
                  <ul className="mt-2 grid gap-1" aria-label="Falsification triggers">
                    {trackedSignals.map((signal) => (
                      <li
                        key={`${signal.id}-falsification`}
                        className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-2 py-1.5 font-sans text-[11px] leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300"
                      >
                        Falsification trigger: {signal.falsificationTrigger}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
