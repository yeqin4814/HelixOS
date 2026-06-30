"use client"

import React from "react"
import dynamic from "next/dynamic"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import {
    AlertTriangle,
    ArrowRight,
    BrainCircuit,
    BrainCog,
    ClipboardList,
    LayoutDashboard,
    Loader2,
    Paperclip,
    Plus,
    ShieldCheck,
    Sparkles,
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
import { GOVERNANCE_PROGRESS_LABELS } from "@/lib/agents/governance/governance-view-model"
import { useGovernanceStream } from "@/lib/hooks/use-governance-stream"
import { useCommandCenterPulse } from "@/lib/hooks/use-command-center-pulse"
import { useIntentSuggestion } from "@/lib/hooks/use-intent-suggestion"
import { buildSuggestionChipLabel } from "@/lib/launcher/suggestion-label"
import { useRotatingPrompts } from "@/lib/launcher/use-rotating-prompts"
import { buildCommandCenterPrompts } from "@/lib/launcher/prompt-builders"
import { RouteResilienceBoundary } from "@/components/layout/route-resilience-boundary"

const RiskHeatmap = dynamic(() => import("@/components/features/risk-heatmap").then(mod => mod.RiskHeatmap), {
    ssr: false,
    loading: () => (
        <div className="h-full w-full rounded-xl bg-slate-100/70 animate-pulse" aria-label="Loading risk heatmap" />
    ),
});

class CommandCenterWidgetErrorBoundary extends React.Component<
    { children: React.ReactNode; fallback: React.ReactNode },
    { hasError: boolean }
> {
    constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    componentDidCatch(error: Error) {
        console.error("[CommandCenterWidgetErrorBoundary]", error)
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback
        }

        return this.props.children
    }
}

type ToolId = "overview" | "mission-control" | "requests" | "issues" | "scorecard"

type GovernanceTurnStatus = "running" | "complete" | "error"

type GovernanceToolCall = {
    name: string
    status: "ok" | "error" | "skipped"
    detail?: string
    latencyMs?: number
}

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
    toolCalls?: GovernanceToolCall[]
}

type GovernanceTurn = {
    id: string
    query: string
    status: GovernanceTurnStatus
    activeStep: number
    activeLabel?: string
    streamingPreview?: string
    streamingToolCalls?: GovernanceToolCall[]
    completedAt?: string
    result?: GovernanceResult
    errorMessage?: string
}

type GovernanceSuggestion = {
    id: string
    title: string
    description: string
    icon: React.ComponentType<{ className?: string }>
}

type GovernanceSuggestionCategory = {
    id: string
    label: string
    shortLabel: string
    icon: React.ComponentType<{ className?: string }>
    suggestions: GovernanceSuggestion[]
}

const GOVERNANCE_SUGGESTION_CATEGORIES: GovernanceSuggestionCategory[] = [
    {
        id: "assessment",
        label: "Risk Assessment",
        shortLabel: "Risks",
        icon: BarChart3,
        suggestions: [
            {
                id: "drift-risk",
                title: "Policy Drift Risk",
                description: "Assess policy drift risk for current access approvals",
                icon: AlertTriangle,
            },
            {
                id: "detect-violations",
                title: "Detect Violations",
                description: "Detect SoD and privileged access violations",
                icon: ShieldCheck,
            },
        ],
    },
    {
        id: "compliance",
        label: "Compliance",
        shortLabel: "Compliance",
        icon: ClipboardList,
        suggestions: [
            {
                id: "compliance-summary",
                title: "Compliance Summary",
                description: "Generate compliance-ready summary for high-risk exceptions",
                icon: ClipboardList,
            },
            {
                id: "stale-access",
                title: "Stale Access Review",
                description: "Review stale access and trigger certification",
                icon: Paperclip,
            },
            {
                id: "audit-report",
                title: "Audit Report",
                description: "Generate audit-ready governance report",
                icon: BarChart3,
            },
        ],
    },
    {
        id: "automation",
        label: "Automation & Planning",
        shortLabel: "Automation",
        icon: BrainCog,
        suggestions: [
            {
                id: "prioritize-remediation",
                title: "Prioritize Remediation",
                description: "Prioritize remediation actions by impact and SLA risk",
                icon: ArrowRight,
            },
            {
                id: "forecast-gaps",
                title: "Forecast Gaps",
                description: "Forecast policy enforcement gaps and SLA risk",
                icon: BrainCircuit,
            },
            {
                id: "simulate-impact",
                title: "Simulate Impact",
                description: "Simulate policy change impact before approval",
                icon: Sparkles,
            },
        ],
    },
]

