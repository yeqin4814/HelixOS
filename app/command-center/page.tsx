"use client"

import React from "react"
import dynamic from "next/dynamic"
import {
    AlertTriangle,
    ArrowRight,
    BrainCircuit,
    BrainCog,
    ClipboardList,
    Clock3,
    LayoutDashboard,
    Loader2,
    Paperclip,
    Plus,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    BarChart3,
} from "lucide-react"
import { PolicyScoreCard } from "@/components/features/command-center/policy-score-card"
import { BusinessValueCard } from "@/components/features/command-center/business-value-card"
import { CommandCenterV2Shell } from "@/components/features/command-center/command-center-v2-shell"
import { AnimatedSection } from "@/components/atomic/animated-section"
import { UrgentActionsList } from "@/components/features/command-center/urgent-actions-list"
import { PersonaGuard } from "@/components/layout/persona-guard"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
import MissionControlPage from "@/app/command-center/mission-control/page"
import RequestsPage from "@/app/command-center/requests/page"
import IssuesPage from "@/app/command-center/issues/page"
import ScorecardPage from "@/app/command-center/scorecard/page"

const RiskHeatmap = dynamic(() => import("@/components/features/risk-heatmap").then(mod => mod.RiskHeatmap), { ssr: false });

type ToolId = "overview" | "mission-control" | "requests" | "issues" | "scorecard"

type GovernanceRunStatus = "idle" | "running" | "complete"

type GovernanceResult = {
    title: string
    summary: string
    actions: string[]
    kpiFlow?: {
        intent: string
        capabilityPath: string[]
        checks: Array<{
            name: string
            status: "ok" | "watch" | "alert"
            value: string
            trend: string
        }>
    }
    actionModules?: Array<{
        id: string
        title: string
        summary: string
        owner: string
        runQuery: string
    }>
}

type GovernanceHistoryItem = {
    id: string
    query: string
    completedAt: string
    result: GovernanceResult
}

const GOVERNANCE_SUGGESTIONS = [
    "Assess policy drift risk for current access approvals",
    "Generate compliance-ready summary for high-risk exceptions",
    "Prioritize remediation actions by impact and SLA risk",
]

const GOVERNANCE_PROGRESS_STEPS = [
    "Understanding request",
    "Routing into KPI capability graph",
    "Executing drift and threshold checks",
    "Drafting recommendation",
]

const TOOLS: Array<{
    id: ToolId
    title: string
    subtitle: string
    href: string
    icon: React.ComponentType<{ className?: string }>
}> = [
    {
        id: "overview",
        title: "Overview",
        subtitle: "Executive risk and value posture",
        href: "/command-center",
        icon: LayoutDashboard,
    },
    {
        id: "mission-control",
        title: "Mission Control",
        subtitle: "Live orchestration and intervention surface",
        href: "/command-center/mission-control",
        icon: BrainCircuit,
    },
    {
        id: "requests",
        title: "Requests",
        subtitle: "Policy and access approvals",
        href: "/command-center/requests",
        icon: ClipboardList,
    },
    {
        id: "issues",
        title: "Issues",
        subtitle: "Exception triage and remediation",
        href: "/command-center/issues",
        icon: AlertTriangle,
    },
    {
        id: "scorecard",
        title: "Scorecard",
        subtitle: "Value realization and ROI evidence",
        href: "/command-center/scorecard",
        icon: BarChart3,
    },
]

function OverviewDashboardPreview() {
    return (
        <div className="flex flex-col gap-8 w-full animate-in fade-in duration-700 motion-reduce:animate-none tabular-nums text-wrap-balance">

            <div className="grid gap-6 grid-cols-1 xl:grid-cols-7 text-foreground">
                <AnimatedSection
                    delay={0.1}
                    animation="fade-up"
                    className="xl:col-span-4 h-[440px] rounded-2xl bg-slate-50/60 p-8 overflow-hidden"
                >
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-heading font-black text-[11px] tracking-[0.2em] uppercase text-primary/60 italic text-wrap-balance">Risk Distribution Topology</h3>
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[10px] font-black uppercase tracking-widest text-primary/60">
                            Visual Matrix
                        </div>
                    </div>
                    <div className="h-full pb-10">
                        <RiskHeatmap />
                    </div>
                </AnimatedSection>

                <AnimatedSection
                    delay={0.2}
                    animation="fade-left"
                    className="xl:col-span-3 h-[440px] rounded-2xl bg-slate-50/60 p-8 flex flex-col overflow-hidden"
                >
                    <UrgentActionsList />
                </AnimatedSection>
            </div>

            <div className="grid gap-6 grid-cols-1 xl:grid-cols-7">
                <AnimatedSection
                    delay={0.3}
                    animation="fade-up"
                    className="xl:col-span-3"
                >
                    <PolicyScoreCard />
                </AnimatedSection>

                <AnimatedSection
                    delay={0.4}
                    animation="fade-up"
                    className="xl:col-span-4"
                >
                    <BusinessValueCard />
                </AnimatedSection>
            </div>
        </div>
    )
}

