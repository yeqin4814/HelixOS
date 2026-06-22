"use client"

import React from "react"
import {
    ArrowRight,
    BrainCog,
    GitBranch,
    LayoutDashboard,
    Layers,
    Loader2,
    Paperclip,
    Plus,
    Settings2,
    Sparkles,
    Target,
    Activity,
} from "lucide-react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import { useQualityStream } from "@/lib/hooks/use-quality-stream"
import { useQualityPulse } from "@/lib/hooks/use-quality-pulse"
import { useQualityIntent } from "@/lib/hooks/use-quality-intent"
import { buildSuggestionChipLabel } from "@/lib/launcher/suggestion-label"
import { useRotatingPrompts } from "@/lib/launcher/use-rotating-prompts"
import { buildQualityPrompts } from "@/lib/launcher/prompt-builders"
import {
    QualityAgentPanel,
    type QualityTurn,
} from "@/components/features/quality/quality-agent-panel"

import { QualityKPIHeader } from "@/components/features/quality/center/QualityKPIHeader"
import { AssetGovernanceTable } from "@/components/features/quality/center/AssetGovernanceTable"
import { TrustIndexHeatmap } from "@/components/features/quality/center/TrustIndexHeatmap"
import { QualityRemediationFeed } from "@/components/features/quality/center/QualityRemediationFeed"
import { QualitySidebar } from "@/components/features/quality/center/QualitySidebar"
import { ModelTrustPanel } from "@/components/features/quality/center/ModelTrustPanel"
import { RecentIncidents } from "@/components/features/quality/recent-incidents"

import FitAssessmentPage from "@/app/quality/fit-assessment/page"
import FitLibraryPage from "@/app/quality/fit-library/page"
import LineagePage from "@/app/quality/lineage/page"
import ContinuousMonitoringPage from "@/app/quality/monitoring/page"
import QualityManagementPage from "@/app/quality/management/page"

type ToolId =
    | "overview"
    | "fit-assessment"
    | "fit-library"
    | "lineage"
    | "monitoring"
    | "management"

const TOOLS: Array<{
    id: ToolId
    title: string
    subtitle: string
    icon: React.ComponentType<{ className?: string }>
}> = [
    {
        id: "overview",
        title: "Portfolio Scorecard",
        subtitle: "Trust index, incidents, and model safety",
        icon: LayoutDashboard,
    },
    {
        id: "fit-assessment",
        title: "Fit Assessment",
        subtitle: "Use-case fit-for-purpose evaluation",
        icon: Target,
    },
    {
        id: "fit-library",
        title: "Fit Library",
        subtitle: "Saved fit profiles and decisions",
        icon: Layers,
    },
    {
        id: "lineage",
        title: "Lineage & Traceability",
        subtitle: "Data provenance and audit trail",
        icon: GitBranch,
    },
    {
        id: "monitoring",
        title: "Quality Rules",
        subtitle: "Continuous monitoring and thresholds",
        icon: Activity,
    },
    {
        id: "management",
        title: "Config & Workflows",
        subtitle: "Remediation workflows and settings",
        icon: Settings2,
    },
]

/**
 * The portfolio scorecard — the original /quality dashboard, demoted from the
 * route default into a launcher tool preview. Lifted-and-shifted JSX so the
 * existing overview surface continues to mount unchanged.
 */
