"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Activity, GitBranch, ScrollText, Gauge, Sparkles } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { useToast } from "@/components/atomic/toast"
import { useEvidencePortfolio } from "@/components/features/evidence-center/hooks/use-evidence-portfolio"

type Pillar = {
    key: string
    label: string
    description: string
    icon: typeof Activity
    href?: string
}

const PILLARS: Pillar[] = [
    {
        key: "signal-dashboard",
        label: "Signal Dashboard",
        description:
            "Joins FMI, congress abstracts, ClinicalTrials.gov, payer guidance, and patent filings to predict which evidence gaps become material in 6-18 months.",
        icon: Activity,
        href: "/evidence-center/foresight/signal-dashboard",
    },
    {
        key: "scenario-planning",
        label: "Scenario Planning",
        description:
            "Generates 3-5 evidence pathways per asset, scored on time, cost, regulatory risk, payer acceptance, and competitive defensibility.",
        icon: GitBranch,
        href: "/evidence-center/foresight/scenario-planning",
    },
    {
        key: "evidence-foresight",
        label: "Evidence Foresight",
        description:
            "Turns multi-persona evidence-council dialogue into a 1-page executive memo with explicit scenario tradeoffs and asks.",
        icon: ScrollText,
        href: "/evidence-center/foresight/evidence-foresight",
    },
    {
        key: "calibration-roundtable",
        label: "Calibration Roundtable",
        description:
            "Tags predictions with source, confidence, expiry, and falsification date so future foresights can be weighted by historical accuracy.",
        icon: Gauge,
        href: "/evidence-center/foresight/calibration-roundtable",
    },
]

function buildForesightPrompts(therapeuticArea: string, product: string): string[] {
    return [
        `What competitive evidence threats to ${product} should we anticipate in the next 6-18 months?`,
        `Forge 3 evidence scenarios for ${product} in ${therapeuticArea}, scored on time, cost, and payer acceptance.`,
        `Draft a 1-page council memo asking for the next ${product} evidence investment decision.`,
        `Which past ${therapeuticArea} predictions have we calibrated correctly, and where are we systematically wrong?`,
    ]
}

