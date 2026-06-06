"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, GitBranch, Sparkles } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { useToast } from "@/components/atomic/toast"
import { useEvidencePortfolio } from "@/components/features/evidence-center/hooks/use-evidence-portfolio"

type ScenarioSeed = {
    id: string
    title: string
    whyNow: string
    impact: "High" | "Medium" | "Low"
}

type BranchCard = {
    id: string
    name: string
    summary: string
    time: string
    cost: string
    risk: string
    payerImpact: string
    assumptions: string[]
    uncertainty: string
}

const SCENARIO_SEEDS: ScenarioSeed[] = [
    {
        id: "seed-regulatory-transportability",
        title: "Regulatory transportability pressure increases in EU review committees",
        whyNow: "Briefing packets pre-flag subgroup generalizability risk.",
        impact: "High",
    },
    {
        id: "seed-payer-step-therapy",
        title: "Payer step-therapy tightening delays preferred-tier access",
        whyNow: "Draft 2027 policy language is converging across top plans.",
        impact: "High",
    },
    {
        id: "seed-guideline-window",
        title: "Guideline evidence cutoff moves earlier than planned",
        whyNow: "Committee operations memo confirms accelerated literature lock.",
        impact: "Medium",
    },
    {
        id: "seed-competitor-registry",
        title: "Competitor registry expansion reduces persistence differentiation",
        whyNow: "Protocol amendment timeline aligns with payer evidence season.",
        impact: "Medium",
    },
]

function buildBranchSet(selectedSeeds: ScenarioSeed[]): BranchCard[] {
    const seedCount = selectedSeeds.length

    return [
        {
            id: "branch-fast-coverage",
            name: "Fast Coverage Stabilization",
            summary: "Prioritize payer-facing evidence package to protect formulary position while deferring broad RWE expansion.",
            time: "2 quarters",
            cost: "$2.1M",
            risk: "Medium",
            payerImpact: "High",
            assumptions: [
                "Payer policy language stays directionally stable for the next two cycles.",
                "Current persistence delta remains decision-relevant without additional subgroup cuts.",
            ],
            uncertainty: `Confidence band: 68% (based on ${seedCount} selected seed${seedCount > 1 ? "s" : ""}).`,
        },
        {
            id: "branch-balanced-evidence",
            name: "Balanced Evidence Hedge",
            summary: "Split investment between transportability analyses and adherence outcomes to preserve regulatory and payer optionality.",
            time: "3 quarters",
            cost: "$3.4M",
            risk: "Low",
            payerImpact: "Medium",
            assumptions: [
                "Regulatory emphasis on subgroup external validity persists through the next advisory cycle.",
                "Guideline cutoff timing does not accelerate beyond currently announced windows.",
            ],
            uncertainty: "Confidence band: 74% with moderate variance across guideline timing scenarios.",
        },
        {
            id: "branch-competitive-reset",
            name: "Competitive Reset Push",
            summary: "Launch broader registry and comparative program to pre-empt competitor parity and future recommendation downgrades.",
            time: "4 quarters",
            cost: "$5.0M",
            risk: "High",
            payerImpact: "Medium",
            assumptions: [
                "Enrollment velocity can support expanded outcomes scope without slipping timeline.",
                "Competitor registry signals convert into policy influence within 12 months.",
            ],
            uncertainty: "Confidence band: 57% with high dependency on enrollment and evidence publication timing.",
        },
    ]
}

