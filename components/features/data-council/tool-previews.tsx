"use client"

import React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import type { VendorData } from "@/components/features/management/partnership/types"
import {
    buildDemandHeatmap,
    PHARM_FUNCTIONS,
    type DemandCell,
    type PharmFunction,
} from "@/lib/domain/partnerships/demand-heatmap"
import { FUNNEL_STAGES } from "@/components/features/management/partnership/mock-data"
import { PartnershipSummaryCards } from "@/components/features/management/partnership/components/partnership-summary-cards"
import { PartnershipLeaderboard } from "@/components/features/management/partnership/components/partnership-leaderboard"
import { PartnershipAdvisoryPanel } from "@/components/features/management/partnership/components/partnership-advisory-panel"
import { PartnershipFunnel } from "@/components/features/management/partnership/components/partnership-funnel"
import { PartnershipValueMetrics } from "@/components/features/management/partnership/components/partnership-value-metrics"
import { useDataCouncilStore } from "@/lib/stores/data-council-store"
import { initiatePartnershipAction } from "@/lib/actions/partnership-actions"
import {
  clarifyFitRequest,
  assessFfpGap,
  type FitRequest,
} from "@/lib/domain/partnerships/ffp-intake"
import { rankRoiLedger, ROI_LEDGER } from "@/lib/domain/partnerships/roi-ledger"
import { FFP_USABILITY_THRESHOLD } from "@/lib/domain/partnerships/unmet-need-index"
import type { UnmetNeedBand } from "@/lib/domain/partnerships/unmet-need-index"
import {
    buildDataStrategyBoard,
    filterStrategyBoard,
    recommendStrategyDisposition,
    type StrategyNeed,
} from "@/lib/domain/partnerships/data-strategy"
import { strategyNeedKey } from "@/lib/domain/partnerships/data-strategy-bindings"
import type { PortfolioToolId } from "@/lib/agents/data-council/portfolio-sub-agents"
import {
        clearStrategyDispositionAction,
        getDataStrategyBoardAction,
        recordStrategyDispositionAction,
} from "@/lib/actions/data-strategy-actions"
import {
        clearAuditDecisionAction,
        getAuditQueueAction,
        recordAuditDecisionAction,
} from "@/lib/actions/portfolio-audit-actions"
import { getCoverageBoardAction } from "@/lib/actions/ta-coverage-actions"
import {
        AUDIT_DECISION_ACTIONS,
        auditDecisionLabel,
} from "@/lib/domain/partnerships/audit-decision"
import { recommendAuditDecision } from "@/lib/domain/partnerships/audit-queue"
import {
        STRATEGY_DISPOSITION_ACTIONS,
        strategyDispositionLabel,
} from "@/lib/domain/partnerships/strategy-disposition"
import { StrategyTool } from "@/components/features/data-council/strategy-tool"

/**
 * Data Council tool previews (Alliance family).
 *
 * Extracted from `app/data-strategy/page.tsx` so the launcher route stays a pure
 * launcher shell (SRP). These are the store-bound partnership-dashboard
 * composition units surfaced behind `?tool=`; they share the Zustand selection
 * store so navigating between tools preserves vendor/pipeline state.
 */

/**
 * Launcher tool ids: the alliance-family surfaces plus the portfolio sub-agent
 * ids (sourced from the registry, so adding a sub-agent extends this union
 * automatically and `TOOL_PREVIEWS` below must add a matching preview).
 */
export type AllianceToolId =
    | "board"
    | "funnel"
    | "value"
    | "advisory"
    | PortfolioToolId

type PartnershipActionType = "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT"

/**
 * Shared AI-action handler hook. Keeps the existing synchronous
 * `initiatePartnershipAction` server action for the in-dashboard advisory
 * buttons (the launcher's streaming path is separate). REMEDIATE applies a
 * deterministic re-band via the store (verdict boundary: status derived from
 * the bumped score, never hard-set).
 */
export function usePartnershipAction() {
    const applyRemediation = useDataCouncilStore((s) => s.applyRemediation)
    return React.useCallback(
        async (
            type: PartnershipActionType,
            _label: string,
            vId: string,
            vName: string
        ) => {
            try {
                await initiatePartnershipAction(vId, vName, type)
                if (type === "REMEDIATE") applyRemediation(vId)
            } catch {
                // Best-effort: advisory buttons are non-blocking in the demo.
            }
        },
        [applyRemediation]
    )
}

export function useSelectedVendor(): VendorData {
    const vendors = useDataCouncilStore((s) => s.vendors)
    const selectedVendorId = useDataCouncilStore((s) => s.selectedVendorId)
    return React.useMemo(
        () => vendors.find((v) => v.id === selectedVendorId) ?? vendors[0],
        [vendors, selectedVendorId]
    )
}

function BoardPreview() {
    const vendors = useDataCouncilStore((s) => s.vendors)
    const pipelineVendorIds = useDataCouncilStore((s) => s.pipelineVendorIds)
    const setSelectedVendorId = useDataCouncilStore((s) => s.setSelectedVendorId)
    const addToPipeline = useDataCouncilStore((s) => s.addToPipeline)
    const selectedVendor = useSelectedVendor()
    const onAIAction = usePartnershipAction()
    const atRiskCount = vendors.filter((v) => v.status === "At-Risk").length

    return (
        <div className="space-y-8">
            <PartnershipSummaryCards
                vendors={vendors}
                pipelineCount={pipelineVendorIds.size}
                atRiskCount={atRiskCount}
            />
            <div className="grid grid-cols-12 gap-8 items-start">
                <PartnershipLeaderboard
                    vendors={vendors}
                    selectedVendor={selectedVendor}
                    pipelineVendorIds={pipelineVendorIds}
                    onSelect={(v) => setSelectedVendorId(v.id)}
                    onAddToPipeline={(id, e) => {
                        e.stopPropagation()
                        addToPipeline(id)
                    }}
                />
                <PartnershipAdvisoryPanel
                    selectedVendor={selectedVendor}
                    onAIAction={onAIAction}
                />
            </div>
        </div>
    )
}

