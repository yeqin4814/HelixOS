"use client"

import { Activity, FileText, Search, Sparkles } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { useEvidencePortfolio } from "./hooks/use-evidence-portfolio"

interface EvidenceHubLandingV3Props {
    onInitiateStudy: () => void
    onResumeStudy: (studyId: string) => void
    onOpenEvidenceAgent: () => void
    onOpenIEPSynthesis: () => void
    onOpenMedicalIntelligence: (context: { therapeuticArea: string; product: string }) => void
    onOpenStudyTemplates: () => void
}

const RECENT_ACTION_LABELS = ["Resume", "Open", "Continue draft"]
const RECENT_META_LABELS = ["Agent workspace", "Review notebook", "Draft synthesis"]

export function EvidenceHubLandingV3(props: EvidenceHubLandingV3Props) {
    const {
        onInitiateStudy,
        onResumeStudy,
        onOpenEvidenceAgent,
        onOpenIEPSynthesis,
        onOpenMedicalIntelligence,
        onOpenStudyTemplates,
    } = props
    const { filteredStudies, selectedTA, selectedProduct } = useEvidencePortfolio()

    const recentStudies = filteredStudies.slice(0, 3)
    const tools = [
        {
            key: "find-papers",
            label: "Find papers",
            description: "Search literature and send the result set straight into the study canvas.",
            icon: Search,
            onClick: onInitiateStudy,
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

    return (
        <div className="w-full rounded-[28px] border border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[#0b1220] dark:shadow-[0_24px_60px_rgba(2,6,23,0.5)]">
            <div className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1.15fr)_300px]">
                <section className="grid gap-4">
                    <div className="grid gap-3 rounded-[22px] border border-slate-200/80 bg-white/90 p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
                        <div className="font-sans text-[22px] font-medium tracking-[-0.05em] text-slate-950">
                            What would you like to study today?
                        </div>

                        <div className="min-h-[84px] rounded-2xl border border-slate-200 bg-white px-4 py-3 font-sans text-sm leading-6 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                            Compare Baxtrostat against spironolactone for resistant hypertension and isolate endpoint-level contradictions.
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                type="button"
                                onClick={onOpenEvidenceAgent}
                                className="h-10 rounded-full border border-blue-200 bg-blue-50 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-blue-700 shadow-none hover:bg-blue-100 dark:border-blue-400/30 dark:bg-blue-500/10 dark:text-blue-300"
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
                                className="h-10 rounded-full bg-blue-600 px-5 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.24)] hover:bg-blue-700"
                            >
                                Launch
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-3">
                        <div className="font-sans text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">Tools</div>
                        <ul
                            aria-label="Evidence Center tools"
                            className="grid grid-cols-2 gap-2 rounded-[22px] border border-slate-200/80 bg-white/80 p-2 shadow-[0_12px_28px_rgba(15,23,42,0.04)] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none"
                        >
                            {tools.map((tool) => {
                                const Icon = tool.icon

                                return (
                                    <li key={tool.key}>
                                        <button
                                            type="button"
                                            onClick={tool.onClick}
                                            className="flex w-full items-start gap-3 rounded-[18px] border border-transparent px-3 py-3 text-left transition hover:border-blue-200 hover:bg-slate-50 dark:hover:border-blue-400/30 dark:hover:bg-white/[0.04]"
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
                        {recentStudies.length ? (
                            recentStudies.map((study, index) => (
                                <button
                                    key={study.id}
                                    type="button"
                                    onClick={() => onResumeStudy(study.id)}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition hover:border-blue-200 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none dark:hover:border-blue-400/30 dark:hover:bg-white/[0.04]"
                                >
                                    <div className="min-w-0">
                                        <div className="truncate font-sans text-[13px] font-bold tracking-[-0.01em] text-slate-950 dark:text-slate-100">{study.title}</div>
                                        <div className="mt-1 font-sans text-[11px] font-semibold text-slate-400 dark:text-slate-500">{RECENT_META_LABELS[index] ?? "Agent workspace"}</div>
                                    </div>
                                    <div className="font-sans text-[10px] font-black uppercase tracking-[0.12em] text-blue-600 dark:text-blue-300">
                                        {RECENT_ACTION_LABELS[index] ?? "Resume"}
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
