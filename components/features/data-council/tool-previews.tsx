"use client"

import React from "react"
import { cn } from "@/lib/utils"
import type { VendorData } from "@/components/features/management/partnership/types"
import { FUNNEL_STAGES } from "@/components/features/management/partnership/mock-data"
import { PartnershipSummaryCards } from "@/components/features/management/partnership/components/partnership-summary-cards"
import { PartnershipLeaderboard } from "@/components/features/management/partnership/components/partnership-leaderboard"
import { PartnershipAdvisoryPanel } from "@/components/features/management/partnership/components/partnership-advisory-panel"
import { PartnershipFunnel } from "@/components/features/management/partnership/components/partnership-funnel"
import { PartnershipValueMetrics } from "@/components/features/management/partnership/components/partnership-value-metrics"
import { useDataCouncilStore } from "@/lib/stores/data-council-store"
import { initiatePartnershipAction } from "@/lib/actions/partnership-actions"
import { auditDataRequest } from "@/lib/domain/partnerships/portfolio-auditor"
import { resolvePortfolioDemoScenario } from "@/lib/agents/data-council/portfolio-demo-scenarios"
import {
  clarifyFitRequest,
  assessFfpGap,
  type FitRequest,
} from "@/lib/domain/partnerships/ffp-intake"
import { analyzeTaCoverage } from "@/lib/domain/partnerships/ta-coverage"
import { rankRoiLedger, ROI_LEDGER } from "@/lib/domain/partnerships/roi-ledger"
import { FFP_USABILITY_THRESHOLD } from "@/lib/domain/partnerships/unmet-need-index"
import type { UnmetNeedBand } from "@/lib/domain/partnerships/unmet-need-index"
import {
    buildDataStrategyBoard,
    filterStrategyBoard,
    type StrategyNeed,
} from "@/lib/domain/partnerships/data-strategy"
import { strategyNeedKey } from "@/lib/domain/partnerships/data-strategy-bindings"
import type { PortfolioToolId } from "@/lib/agents/data-council/portfolio-sub-agents"

/**
 * Data Council tool previews (Alliance family).
 *
 * Extracted from `app/data-council/page.tsx` so the launcher route stays a pure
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

/**
 * Portfolio-family preview: the duplicate-spend interception card. The verdict
 * (intercept / proceed) and savings come from the deterministic
 * `auditDataRequest` domain service run against the curated demo scenario — the
 * UI only renders the result, never decides it (verdict boundary).
 */