function FunnelPreview() {
    const vendors = useDataCouncilStore((s) => s.vendors)
    const pipelineVendorIds = useDataCouncilStore((s) => s.pipelineVendorIds)
    const selectedFunnelVendorId = useDataCouncilStore((s) => s.selectedFunnelVendorId)
    const setSelectedFunnelVendorId = useDataCouncilStore((s) => s.setSelectedFunnelVendorId)
    const removeFromPipeline = useDataCouncilStore((s) => s.removeFromPipeline)
    const onAIAction = usePartnershipAction()

    return (
        <PartnershipFunnel
            vendors={vendors}
            stages={FUNNEL_STAGES}
            pipelineVendorIds={pipelineVendorIds}
            selectedFunnelVendorId={selectedFunnelVendorId}
            onSelectFunnelVendor={(v) => setSelectedFunnelVendorId(v?.id ?? null)}
            onRemoveFromPipeline={(id, e) => {
                e.stopPropagation()
                removeFromPipeline(id)
            }}
            onAIAction={onAIAction}
        />
    )
}

function ValuePreview() {
    const vendors = useDataCouncilStore((s) => s.vendors)
    const onAIAction = usePartnershipAction()
    return <PartnershipValueMetrics vendors={vendors} onAIAction={onAIAction} />
}

function AdvisoryPreview() {
    const selectedVendor = useSelectedVendor()
    const onAIAction = usePartnershipAction()
    return (
        <div className="max-w-md">
            <PartnershipAdvisoryPanel selectedVendor={selectedVendor} onAIAction={onAIAction} />
        </div>
    )
}

const usd = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