const GOVERNANCE_SUGGESTIONS = GOVERNANCE_SUGGESTION_CATEGORIES.flatMap(
    (cat) => cat.suggestions.map((s) => s.description)
)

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
                        <CommandCenterWidgetErrorBoundary
                            fallback={
                                <div className="flex h-full w-full items-center justify-center rounded-xl border border-red-200 bg-red-50/70 px-4 text-center text-xs font-semibold text-red-700">
                                    Risk heatmap unavailable. Continue using policy and value cards while this module recovers.
                                </div>
                            }
                        >
                            <RiskHeatmap />
                        </CommandCenterWidgetErrorBoundary>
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

function GovernanceTurnCard({
    turn,
    onSuggestionRun,
    onRunAgain,
    onRefine,
}: {
    turn: GovernanceTurn
    onSuggestionRun: (query: string) => void
    onRunAgain: (query: string) => void
    onRefine: (query: string) => void
}) {
    const result = turn.result

    if (turn.status === "running" || !result) {
        if (turn.status === "error") {
            return (
                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 dark:border-rose-500/30 dark:bg-rose-500/10">
                    <p className="text-[12px] font-semibold text-rose-800 dark:text-rose-300">Run failed</p>
                    <p className="mt-1 text-[12px] text-rose-700 dark:text-rose-400">
                        {turn.errorMessage ?? "Governance orchestration failed."}
                    </p>
                    <div className="mt-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => onRunAgain(turn.query)}>
                            Retry
                        </Button>
                    </div>
                </div>
            )
        }

        return (
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 dark:border-blue-500/30 dark:bg-blue-500/10">
                <p className="mb-2 text-[12px] font-medium text-blue-800 dark:text-blue-300">Working…</p>
                <ol className="space-y-1.5">
                    {GOVERNANCE_PROGRESS_LABELS.map((label, idx) => {
                        const isDone = idx < turn.activeStep
                        const isActive = idx === turn.activeStep
                        // Backend-emitted label wins when this step is currently active —
                        // future-proofs the UI against label edits in the view-model.
                        const renderLabel = isActive && turn.activeLabel ? turn.activeLabel : label
                        return (
                            <li key={label} className="flex items-center gap-2 text-[12px]">
                                <span
                                    className={cn(
                                        "inline-flex h-4 w-4 items-center justify-center rounded-full",
                                        isDone
                                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                            : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400",
                                        isActive && "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                                    )}
                                >
                                    {isActive ? <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : isDone ? "✓" : ""}
                                </span>
                                <span className={cn("text-slate-500 dark:text-slate-500", (isDone || isActive) && "text-slate-800 dark:text-slate-200")}>{renderLabel}</span>
                            </li>
                        )
                    })}
                </ol>
                {turn.streamingPreview && turn.streamingPreview.trim().length > 0 && (
                    <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-white/70 p-2 font-mono text-[11px] leading-relaxed text-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                        {turn.streamingPreview}
                    </pre>
                )}
            </div>
        )
    }

    return (
        <div className="relative overflow-hidden rounded-2xl border border-indigo-200/60 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-5 dark:border-indigo-500/30 dark:from-indigo-950/40 dark:via-slate-900 dark:to-cyan-950/40">
            <div className="pointer-events-none absolute -top-20 -right-12 h-44 w-44 rounded-full bg-indigo-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-cyan-500/15 blur-3xl" />

            <div className="relative mb-4 flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-indigo-700 dark:text-indigo-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Governance Agent</span>
                        {turn.completedAt && (
                            <span className="text-[10px] font-medium text-indigo-600/70 dark:text-indigo-300/70">· {turn.completedAt}</span>
                        )}
                    </div>
                    <h4 className="text-[16px] font-black tracking-tight text-slate-900 dark:text-slate-100">{result.title}</h4>
                    <p className="text-[13px] text-slate-700 dark:text-slate-300">{result.summary}</p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3" /> Stable
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
                        98% Confidence
                    </span>
                </div>
            </div>

            {result.actions.length > 0 && (
                <ul className="relative mt-2 space-y-1.5 text-[13px] text-slate-700 dark:text-slate-300">
                    {result.actions.map((action) => (
                        <li key={action} className="flex items-start gap-2">
                            <span className="mt-0.5 inline-block h-1.5 w-1.5 rounded-full bg-blue-500" aria-hidden="true" />
                            <span>{action}</span>
                        </li>
                    ))}
                </ul>
            )}

            <div className="relative mt-4 flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => onRunAgain(turn.query)}>
                    Run again
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => onRefine(turn.query)}>
                    Refine
                </Button>
            </div>

            {result.toolCalls && result.toolCalls.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900/80">
                    <p className="mb-2 text-[12px] font-semibold text-slate-800 dark:text-slate-200">Tool Calls</p>
                    <ul className="space-y-1.5">
                        {result.toolCalls.map((call, idx) => (
                            <li key={`${call.name}-${idx}`} className="flex items-start gap-2 text-[12px]">
                                <span
                                    className={cn(
                                        "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                                        call.status === "ok" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
                                        call.status === "error" && "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
                                        call.status === "skipped" && "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                    )}
                                >
                                    {call.status === "ok" ? "✓" : call.status === "error" ? "!" : "·"}
                                </span>
                                <div className="min-w-0">
                                    <p className="font-mono text-[11px] text-slate-800 dark:text-slate-200">{call.name}</p>
                                    {call.detail && (
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{call.detail}</p>
                                    )}
                                </div>
                                {typeof call.latencyMs === "number" && (
                                    <span className="ml-auto text-[10px] text-slate-400 tabular-nums dark:text-slate-500">{call.latencyMs}ms</span>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {result.kpiFlow && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900/80">
                    <div className="mb-2 flex items-center justify-between">
                        <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-200">KPI Capability Flow</p>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                            intent: {result.kpiFlow.intent}
                        </span>
                    </div>
                    <div className="mb-3 flex flex-wrap gap-1.5">
                        {result.kpiFlow.capabilityPath.map((step) => (
                            <span key={step} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                {step}
                            </span>
                        ))}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                        {result.kpiFlow.checks.map((check) => (
                            <div key={check.name} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                                <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">{check.name}</p>
                                <p className="mt-1 text-[15px] font-semibold text-slate-900 dark:text-slate-100">{check.value}</p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">{check.trend}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {result.actionModules && result.actionModules.length > 0 && (
                <div className="mt-4 space-y-2">
                    <p className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">Triggered Actions</p>
                    {result.actionModules.map((module) => (
                        <div key={module.id} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900/80">
                            <div className="mb-1 flex items-center justify-between gap-3">
                                <p className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">{module.title}</p>
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    {module.owner}
                                </span>
                            </div>
                            <p className="text-[12px] text-slate-600 dark:text-slate-400">{module.summary}</p>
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
    )
}

function GovernancePanel({
    conversation,
    onSuggestionRun,
    onRunAgain,
    onRefine,
}: {
    conversation: GovernanceTurn[]
    onSuggestionRun: (query: string) => void
    onRunAgain: (query: string) => void
    onRefine: (query: string) => void
}) {
    const [activeCategory, setActiveCategory] = React.useState<string>(GOVERNANCE_SUGGESTION_CATEGORIES[0]?.id || "assessment")

    if (conversation.length === 0) {
        const currentCategory = GOVERNANCE_SUGGESTION_CATEGORIES.find((cat) => cat.id === activeCategory)

        return (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-4">
                    <p className="mb-3 text-[12px] font-semibold text-slate-700 dark:text-slate-300">Suggested Actions</p>
                    {/* Tab Navigation */}
                    <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
                        {GOVERNANCE_SUGGESTION_CATEGORIES.map((cat) => {
                            const IsActive = activeCategory === cat.id
                            const CategoryIcon = cat.icon
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={cn(
                                        "flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12px] font-medium transition-colors",
                                        IsActive
                                            ? "border-blue-500 text-blue-600 dark:border-blue-400 dark:text-blue-300"
                                            : "border-transparent text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                                    )}
                                >
                                    <CategoryIcon className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">{cat.shortLabel}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Suggestions Grid */}
                {currentCategory && (
                    <div className="grid gap-2 sm:grid-cols-2">
                        {currentCategory.suggestions.map((suggestion) => {
                            const SuggestionIcon = suggestion.icon
                            return (
                                <button
                                    key={suggestion.id}
                                    type="button"
                                    onClick={() => onSuggestionRun(suggestion.description)}
                                    className="group flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left transition-all hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-blue-500 dark:hover:bg-slate-800/80"
                                    title={suggestion.description}
                                >
                                    <div className="mt-0.5 shrink-0 rounded-lg bg-slate-200 p-1.5 text-slate-600 group-hover:bg-blue-200 group-hover:text-blue-600 dark:bg-slate-700 dark:text-slate-400 dark:group-hover:bg-blue-600 dark:group-hover:text-blue-300">
                                        <SuggestionIcon className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-200">{suggestion.title}</p>
                                        <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">{suggestion.description}</p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {conversation.map((turn) => (
                <div key={turn.id} className="space-y-2">
                    <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl bg-slate-800 px-3.5 py-2 text-[13px] text-white shadow-sm dark:bg-slate-700">
                            {turn.query}
                        </div>
                    </div>
                    <GovernanceTurnCard
                        turn={turn}
                        onSuggestionRun={onSuggestionRun}
                        onRunAgain={onRunAgain}
                        onRefine={onRefine}
                    />
                </div>
            ))}
        </div>
    )
}

function CommandCenterLauncher() {
    const useV2Shell = process.env.NEXT_PUBLIC_COMMAND_CENTER_V2 === "1"
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const [moduleMenuOpen, setModuleMenuOpen] = React.useState(false)
    const [conversation, setConversation] = React.useState<GovernanceTurn[]>([])
    const [conversationId, setConversationId] = React.useState<string | null>(null)
    const [pendingTurn, setPendingTurn] = React.useState<{ id: string; query: string } | null>(null)
    const [intentValue, setIntentValue] = React.useState("")
    const conversationIdRef = React.useRef<string | null>(null)
    React.useEffect(() => {
        conversationIdRef.current = conversationId
    }, [conversationId])
    const intentRef = React.useRef<HTMLTextAreaElement | null>(null)
    const menuRef = React.useRef<HTMLDivElement | null>(null)

    // RESTful URL-backed view state: ?tool=<id> opens a tool workspace, ?view=agent opens the Governance Agent.
    const toolParam = searchParams.get("tool")
    const activeTool: ToolId | null = TOOLS.some((t) => t.id === toolParam)
        ? (toolParam as ToolId)
        : null
    const governanceActive = searchParams.get("view") === "agent"

    const navigate = React.useCallback(
        (next: { tool?: ToolId | null; agent?: boolean }) => {
            const params = new URLSearchParams(searchParams.toString())
            params.delete("tool")
            params.delete("view")
            if (next.tool) params.set("tool", next.tool)
            if (next.agent) params.set("view", "agent")
            const qs = params.toString()
            router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
        },
        [router, pathname, searchParams]
    )

    const selectedTool = TOOLS.find((tool) => tool.id === activeTool) ?? TOOLS[0]
    const launcherMode = activeTool === null
    const isWorkspaceActive = activeTool !== null
    const pulse = useCommandCenterPulse()
    const prompts = React.useMemo(() => buildCommandCenterPrompts(), [])
    const { visiblePrompt, activePrompt } = useRotatingPrompts(prompts)
    const intentSuggestion = useIntentSuggestion(intentValue)
    const suggestedAction = React.useMemo(() => {
        if (!intentSuggestion) return null
        // Only surface confident suggestions.
        if (intentSuggestion.confidence < 0.6) return null
        if (intentSuggestion.tool === 'governance') {
            return {
                kind: 'agent' as const,
                title: 'Governance Agent',
                icon: Sparkles,
            }
        }
        const tool = TOOLS.find((t) => t.id === intentSuggestion.tool)
        if (!tool) return null
        return {
            kind: 'tool' as const,
            title: tool.title,
            icon: tool.icon,
            toolId: tool.id,
        }
    }, [intentSuggestion])
    const suggestedActionLabel = React.useMemo(
        () =>
            suggestedAction
                ? buildSuggestionChipLabel(
                      suggestedAction.title,
                      intentSuggestion?.rationale,
                  )
                : null,
        [suggestedAction, intentSuggestion],
    )

    const startGovernanceRun = React.useCallback((query: string) => {
        const trimmed = query.trim()
        if (!trimmed) {
            intentRef.current?.focus()
            return
        }
        const turnId = `turn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        const newTurn: GovernanceTurn = {
            id: turnId,
            query: trimmed,
            status: "running",
            activeStep: 0,
        }
        navigate({ agent: true })
        setModuleMenuOpen(false)
        setConversation((prev) => [...prev, newTurn])
        setPendingTurn({ id: turnId, query: trimmed })
        setIntentValue("")
    }, [navigate])

    const handleSendFromInput = React.useCallback(() => {
        startGovernanceRun(intentValue)
    }, [startGovernanceRun, intentValue])

    const runAgain = React.useCallback(
        (query: string) => {
            startGovernanceRun(query)
        },
        [startGovernanceRun]
    )

    const refineResult = React.useCallback(
        (query: string) => {
            startGovernanceRun(`${query} (refined)`)
        },
        [startGovernanceRun]
    )

    const resetConversation = React.useCallback(() => {
        setConversation([])
        setConversationId(null)
        setPendingTurn(null)
    }, [])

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

    const streamRequest = React.useMemo(
        () =>
            pendingTurn
                ? {
                      id: pendingTurn.id,
                      query: pendingTurn.query,
                      conversationId: conversationId ?? undefined,
                  }
                : null,
        // Depend on the live `conversationId` state (not the ref) so that a
        // `meta` frame mid-conversation propagates into the next outbound
        // request without relying on state-update ordering. The hook's effect
        // still keys on `pending` identity, so this re-memo is a no-op while a
        // turn is in flight.
        [pendingTurn, conversationId]
    )

    const updatePendingTurn = React.useCallback(
        (patch: (t: GovernanceTurn) => GovernanceTurn) => {
            if (!pendingTurn) return
            const turnId = pendingTurn.id
            setConversation((prev) => prev.map((t) => (t.id === turnId ? patch(t) : t)))
        },
        [pendingTurn]
    )

    useGovernanceStream(streamRequest, {
        onMeta: (cid) => {
            if (cid !== conversationIdRef.current) setConversationId(cid)
        },
        onPhase: (step, label) => {
            updatePendingTurn((t) => ({
                ...t,
                activeStep: Math.max(t.activeStep, step),
                activeLabel: label,
            }))
        },
        onDelta: (piece) => {
            if (!piece) return
            updatePendingTurn((t) => ({
                ...t,
                streamingPreview: (t.streamingPreview ?? "") + piece,
            }))
        },
        onToolCall: (call) => {
            updatePendingTurn((t) => ({
                ...t,
                streamingToolCalls: [...(t.streamingToolCalls ?? []), call],
            }))
        },
        onComplete: (output) => {
            const resultPayload = output.result ?? ({} as Partial<GovernanceResult>)
            const result: GovernanceResult = {
                title: resultPayload.title || "Governance Risk & Action Summary",
                summary: resultPayload.summary || "Governance orchestration completed.",
                actions: Array.isArray(resultPayload.actions) ? resultPayload.actions : [],
                kpiFlow: resultPayload.kpiFlow,
                actionModules: Array.isArray(resultPayload.actionModules) ? resultPayload.actionModules : [],
                toolCalls: Array.isArray(resultPayload.toolCalls) ? resultPayload.toolCalls : [],
            }
            updatePendingTurn((t) => ({
                ...t,
                status: "complete",
                activeStep: GOVERNANCE_PROGRESS_LABELS.length,
                activeLabel: undefined,
                result,
                streamingPreview: undefined,
                streamingToolCalls: undefined,
                completedAt: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            }))
            setPendingTurn(null)
        },
        onError: (message) => {
            updatePendingTurn((t) => ({
                ...t,
                status: "error",
                errorMessage: message,
            }))
            setPendingTurn(null)
        },
    })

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
                    <h2 className="mb-5 text-center text-[22px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                        Where should we begin today?
                    </h2>
                )}

                {/* ChatGPT-style input card */}
                <div className="w-full rounded-2xl border border-slate-200/80 bg-white dark:border-slate-700 dark:bg-slate-900">
                    {/* Textarea area */}
                        <div className="relative px-4 pt-3">
                            {/* Animated ghost prompt — shown when textarea is empty */}
                            {intentValue.length === 0 && (
                                <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-3 text-[15px] leading-relaxed text-slate-400 dark:text-slate-500">
                                    <span>{visiblePrompt}</span>
                                    <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-slate-400 align-top dark:bg-slate-500" />
                                </div>
                            )}
                        <textarea
                            ref={intentRef}
                            id="command-center-intent"
                            spellCheck={false}
                                placeholder=""
                            rows={3}
                            value={intentValue}
                            onChange={(e) => setIntentValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault()
                                    handleSendFromInput()
                                }
                            }}
                            className="w-full resize-none rounded-md border-0 bg-transparent text-[15px] leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-blue-500/60 dark:text-slate-100 dark:placeholder:text-slate-500"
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
                                        ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                                )}
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>

                            {moduleMenuOpen && (
                                <div className="absolute top-full left-0 mt-2 w-56 overflow-hidden rounded-2xl bg-white shadow-[0_4px_24px_rgba(15,23,42,0.08)] animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none z-50 dark:bg-slate-900 dark:border dark:border-slate-700 dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
                                    {TOOLS.map((tool) => {
                                        const isActive = tool.id === activeTool
                                        return (
                                            <button
                                                key={tool.id}
                                                type="button"
                                                onClick={() => {
                                                    navigate({ tool: tool.id })
                                                    setModuleMenuOpen(false)
                                                }}
                                                className={cn(
                                                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800",
                                                    isActive && "bg-blue-50 dark:bg-blue-500/10"
                                                )}
                                            >
                                                <div className={cn(
                                                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                                                    isActive
                                                        ? "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300"
                                                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                                )}>
                                                    <tool.icon className="h-3.5 w-3.5" aria-hidden="true" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className={cn("text-[12px] font-semibold leading-tight", isActive ? "text-blue-700 dark:text-blue-300" : "text-slate-700 dark:text-slate-200")}>{tool.title}</p>
                                                    <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">{tool.subtitle}</p>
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
                                    navigate({ agent: true })
                                    setModuleMenuOpen(false)
                                    resetConversation()
                                }}
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-blue-50 px-2.5 text-[11px] font-semibold text-blue-600 hover:bg-blue-100 transition-colors dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                                aria-label="Launch Governance Agent"
                            >
                                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Governance Agent
                            </button>
                            <button
                                type="button"
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-slate-100 px-2.5 text-[11px] font-medium text-slate-500 hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                                aria-label="Enable Extended Thinking"
                            >
                                <BrainCog className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Extended Thinking
                            </button>
                            <button
                                type="button"
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-slate-100 px-2.5 text-[11px] font-medium text-slate-500 hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                                aria-label="Upload file"
                            >
                                <Paperclip className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Upload File
                            </button>
                            {suggestedAction && suggestedActionLabel && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (suggestedAction.kind === 'agent') {
                                            navigate({ agent: true })
                                        } else {
                                            navigate({ tool: suggestedAction.toolId })
                                        }
                                        setModuleMenuOpen(false)
                                    }}
                                    className="inline-flex h-7 items-center gap-1 rounded-full bg-emerald-50 px-2.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100 transition-colors dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                                    aria-label={`Open suggested action ${suggestedAction.title}`}
                                    title={intentSuggestion?.rationale ?? undefined}
                                >
                                    <suggestedAction.icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    {suggestedActionLabel}
                                </button>
                            )}
                        </div>

                        {/* Send button */}
                        <button
                            type="button"
                            onClick={handleSendFromInput}
                            disabled={pendingTurn !== null || intentValue.trim().length === 0}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800 text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 md:h-8 md:w-8 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                            aria-label="Send"
                        >
                            {pendingTurn !== null ? (
                                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                            ) : (
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                {governanceActive && (
                    <div className="mt-3 w-full">
                        <GovernancePanel
                            conversation={conversation}
                            onSuggestionRun={startGovernanceRun}
                            onRunAgain={runAgain}
                            onRefine={refineResult}
                        />
                    </div>
                )}

                {/* Context stat pills — shown only in launcher mode */}
                {launcherMode && (
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500" title={pulse.source === 'default' ? 'No live pulse yet — run scripts/loops/command-center-pulse.ts' : `Updated ${pulse.ageSeconds ?? 0}s ago`}>
                            <span className="font-semibold text-amber-500">{String(pulse.signals).padStart(2, '0')}</span> Signals
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-rose-500">{String(pulse.policyDrifts).padStart(2, '0')}</span> Policy Drifts
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-emerald-500">{pulse.slaWindowMinutes}m</span> SLA Window
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-slate-600 dark:text-slate-300">{pulse.auditReadyPct}%</span> Audit Ready
                        </span>
                    </div>
                )}
            </section>

            <section
                className={cn(
                    "grid w-full gap-3 transition-all duration-500 motion-reduce:transition-none px-4 sm:px-6",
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

export default function CommandCenterPage() {
    return (
        <RouteResilienceBoundary
            routeKey="command-center"
            routeFallbackTitle="Command Center"
            routeFallbackDescription="The Command Center shell caught a child failure and kept the launcher route available. Reload once the failing widget is resolved."
        >
            <React.Suspense fallback={null}>
                <CommandCenterLauncher />
            </React.Suspense>
        </RouteResilienceBoundary>
    )
}

