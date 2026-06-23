"use client"

import React from "react"
import {
    ArrowRight,
    BarChart3,
    BrainCog,
    Gauge,
    Grid3x3,
    LayoutDashboard,
    Loader2,
    MessageSquare,
    Network,
    Paperclip,
    PiggyBank,
    Plus,
    Stethoscope,
    Sparkles,
    Target,
    TrendingUp,
} from "lucide-react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"

import { useDataCouncilStore } from "@/lib/stores/data-council-store"
import { useDataCouncilStream } from "@/lib/hooks/use-data-council-stream"
import { useDataCouncilIntent } from "@/lib/hooks/use-data-council-intent"
import { buildSuggestionChipLabel } from "@/lib/launcher/suggestion-label"
import { useRotatingPrompts } from "@/lib/launcher/use-rotating-prompts"
import { buildDataCouncilPrompts } from "@/lib/launcher/prompt-builders"
import {
    DataCouncilAgentPanel,
    type DataCouncilTurn,
} from "@/components/features/data-council/data-council-agent-panel"
import {
    ToolModulePreview,
    type AllianceToolId,
} from "@/components/features/data-council/tool-previews"
import { routeDataCouncilFamily } from "@/lib/agents/data-council/portfolio-demo-scenarios"
import {
    PORTFOLIO_SUB_AGENTS,
    type PortfolioToolId,
} from "@/lib/agents/data-council/portfolio-sub-agents"

type ToolId = AllianceToolId

type ToolCatalogEntry = {
    id: ToolId
    title: string
    subtitle: string
    icon: React.ComponentType<{ className?: string }>
}

/**
 * Alliance-family launcher cards. These surfaces are not in the portfolio
 * sub-agent registry, so their copy lives here.
 */
const ALLIANCE_TOOLS: ToolCatalogEntry[] = [
    {
        id: "board",
        title: "Vendor Performance",
        subtitle: "Vendor leaderboard and advisory",
        icon: LayoutDashboard,
    },
    {
        id: "funnel",
        title: "Pipeline Funnel",
        subtitle: "Partnership lifecycle stages",
        icon: Network,
    },
    {
        id: "value",
        title: "Vendor Metrics",
        subtitle: "ROI and value realization",
        icon: BarChart3,
    },
    {
        id: "advisory",
        title: "Partnership Readiness",
        subtitle: "Readiness radar and AI actions",
        icon: MessageSquare,
    },
]

/**
 * Portfolio sub-agent icons (client-only; the registry is React-free). Adding a
 * sub-agent = one registry descriptor + one entry here + its preview + its
 * orchestrator method. Title/subtitle are sourced from the registry so the
 * launcher card can't drift from the router/classifier copy.
 */
const PORTFOLIO_TOOL_ICONS: Record<PortfolioToolId, React.ComponentType<{ className?: string }>> = {
    portfolio: PiggyBank,
    ffp: Stethoscope,
    coverage: Target,
    roi: TrendingUp,
    strategy: Gauge,
    heatmap: Grid3x3,
}

const PORTFOLIO_TOOLS: ToolCatalogEntry[] = PORTFOLIO_SUB_AGENTS.map((agent) => ({
    id: agent.toolId,
    title: agent.title,
    subtitle: agent.subtitle,
    icon: PORTFOLIO_TOOL_ICONS[agent.toolId],
}))

const TOOLS: ToolCatalogEntry[] = [...ALLIANCE_TOOLS, ...PORTFOLIO_TOOLS]

const TOOLS_BY_ID: Record<ToolId, ToolCatalogEntry> = Object.fromEntries(
    TOOLS.map((t) => [t.id, t])
) as Record<ToolId, ToolCatalogEntry>

/**
 * Module dropdown layout: two categories with an explicit, curated order.
 * Only the surfaces listed here appear in the menu; other valid `?tool=` ids
 * (e.g. ffp, roi) remain reachable via the LLM intent-router and direct URLs.
 * 
 * NOTE: Data Strategy consolidated into single "strategy" tool (Phase 1).
 * Legacy heatmap, portfolio, coverage remain accessible via direct URL
 * (?tool=heatmap, etc.) but not shown in menu. LLM router may use them.
 */
const MENU_CATEGORIES: { label: string; toolIds: ToolId[] }[] = [
    { label: "Data Strategy", toolIds: ["strategy"] },
    { label: "Partnership", toolIds: ["board", "funnel", "value", "advisory"] },
]