export default function ScenarioPlanningPage() {
    const { showToast } = useToast()
    const { selectedTA, selectedProduct } = useEvidencePortfolio()

    const [selectedSeedIds, setSelectedSeedIds] = useState<string[]>([])
    const [showAllSeeds, setShowAllSeeds] = useState(false)
    const [generated, setGenerated] = useState(false)
    const [expandedAssumptionIds, setExpandedAssumptionIds] = useState<string[]>([])
    const [expandedUncertaintyIds, setExpandedUncertaintyIds] = useState<string[]>([])

    const visibleSeeds = showAllSeeds ? SCENARIO_SEEDS : SCENARIO_SEEDS.slice(0, 3)

    const selectedSeeds = useMemo(
        () => SCENARIO_SEEDS.filter((seed) => selectedSeedIds.includes(seed.id)),
        [selectedSeedIds],
    )

    const branchSet = useMemo(() => {
        if (!generated || selectedSeeds.length === 0) return []
        return buildBranchSet(selectedSeeds)
    }, [generated, selectedSeeds])

    const toggleSeed = (seedId: string) => {
        setSelectedSeedIds((current) =>
            current.includes(seedId) ? current.filter((id) => id !== seedId) : [...current, seedId],
        )
    }

    const toggleAssumptions = (branchId: string) => {
        setExpandedAssumptionIds((current) =>
            current.includes(branchId) ? current.filter((id) => id !== branchId) : [...current, branchId],
        )
    }

    const toggleUncertainty = (branchId: string) => {
        setExpandedUncertaintyIds((current) =>
            current.includes(branchId) ? current.filter((id) => id !== branchId) : [...current, branchId],
        )
    }

    const handleGenerateBranchSet = () => {
        if (selectedSeedIds.length === 0) {
            showToast({
                type: "info",
                title: "Select at least one seed",
                description: "Pick one or more scenario seeds before generating branch variants.",
            })
            return
        }

        setGenerated(true)
        showToast({
            type: "success",
            title: "Branch set generated",
            description: `Generated 3 branch variants from ${selectedSeedIds.length} selected seed${selectedSeedIds.length > 1 ? "s" : ""}.`,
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
                                    Scenario Planning · Branch Generation
                                </div>
                                <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                    {selectedSeedIds.length} seeds selected
                                </Badge>
                            </div>

                            <ul aria-label="Scenario seeds" className="grid gap-2">
                                {visibleSeeds.map((seed) => {
                                    const isSelected = selectedSeedIds.includes(seed.id)

                                    return (
                                        <li key={seed.id} className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.03]">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-sans text-sm font-bold text-slate-900 dark:text-slate-100">
                                                        {seed.title}
                                                    </p>
                                                    <p className="mt-1 font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                                                        Why now: {seed.whyNow}
                                                    </p>
                                                </div>
                                                <Badge className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                                    Impact {seed.impact}
                                                </Badge>
                                            </div>

                                            <div className="mt-3">
                                                <Button
                                                    type="button"
                                                    onClick={() => toggleSeed(seed.id)}
                                                    aria-pressed={isSelected}
                                                    className="h-11 rounded-full border border-slate-200 bg-white px-3 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-700 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                                                >
                                                    {isSelected ? "Seed selected" : "Select seed"}
                                                </Button>
                                            </div>
                                        </li>
                                    )
                                })}
                            </ul>

                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    onClick={handleGenerateBranchSet}
                                    className="h-11 rounded-full bg-blue-600 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 active:scale-[0.96] motion-reduce:transform-none motion-reduce:transition-none"
                                >
                                    Generate branch set
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => setShowAllSeeds((value) => !value)}
                                    className="h-11 rounded-full border border-slate-200 bg-white px-4 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-none transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 motion-reduce:transition-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                                >
                                    {showAllSeeds ? "Show fewer" : "Show all seeds"}
                                </Button>
                            </div>
                        </div>
                    </section>

                    <aside className="grid content-start gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
                        <div className="flex items-center gap-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Generated branch set
                        </div>
                        <div aria-live="polite" className="grid gap-2">
                            {branchSet.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-3 font-sans text-xs leading-5 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                                    Select seeds and generate branch set to see concise time/cost/risk variants.
                                </div>
                            ) : (
                                branchSet.map((branch) => {
                                    const assumptionsExpanded = expandedAssumptionIds.includes(branch.id)
                                    const uncertaintyExpanded = expandedUncertaintyIds.includes(branch.id)

                                    return (
                                        <article key={branch.id} className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.03]">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="font-sans text-xs font-black uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
                                                        {branch.name}
                                                    </p>
                                                    <p className="mt-1 font-sans text-xs leading-5 text-slate-600 dark:text-slate-300">
                                                        {branch.summary}
                                                    </p>
                                                </div>
                                                <GitBranch className="h-4 w-4 text-blue-500" aria-hidden="true" />
                                            </div>

                                            <div className="mt-2 grid grid-cols-2 gap-1 font-sans text-[11px] text-slate-500 dark:text-slate-400">
                                                <span>Time: {branch.time}</span>
                                                <span>Cost: {branch.cost}</span>
                                                <span>Risk: {branch.risk}</span>
                                                <span>Payer: {branch.payerImpact}</span>
                                            </div>

                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <Button
                                                    type="button"
                                                    onClick={() => toggleAssumptions(branch.id)}
                                                    aria-pressed={assumptionsExpanded}
                                                    className="h-11 rounded-full border border-slate-200 bg-white px-2.5 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-600 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                                                >
                                                    {assumptionsExpanded ? "Hide assumptions" : "Refine assumptions"}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    onClick={() => toggleUncertainty(branch.id)}
                                                    aria-pressed={uncertaintyExpanded}
                                                    className="h-11 rounded-full border border-slate-200 bg-white px-2.5 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-600 shadow-none transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                                                >
                                                    {uncertaintyExpanded ? "Hide uncertainty" : "Show uncertainty"}
                                                </Button>
                                            </div>

                                            {assumptionsExpanded ? (
                                                <ul className="mt-2 grid gap-1" aria-label={`${branch.name} assumptions`}>
                                                    {branch.assumptions.map((assumption) => (
                                                        <li
                                                            key={assumption}
                                                            className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-2 py-1.5 font-sans text-[11px] leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300"
                                                        >
                                                            {assumption}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : null}

                                            {uncertaintyExpanded ? (
                                                <p className="mt-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-2 py-1.5 font-sans text-[11px] leading-5 text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300">
                                                    {branch.uncertainty}
                                                </p>
                                            ) : null}
                                        </article>
                                    )
                                })
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}