function ToolModulePreview({ tool }: { tool: (typeof TOOLS)[number] }) {
    switch (tool.id) {
        case "overview":
            return <OverviewDashboardPreview />
        case "mission-control":
            return <MissionControlPage />
        case "requests":
            return <RequestsPage />
        case "issues":
            return <IssuesPage />
        case "scorecard":
            return <ScorecardPage />
        default:
            return <OverviewDashboardPreview />
    }
}

function GovernancePanel({
    status,
    runningQuery,
    activeStep,
    onSuggestionRun,
    onRunAgain,
    onRefine,
    result,
    history,
}: {
    status: GovernanceRunStatus
    runningQuery: string | null
    activeStep: number
    onSuggestionRun: (query: string) => void
    onRunAgain: () => void
    onRefine: () => void
    result: GovernanceResult | null
    history: GovernanceHistoryItem[]
}) {
    return (
        <div className="space-y-3">
            {status === "running" && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                    <p className="mb-2 text-[12px] font-medium text-blue-800">
                        Running: <span className="font-semibold">{runningQuery}</span>
                    </p>
                    <ol className="space-y-1.5">
                        {GOVERNANCE_PROGRESS_STEPS.map((step, idx) => {
                            const isDone = idx < activeStep
                            const isActive = idx === activeStep
                            return (
                                <li key={step} className="flex items-center gap-2 text-[12px]">
                                    <span
                                        className={cn(
                                            "inline-flex h-4 w-4 items-center justify-center rounded-full",
                                            isDone ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500",
                                            isActive && "bg-blue-100 text-blue-700"
                                        )}
                                    >
                                        {isActive ? <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : isDone ? "✓" : ""}
                                    </span>
                                    <span className={cn("text-slate-500", (isDone || isActive) && "text-slate-800")}>{step}</span>
                                </li>
                            )
                        })}
                    </ol>
                </div>
            )}

            {status !== "running" && (
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <p className="mb-2 text-[12px] font-semibold text-slate-700">Suggested Actions</p>
                    <div className="flex flex-wrap gap-2">
                    {GOVERNANCE_SUGGESTIONS.map((suggestion) => (
                        <button
                            key={suggestion}
                            type="button"
                            onClick={() => onSuggestionRun(suggestion)}
                            className="rounded-full bg-slate-100 px-3 py-1.5 text-left text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-200"
                        >
                            {suggestion}
                        </button>
                    ))}
                    </div>
                </div>
            )}

            {status === "complete" && result && (
                <div className="relative overflow-hidden rounded-2xl border border-indigo-200/60 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-5">
                    <div className="pointer-events-none absolute -top-20 -right-12 h-44 w-44 rounded-full bg-indigo-500/15 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-cyan-500/15 blur-3xl" />

                    <div className="relative mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-indigo-700">
                                <Sparkles className="h-3.5 w-3.5" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Governance Agent Results</span>
                            </div>
                            <h4 className="text-[16px] font-black tracking-tight text-slate-900">{result.title}</h4>
                            <p className="text-[13px] text-slate-700">{result.summary}</p>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-700">
                                <ShieldCheck className="h-3 w-3" /> Stable
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-cyan-700">
                                98% Confidence
                            </span>
                        </div>
                    </div>

                    <div className="relative mb-4 grid gap-3 grid-cols-1 md:grid-cols-3">
                        <article className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">Access Exposure</p>
                            <p className="text-2xl font-black text-emerald-700">-37%</p>
                            <p className="text-[11px] text-slate-600 mt-1">Blocked paths tied to legacy entitlements.</p>
                        </article>

                        <article className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3.5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">Policy Conformance</p>
                            <p className="text-2xl font-black text-indigo-700">96.4%</p>
                            <p className="text-[11px] text-slate-600 mt-1">Up 4.1 points since previous cycle.</p>
                        </article>

                        <article className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3.5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">Operational Lift</p>
                            <p className="inline-flex items-center gap-1.5 text-2xl font-black text-cyan-700">
                                +12%
                                <TrendingUp className="h-4.5 w-4.5" />
                            </p>
                            <p className="text-[11px] text-slate-600 mt-1">Faster approvals via governance automation.</p>
                        </article>
                    </div>

                    <ul className="relative mt-2 space-y-1.5 text-[13px] text-slate-700">
                        {result.actions.map((action) => (
                            <li key={action} className="flex items-start gap-2">
                                <span className="mt-0.5 inline-block h-1.5 w-1.5 rounded-full bg-blue-500" aria-hidden="true" />
                                <span>{action}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="relative mt-4 flex flex-wrap gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={onRunAgain}>Run again</Button>
                        <Button type="button" variant="outline" size="sm" onClick={onRefine}>Refine</Button>
                    </div>

                    {result.kpiFlow && (
                        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3">
                            <div className="mb-2 flex items-center justify-between">
                                <p className="text-[12px] font-semibold text-slate-800">KPI Capability Flow</p>
                                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                    intent: {result.kpiFlow.intent}
                                </span>
                            </div>
                            <div className="mb-3 flex flex-wrap gap-1.5">
                                {result.kpiFlow.capabilityPath.map((step) => (
                                    <span key={step} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700">
                                        {step}
                                    </span>
                                ))}
                            </div>
                            <div className="grid gap-2 sm:grid-cols-3">
                                {result.kpiFlow.checks.map((check) => (
                                    <div key={check.name} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                                        <p className="text-[11px] font-semibold text-slate-700">{check.name}</p>
                                        <p className="mt-1 text-[15px] font-semibold text-slate-900">{check.value}</p>
                                        <p className="text-[11px] text-slate-500">{check.trend}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {result.actionModules && result.actionModules.length > 0 && (
                        <div className="mt-4 space-y-2">
                            <p className="text-[12px] font-semibold text-slate-700">Triggered Actions</p>
                            {result.actionModules.map((module) => (
                                <div key={module.id} className="rounded-xl border border-slate-200 bg-white p-3">
                                    <div className="mb-1 flex items-center justify-between gap-3">
                                        <p className="text-[13px] font-semibold text-slate-900">{module.title}</p>
                                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                                            {module.owner}
                                        </span>
                                    </div>
                                    <p className="text-[12px] text-slate-600">{module.summary}</p>
                                    <div className="mt-2">
                                        <Button type="button" variant="outline" size="sm" onClick={() => onSuggestionRun(module.runQuery)}>
                                            Run via {module.owner}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-slate-700">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Recent Queries
                </div>
                <div className="space-y-1.5">
                    {history.length === 0 && (
                        <p className="text-[12px] text-slate-500">No governance runs yet.</p>
                    )}
                    {history.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onSuggestionRun(item.query)}
                            className="block w-full rounded-md px-2 py-1.5 text-left text-[12px] text-slate-700 transition-colors hover:bg-slate-100"
                        >
                            <span className="font-medium">{item.query}</span>
                            <span className="ml-2 text-slate-400">{item.completedAt}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default function CommandCenterPage() {
    const useV2Shell = process.env.NEXT_PUBLIC_COMMAND_CENTER_V2 === "1"
    const [activeTool, setActiveTool] = React.useState<ToolId | null>(null)
    const [moduleMenuOpen, setModuleMenuOpen] = React.useState(false)
    const [governanceActive, setGovernanceActive] = React.useState(false)
    const [governanceStatus, setGovernanceStatus] = React.useState<GovernanceRunStatus>("idle")
    const [governanceRunningQuery, setGovernanceRunningQuery] = React.useState<string | null>(null)
    const [governanceActiveStep, setGovernanceActiveStep] = React.useState(0)
    const [governanceResult, setGovernanceResult] = React.useState<GovernanceResult | null>(null)
    const [governanceHistory, setGovernanceHistory] = React.useState<GovernanceHistoryItem[]>([])
    const intentRef = React.useRef<HTMLTextAreaElement | null>(null)
    const menuRef = React.useRef<HTMLDivElement | null>(null)

    const selectedTool = TOOLS.find((tool) => tool.id === activeTool) ?? TOOLS[0]
    const launcherMode = activeTool === null
    const isWorkspaceActive = activeTool !== null

    const startGovernanceRun = React.useCallback((query: string) => {
        setGovernanceActive(true)
        setActiveTool(null)
        setModuleMenuOpen(false)
        setGovernanceRunningQuery(query)
        setGovernanceStatus("running")
        setGovernanceActiveStep(0)
        setGovernanceResult(null)
        if (intentRef.current) {
            intentRef.current.value = ""
        }
    }, [])

    const runAgain = React.useCallback(() => {
        if (!governanceRunningQuery) return
        startGovernanceRun(governanceRunningQuery)
    }, [governanceRunningQuery, startGovernanceRun])

    const refineResult = React.useCallback(() => {
        if (!governanceRunningQuery) return
        startGovernanceRun(`${governanceRunningQuery} (refined)`) 
    }, [governanceRunningQuery, startGovernanceRun])

    // Close dropdown on outside click
    React.useEffect(() => {
        function onOutsideClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setModuleMenuOpen(false)
            }
        }
        if (moduleMenuOpen) document.addEventListener("mousedown", onOutsideClick)
        return () => document.removeEventListener("mousedown", onOutsideClick)
    }, [moduleMenuOpen])

    React.useEffect(() => {
        if (governanceStatus !== "running" || !governanceRunningQuery) return

        let cancelled = false
        const stepTimers: number[] = []
        const stepDurationMs = 650

        for (let stepIndex = 1; stepIndex < GOVERNANCE_PROGRESS_STEPS.length; stepIndex += 1) {
            const timerId = window.setTimeout(() => {
                setGovernanceActiveStep(stepIndex)
            }, stepIndex * stepDurationMs)
            stepTimers.push(timerId)
        }

        const executeGovernanceRun = async () => {
            let result: GovernanceResult

            try {
                const response = await fetch("/api/command-center/governance", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ query: governanceRunningQuery }),
                })

                if (!response.ok) {
                    throw new Error("Failed governance orchestration request")
                }

                const payload = await response.json()
                const resultPayload = payload?.result || {}
                result = {
                    title: resultPayload.title || "Governance Risk & Action Summary",
                    summary: resultPayload.summary || "Governance orchestration completed.",
                    actions: Array.isArray(resultPayload.actions) ? resultPayload.actions : [],
                    kpiFlow: resultPayload.kpiFlow,
                    actionModules: Array.isArray(resultPayload.actionModules) ? resultPayload.actionModules : [],
                }
            } catch {
                result = {
                    title: "Governance run failed",
                    summary: "Unable to complete governance orchestration. Please retry.",
                    actions: [
                        "Retry the same query.",
                        "Narrow the request scope to a single governance objective.",
                    ],
                    actionModules: [],
                }
            }

            if (cancelled) return

            const nextHistoryItem: GovernanceHistoryItem = {
                id: `${Date.now()}`,
                query: governanceRunningQuery,
                completedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                result,
            }

            setGovernanceResult(result)
            setGovernanceHistory((prev) => [nextHistoryItem, ...prev].slice(0, 8))
            setGovernanceStatus("complete")
        }

        void executeGovernanceRun()

        return () => {
            cancelled = true
            for (const timerId of stepTimers) {
                window.clearTimeout(timerId)
            }
        }
    }, [governanceStatus, governanceRunningQuery])

    const content = (
        <div className="w-full">
            <section
                className={cn(
                    "mx-auto flex w-full flex-col px-4 transition-all duration-500 motion-reduce:transition-none",
                    "max-w-6xl",
                    launcherMode ? "min-h-[72vh] justify-center" : "min-h-0 justify-start pt-6"
                )}
                aria-label="Command Center launcher"
            >
                {/* Heading — only shown in launcher mode */}
                {launcherMode && (
                    <h2 className="mb-5 text-center text-[22px] font-semibold tracking-tight text-slate-800">
                        Where should we begin today?
                    </h2>
                )}

                {/* ChatGPT-style input card */}
                <div className="w-full rounded-2xl border border-slate-200/80 bg-white">
                    {/* Textarea area */}
                    <div className="px-4 pt-3">
                        <textarea
                            ref={intentRef}
                            id="command-center-intent"
                            spellCheck={false}
                            placeholder="Ask anything — KPI synthesis, policy action, issue triage…"
                            rows={3}
                            className="w-full resize-none rounded-md border-0 bg-transparent text-[15px] leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-blue-500/60"
                        />
                    </div>

                    {/* Bottom bar: + menu left, action pills center, send right */}
                    <div className="flex items-center gap-2 px-3 pb-3 pt-1">
                        {/* + Module dropdown */}
                        <div className="relative shrink-0" ref={menuRef}>
                            <button
                                type="button"
                                onClick={() => setModuleMenuOpen((o) => !o)}
                                aria-label="Open module menu"
                                aria-expanded={moduleMenuOpen}
                                className={cn(
                                    "flex h-11 w-11 items-center justify-center rounded-full transition-colors md:h-8 md:w-8",
                                    moduleMenuOpen
                                        ? "bg-blue-100 text-blue-700"
                                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                                )}
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>

                            {moduleMenuOpen && (
                                <div className="absolute top-full left-0 mt-2 w-56 overflow-hidden rounded-2xl bg-white shadow-[0_4px_24px_rgba(15,23,42,0.08)] animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none z-50">
                                    {TOOLS.map((tool) => {
                                        const isActive = tool.id === activeTool
                                        return (
                                            <button
                                                key={tool.id}
                                                type="button"
                                                onClick={() => {
                                                    setActiveTool(tool.id)
                                                    setGovernanceActive(false)
                                                    setModuleMenuOpen(false)
                                                }}
                                                className={cn(
                                                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50",
                                                    isActive && "bg-blue-50"
                                                )}
                                            >
                                                <div className={cn(
                                                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                                                    isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"
                                                )}>
                                                    <tool.icon className="h-3.5 w-3.5" aria-hidden="true" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className={cn("text-[12px] font-semibold leading-tight", isActive ? "text-blue-700" : "text-slate-700")}>{tool.title}</p>
                                                    <p className="truncate text-[11px] text-slate-400">{tool.subtitle}</p>
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Action chips */}
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => {
                                    setGovernanceActive(true)
                                    setActiveTool(null)
                                    setModuleMenuOpen(false)
                                    setGovernanceStatus("idle")
                                    setGovernanceResult(null)
                                    if (intentRef.current) {
                                        intentRef.current.value = ""
                                    }
                                }}
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-blue-50 px-2.5 text-[11px] font-semibold text-blue-600 hover:bg-blue-100 transition-colors"
                                aria-label="Launch Governance Agent"
                            >
                                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Governance Agent
                            </button>
                            <button
                                type="button"
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-slate-100 px-2.5 text-[11px] font-medium text-slate-500 hover:bg-slate-200 transition-colors"
                                aria-label="Enable Extended Thinking"
                            >
                                <BrainCog className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Extended Thinking
                            </button>
                            <button
                                type="button"
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-slate-100 px-2.5 text-[11px] font-medium text-slate-500 hover:bg-slate-200 transition-colors"
                                aria-label="Upload file"
                            >
                                <Paperclip className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Upload File
                            </button>
                        </div>

                        {/* Send button */}
                        <button
                            type="button"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800 text-white transition-colors hover:bg-slate-700 md:h-8 md:w-8"
                            aria-label="Send"
                        >
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {governanceActive && (
                    <div className="mt-3 w-full">
                        <GovernancePanel
                            status={governanceStatus}
                            runningQuery={governanceRunningQuery}
                            activeStep={governanceActiveStep}
                            onSuggestionRun={startGovernanceRun}
                            onRunAgain={runAgain}
                            onRefine={refineResult}
                            result={governanceResult}
                            history={governanceHistory}
                        />
                    </div>
                )}

                {/* Context stat pills — shown only in launcher mode */}
                {launcherMode && (
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400">
                            <span className="font-semibold text-amber-500">07</span> Signals
                        </span>
                        <span className="text-slate-200">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400">
                            <span className="font-semibold text-rose-500">03</span> Policy Drifts
                        </span>
                        <span className="text-slate-200">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400">
                            <span className="font-semibold text-emerald-500">14m</span> SLA Window
                        </span>
                        <span className="text-slate-200">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400">
                            <span className="font-semibold text-slate-600">92%</span> Audit Ready
                        </span>
                    </div>
                )}
            </section>

            <section
                className={cn(
                    "mx-auto grid w-full max-w-6xl gap-3 transition-all duration-500 motion-reduce:transition-none px-2",
                    isWorkspaceActive ? "max-h-[4000px] translate-y-0 opacity-100 pt-3 motion-reduce:transform-none" : "pointer-events-none max-h-0 -translate-y-3 overflow-hidden opacity-0 motion-reduce:transform-none"
                )}
                aria-label="Progressive tools panel"
            >
                <ToolModulePreview tool={selectedTool} />
            </section>
        </div>
    )

    return (
        <PersonaGuard requiredRole="admin">
            {useV2Shell ? <CommandCenterV2Shell>{content}</CommandCenterV2Shell> : content}
        </PersonaGuard>
    )
}

