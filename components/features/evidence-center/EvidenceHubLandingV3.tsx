"use client"

import { useEffect, useMemo, useState } from "react"
import { Activity, FileText, Search, Sparkles } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { useEvidencePortfolio } from "./hooks/use-evidence-portfolio"

interface EvidenceHubLandingV3Props {
    onInitiateStudy: () => void
    onOpenDiscoveryAgent: () => void
    onResumeStudy: (studyId: string) => void
    onOpenEvidenceAgent: () => void
    onOpenIEPSynthesis: () => void
    onOpenMedicalIntelligence: (context: { therapeuticArea: string; product: string }) => void
    onOpenStudyTemplates: () => void
}

const RECENT_ACTION_LABELS = ["Resume", "Open", "Continue draft"]
const RECENT_META_LABELS = ["Agent workspace", "Review notebook", "Draft synthesis"]

type LauncherEntry = {
    key: string
    title: string
    metaLabel: string
    actionLabel: string
    onClick: () => void
}

function buildStudyPrompt(title: string) {
    return `Compare ${title} against standard of care and isolate endpoint-level contradictions.`
}

const PRODUCT_PROMPT_OVERRIDES: Record<string, string[]> = {
    "Yeztugo (lenacapavir)": [
        "Draft an IEP synthesis for Yeztugo (lenacapavir) focused on long-acting PrEP persistence and equitable access pathways.",
        "Use Medical Intelligence to map early resistance-signal surveillance triggers for lenacapavir prevention programs.",
        "Generate an evidence brief comparing Yeztugo implementation outcomes across clinic, community, and mobile delivery models.",
    ],
}

function buildPotentialStudyEntries(
    selectedTA: string,
    selectedProduct: string,
    currentStrategy: any,
    onInitiateStudy: () => void,
    onOpenMedicalIntelligence: (context: { therapeuticArea: string; product: string }) => void,
): LauncherEntry[] {
    const firstGapTitle = currentStrategy?.pillars?.flatMap((pillar: any) => pillar?.gaps ?? [])?.[0]?.title

    return [
        {
            key: `${selectedProduct}-iep`,
            title: firstGapTitle ? `${firstGapTitle} Study Concept` : `${selectedProduct} IEP Study Concept`,
            metaLabel: "IEP synthesis",
            actionLabel: "Launch",
            onClick: onInitiateStudy,
        },
        {
            key: `${selectedProduct}-medical-intelligence`,
            title: `${selectedProduct} Medical Intelligence Signal Brief`,
            metaLabel: "Medical intelligence",
            actionLabel: "Launch",
            onClick: () => onOpenMedicalIntelligence({ therapeuticArea: selectedTA, product: selectedProduct }),
        },
    ]
}

