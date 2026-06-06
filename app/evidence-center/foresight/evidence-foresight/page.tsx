"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, ScrollText, Sparkles } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { useToast } from "@/components/atomic/toast"
import { useEvidencePortfolio } from "@/components/features/evidence-center/hooks/use-evidence-portfolio"

type MemoSignal = {
  id: string
  title: string
  evidence: string
  confidence: "High" | "Medium"
}

const MEMO_SIGNALS: MemoSignal[] = [
  {
    id: "regulatory-external-validity",
    title: "Regulatory external-validity pressure is increasing",
    evidence: "CHMP briefing packet requests subgroup transportability justification ahead of primary filing window.",
    confidence: "High",
  },
  {
    id: "payer-restriction-convergence",
    title: "Major plans are converging on tighter step-therapy restrictions",
    evidence: "Three top plans published draft utilization criteria with stricter persistence thresholds.",
    confidence: "High",
  },
  {
    id: "guideline-cutoff-acceleration",
    title: "Guideline committee appears likely to pull literature lock earlier",
    evidence: "Secretariat timeline update indicates accelerated abstract review and earlier vote cutoff.",
    confidence: "Medium",
  },
]

export default function EvidenceForesightPage() {
  const { selectedTA, selectedProduct } = useEvidencePortfolio()
  const { showToast } = useToast()

  const [selectedSignalIds, setSelectedSignalIds] = useState<string[]>([])
  const [generated, setGenerated] = useState(false)
  const [showRationale, setShowRationale] = useState(false)
  const [showDissent, setShowDissent] = useState(false)

  const selectedSignals = useMemo(
    () => MEMO_SIGNALS.filter((signal) => selectedSignalIds.includes(signal.id)),
    [selectedSignalIds],
  )

  const toggleSignal = (signalId: string) => {
    setSelectedSignalIds((current) =>
      current.includes(signalId) ? current.filter((id) => id !== signalId) : [...current, signalId],
    )
  }

  const handleGenerateMemo = () => {
    if (selectedSignals.length === 0) {
      showToast({
        type: "info",
        title: "Select at least one signal",
        description: "Pick one or more signals before generating an executive memo draft.",
      })
      return
    }

    setGenerated(true)
    setShowRationale(false)
    setShowDissent(false)
    showToast({
      type: "success",
      title: "Memo draft generated",
      description: `Generated executive memo from ${selectedSignals.length} selected signal${selectedSignals.length > 1 ? "s" : ""}.`,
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
                  Evidence Foresight · Executive Memo
                </div>
                <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                  {selectedSignalIds.length} signals selected
                </Badge>
              </div>

              <ul aria-label="Memo signals" className="grid gap-2">
                {MEMO_SIGNALS.map((signal) => {
                  const isSelected = selectedSignalIds.includes(signal.id)

                  return (
                    <li key={signal.id} className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.03]">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-sans text-sm font-bold text-slate-900 dark:text-slate-100">
                            {signal.title}
                          </p>
                          <p className="mt-1 font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                            {signal.evidence}
                          </p>
                        </div>
                        <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                          {signal.confidence}
                        </Badge>
                      </div>

                      <div className="mt-3">
                        <Button
                          type="button"
                          onClick={() => toggleSignal(signal.id)}
                          aria-pressed={isSelected}
                          className="h-11 rounded-full border border-slate-200 bg-white px-3 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-700 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                        >
                          {isSelected ? "Signal selected" : "Select signal"}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  onClick={handleGenerateMemo}
                  className="h-11 rounded-full bg-blue-600 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 active:scale-[0.96] motion-reduce:transform-none motion-reduce:transition-none"
                >
                  Generate memo draft
                </Button>
              </div>
            </div>
          </section>

          <aside className="grid content-start gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
            <div className="flex items-center gap-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Memo output
            </div>

            {!generated ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-3 font-sans text-xs leading-5 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                Select signals and generate a concise executive memo with recommendation, rationale, and dissent capture.
              </div>
            ) : (
              <article aria-live="polite" className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-sans text-xs font-black uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
                      Executive memo draft
                    </p>
                    <p className="mt-1 font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                      Recommended path: Balanced Evidence Hedge.
                    </p>
                  </div>
                  <ScrollText className="h-4 w-4 text-blue-500" aria-hidden="true" />
                </div>

                <p className="mt-2 font-sans text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                  Ask: Approve mixed investment in transportability plus adherence outcomes to preserve regulatory and payer optionality over the next 3 quarters.
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    onClick={() => setShowRationale((value) => !value)}
                    aria-pressed={showRationale}
                    className="h-11 rounded-full border border-slate-200 bg-white px-2.5 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-600 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                  >
                    {showRationale ? "Hide rationale" : "Show rationale"}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setShowDissent((value) => !value)}
                    aria-pressed={showDissent}
                    className="h-11 rounded-full border border-slate-200 bg-white px-2.5 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-600 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                  >
                    {showDissent ? "Hide dissent" : "Show dissent"}
                  </Button>
                </div>

                {showRationale ? (
                  <p className="mt-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-2 py-1.5 font-sans text-[11px] leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300">
                    Rationale pack: protects near-term payer access while reducing filing risk from external-validity challenges.
                  </p>
                ) : null}

                {showDissent ? (
                  <p className="mt-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-2 py-1.5 font-sans text-[11px] leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300">
                    Dissenting view: evidence council member notes underinvestment risk if competitor registry outcomes publish earlier than forecast.
                  </p>
                ) : null}
              </article>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