function PortfolioPreview() {
    const [board, setBoard] = React.useState<Awaited<ReturnType<typeof getAuditQueueAction>> | null>(null)
    const [error, setError] = React.useState<string | null>(null)
    const [pendingRequestId, setPendingRequestId] = React.useState<string | null>(null)
    const [selectedRequestId, setSelectedRequestId] = React.useState<string | null>(null)

    React.useEffect(() => {
        let mounted = true
        ;(async () => {
            try {
                setError(null)
                const next = await getAuditQueueAction()
                if (!mounted) return
                setBoard(next)
                setSelectedRequestId((current) => current ?? next.items[0]?.request.id ?? null)
            } catch (e) {
                if (!mounted) return
                setError(e instanceof Error ? e.message : "Failed to load audit queue")
            }
        })()
        return () => {
            mounted = false
        }
    }, [])

    const selected = React.useMemo(() => {
        if (!board || board.items.length === 0) return null
        return board.items.find((item) => item.request.id === selectedRequestId) ?? board.items[0]
    }, [board, selectedRequestId])

    const onRecord = React.useCallback(async (requestId: string, action: string) => {
        setPendingRequestId(requestId)
        try {
            const next = await recordAuditDecisionAction({ requestId, action })
            setBoard(next)
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to record decision")
        } finally {
            setPendingRequestId(null)
        }
    }, [])

    const onReopen = React.useCallback(async (requestId: string) => {
        setPendingRequestId(requestId)
        try {
            const next = await clearAuditDecisionAction(requestId)
            setBoard(next)
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to reopen request")
        } finally {
            setPendingRequestId(null)
        }
    }, [])

    if (error) {
        return (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-6 text-sm text-rose-700 dark:text-rose-300">
                {error}
            </div>
        )
    }

    if (!board) {
        return (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground" aria-busy="true">
                Loading audit queue...
            </div>
        )
    }

    if (board.items.length === 0 || !selected) {
        return (
            <div className="rounded-xl border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
                No pending data requests in the audit queue.
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-foreground">{board.kpis.totalRequests}</p>
                    <p className="text-xs text-muted-foreground">Requests</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                        {board.kpis.interceptCount}
                    </p>
                    <p className="text-xs text-muted-foreground">Intercepts</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                        {usd(board.kpis.avoidableSpend)}
                    </p>
                    <p className="text-xs text-muted-foreground">Avoidable spend</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-foreground">{board.kpis.decidedCount}</p>
                    <p className="text-xs text-muted-foreground">Decided</p>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-start">
                <div className="space-y-2">
                    {board.items.map((item) => {
                        const active = item.request.id === selected.request.id
                        return (
                            <button
                                key={item.request.id}
                                type="button"
                                onClick={() => setSelectedRequestId(item.request.id)}
                                className={cn(
                                    "flex w-full items-center justify-between gap-3 rounded-lg border bg-card p-3 text-left",
                                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    active ? "border-foreground/40" : "border-border"
                                )}
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-foreground">{item.request.label}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {item.audit.decision === "intercept" ? "Intercept" : "Proceed"} · quoted {usd(item.request.estimatedCost)}
                                    </p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="text-sm font-semibold tabular-nums text-foreground">
                                        {item.audit.decision === "intercept" ? usd(item.audit.estimatedSavings) : "—"}
                                    </p>
                                    <p className="text-xs text-muted-foreground">savings</p>
                                </div>
                            </button>
                        )
                    })}
                </div>

                <div className="space-y-4 rounded-xl border border-border bg-card p-5">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Portfolio Auditor</p>
                        <h3 className="mt-1 text-base font-semibold text-foreground">{selected.request.label}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {selected.request.requestedBy ?? "Unknown requester"} · quoted {usd(selected.request.estimatedCost)}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/40 p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Recommended</p>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                            {auditDecisionLabel(recommendAuditDecision(selected))}
                        </p>
                    </div>

                    {selected.decision ? (
                        <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">Decision</p>
                            <p className="text-sm font-semibold text-foreground">
                                {auditDecisionLabel(selected.decision.action)}
                            </p>
                            <button
                                type="button"
                                onClick={() => onReopen(selected.request.id)}
                                disabled={pendingRequestId !== null}
                                className="rounded-md border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Reopen
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">Record a decision</p>
                            {AUDIT_DECISION_ACTIONS.map((action) => (
                                <button
                                    key={action.id}
                                    type="button"
                                    onClick={() => onRecord(selected.request.id, action.id)}
                                    disabled={pendingRequestId !== null}
                                    className="w-full rounded-md border border-border bg-card px-3 py-2 text-left text-xs font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {action.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

const VERDICT_STYLE: Record<string, string> = {
    FIT: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    CONDITIONAL: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    UNFIT: "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
}

/**
 * FFP-family preview: the fit-for-purpose gap card. The verdict + score are
 * delegated to `/quality` via the pure `assessFfpGap` (verdict boundary); the UI
 * only renders quality's result and the deterministic weak-dimension presentation.
 */
function FfpPreview() {
    const clarified = React.useMemo(
        () => clarifyFitRequest("Is our oncology data fit for a synthetic control arm?"),
        []
    )
    const gap = React.useMemo(
        () => ("needsClarification" in clarified ? null : assessFfpGap(clarified as FitRequest)),
        [clarified]
    )

    if ("needsClarification" in clarified || !gap) {
        return (
            <div className="rounded-xl border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
                Describe a therapeutic area and use case to assess fit-for-purpose.
            </div>
        )
    }

    const verdictStyle = VERDICT_STYLE[gap.verdict] ?? "border-border bg-card text-foreground"

    return (
        <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                            Fit-for-Purpose · delegated to /quality
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-foreground capitalize">
                            {gap.request.ta.replace("-", " ")} · {gap.request.useCase.replace(/-/g, " ")}
                        </h3>
                    </div>
                    <div className={`rounded-lg border px-3 py-2 text-right ${verdictStyle}`}>
                        <p className="text-xs uppercase tracking-wide opacity-80">Verdict</p>
                        <p className="text-lg font-semibold">{gap.verdict}</p>
                    </div>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl font-semibold text-foreground">{gap.score}</span>
                    <span className="text-sm text-muted-foreground">/ 100 fit score</span>
                </div>
                {gap.gateReason && (
                    <p className="mt-2 text-xs text-rose-700 dark:text-rose-300/80">{gap.gateReason}</p>
                )}
            </div>

            <div className="space-y-3">
                {gap.dimensions.map((dim) => (
                    <div key={dim.dimension} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                            <span className="capitalize text-foreground/80">
                                {dim.dimension.replace(/([A-Z])/g, " $1").toLowerCase()}
                            </span>
                            <span className={dim.weak ? "text-rose-700 dark:text-rose-300" : "text-muted-foreground"}>
                                {dim.score}
                                {dim.weak ? " · gap" : ""}
                            </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                className={`h-full rounded-full ${dim.weak ? "bg-rose-500" : "bg-emerald-500"}`}
                                style={{ width: `${dim.score}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

const UNI_BAND_STYLE: Record<string, string> = {
    "CRITICAL GAP": "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    "TEMPORAL GAP": "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    OPTIMIZE: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    WATCHLIST: "border-border bg-muted/40 text-muted-foreground",
}

function CoveragePreview() {
    const [board, setBoard] = React.useState<Awaited<ReturnType<typeof getCoverageBoardAction>> | null>(null)
    const [error, setError] = React.useState<string | null>(null)
    const [pendingKey, setPendingKey] = React.useState<string | null>(null)

    const loadBoard = React.useCallback(async () => {
        const next = await getCoverageBoardAction()
        setBoard(next)
    }, [])

    React.useEffect(() => {
        let mounted = true
        ;(async () => {
            try {
                setError(null)
                const next = await getCoverageBoardAction()
                if (!mounted) return
                setBoard(next)
            } catch (e) {
                if (!mounted) return
                setError(e instanceof Error ? e.message : "Failed to load coverage board")
            }
        })()
        return () => {
            mounted = false
        }
    }, [])

    const onRecord = React.useCallback(async (ta: string, useCase: string, action: string) => {
        const needKey = `${ta}:${useCase}`
        setPendingKey(needKey)
        try {
            await recordStrategyDispositionAction({ needKey, ta, useCase, action })
            await loadBoard()
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to record disposition")
        } finally {
            setPendingKey(null)
        }
    }, [loadBoard])

    const onReopen = React.useCallback(async (ta: string, useCase: string) => {
        const needKey = `${ta}:${useCase}`
        setPendingKey(needKey)
        try {
            await clearStrategyDispositionAction(needKey)
            await loadBoard()
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to reopen disposition")
        } finally {
            setPendingKey(null)
        }
    }, [loadBoard])

    if (error) {
        return (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-6 text-sm text-rose-700 dark:text-rose-300">
                {error}
            </div>
        )
    }

    if (!board) {
        return (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground" aria-busy="true">
                Loading coverage board...
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-foreground">{board.kpis.totalGaps}</p>
                    <p className="text-xs text-muted-foreground">Needs</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-rose-700 dark:text-rose-300">
                        {board.kpis.criticalCount}
                    </p>
                    <p className="text-xs text-muted-foreground">Critical</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                        {board.kpis.thresholdFailureCount}
                    </p>
                    <p className="text-xs text-muted-foreground">Threshold failures</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-foreground">{board.kpis.decidedCount}</p>
                    <p className="text-xs text-muted-foreground">Decided</p>
                </div>
            </div>

            <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    ranked gap board · triage inline
                </p>
                <div className="mt-3 space-y-2">
                    {board.gaps.map((gap) => {
                        const style = UNI_BAND_STYLE[gap.band] ?? "border-border bg-card text-foreground"
                        const key = `${gap.ta}:${gap.useCase}`
                        return (
                            <div
                                key={key}
                                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold capitalize text-foreground">
                                            {gap.ta.replace("-", " ")} · {gap.useCase.replace(/-/g, " ")}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {gap.tier} · FFP {Math.round(gap.ffpRaw * 100)}% · demand {Math.round(gap.demandScore * 100)}%
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3">
                                        <span className="text-sm font-semibold tabular-nums text-foreground">
                                            {gap.uni.toFixed(2)}
                                        </span>
                                        <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${style}`}>
                                            {gap.band}
                                        </span>
                                    </div>
                                </div>

                                {gap.decision ? (
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() => onReopen(gap.ta, gap.useCase)}
                                            disabled={pendingKey !== null}
                                            className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {strategyDispositionLabel(gap.decision.action)} · reopen
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {STRATEGY_DISPOSITION_ACTIONS.map((action) => (
                                            <button
                                                key={`${key}:${action.id}`}
                                                type="button"
                                                onClick={() => onRecord(gap.ta, gap.useCase, action.id)}
                                                disabled={pendingKey !== null}
                                                className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {action.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="space-y-3">
                {board.thresholdFailures.length > 0 && (
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                            Threshold-failure alert
                        </p>
                        <p className="mt-1 text-sm text-foreground/80">
                            {board.thresholdFailures.length} need(s) fail the {Math.round(FFP_USABILITY_THRESHOLD * 100)}% FFP usability bar — availability treated as 0.
                        </p>
                    </div>
                )}
                {board.crossBrand.length > 0 && (
                    <div className="rounded-lg border border-border bg-muted/40 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Cross-brand demand
                        </p>
                        <p className="mt-1 text-sm text-foreground/80">
                            {board.crossBrand[0].brands.length} brands independently request {board.crossBrand[0].modality.toUpperCase()} in {board.crossBrand[0].region.toUpperCase()} — bundle the procurement.
                        </p>
                    </div>
                )}
                {board.foresight.length > 0 && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                            Foresight
                        </p>
                        <p className="mt-1 text-sm text-foreground/80">{board.foresight[0].message}</p>
                    </div>
                )}
            </div>
        </div>
    )
}

/**
 * ROI ledger preview: value attribution per licensed dataset, ranked by ROI
 * multiple. The multiple + net value come from the pure `rankRoiLedger`.
 */
function RoiPreview() {
    const rows = React.useMemo(() => rankRoiLedger(ROI_LEDGER), [])

    return (
        <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                ROI ledger · value attribution per dataset
            </p>
            {rows.map((row) => (
                <div
                    key={row.assetFqn}
                    className="rounded-lg border border-border bg-card p-4"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                                {row.assetFqn.split(".").pop()}
                            </p>
                            <p className="text-xs text-muted-foreground">{row.vendorFqn}</p>
                        </div>
                        <div className="text-right">
                            <p
                                className={`text-lg font-semibold tabular-nums ${
                                    row.roiMultiple >= 1
                                        ? "text-emerald-700 dark:text-emerald-300"
                                        : "text-rose-700 dark:text-rose-300"
                                }`}
                            >
                                {row.roiMultiple.toFixed(1)}×
                            </p>
                            <p className="text-xs text-muted-foreground">ROI multiple</p>
                        </div>
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Value {usd(row.totalAttributedValue)}</span>
                        <span>Cost {usd(row.annualCost)}</span>
                        <span
                            className={
                                row.netValue >= 0
                                    ? "text-emerald-700 dark:text-emerald-300"
                                    : "text-rose-700 dark:text-rose-300"
                            }
                        >
                            Net {usd(row.netValue)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    )
}

/**
 * Data Strategy Cockpit — live board + persisted dispositions.
 *
 * The board is loaded from server actions against the live license ledger and
 * merged with persisted decisions. The engines still own all scoring/verdicts;
 * this surface only renders and records disposition choices.
 */
const STRATEGY_BANDS: UnmetNeedBand[] = [
    "CRITICAL GAP",
    "TEMPORAL GAP",
    "OPTIMIZE",
    "WATCHLIST",
]

const needKey = (n: StrategyNeed) => strategyNeedKey(n.ta, n.useCase)

function StrategyGauge({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-center">
            <p className="text-lg font-semibold tabular-nums text-foreground">{value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
        </div>
    )
}

function StrategyInspector({
    need,
    pending,
    onDispose,
    onReopen,
}: {
    need: StrategyNeed
    pending: boolean
    onDispose: (need: StrategyNeed, action: string) => Promise<void>
    onReopen: (need: StrategyNeed) => Promise<void>
}) {
    const bandStyle = UNI_BAND_STYLE[need.band] ?? "border-border bg-card text-foreground"
    const recommended = recommendStrategyDisposition(need)
    const match = need.audit?.match ?? null
    return (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Fused inspector
                    </p>
                    <h3 className="mt-1 text-base font-semibold capitalize text-foreground">
                        {need.ta.replace("-", " ")} · {need.useCase.replace(/-/g, " ")}
                    </h3>
                </div>
                <span className={`shrink-0 rounded-md border px-2 py-1 text-xs font-semibold ${bandStyle}`}>
                    {need.band}
                </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
                <StrategyGauge label="FFP fit" value={need.ffpRaw.toFixed(2)} />
                <StrategyGauge
                    label="Reuse overlap"
                    value={match ? `${Math.round(match.overlap * 100)}%` : "—"}
                />
                <StrategyGauge
                    label="Proj. ROI"
                    value={need.roi ? `${need.roi.roiMultiple.toFixed(1)}×` : "—"}
                />
            </div>

            {match && need.audit?.decision === "intercept" && (
                <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                            {match.license.assetFqn.split(".").pop()}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {match.license.vendorFqn} · utilization{" "}
                            {Math.round(match.license.utilization * 100)}% · covers this need
                        </p>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className="text-xs uppercase tracking-wide text-emerald-700 dark:text-emerald-300/80">
                            Avoidable
                        </p>
                        <p className="text-base font-semibold text-emerald-700 dark:text-emerald-300">
                            {usd(need.audit.estimatedSavings)}
                        </p>
                    </div>
                </div>
            )}

            <div className="rounded-lg border border-border bg-muted/40 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Recommended</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                    {strategyDispositionLabel(recommended)}
                </p>
            </div>

            {need.decision ? (
                <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Disposition</p>
                    <p className="text-sm font-semibold text-foreground">
                        {strategyDispositionLabel(need.decision.action)}
                    </p>
                    <button
                        type="button"
                        onClick={() => onReopen(need)}
                        disabled={pending}
                        className="rounded-md border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Reopen
                    </button>
                </div>
            ) : (
                <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Record a disposition</p>
                    <div className="grid grid-cols-2 gap-2">
                        {STRATEGY_DISPOSITION_ACTIONS.map((action) => (
                            <button
                                key={action.id}
                                type="button"
                                onClick={() => onDispose(need, action.id)}
                                disabled={pending}
                                className={cn(
                                    "rounded-lg border border-border bg-muted/40 px-3 py-2 text-left text-xs font-semibold text-foreground",
                                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    action.id === recommended && "border-foreground/40"
                                )}
                            >
                                {action.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function StrategyCockpitPreview() {
    const [board, setBoard] = React.useState<Awaited<ReturnType<typeof getDataStrategyBoardAction>> | null>(null)
    const [error, setError] = React.useState<string | null>(null)
    const [pendingKey, setPendingKey] = React.useState<string | null>(null)
    const [bandFilter, setBandFilter] = React.useState<UnmetNeedBand | null>(null)
    const view = React.useMemo(() => {
        if (!board) return null
        return bandFilter ? filterStrategyBoard(board, { band: bandFilter }) : board
    }, [board, bandFilter])
    const [selectedKey, setSelectedKey] = React.useState<string | null>(null)
    const selected = React.useMemo(() => {
        if (!view) return null
        return view.needs.find((n) => needKey(n) === selectedKey) ?? view.needs[0] ?? null
    }, [view, selectedKey])

    React.useEffect(() => {
        let mounted = true
        ;(async () => {
            try {
                setError(null)
                const next = await getDataStrategyBoardAction()
                if (!mounted) return
                setBoard(next)
                setSelectedKey((current) => current ?? (next.needs[0] ? needKey(next.needs[0]) : null))
            } catch (e) {
                if (!mounted) return
                setError(e instanceof Error ? e.message : "Failed to load strategy board")
            }
        })()
        return () => {
            mounted = false
        }
    }, [])

    const onDispose = React.useCallback(async (need: StrategyNeed, action: string) => {
        const key = needKey(need)
        setPendingKey(key)
        try {
            const next = await recordStrategyDispositionAction({
                needKey: key,
                ta: need.ta,
                useCase: need.useCase,
                action,
            })
            setBoard(next)
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to record disposition")
        } finally {
            setPendingKey(null)
        }
    }, [])

    const onReopen = React.useCallback(async (need: StrategyNeed) => {
        const key = needKey(need)
        setPendingKey(key)
        try {
            const next = await clearStrategyDispositionAction(key)
            setBoard(next)
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to reopen disposition")
        } finally {
            setPendingKey(null)
        }
    }, [])

    if (error) {
        return (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-6 text-sm text-rose-700 dark:text-rose-300">
                {error}
            </div>
        )
    }

    if (!board || !view) {
        return (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground" aria-busy="true">
                Loading strategy board...
            </div>
        )
    }

    if (board.needs.length === 0) {
        return (
            <div className="rounded-xl border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
                No unmet needs on the board.
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-foreground">
                        {view.kpis.totalNeeds}
                    </p>
                    <p className="text-xs text-muted-foreground">Needs</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-rose-700 dark:text-rose-300">
                        {view.kpis.criticalCount}
                    </p>
                    <p className="text-xs text-muted-foreground">Critical</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                        {usd(view.kpis.duplicateSpendRisk)}
                    </p>
                    <p className="text-xs text-muted-foreground">Dup-risk</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                        {Math.round(view.kpis.coveredShare * 100)}%
                    </p>
                    <p className="text-xs text-muted-foreground">Covered</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-2xl font-semibold tabular-nums text-foreground">
                        {view.kpis.decidedCount}
                    </p>
                    <p className="text-xs text-muted-foreground">Decided</p>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setBandFilter(null)}
                    className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        bandFilter === null
                            ? "border-foreground/30 bg-foreground/10 text-foreground"
                            : "border-border bg-card text-muted-foreground"
                    )}
                >
                    All
                </button>
                {STRATEGY_BANDS.map((band) => (
                    <button
                        key={band}
                        type="button"
                        onClick={() => setBandFilter(band)}
                        className={cn(
                            "rounded-full border px-3 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            bandFilter === band
                                ? "border-foreground/30 bg-foreground/10 text-foreground"
                                : "border-border bg-card text-muted-foreground"
                        )}
                    >
                        {band}
                    </button>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-start">
                <div className="space-y-2">
                    {view.needs.length === 0 && (
                        <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                            No needs in this band.
                        </div>
                    )}
                    {view.needs.map((need) => {
                        const key = needKey(need)
                        const active = selected ? needKey(selected) === key : false
                        const style =
                            UNI_BAND_STYLE[need.band] ?? "border-border bg-card text-foreground"
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setSelectedKey(key)}
                                className={cn(
                                    "flex w-full items-center justify-between gap-3 rounded-lg border bg-card p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    active ? "border-foreground/40" : "border-border"
                                )}
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold capitalize text-foreground">
                                        {need.ta.replace("-", " ")} · {need.useCase.replace(/-/g, " ")}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {need.tier} · FFP {Math.round(need.ffpRaw * 100)}% · demand{" "}
                                        {Math.round(need.demandScore * 100)}%
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                    <span className="text-sm font-semibold tabular-nums text-foreground">
                                        {need.uni.toFixed(2)}
                                    </span>
                                    <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${style}`}>
                                        {need.band}
                                    </span>
                                </div>
                            </button>
                        )
                    })}
                </div>

                {selected && (
                    <StrategyInspector
                        need={selected}
                        pending={pendingKey !== null}
                        onDispose={onDispose}
                        onReopen={onReopen}
                    />
                )}
            </div>
        </div>
    )
}

function cellColor(score: number, hasNeeds: boolean): string {
    if (!hasNeeds) return "bg-muted/20 text-muted-foreground/50"
    if (score < 0.35) return "bg-rose-500/20 text-rose-300"
    if (score < 0.65) return "bg-amber-500/20 text-amber-300"
    return "bg-emerald-500/20 text-emerald-300"
}

function HeatCell({
    cell,
    onClick,
    selected,
}: {
    cell: DemandCell
    onClick: () => void
    selected: boolean
}) {
    const pct = Math.round(cell.coverageScore * 100)
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "w-full rounded-lg border px-1.5 py-2 text-center text-xs font-semibold transition-all",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                    ? "border-ring ring-1 ring-ring"
                    : "border-border hover:border-muted-foreground/40",
                cellColor(cell.coverageScore, cell.needs.length > 0)
            )}
            aria-label={`${cell.ta} x ${cell.pharmFunction}: ${pct}% coverage`}
        >
            {pct}%
        </button>
    )
}

const HEATMAP_TA_LABELS: Record<string, string> = {
    oncology: "Oncology",
    immunology: "Immunology",
    cardiovascular: "Cardiovascular",
    "rare-disease": "Rare Disease",
}

type HeatmapEntryChannel = "intent" | "agent" | "tab"

const ENTRY_CHANNELS: { id: HeatmapEntryChannel; label: string; subtitle: string }[] = [
    {
        id: "intent",
        label: "Intent Prompt",
        subtitle: "Start with a typed ask and map directly to a TA x function cell.",
    },
    {
        id: "agent",
        label: "Agent Conversation",
        subtitle: "Use guided follow-ups to decide reuse vs source vs FFP escalation.",
    },
    {
        id: "tab",
        label: "Data Needs Tab",
        subtitle: "Explore in-grid and inspect needs without leaving the strategy view.",
    },
]

const PROMPT_PRESETS: Array<{
    label: string
    prompt: string
    ta: string
    pharmFunction: string
}> = [
    {
        label: "Oncology market-access risk",
        prompt: "Show oncology market-access gaps and payer evidence deficits.",
        ta: "oncology",
        pharmFunction: "market-access",
    },
    {
        label: "Rare disease commercial readiness",
        prompt: "Where are rare disease commercial data gaps before launch planning?",
        ta: "rare-disease",
        pharmFunction: "commercial",
    },
    {
        label: "Clinical recruitment feasibility",
        prompt: "Find TA cells where clinical recruitment feasibility is under-covered.",
        ta: "rare-disease",
        pharmFunction: "clinical-development",
    },
]

const HEATMAP_CHANNELS: readonly HeatmapEntryChannel[] = ["intent", "agent", "tab"] as const

function isHeatmapChannel(value: string | null): value is HeatmapEntryChannel {
    return value !== null && HEATMAP_CHANNELS.includes(value as HeatmapEntryChannel)
}

function resolveHeatmapCell(
    heatmap: ReturnType<typeof buildDemandHeatmap>,
    ta: string | null,
    pharmFunction: string | null
): DemandCell | null {
    if (!ta || !pharmFunction) return null
    return (
        heatmap.cells
            .flat()
            .find(
                (cell) =>
                    cell.ta === ta &&
                    cell.pharmFunction === (pharmFunction as PharmFunction)
            ) ?? null
    )
}

function DemandHeatmapPreview() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const heatmap = React.useMemo(() => buildDemandHeatmap(), [])
    const [entryChannel, setEntryChannel] = React.useState<HeatmapEntryChannel>(() => {
        const initialEntry = searchParams.get("entry")
        return isHeatmapChannel(initialEntry) ? initialEntry : "intent"
    })
    const [selectedCell, setSelectedCell] = React.useState<DemandCell | null>(() =>
        resolveHeatmapCell(heatmap, searchParams.get("ta"), searchParams.get("fn")) ??
            heatmap.cells
            .flat()
            .sort((a, b) => a.coverageScore - b.coverageScore)
            .find((cell) => cell.needs.length > 0) ?? null
    )
    const [activePrompt, setActivePrompt] = React.useState<string | null>(searchParams.get("seed"))

    const updateHeatmapParams = React.useCallback(
        (patch: {
            ta?: string | null
            fn?: string | null
            entry?: HeatmapEntryChannel | null
            seed?: string | null
            view?: "agent" | null
        }) => {
            const params = new URLSearchParams(searchParams.toString())
            params.set("tool", "strategy")

            const nextTa = patch.ta ?? selectedCell?.ta ?? null
            const nextFn = patch.fn ?? selectedCell?.pharmFunction ?? null
            if (nextTa && nextFn) {
                params.set("ta", nextTa)
                params.set("fn", nextFn)
            } else {
                params.delete("ta")
                params.delete("fn")
            }

            const nextEntry = patch.entry ?? entryChannel
            if (nextEntry) params.set("entry", nextEntry)
            else params.delete("entry")

            const nextSeed = patch.seed ?? activePrompt
            if (nextSeed) params.set("seed", nextSeed)
            else params.delete("seed")

            if (patch.view === "agent") params.set("view", "agent")
            if (patch.view === null) params.delete("view")

            router.replace(`${pathname}?${params.toString()}`, { scroll: false })
        },
        [router, pathname, searchParams, selectedCell, entryChannel, activePrompt]
    )

    React.useEffect(() => {
        const urlEntry = searchParams.get("entry")
        if (isHeatmapChannel(urlEntry) && urlEntry !== entryChannel) {
            setEntryChannel(urlEntry)
        }
        const urlSeed = searchParams.get("seed")
        if (urlSeed !== activePrompt) {
            setActivePrompt(urlSeed)
        }
        const urlCell = resolveHeatmapCell(heatmap, searchParams.get("ta"), searchParams.get("fn"))
        if (
            urlCell &&
            (!selectedCell ||
                selectedCell.ta !== urlCell.ta ||
                selectedCell.pharmFunction !== urlCell.pharmFunction)
        ) {
            setSelectedCell(urlCell)
        }
    }, [searchParams, heatmap, selectedCell, entryChannel, activePrompt])

    const avgCoverage = React.useMemo(() => {
        const scored = heatmap.cells.flat().filter((cell) => cell.needs.length > 0)
        if (scored.length === 0) return 0
        return Math.round(
            (scored.reduce((sum, cell) => sum + cell.coverageScore, 0) / scored.length) * 100
        )
    }, [heatmap])

    const selectByPreset = React.useCallback(
        (preset: (typeof PROMPT_PRESETS)[number]) => {
            const next =
                heatmap.cells
                    .flat()
                    .find(
                        (cell) =>
                            cell.ta === preset.ta &&
                            cell.pharmFunction === preset.pharmFunction
                    ) ?? null
            setSelectedCell(next)
            setActivePrompt(preset.prompt)
            setEntryChannel("intent")
            updateHeatmapParams({
                ta: preset.ta,
                fn: preset.pharmFunction,
                entry: "intent",
                seed: preset.prompt,
            })
        },
        [heatmap, updateHeatmapParams]
    )

    const selectedFunctionLabel =
        PHARM_FUNCTIONS.find((f) => f.id === selectedCell?.pharmFunction)?.label ?? ""

    return (
        <section className="space-y-4 rounded-xl border border-border bg-card/80 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Data Needs Heatmap
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-foreground">
                        Workflow-first demand triage
                    </h3>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg border border-border bg-background px-3 py-2 text-center">
                        <p className="text-lg font-semibold tabular-nums text-foreground">{heatmap.totalNeeds}</p>
                        <p className="text-muted-foreground">Needs</p>
                    </div>
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-center">
                        <p className="text-lg font-semibold tabular-nums text-rose-300">
                            {heatmap.criticalGapCells}
                        </p>
                        <p className="text-rose-200/80">Critical</p>
                    </div>
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-center">
                        <p className="text-lg font-semibold tabular-nums text-emerald-300">{avgCoverage}%</p>
                        <p className="text-emerald-200/80">Avg Coverage</p>
                    </div>
                </div>
            </div>

            <div className="grid gap-2 lg:grid-cols-3">
                {ENTRY_CHANNELS.map((channel) => (
                    <button
                        key={channel.id}
                        type="button"
                        onClick={() => {
                            setEntryChannel(channel.id)
                            updateHeatmapParams({ entry: channel.id })
                        }}
                        className={cn(
                            "rounded-lg border px-3 py-2 text-left transition-colors",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            entryChannel === channel.id
                                ? "border-foreground/30 bg-foreground/10"
                                : "border-border bg-background hover:border-muted-foreground/40"
                        )}
                    >
                        <p className="text-xs font-semibold text-foreground">{channel.label}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{channel.subtitle}</p>
                    </button>
                ))}
            </div>

            {entryChannel === "intent" && (
                <div className="rounded-lg border border-border bg-background p-3">
                    <p className="text-xs font-semibold text-foreground">Prompt-to-cell shortcuts</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {PROMPT_PRESETS.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => selectByPreset(preset)}
                                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:border-muted-foreground/50"
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                    {activePrompt && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            Active intent: {activePrompt}
                        </p>
                    )}
                </div>
            )}

            {entryChannel === "agent" && (
                <div className="space-y-2 rounded-lg border border-border bg-background p-3">
                    <p className="text-xs text-muted-foreground">
                        Agent flow: classify selected cell, check FFP fit, evaluate reuse overlap, then choose
                        action (reuse internal / source external / commission FFP).
                    </p>
                    {selectedCell && (
                        <>
                            <p className="text-xs text-foreground">
                                Suggested handoff prompt: Analyze {HEATMAP_TA_LABELS[selectedCell.ta] ?? selectedCell.ta} {" "}
                                {PHARM_FUNCTIONS.find((f) => f.id === selectedCell.pharmFunction)?.label} gaps and
                                recommend reuse vs source with FFP check.
                            </p>
                            <button
                                type="button"
                                onClick={() => updateHeatmapParams({ entry: "agent", view: "agent" })}
                                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:border-muted-foreground/50"
                            >
                                Open DS Agent
                            </button>
                        </>
                    )}
                </div>
            )}

            {entryChannel === "tab" && (
                <div className="rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground">
                    In-tab flow: pick a heatmap cell, inspect underlying needs, then continue in the fused
                    Data Needs board below for portfolio-level prioritization.
                </div>
            )}

            <div className="overflow-x-auto rounded-lg border border-border bg-background p-2">
                <table className="w-full border-separate border-spacing-1 text-xs">
                    <thead>
                        <tr>
                            <th className="w-28 pb-1 text-left font-normal text-muted-foreground" />
                            {PHARM_FUNCTIONS.map((fn) => (
                                <th
                                    key={fn.id}
                                    className="pb-1 text-center font-normal whitespace-nowrap text-muted-foreground"
                                >
                                    {fn.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {heatmap.cells.map((row) => (
                            <tr key={row[0]?.ta}>
                                <td className="pr-2 text-right text-xs font-medium whitespace-nowrap text-muted-foreground">
                                    {HEATMAP_TA_LABELS[row[0]?.ta ?? ""] ?? row[0]?.ta}
                                </td>
                                {row.map((cell) => (
                                    <td key={`${cell.ta}-${cell.pharmFunction}`} className="p-0">
                                        <HeatCell
                                            cell={cell}
                                            selected={
                                                selectedCell?.ta === cell.ta &&
                                                selectedCell?.pharmFunction === cell.pharmFunction
                                            }
                                            onClick={() => {
                                                setSelectedCell(cell)
                                                updateHeatmapParams({
                                                    ta: cell.ta,
                                                    fn: cell.pharmFunction,
                                                })
                                            }}
                                        />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedCell && selectedCell.needs.length > 0 && (
                <div className="space-y-3 rounded-lg border border-border bg-background p-4">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-foreground">
                            {HEATMAP_TA_LABELS[selectedCell.ta] ?? selectedCell.ta} x {selectedFunctionLabel}
                        </p>
                        <span
                            className={cn(
                                "rounded-full px-2 py-0.5 text-xs font-semibold",
                                cellColor(selectedCell.coverageScore, true)
                            )}
                        >
                            {Math.round(selectedCell.coverageScore * 100)}% coverage
                        </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                        {selectedCell.needs.map((need, i) => (
                            <div
                                key={`${need.label}-${i}`}
                                className="rounded-md border border-border bg-card px-3 py-2"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-xs font-medium text-foreground">{need.label}</p>
                                    <span className="text-[10px] font-semibold text-muted-foreground">
                                        P{need.priority}
                                    </span>
                                </div>
                                <p className="mt-1 text-[11px] text-muted-foreground">
                                    Coverage {Math.round(need.covered * 100)}%
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm border border-rose-500/30 bg-rose-500/20" />
                    Critical (&lt;35%)
                </span>
                <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm border border-amber-500/30 bg-amber-500/20" />
                    Partial (35-65%)
                </span>
                <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm border border-emerald-500/30 bg-emerald-500/20" />
                    Covered (&gt;65%)
                </span>
            </div>
        </section>
    )
}

/**
 * Record-map keeps the tool->preview dispatch open for extension (OCP): Stage C
 * adds the portfolio entry without touching existing branches.
 */
export const TOOL_PREVIEWS: Record<AllianceToolId, React.ComponentType> = {
    board: BoardPreview,
    funnel: FunnelPreview,
    value: ValuePreview,
    advisory: AdvisoryPreview,
    portfolio: PortfolioPreview,
    ffp: FfpPreview,
    coverage: CoveragePreview,
    roi: RoiPreview,
    strategy: StrategyTool,
    heatmap: DemandHeatmapPreview,
}

export function ToolModulePreview({ tool }: { tool: AllianceToolId }) {
    const Preview = TOOL_PREVIEWS[tool] ?? BoardPreview
    return <Preview />
}