type SuggestedQuery = {
    label: string
    action: "run" | "navigate"
    query?: string
    navTarget?: { tool: ToolId; extra?: Record<string, string> }
}

const SUGGESTED_QUERIES: Partial<Record<ToolId | "default", SuggestedQuery[]>> = {
    default: [],
    coverage: [
        { label: "Oncology use cases", action: "navigate", navTarget: { tool: "coverage", extra: { ta: "oncology" } } },
        { label: "Immunology unmet needs", action: "navigate", navTarget: { tool: "coverage", extra: { ta: "immunology" } } },
        { label: "Which use cases are critical gaps?", action: "run", query: "Which therapeutic area use cases have critical data gaps and what data types are missing?" },
    ],
    funnel: [
        { label: "Which vendor is ready for partnership?", action: "run", query: "Which vendor has the highest partnership readiness score and is in the most advanced pipeline stage?" },
        { label: "Show Contract & Enablement vendors", action: "run", query: "List all vendors in Contract or Enablement stage with their readiness scores and capabilities" },
        { label: "Vendor performance board", action: "navigate", navTarget: { tool: "board" } },
    ],
    board: [
        { label: "Who is at risk?", action: "run", query: "Which vendors have At-Risk status and what remediation actions are recommended?" },
        { label: "Strategic Partner insights", action: "run", query: "Show all Strategic Partners with performance metrics and advisory insights" },
        { label: "Partnership pipeline", action: "navigate", navTarget: { tool: "funnel" } },
    ],
    strategy: [
        { label: "Show Oncology data gaps", action: "navigate", navTarget: { tool: "coverage", extra: { ta: "oncology" } } },
        { label: "Reuse vs. source analysis", action: "run", query: "For each critical data gap, should we reuse existing assets or source externally?" },
        { label: "Data gap coverage board", action: "navigate", navTarget: { tool: "coverage" } },
    ],
}