function OverviewDashboardPreview() {
    return (
        <div className="flex flex-col gap-8 animate-in fade-in duration-700 motion-reduce:animate-none tabular-nums min-w-0">
            {/* Top Level KPIs */}
            <QualityKPIHeader />

            <div className="flex flex-col xl:flex-row gap-8 min-w-0">
                {/* Main Operations Area */}
                <div className="flex-1 flex flex-col gap-8 min-w-0">
                    {/* Visual Insights Grid */}
                    <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3 min-w-0 overflow-hidden">
                        <TrustIndexHeatmap />
                        <QualityRemediationFeed />
                        <RecentIncidents />
                    </div>

                    {/* Model Trust Boundary (Unified Governance) */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold font-heading text-wrap-balance">Model Trust &amp; Safety</h2>
                            <div className="h-1px flex-1 bg-slate-100 dark:bg-slate-800" />
                        </div>
                        <ModelTrustPanel />
                    </div>

                    {/* Asset Inventory */}
                    <AssetGovernanceTable />
                </div>

                {/* Agent Sidebar */}
                <QualitySidebar />
            </div>
        </div>
    )
}

// Record-map keeps the tool→preview dispatch open for extension without a
// growing switch statement (SRP: each entry owns one mapping).
const TOOL_PREVIEWS: Record<ToolId, React.ComponentType> = {
    "overview": OverviewDashboardPreview,
    "fit-assessment": FitAssessmentPage,
    "fit-library": FitLibraryPage,
    "lineage": LineagePage,
    "monitoring": ContinuousMonitoringPage,
    "management": QualityManagementPage,
}

function ToolModulePreview({ tool }: { tool: ToolId }) {
    const Preview = TOOL_PREVIEWS[tool] ?? OverviewDashboardPreview
    return <Preview />
}

function QualityLauncher() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const [moduleMenuOpen, setModuleMenuOpen] = React.useState(false)
    const [intentValue, setIntentValue] = React.useState("")
    const [conversation, setConversation] = React.useState<QualityTurn[]>([])
    const [conversationId, setConversationId] = React.useState<string | null>(null)
    const [pendingTurn, setPendingTurn] = React.useState<{ id: string; query: string } | null>(null)
    const intentRef = React.useRef<HTMLTextAreaElement | null>(null)
    const menuRef = React.useRef<HTMLDivElement | null>(null)
    const moduleTriggerRef = React.useRef<HTMLButtonElement | null>(null)
    const conversationIdRef = React.useRef<string | null>(null)
    React.useEffect(() => {
        conversationIdRef.current = conversationId
    }, [conversationId])

    // RESTful URL-backed view state: ?tool=<id> opens a tool workspace, ?view=agent opens the Quality Agent.
    const toolParam = searchParams.get("tool")
    const activeTool: ToolId | null = TOOLS.some((t) => t.id === toolParam)
        ? (toolParam as ToolId)
        : null
    const qualityAgentActive = searchParams.get("view") === "agent"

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

    const selectedTool = activeTool ?? TOOLS[0].id
    const launcherMode = activeTool === null
    const isWorkspaceActive = activeTool !== null
    const pulse = useQualityPulse()
    const prompts = React.useMemo(() => buildQualityPrompts(), [])
    const { visiblePrompt, activePrompt } = useRotatingPrompts(prompts)
    const intentSuggestion = useQualityIntent(intentValue)
    const suggestedAction = React.useMemo(() => {
        if (!intentSuggestion) return null
        // Only surface confident suggestions.
        if (intentSuggestion.confidence < 0.6) return null
        if (intentSuggestion.tool === "agent") {
            return {
                kind: "agent" as const,
                title: "Quality Agent",
                icon: Sparkles,
            }
        }
        const tool = TOOLS.find((t) => t.id === intentSuggestion.tool)
        if (!tool) return null
        return {
            kind: "tool" as const,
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

    const startQualityRun = React.useCallback((query: string) => {
        const trimmed = query.trim()
        if (!trimmed) {
            intentRef.current?.focus()
            return
        }
        const turnId = `qturn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        const newTurn: QualityTurn = {
            id: turnId,
            query: trimmed,
            status: "running",
            activeStep: 1,
        }
        navigate({ agent: true })
        setModuleMenuOpen(false)
        setConversation((prev) => [...prev, newTurn])
        setPendingTurn({ id: turnId, query: trimmed })
        setIntentValue("")
    }, [navigate])

    const handleSendFromInput = React.useCallback(() => {
        startQualityRun(intentValue)
    }, [startQualityRun, intentValue])

    const runAgain = React.useCallback(
        (query: string) => {
            startQualityRun(query)
        },
        [startQualityRun]
    )

    const resetConversation = React.useCallback(() => {
        setConversation([])
        setConversationId(null)
        setPendingTurn(null)
    }, [])

    const streamRequest = React.useMemo(
        () =>
            pendingTurn
                ? {
                      id: pendingTurn.id,
                      query: pendingTurn.query,
                      conversationId: conversationId ?? undefined,
                  }
                : null,
        [pendingTurn, conversationId]
    )

    const updatePendingTurn = React.useCallback(
        (patch: (t: QualityTurn) => QualityTurn) => {
            if (!pendingTurn) return
            const turnId = pendingTurn.id
            setConversation((prev) => prev.map((t) => (t.id === turnId ? patch(t) : t)))
        },
        [pendingTurn]
    )

    useQualityStream(streamRequest, {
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
        onComplete: (output) => {
            updatePendingTurn((t) => ({
                ...t,
                status: "complete",
                result: output.assessment,
                activeLabel: undefined,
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

    // Close dropdown on outside click or Escape (refocusing the trigger).
    React.useEffect(() => {
        function onOutsideClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setModuleMenuOpen(false)
            }
        }
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") {
                setModuleMenuOpen(false)
                moduleTriggerRef.current?.focus()
            }
        }
        if (moduleMenuOpen) {
            document.addEventListener("mousedown", onOutsideClick)
            document.addEventListener("keydown", onKeyDown)
        }
        return () => {
            document.removeEventListener("mousedown", onOutsideClick)
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [moduleMenuOpen])

    return (
        <div className="w-full">
            <section
                className={cn(
                    "mx-auto flex w-full flex-col px-4 transition-all duration-500 motion-reduce:transition-none",
                    "max-w-6xl",
                    launcherMode ? "min-h-[60vh] justify-center" : "min-h-0 justify-start pt-2"
                )}
                aria-label="Quality Center launcher"
            >
                {launcherMode && (
                    <h2 className="mb-5 text-center text-[22px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                        What should we measure today?
                    </h2>
                )}

                {/* ChatGPT-style input card */}
                <div className="w-full rounded-2xl border border-slate-200/80 bg-white dark:border-slate-700 dark:bg-slate-900">
                    <div className="relative px-4 pt-3">
                        <label htmlFor="quality-center-intent" className="sr-only">
                            Quality Center intent — measure a dataset, assess fit-for-purpose, or plan remediation
                        </label>
                            {/* Animated ghost prompt — shown when textarea is empty */}
                            {intentValue.length === 0 && (
                            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-3 text-[15px] leading-relaxed text-slate-400 dark:text-slate-500">
                                    <span>{visiblePrompt}</span>
                                    <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-slate-400 align-top dark:bg-slate-500" />
                                </div>
                            )}
                        <textarea
                            ref={intentRef}
                            id="quality-center-intent"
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

                    {/* Bottom bar: + menu left, action chips center, send right */}
                    <div className="flex items-center gap-2 px-3 pb-3 pt-1">
                        {/* + Module dropdown */}
                        <div className="relative shrink-0" ref={menuRef}>
                            <button
                                ref={moduleTriggerRef}
                                type="button"
                                onClick={() => setModuleMenuOpen((o) => !o)}
                                aria-label="Open module menu"
                                aria-haspopup="menu"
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
                                <div role="menu" aria-label="Quality modules" className="absolute top-full left-0 mt-2 w-60 overflow-hidden rounded-2xl bg-white shadow-[0_4px_24px_rgba(15,23,42,0.08)] animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none z-50 dark:bg-slate-900 dark:border dark:border-slate-700 dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
                                    {TOOLS.map((tool) => {
                                        const isActive = tool.id === activeTool
                                        return (
                                            <button
                                                key={tool.id}
                                                type="button"
                                                role="menuitem"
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
                                className={cn(
                                    "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors",
                                    qualityAgentActive
                                        ? "bg-blue-100 text-blue-700 dark:bg-blue-500/25 dark:text-blue-200"
                                        : "bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                                )}
                                aria-label="Quality Agent"
                                aria-pressed={qualityAgentActive}
                            >
                                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Quality Agent
                            </button>
                            <button
                                type="button"
                                disabled
                                aria-disabled="true"
                                title="Coming soon"
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-slate-100 px-2.5 text-[11px] font-medium text-slate-400 cursor-not-allowed opacity-60 dark:bg-slate-800 dark:text-slate-500"
                                aria-label="Extended Thinking (coming soon)"
                            >
                                <BrainCog className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Extended Thinking
                            </button>
                            <button
                                type="button"
                                disabled
                                aria-disabled="true"
                                title="Coming soon"
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-slate-100 px-2.5 text-[11px] font-medium text-slate-400 cursor-not-allowed opacity-60 dark:bg-slate-800 dark:text-slate-500"
                                aria-label="Upload file (coming soon)"
                            >
                                <Paperclip className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Upload File
                            </button>
                            {suggestedAction && suggestedActionLabel && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (suggestedAction.kind === "agent") {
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

                {/* Quality Agent conversation surface */}
                {qualityAgentActive && (
                    <div className="mt-3 w-full">
                        <QualityAgentPanel
                            conversation={conversation}
                            onSuggestionRun={startQualityRun}
                            onRunAgain={runAgain}
                        />
                    </div>
                )}

                {/* Context stat pills — shown only in launcher mode */}
                {launcherMode && !qualityAgentActive && (
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                        <span
                            className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500"
                            title={pulse.source === "default" ? "No live pulse yet" : `Updated ${pulse.ageSeconds ?? 0}s ago`}
                        >
                            <span className="font-semibold text-emerald-500">
                                {pulse.source === "default" ? "—" : pulse.trustIndex}
                            </span>{" "}
                            Trust Index
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-rose-500">{String(pulse.openIssues).padStart(2, "0")}</span>{" "}
                            Open Issues
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-slate-600 dark:text-slate-300">{pulse.monitoredAssets}</span>{" "}
                            Monitored
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-slate-600 dark:text-slate-300">{pulse.auditReadyPct}%</span>{" "}
                            Audit Ready
                        </span>
                    </div>
                )}
            </section>

            {/* Progressive tools panel — revealed when a module is selected. Full width so dashboards are not crowded. */}
            <section
                className={cn(
                    "grid w-full gap-3 transition-all duration-500 motion-reduce:transition-none px-4 sm:px-6",
                    isWorkspaceActive
                        ? "max-h-[4000px] translate-y-0 opacity-100 pt-3 motion-reduce:transform-none"
                        : "pointer-events-none max-h-0 -translate-y-3 overflow-hidden opacity-0 motion-reduce:transform-none"
                )}
                aria-label="Progressive tools panel"
            >
                <ToolModulePreview tool={selectedTool} />
            </section>
        </div>
    )
}

export default function QualityPage() {
    return (
        <React.Suspense fallback={null}>
            <QualityLauncher />
        </React.Suspense>
    )
}