function PortfolioPreview() {
    const scenario = React.useMemo(
        () => resolvePortfolioDemoScenario("buy a regional claims dataset for a launch"),
        []
    )
    const result = React.useMemo(
        () => (scenario ? auditDataRequest(scenario.request, scenario.licenses) : null),
        [scenario]
    )

    if (!scenario || !result) {
        return (
            <div className="rounded-xl border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
                No active data request to audit.
            </div>
        )
    }

    const intercepted = result.decision === "intercept"

    return (
        <div className="space-y-6">
            <div
                className={`rounded-xl border p-6 ${
                    intercepted
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : "border-border bg-card"
                }`}
            >
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                            Portfolio Auditor
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-foreground">
                            {intercepted ? "Duplicate spend intercepted" : "External purchase justified"}
                        </h3>
                    </div>
                    {intercepted && (
                        <div className="text-right">
                            <p className="text-xs uppercase tracking-wide text-emerald-700 dark:text-emerald-300/80">
                                Estimated savings
                            </p>
                            <p className="text-2xl font-semibold text-emerald-700 dark:text-emerald-300">
                                {usd(result.estimatedSavings)}
                            </p>
                        </div>
                    )}
                </div>

                <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Request</p>
                    <p className="mt-1 text-sm text-foreground">{scenario.request.label}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Quoted at {usd(scenario.request.estimatedCost)}
                    </p>
                </div>

                {result.match && (
                    <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-emerald-700 dark:text-emerald-300/80">
                            Reuse candidate · {Math.round(result.match.overlap * 100)}% coverage
                        </p>
                        <p className="mt-1 text-sm text-foreground">{result.match.license.assetFqn}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {result.match.license.vendorFqn} · utilization{" "}
                            {Math.round(result.match.license.utilization * 100)}%
                        </p>
                    </div>
                )}
            </div>

            <ul className="space-y-2">
                {result.findings.map((finding, i) => (
                    <li
                        key={i}
                        className="flex gap-2 text-sm text-muted-foreground"
                    >
                        <span className="text-muted-foreground/60">•</span>
                        <span>{finding}</span>
                    </li>
                ))}
            </ul>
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

/**
 * TA-coverage preview: the ranked Unmet Need Index board + the three insight
 * feeds. The ranking, bands, and feeds come from the deterministic
 * `analyzeTaCoverage` (which delegates FFP to /quality) — the UI only renders.
 */
function CoveragePreview() {
    const report = React.useMemo(() => analyzeTaCoverage(), [])

    return (
        <div className="space-y-6">
            <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Unmet Need Index · ranked gap board
                </p>
                <div className="mt-3 space-y-2">
                    {report.gaps.map((gap) => {
                        const style = UNI_BAND_STYLE[gap.band] ?? "border-border bg-card text-foreground"
                        return (
                            <div
                                key={`${gap.ta}:${gap.useCase}`}
                                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold capitalize text-foreground">
                                        {gap.ta.replace("-", " ")} · {gap.useCase.replace(/-/g, " ")}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {gap.tier} · FFP {Math.round(gap.ffpRaw * 100)}% · demand{" "}
                                        {Math.round(gap.demandScore * 100)}%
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
                        )
                    })}
                </div>
            </div>

            <div className="space-y-3">
                {report.thresholdFailures.length > 0 && (
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                            Threshold-failure alert
                        </p>
                        <p className="mt-1 text-sm text-foreground/80">
                            {report.thresholdFailures.length} need(s) fail the{" "}
                            {Math.round(FFP_USABILITY_THRESHOLD * 100)}% FFP usability bar — availability
                            treated as 0.
                        </p>
                    </div>
                )}
                {report.crossBrand.length > 0 && (
                    <div className="rounded-lg border border-border bg-muted/40 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Cross-brand demand
                        </p>
                        <p className="mt-1 text-sm text-foreground/80">
                            {report.crossBrand[0].brands.length} brands independently request{" "}
                            {report.crossBrand[0].modality.toUpperCase()} in{" "}
                            {report.crossBrand[0].region.toUpperCase()} — bundle the procurement.
                        </p>
                    </div>
                )}
                {report.foresight.length > 0 && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                            Foresight
                        </p>
                        <p className="mt-1 text-sm text-foreground/80">{report.foresight[0].message}</p>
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
 * Data Strategy Cockpit (view-only fusion surface). Renders the demand-first
 * board from the pure `buildDataStrategyBoard` read-model: a ranked register of
 * unmet needs (left) and an inspector (right) that fuses each need's FFP fit,
 * duplicate-spend reuse candidate, and ROI. Every score/verdict originates in
 * its own engine (UNI / Auditor / quality-FFP / ROI) — this surface only reads
 * and arranges them (verdict boundary). Disposition actions are a v1 seam:
 * `need.decision` is always null, so they render disabled until the agentic
 * strategy loop lands. Theme-adaptive from the start (semantic tokens only).
 */
const STRATEGY_BANDS: UnmetNeedBand[] = [
    "CRITICAL GAP",
    "TEMPORAL GAP",
    "OPTIMIZE",
    "WATCHLIST",
]

const STRATEGY_ACTIONS = [
    "Reuse internal",
    "Source externally",
    "Commission FFP",
    "Defer to watch",
    "Generate strategy brief",
] as const

const needKey = (n: StrategyNeed) => strategyNeedKey(n.ta, n.useCase)

function StrategyGauge({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-center">
            <p className="text-lg font-semibold tabular-nums text-foreground">{value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
        </div>
    )
}

function StrategyInspector({ need }: { need: StrategyNeed }) {
    const bandStyle = UNI_BAND_STYLE[need.band] ?? "border-border bg-card text-foreground"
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

            <div className="grid grid-cols-2 gap-2">
                {STRATEGY_ACTIONS.map((action, i) => (
                    <button
                        key={action}
                        type="button"
                        disabled
                        className={cn(
                            "cursor-not-allowed rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs font-semibold text-muted-foreground",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            i === STRATEGY_ACTIONS.length - 1 && "col-span-2 border-dashed"
                        )}
                    >
                        {action}
                    </button>
                ))}
            </div>

            <p className="text-xs text-muted-foreground">
                Reuse-vs-buy decided by the Auditor engine — dispositions dispatch with the
                agentic strategy loop (not yet wired).
            </p>
        </div>
    )
}

function StrategyCockpitPreview() {
    const licenses = React.useMemo(
        () => resolvePortfolioDemoScenario("buy a regional claims dataset")?.licenses ?? [],
        []
    )
    const board = React.useMemo(() => buildDataStrategyBoard({ licenses }), [licenses])
    const [bandFilter, setBandFilter] = React.useState<UnmetNeedBand | null>(null)
    const view = React.useMemo(
        () => (bandFilter ? filterStrategyBoard(board, { band: bandFilter }) : board),
        [board, bandFilter]
    )
    const [selectedKey, setSelectedKey] = React.useState<string | null>(null)
    const selected =
        view.needs.find((n) => needKey(n) === selectedKey) ?? view.needs[0] ?? null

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

                {selected && <StrategyInspector need={selected} />}
            </div>
        </div>
    )
}

/**
 * Record-map keeps the tool→preview dispatch open for extension (OCP): Stage C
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
    strategy: StrategyCockpitPreview,
}

export function ToolModulePreview({ tool }: { tool: AllianceToolId }) {
    const Preview = TOOL_PREVIEWS[tool] ?? BoardPreview
    return <Preview />
}