export function EvidenceHubLandingV3(props: EvidenceHubLandingV3Props) {
    const {
        onInitiateStudy,
        onOpenDiscoveryAgent,
        onResumeStudy,
        onOpenEvidenceAgent,
        onOpenIEPSynthesis,
        onOpenMedicalIntelligence,
        onOpenStudyTemplates,
    } = props
    const { filteredStudies, selectedTA, selectedProduct, currentStrategy } = useEvidencePortfolio()
    const [ghostPromptIndex, setGhostPromptIndex] = useState(0)
    const [ghostPromptLength, setGhostPromptLength] = useState(0)
    const [ghostPromptPhase, setGhostPromptPhase] = useState<"typing" | "holding" | "deleting">("typing")

    const recentEntries = useMemo<LauncherEntry[]>(() => {
        const actualEntries = filteredStudies.slice(0, 3).map((study, index) => ({
            key: study.id,
            title: study.title,
            metaLabel: RECENT_META_LABELS[index] ?? "Agent workspace",
            actionLabel: RECENT_ACTION_LABELS[index] ?? "Resume",
            onClick: () => onResumeStudy(study.id),
        }))

        if (actualEntries.length >= 3) {
            return actualEntries
        }

        const potentialEntries = buildPotentialStudyEntries(selectedTA, selectedProduct, currentStrategy, onInitiateStudy, onOpenMedicalIntelligence)
        return [...actualEntries, ...potentialEntries].slice(0, 3)
    }, [currentStrategy, filteredStudies, onInitiateStudy, onOpenMedicalIntelligence, onResumeStudy, selectedProduct, selectedTA])

    const launcherPrompts = useMemo(() => {
        const prompts = filteredStudies.slice(0, 3).map((study) => buildStudyPrompt(study.title))

        if (filteredStudies.length < 2) {
            const potentialEntries = buildPotentialStudyEntries(selectedTA, selectedProduct, currentStrategy, onInitiateStudy, onOpenMedicalIntelligence)
            prompts.push(
                `Develop a ${selectedProduct} evidence plan around ${potentialEntries[0]?.title.replace(/ Study Concept$/i, "").toLowerCase()}.`,
                `Use Medical Intelligence to frame the next ${selectedProduct} study from emerging field signals.`,
            )
        }

        const overrides = PRODUCT_PROMPT_OVERRIDES[selectedProduct]
        if (overrides?.length) {
            prompts.push(...overrides)
        }

        return Array.from(new Set(prompts)).filter(Boolean)
    }, [currentStrategy, filteredStudies, onInitiateStudy, onOpenMedicalIntelligence, selectedProduct, selectedTA])

    const activeGhostPrompt = launcherPrompts[ghostPromptIndex] ?? ""
    const visibleGhostPrompt = activeGhostPrompt.slice(0, ghostPromptLength)
    const tools = [
        {
            key: "find-papers",
            label: "Find papers",
            description: "Search literature and turn results into notebook-backed research notes.",
            icon: Search,
            onClick: onOpenDiscoveryAgent,
        },
        {
            key: "medical-intelligence",
            label: "Medical Intelligence",
            description: "Turn field observations, KOL feedback, and signal drift into evidence-ready insights.",
            icon: Activity,
            onClick: () => onOpenMedicalIntelligence({ therapeuticArea: selectedTA, product: selectedProduct }),
        },
        {
            key: "study-templates",
            label: "Study Templates",
            description: "Open reusable IEP-style briefs, protocol starters, and synthesis templates for the current team workflow.",
            icon: FileText,
            onClick: onOpenStudyTemplates,
        },
        {
            key: "iep-synthesis",
            label: "IEP synthesis",
            description: `Draft the evidence narrative and synthesis memo linked to ${selectedProduct}.`,
            icon: FileText,
            onClick: onOpenIEPSynthesis,
        },
    ]

    useEffect(() => {
        setGhostPromptIndex(0)
        setGhostPromptLength(0)
        setGhostPromptPhase("typing")
    }, [launcherPrompts, selectedProduct, selectedTA])

    useEffect(() => {
        if (launcherPrompts.length === 0) {
            return
        }

        const isTyping = ghostPromptPhase === "typing"
        const isHolding = ghostPromptPhase === "holding"
        const isDeleting = ghostPromptPhase === "deleting"

        const timeoutId = window.setTimeout(() => {
            if (isTyping) {
                if (ghostPromptLength < activeGhostPrompt.length) {
                    setGhostPromptLength((current) => current + 1)
                    return
                }

                setGhostPromptPhase("holding")
                return
            }

            if (isHolding) {
                setGhostPromptPhase("deleting")
                return
            }

            if (isDeleting) {
                if (ghostPromptLength > 0) {
                    setGhostPromptLength((current) => current - 1)
                    return
                }

                setGhostPromptIndex((current) => (current + 1) % launcherPrompts.length)
                setGhostPromptPhase("typing")
            }
        }, isTyping ? 42 : isHolding ? 900 : 18)

        return () => {
            window.clearTimeout(timeoutId)
        }
    }, [activeGhostPrompt, ghostPromptLength, ghostPromptPhase, launcherPrompts])

    return (
        <div className="w-full rounded-[28px] border border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(11,18,32,0.98),rgba(9,14,26,0.95))] dark:shadow-[0_24px_60px_rgba(2,6,23,0.5)]">
            <div className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1.15fr)_300px]">
                <section className="grid gap-4">
                    <div className="grid gap-3 rounded-[22px] border border-slate-200/80 bg-white/90 p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
                        <div className="font-sans text-[22px] font-medium tracking-[-0.05em] text-slate-950 dark:text-slate-100">
                            <span className="[text-wrap:balance]">What would you like to study today?</span>
                        </div>

                        <div
                            data-testid="evidence-launcher-prompt"
                            aria-label={activeGhostPrompt}
                            className="min-h-[84px] rounded-2xl border border-slate-200 bg-white px-4 py-3 font-sans text-sm leading-6 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
                        >
                            <span>{visibleGhostPrompt}</span>
                            <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-slate-400 align-top dark:bg-slate-500" />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                type="button"
                                onClick={onOpenEvidenceAgent}
                                className="h-10 rounded-full border border-blue-200 bg-blue-50 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-blue-700 shadow-none transition-[transform,background-color,border-color,color] duration-200 hover:bg-blue-100 active:scale-[0.96] dark:border-blue-400/30 dark:bg-blue-500/10 dark:text-blue-300"
                            >
                                <Sparkles className="mr-2 h-3.5 w-3.5" aria-hidden="true" />
                                Evidence Agent
                            </Button>
                            <Badge className="rounded-full border border-slate-200 bg-white px-3 py-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                Extended thinking
                            </Badge>
                            <Badge className="rounded-full border border-slate-200 bg-white px-3 py-2 font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 shadow-none hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                                Attach
                            </Badge>
                            <span className="flex-1" />
                            <Button
                                onClick={onInitiateStudy}
                                className="h-10 rounded-full bg-blue-600 px-5 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-blue-700 active:scale-[0.96]"
                            >
                                Launch
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-3">
                        <div className="font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">Tools</div>
                        <ul
                            aria-label="Evidence Center tools"
                            className="grid gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-2 shadow-[0_12px_28px_rgba(15,23,42,0.04)] md:grid-cols-2 dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none"
                        >
                            {tools.map((tool) => {
                                const Icon = tool.icon

                                return (
                                    <li key={tool.key}>
                                        <button
                                            type="button"
                                            onClick={tool.onClick}
                                            className="flex h-full w-full items-start gap-3 rounded-[18px] border border-transparent px-3 py-3 text-left transition-[transform,background-color,border-color,box-shadow] duration-200 hover:border-blue-200 hover:bg-slate-50 hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)] active:scale-[0.96] dark:hover:border-blue-400/30 dark:hover:bg-white/[0.04] dark:hover:shadow-none"
                                        >
                                            <div className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                                                <Icon className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-sans text-[14px] font-bold tracking-[-0.02em] text-slate-950 dark:text-slate-100">{tool.label}</p>
                                                <div className="mt-1 font-sans text-xs leading-5 text-slate-500 dark:text-slate-400">{tool.description}</div>
                                            </div>
                                            <div className="pt-1 font-sans text-[10px] font-black uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">Open</div>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </section>

                <aside className="grid content-start gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none">
                    <div className="font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">Recents</div>

                    <div className="grid gap-3">
                        {recentEntries.length ? (
                            recentEntries.map((entry) => (
                                <button
                                    key={entry.key}
                                    type="button"
                                    onClick={entry.onClick}
                                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition-[transform,background-color,border-color,box-shadow] duration-200 hover:border-blue-200 hover:bg-slate-50 hover:shadow-[0_16px_34px_rgba(15,23,42,0.07)] active:scale-[0.96] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none dark:hover:border-blue-400/30 dark:hover:bg-white/[0.04]"
                                >
                                    <div className="min-w-0 overflow-hidden">
                                        <div className="truncate font-sans text-[13px] font-bold tracking-[-0.01em] text-slate-950 dark:text-slate-100">{entry.title}</div>
                                        <div className="mt-1 font-sans text-[11px] font-semibold text-slate-400 dark:text-slate-500">{entry.metaLabel}</div>
                                    </div>
                                    <div className="shrink-0 whitespace-nowrap font-sans text-[10px] font-black uppercase tracking-[0.12em] text-blue-600 dark:text-blue-300">
                                        {entry.actionLabel}
                                    </div>
                                </button>
                            ))
                        ) : (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-6 font-sans text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                                No recent evidence threads yet. Start a launcher session and the latest work will appear here.
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    )
}
