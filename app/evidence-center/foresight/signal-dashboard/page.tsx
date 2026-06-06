"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, Sparkles } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { useToast } from "@/components/atomic/toast"
import { useEvidencePortfolio } from "@/components/features/evidence-center/hooks/use-evidence-portfolio"

type IntakeSignal = {
    id: string
    title: string
    summary: string
    whyNow: string
    portfolioImpact: "High" | "Medium" | "Low"
    evidence: string[]
}

const INTAKE_SIGNALS: IntakeSignal[] = [
    {
        id: "signal-ema-cvot",
        title: "EMA advisory focus is tightening around CVOT external validity",
        summary: "Upcoming committee language may increase scrutiny of endpoint transferability into EU care pathways.",
        whyNow: "Draft briefing questions surfaced ahead of Q3 review windows.",
        portfolioImpact: "High",
        evidence: [
            "Regulatory briefing packet excerpt flagged endpoint generalizability gaps.",
            "Recent cardiometabolic hearing minutes emphasize subgroup transportability evidence.",
        ],
    },
    {
        id: "signal-payer-step-therapy",
        title: "Top-3 payer policy drafts introduce stricter step-therapy sequencing",
        summary: "Commercial formularies are signaling preference for additional real-world adherence evidence before parity tiering.",
        whyNow: "Draft policy bulletins landed this cycle with language mirrored across two PBMs.",
        portfolioImpact: "High",
        evidence: [
            "Payer draft bulletin references adherence threshold changes for 2027 planning.",
            "Contracting notes indicate tighter prior-authorization criteria for new starts.",
        ],
    },
    {
        id: "signal-competitor-rwe",
        title: "Competitor registry expansion may close comparative persistence gap",
        summary: "A competitor-backed registry protocol broadens inclusion in a way that may neutralize current differentiation.",
        whyNow: "Protocol amendment was pre-announced in investigator communications.",
        portfolioImpact: "Medium",
        evidence: [
            "Investigator memo references expanded enrollment and persistence outcomes.",
            "Draft abstract timeline aligns with upcoming payer evidence cycles.",
        ],
    },
    {
        id: "signal-guideline-window",
        title: "Guideline update committee moved evidence cutoff two quarters earlier",
        summary: "Evidence packages that miss the revised window could defer recommendation strength upgrades by 12 months.",
        whyNow: "Society planning note confirms accelerated literature lock date.",
        portfolioImpact: "Medium",
        evidence: [
            "Committee operations update confirms earlier submission gate.",
            "Medical affairs timeline review identifies potential submission compression risk.",
        ],
    },
]

export default function SignalDashboardPage() {
    const { showToast } = useToast()
    const { selectedTA, selectedProduct } = useEvidencePortfolio()

    const [selectedSignalIds, setSelectedSignalIds] = useState<string[]>([])
    const [expandedEvidenceIds, setExpandedEvidenceIds] = useState<string[]>([])
    const [showAllSignals, setShowAllSignals] = useState(false)

    const visibleSignals = showAllSignals ? INTAKE_SIGNALS : INTAKE_SIGNALS.slice(0, 3)

    const selectedSignals = useMemo(
        () => INTAKE_SIGNALS.filter((signal) => selectedSignalIds.includes(signal.id)),
        [selectedSignalIds],
    )

    const toggleSignalSelection = (signalId: string) => {
        setSelectedSignalIds((current) =>
            current.includes(signalId) ? current.filter((id) => id !== signalId) : [...current, signalId],
        )
    }

    const toggleEvidence = (signalId: string) => {
        setExpandedEvidenceIds((current) =>
            current.includes(signalId) ? current.filter((id) => id !== signalId) : [...current, signalId],
        )
    }

    const handlePlanScenarios = () => {
        if (selectedSignalIds.length === 0) {
            showToast({
                type: "info",
                title: "Select at least one signal",
                description: "Choose one priority signal before planning scenarios.",
            })
            return
        }

        showToast({
            type: "success",
            title: "Scenario seeds created",
            description: `Prepared ${selectedSignalIds.length} signal seed${selectedSignalIds.length > 1 ? "s" : ""} for branch generation.`,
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
                                    Signal Dashboard · Signal Intake
                                </div>
                                <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                    {selectedSignalIds.length} selected
                                </Badge>
                            </div>

                            <ul aria-label="Priority signals" className="grid gap-2">
                                {visibleSignals.map((signal) => {
                                    const isSelected = selectedSignalIds.includes(signal.id)
                                    const isEvidenceExpanded = expandedEvidenceIds.includes(signal.id)

                                    return (
                                        <li key={signal.id} className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.03]">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-sans text-sm font-bold text-slate-900 dark:text-slate-100">
                                                        {signal.title}
                                                    </p>
                                                    <p className="mt-1 font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                                                        {signal.summary}
                                                    </p>
                                                </div>
                                                <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                                    Impact {signal.portfolioImpact}
                                                </Badge>
                                            </div>

                                            <p className="mt-2 font-sans text-xs leading-5 text-slate-500 dark:text-slate-400">
                                                Why now: {signal.whyNow}
                                            </p>

                                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                                <Button
                                                    type="button"
                                                    onClick={() => toggleSignalSelection(signal.id)}
                                                    aria-pressed={isSelected}
                                                    className="h-11 rounded-full border border-slate-200 bg-white px-3 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-700 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                                                >
                                                    {isSelected ? "Selected" : "Select signal"}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    onClick={() => toggleEvidence(signal.id)}
                                                    aria-pressed={isEvidenceExpanded}
                                                    className="h-11 rounded-full border border-slate-200 bg-white px-3 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                                                >
                                                    {isEvidenceExpanded ? "Hide evidence" : "View evidence"}
                                                </Button>
                                            </div>

                                            {isEvidenceExpanded ? (
                                                <ul className="mt-3 grid gap-1.5" aria-label={`${signal.title} evidence`}>
                                                    {signal.evidence.map((item) => (
                                                        <li
                                                            key={item}
                                                            className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-2.5 py-2 font-sans text-xs leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300"
                                                        >
                                                            {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : null}
                                        </li>
                                    )
                                })}
                            </ul>

                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    onClick={handlePlanScenarios}
                                    className="h-11 rounded-full bg-blue-600 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 active:scale-[0.96] motion-reduce:transform-none motion-reduce:transition-none"
                                >
                                    Plan scenarios
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => setShowAllSignals((value) => !value)}
                                    className="h-11 rounded-full border border-slate-200 bg-white px-4 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-none transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 motion-reduce:transition-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                                >
                                    {showAllSignals ? "Show fewer" : "Show all signals"}
                                </Button>
                            </div>
                        </div>
                    </section>

                    <aside className="grid content-start gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
                        <div className="flex items-center gap-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Generative brief
                        </div>
                        <div aria-live="polite" className="rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                            {selectedSignals.length === 0 ? (
                                <p className="font-sans text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    Select one or more signals to generate scenario seeds with a concise "why now" framing.
                                </p>
                            ) : (
                                <ul className="grid gap-1.5" aria-label="Generated scenario seeds">
                                    {selectedSignals.map((signal) => (
                                        <li key={signal.id} className="font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                                            {signal.title} → Generate branch hypothesis with {signal.portfolioImpact.toLowerCase()} portfolio sensitivity.
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}