export default function ForesightPage() {
    const { showToast } = useToast()
    const searchParams = useSearchParams()
    const { selectedTA, selectedProduct } = useEvidencePortfolio()

    const taFromUrl = searchParams.get("ta")
    const productFromUrl = searchParams.get("product")
    const therapeuticArea = taFromUrl || selectedTA
    const product = productFromUrl || selectedProduct

    const prompts = useMemo(
        () => buildForesightPrompts(therapeuticArea, product),
        [therapeuticArea, product],
    )

    const [ghostIndex, setGhostIndex] = useState(0)
    const [ghostLength, setGhostLength] = useState(0)
    const [ghostPhase, setGhostPhase] = useState<"typing" | "holding" | "deleting">("typing")
    const activePrompt = prompts[ghostIndex] ?? ""
    const visiblePrompt = activePrompt.slice(0, ghostLength)

    useEffect(() => {
        setGhostIndex(0)
        setGhostLength(0)
        setGhostPhase("typing")
    }, [prompts])

    useEffect(() => {
        if (prompts.length === 0) return

        const delay = ghostPhase === "typing" ? 42 : ghostPhase === "holding" ? 900 : 18
        const id = window.setTimeout(() => {
            if (ghostPhase === "typing") {
                if (ghostLength < activePrompt.length) {
                    setGhostLength((n) => n + 1)
                } else {
                    setGhostPhase("holding")
                }
                return
            }
            if (ghostPhase === "holding") {
                setGhostPhase("deleting")
                return
            }
            if (ghostLength > 0) {
                setGhostLength((n) => n - 1)
            } else {
                setGhostIndex((n) => (n + 1) % prompts.length)
                setGhostPhase("typing")
            }
        }, delay)

        return () => window.clearTimeout(id)
    }, [activePrompt, ghostLength, ghostPhase, prompts])

    const notifyComingSoon = (label: string) => {
        showToast({
            type: "info",
            title: `${label} - coming in M7`,
            description: "Foresight pillars are in preview. Targeted for the next milestone.",
        })
    }

    return (
        <div className="flex h-full flex-col gap-4 px-4 pb-8 pt-3 md:px-6">
            <div className="w-full rounded-[28px] border border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(11,18,32,0.98),rgba(9,14,26,0.95))] dark:shadow-[0_24px_60px_rgba(2,6,23,0.5)]">
                <div className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1.15fr)_300px]">
                    <section className="grid gap-4">
                        <div className="grid gap-3 rounded-[22px] border border-slate-200/80 bg-white/90 p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
                            <div className="flex items-center justify-between gap-3">
                                <div className="font-sans text-[22px] font-medium tracking-[-0.05em] text-slate-950 dark:text-slate-100">
                                    <span className="[text-wrap:balance]">What foresight question are you asking?</span>
                                </div>
                                <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-sans text-[9px] font-black uppercase tracking-[0.14em] text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
                                    M7 preview
                                </span>
                            </div>

                            <div
                                data-testid="foresight-launcher-prompt"
                                aria-label={activePrompt}
                                className="min-h-[84px] rounded-2xl border border-slate-200 bg-white px-4 py-3 font-sans text-sm leading-6 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
                            >
                                <span>{visiblePrompt}</span>
                                <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-slate-400 align-top dark:bg-slate-500" />
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <Button
                                    type="button"
                                    onClick={() => notifyComingSoon("Foresight Agent")}
                                    className="h-10 rounded-full border border-blue-200 bg-blue-50 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-blue-700 shadow-none transition-[transform,background-color,border-color,color] duration-200 hover:bg-blue-100 active:scale-[0.96] dark:border-blue-400/30 dark:bg-blue-500/10 dark:text-blue-300"
                                >
                                    <Sparkles className="mr-2 h-3.5 w-3.5" aria-hidden="true" />
                                    Foresight Agent
                                </Button>
                                <Badge className="rounded-full border border-slate-200 bg-white px-3 py-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                    Extended thinking
                                </Badge>
                                <Badge className="rounded-full border border-slate-200 bg-white px-3 py-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                    Attach
                                </Badge>
                                <span className="flex-1" />
                                <Button
                                    type="button"
                                    onClick={() => notifyComingSoon("Launch foresight session")}
                                    className="h-10 rounded-full bg-blue-600 px-5 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-blue-700 active:scale-[0.96]"
                                >
                                    Launch
                                </Button>
                            </div>
                        </div>

                        <div className="grid gap-3">
                            <div className="font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                                Pillars
                            </div>
                            <ul
                                aria-label="Foresight pillars"
                                className="grid gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-2 shadow-[0_12px_28px_rgba(15,23,42,0.04)] md:grid-cols-2 dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none"
                            >
                                {PILLARS.map((pillar) => {
                                    const Icon = pillar.icon
                                    const cardClassName =
                                        "flex h-full min-h-[132px] w-full items-start gap-3 rounded-[18px] border border-transparent px-3 py-3 text-left transition-[transform,background-color,border-color,box-shadow] duration-200 hover:border-blue-200 hover:bg-slate-50 hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 active:scale-[0.96] motion-reduce:transform-none motion-reduce:transition-none dark:hover:border-blue-400/30 dark:hover:bg-white/[0.04] dark:hover:shadow-none"

                                    return (
                                        <li key={pillar.key}>
                                            {pillar.href ? (
                                                <Link
                                                    href={pillar.href}
                                                    aria-label={`${pillar.label} tool`}
                                                    className={cardClassName}
                                                >
                                                    <div className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                                                        <Icon className="h-4 w-4" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-sans text-[14px] font-bold tracking-[-0.02em] text-slate-950 dark:text-slate-100">
                                                            {pillar.label}
                                                        </p>
                                                        <div className="mt-1 font-sans text-xs leading-5 text-slate-500 dark:text-slate-400">
                                                            {pillar.description}
                                                        </div>
                                                    </div>
                                                    <div className="pt-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-amber-600 dark:text-amber-300">
                                                        M7
                                                    </div>
                                                </Link>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => notifyComingSoon(pillar.label)}
                                                    aria-label={`${pillar.label} tool`}
                                                    className={cardClassName}
                                                >
                                                    <div className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                                                        <Icon className="h-4 w-4" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-sans text-[14px] font-bold tracking-[-0.02em] text-slate-950 dark:text-slate-100">
                                                            {pillar.label}
                                                        </p>
                                                        <div className="mt-1 font-sans text-xs leading-5 text-slate-500 dark:text-slate-400">
                                                            {pillar.description}
                                                        </div>
                                                    </div>
                                                    <div className="pt-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-amber-600 dark:text-amber-300">
                                                        M7
                                                    </div>
                                                </button>
                                            )}
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>
                    </section>

                    <aside className="grid content-start gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
                        <div className="font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                            Recent foresights
                        </div>
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-6 font-sans text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                            No foresight threads yet. Launch a session and recent predictions will appear here, tagged with confidence and falsification date.
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}