function DataCouncilLauncher() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const [moduleMenuOpen, setModuleMenuOpen] = React.useState(false)
    const [intentValue, setIntentValue] = React.useState("")
    const [conversation, setConversation] = React.useState<DataCouncilTurn[]>([])
    const [conversationId, setConversationId] = React.useState<string | null>(null)
    const [pendingTurn, setPendingTurn] = React.useState<{ id: string; query: string; conversationId: string } | null>(null)
    const intentRef = React.useRef<HTMLTextAreaElement | null>(null)
    const menuRef = React.useRef<HTMLDivElement | null>(null)
    const moduleTriggerRef = React.useRef<HTMLButtonElement | null>(null)
    const conversationIdRef = React.useRef<string | null>(null)
    React.useEffect(() => {
        conversationIdRef.current = conversationId
    }, [conversationId])

    const vendors = useDataCouncilStore((s) => s.vendors)

    // RESTful URL-backed view state: ?tool=<id> opens a tool workspace, ?view=agent opens the Data Strategy Agent.
    const toolParam = searchParams.get("tool")
    const activeTool: ToolId | null = TOOLS.some((t) => t.id === toolParam)
        ? (toolParam as ToolId)
        : null
    const agentActive = searchParams.get("view") === "agent"

    const navigate = React.useCallback(
        (next: { tool?: ToolId | null; agent?: boolean; extra?: Record<string, string> }) => {
            const params = new URLSearchParams(searchParams.toString())
            params.delete("tool")
            params.delete("view")
            params.delete("ta")
            if (next.tool) params.set("tool", next.tool)
            if (next.agent) params.set("view", "agent")
            if (next.extra) Object.entries(next.extra).forEach(([k, v]) => params.set(k, v))
            const qs = params.toString()
            router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
        },
        [router, pathname, searchParams]
    )

    const selectedTool = activeTool ?? TOOLS[0].id
    const launcherMode = activeTool === null
    const isWorkspaceActive = activeTool !== null

    // Debounced intent suggestion drives the "Try {tool}" chip (a hint, not a
    // command — the user stays in control).
    const prompts = React.useMemo(() => buildDataCouncilPrompts(), [])
    const { visiblePrompt, activePrompt } = useRotatingPrompts(prompts)
    const intentSuggestion = useDataCouncilIntent(intentValue)
    const suggestedAction = React.useMemo(() => {
        if (!intentSuggestion) return null
        if (intentSuggestion.confidence < 0.6) return null
        if (intentSuggestion.tool === "agent") {
            return {
                kind: "agent" as const,
                title: "Data Strategy Agent",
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

    // Context stat pills derived from the shared store (no separate pulse hook).
    const stats = React.useMemo(() => {
        const total = vendors.length
        const strategic = vendors.filter((v) => v.classification === "Strategic Partner").length
        const atRisk = vendors.filter((v) => v.status === "At-Risk").length
        const avgReadiness = total
            ? Math.round(vendors.reduce((sum, v) => sum + v.score, 0) / total)
            : 0
        return { total, strategic, atRisk, avgReadiness }
    }, [vendors])

    const startRun = React.useCallback(
        (query: string) => {
            const trimmed = query.trim()
            if (!trimmed) {
                intentRef.current?.focus()
                return
            }
            const turnId = `dcturn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
            // Stamp the family so the agent panel renders the run in its own
            // phase vocabulary (a portfolio run never narrates vendor signals).
            const family =
                routeDataCouncilFamily(trimmed) === "portfolio" ? "portfolio" : "alliance"
            const newTurn: DataCouncilTurn = {
                id: turnId,
                query: trimmed,
                status: "running",
                family,
                activeStep: 1,
            }
            navigate({ agent: true })
            setModuleMenuOpen(false)
            // Seed the conversation id client-side so the FIRST turn does not
            // restart the stream when the server echoes the id back in the meta
            // event. The request body carries this id; the route reuses it
            // (`conversationId ?? randomUUID`), so onMeta returns the same value
            // and the conversationId state never changes mid-stream. This keeps
            // `streamRequest` identity stable → the orchestrator runs exactly once.
            const cid = conversationIdRef.current ?? `dc-${crypto.randomUUID()}`
            if (conversationIdRef.current !== cid) {
                conversationIdRef.current = cid
                setConversationId(cid)
            }
            setConversation((prev) => [...prev, newTurn])
            setPendingTurn({ id: turnId, query: trimmed, conversationId: cid })
            setIntentValue("")
        },
        [navigate]
    )

    const handleSendFromInput = React.useCallback(() => {
        startRun(intentValue)
    }, [startRun, intentValue])

    const handleSuggestedQuery = React.useCallback(
        (q: SuggestedQuery) => {
            if (q.action === "navigate" && q.navTarget) {
                navigate({ tool: q.navTarget.tool, extra: q.navTarget.extra })
            } else if (q.action === "run" && q.query) {
                startRun(q.query)
            }
        },
        [navigate, startRun]
    )

    const currentSuggestions = React.useMemo(
        () => SUGGESTED_QUERIES[activeTool ?? "default"] ?? SUGGESTED_QUERIES.default ?? [],
        [activeTool]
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
                      conversationId: pendingTurn.conversationId,
                  }
                : null,
        [pendingTurn]
    )

    const updatePendingTurn = React.useCallback(
        (patch: (t: DataCouncilTurn) => DataCouncilTurn) => {
            if (!pendingTurn) return
            const turnId = pendingTurn.id
            setConversation((prev) => prev.map((t) => (t.id === turnId ? patch(t) : t)))
        },
        [pendingTurn]
    )

    useDataCouncilStream(streamRequest, {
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
                aria-label="Data Strategy launcher"
            >
                {launcherMode && (
                    <h1 className="mb-5 text-center text-[22px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                        What data needs should we work on today?
                    </h1>
                )}

                {/* ChatGPT-style input card */}
                <div className="w-full rounded-2xl border border-slate-200/80 bg-white dark:border-slate-700 dark:bg-slate-900">
                    <div className="relative px-4 pt-3">
                        {/* Animated ghost prompt — shown when textarea is empty */}
                        {intentValue.length === 0 && (
                            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-3 text-[15px] leading-relaxed text-slate-400 dark:text-slate-500">
                                <span>{visiblePrompt}</span>
                                <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-slate-400 align-top dark:bg-slate-500" />
                            </div>
                        )}
                        <label htmlFor="data-council-intent" className="sr-only">
                            Data Strategy intent — score a partnership, draft outreach, or scan sentiment
                        </label>
                        <textarea
                            ref={intentRef}
                            id="data-council-intent"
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
                            className="w-full resize-none rounded-md border-0 bg-transparent text-[15px] leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-amber-500/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />
                    </div>

                    {/* Context-aware suggested query chips — visible when input is empty */}
                    {!intentValue && currentSuggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 px-4 pb-1.5 pt-1">
                            {currentSuggestions.map((q) => (
                                <button
                                    key={q.label}
                                    type="button"
                                    onClick={() => handleSuggestedQuery(q)}
                                    className="inline-flex h-7 items-center rounded-full border border-slate-200 bg-slate-50 px-3 text-[11px] font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-800"
                                >
                                    {q.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Bottom bar: + menu left, action chips center, send right */}
                    <div className="flex items-center gap-2 px-3 pb-3 pt-1">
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
                                        ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                                )}
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>

                            {moduleMenuOpen && (
                                <div
                                    role="menu"
                                    aria-label="Data Strategy modules"
                                    className="absolute top-full left-0 mt-2 w-60 overflow-hidden rounded-2xl bg-white shadow-[0_4px_24px_rgba(15,23,42,0.08)] animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none z-50 dark:bg-slate-900 dark:border dark:border-slate-700 dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]"
                                >
                                    {MENU_CATEGORIES.map((category, categoryIndex) => (
                                        <div
                                            key={category.label}
                                            role="group"
                                            aria-label={category.label}
                                            className={cn(
                                                categoryIndex > 0 &&
                                                    "border-t border-slate-100 dark:border-slate-800"
                                            )}
                                        >
                                            <p className="px-3 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                                {category.label}
                                            </p>
                                            {category.toolIds.map((toolId) => {
                                                const tool = TOOLS_BY_ID[toolId]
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
                                                            isActive && "bg-amber-50 dark:bg-amber-500/10"
                                                        )}
                                                    >
                                                        <div
                                                            className={cn(
                                                                "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                                                                isActive
                                                                    ? "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300"
                                                                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                                            )}
                                                        >
                                                            <tool.icon className="h-3.5 w-3.5" aria-hidden="true" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p
                                                                className={cn(
                                                                    "text-[12px] font-semibold leading-tight",
                                                                    isActive
                                                                        ? "text-amber-700 dark:text-amber-300"
                                                                        : "text-slate-700 dark:text-slate-200"
                                                                )}
                                                            >
                                                                {tool.title}
                                                            </p>
                                                            <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                                                                {tool.subtitle}
                                                            </p>
                                                        </div>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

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
                                    agentActive
                                        ? "bg-amber-100 text-amber-700 dark:bg-amber-500/25 dark:text-amber-200"
                                        : "bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
                                )}
                                aria-label="Data Strategy Agent"
                                aria-pressed={agentActive}
                            >
                                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Data Strategy Agent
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
                                aria-label="Upload source (coming soon)"
                            >
                                <Paperclip className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Upload Source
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

                        <button
                            type="button"
                            onClick={handleSendFromInput}
                            disabled={pendingTurn !== null || intentValue.trim().length === 0}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800 text-white transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:h-8 md:w-8 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white dark:focus-visible:ring-offset-slate-900"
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

                {/* Data Strategy Agent conversation surface */}
                {agentActive && (
                    <div className="mt-3 w-full">
                        <DataCouncilAgentPanel
                            conversation={conversation}
                            onSuggestionRun={startRun}
                        />
                    </div>
                )}

                {/* Context stat pills — shown only in launcher mode */}
                {launcherMode && !agentActive && (
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-slate-600 dark:text-slate-300">{stats.total}</span>{" "}
                            Active Partners
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-amber-500">{stats.strategic}</span>{" "}
                            Strategic
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-rose-500">{String(stats.atRisk).padStart(2, "0")}</span>{" "}
                            At-Risk
                        </span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500">
                            <span className="font-semibold text-emerald-500">{stats.avgReadiness}</span>{" "}
                            Avg Readiness
                        </span>
                    </div>
                )}
            </section>

            {/* Progressive tools panel — revealed when a module is selected. */}
            <section
                className={cn(
                    "w-full transition-all duration-500 motion-reduce:transition-none px-4 sm:px-6",
                    isWorkspaceActive
                        ? "max-h-[6000px] translate-y-0 opacity-100 pt-3 motion-reduce:transform-none"
                        : "pointer-events-none max-h-0 -translate-y-3 overflow-hidden opacity-0 motion-reduce:transform-none"
                )}
                aria-label="Progressive tools panel"
            >
                <ToolModulePreview tool={selectedTool} />
            </section>
        </div>
    )
}

export default function DataCouncilPage() {
    return (
        <div className="flex-1 overflow-auto p-8">
            <React.Suspense fallback={null}>
                <DataCouncilLauncher />
            </React.Suspense>
        </div>
    )
}
