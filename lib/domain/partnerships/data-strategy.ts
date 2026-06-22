/**
 * Data Strategy Board — demand-first fusion read-model (Data Council).
 *
 * A PURE read-model that joins the four partnership verdict engines per unmet
 * need. It adds NO new scoring — it reads each engine's output verbatim and
 * assembles a board:
 *   - TA Alignment (`analyzeTaCoverage`)  → the demand spine (ranked gaps).
 *   - Portfolio Auditor (`auditDataRequest`) → duplicate-spend interception.
 *   - ROI Ledger (`summarizeRoi`)         → value attribution.
 *
 * Verdict-boundary discipline (P10): every score/decision originates in its
 * engine; this module only carries those outputs forward (drift guard) and
 * derives portfolio KPIs by counting. No DB, no LLM, no React — fully testable.
 * `loadLicenseLedger` is async/DB-backed and is NOT imported here; licenses are
 * a required input so the read-model stays pure.
 */

import {
  analyzeTaCoverage,
  type FfpResolver,
} from "@/lib/domain/partnerships/ta-coverage"
import {
  auditDataRequest,
  type LicenseRecord,
  type PortfolioAuditResult,
} from "@/lib/domain/partnerships/portfolio-auditor"
import { summarizeRoi, type RoiSummary } from "@/lib/domain/partnerships/roi-ledger"
import {
  STRATEGY_NEED_BINDINGS,
  strategyNeedKey,
} from "@/lib/domain/partnerships/data-strategy-bindings"
import type {
  StrategyDisposition,
  StrategyDispositionAction,
} from "@/lib/domain/partnerships/strategy-disposition"
import type { FfpTherapeuticArea, FfpUseCase } from "@/lib/domain/partnerships/ffp-intake"
import type { PortfolioTier, UnmetNeedBand } from "@/lib/domain/partnerships/unmet-need-index"

/** A single fused unmet need: the TA gap plus its bound audit + ROI outputs. */
export interface StrategyNeed {
  ta: FfpTherapeuticArea
  useCase: FfpUseCase
  tier: PortfolioTier
  demandScore: number
  ffpRaw: number
  availability: number
  uni: number
  band: UnmetNeedBand
  /** Portfolio Auditor verdict for this need's bound request; null when unbound. */
  audit: PortfolioAuditResult | null
  /** ROI attribution for this need's bound dataset; null when unbound. */
  roi: RoiSummary | null
  /** Recorded human/agent disposition; null until a decision is taken. */
  decision: StrategyDisposition | null
}

/** Portfolio KPIs derived purely by counting/summing the need set. */
export interface StrategyKpis {
  totalNeeds: number
  criticalCount: number
  /** Sum of audit savings across intercepting needs (avoidable duplicate spend). */
  duplicateSpendRisk: number
  /** Share of needs whose internal asset already clears the bar (OPTIMIZE). */
  coveredShare: number
  /** Count of needs that carry a recorded disposition. */
  decidedCount: number
}

export interface DataStrategyBoard {
  kpis: StrategyKpis
  needs: StrategyNeed[]
  licenses: LicenseRecord[]
}

export interface StrategyFilters {
  ta?: FfpTherapeuticArea
  useCase?: FfpUseCase
  band?: UnmetNeedBand
}

export interface BuildDataStrategyBoardOptions {
  licenses: LicenseRecord[]
  now?: Date
  ffpResolver?: FfpResolver
  /** Recorded dispositions keyed by `${ta}:${useCase}`; merged onto each need. */
  dispositions?: Record<string, StrategyDisposition>
}

/** Derives portfolio KPIs by counting/summing — no new scoring. */
function computeKpis(needs: StrategyNeed[]): StrategyKpis {
  const totalNeeds = needs.length
  const criticalCount = needs.filter((n) => n.band === "CRITICAL GAP").length
  const duplicateSpendRisk = needs.reduce(
    (sum, n) => sum + (n.audit?.decision === "intercept" ? n.audit.estimatedSavings : 0),
    0
  )
  const optimizeCount = needs.filter((n) => n.band === "OPTIMIZE").length
  const coveredShare = totalNeeds === 0 ? 0 : optimizeCount / totalNeeds
  const decidedCount = needs.filter((n) => n.decision !== null).length
  return { totalNeeds, criticalCount, duplicateSpendRisk, coveredShare, decidedCount }
}

/**
 * Recommends the disposition action for a need from its engine outputs only —
 * a pure read of existing verdicts, no new scoring:
 *   - an available reuse interception ⇒ reuse the licensed asset;
 *   - otherwise the band drives the default course of action.
 * The UI highlights this as the suggested choice; the human/agent still decides.
 */
export function recommendStrategyDisposition(
  need: StrategyNeed
): StrategyDispositionAction {
  if (need.audit?.decision === "intercept") return "reuse-internal"
  switch (need.band) {
    case "OPTIMIZE":
      return "reuse-internal"
    case "TEMPORAL GAP":
      return "commission-ffp"
    case "WATCHLIST":
      return "defer-watch"
    case "CRITICAL GAP":
    default:
      return "source-externally"
  }
}

/**
 * Builds the demand-first Data Strategy board. The TA coverage gaps (already
 * ranked by UNI desc) are the spine; each gap is mapped to a `StrategyNeed`
 * with its engine outputs copied verbatim and its curated audit/ROI bindings
 * attached. Pure: same inputs always yield the same board.
 */
export function buildDataStrategyBoard(
  opts: BuildDataStrategyBoardOptions
): DataStrategyBoard {
  const report = analyzeTaCoverage({ now: opts.now, ffpResolver: opts.ffpResolver })

  const needs: StrategyNeed[] = report.gaps.map((gap) => {
    const binding = STRATEGY_NEED_BINDINGS[strategyNeedKey(gap.ta, gap.useCase)]
    return {
      ta: gap.ta,
      useCase: gap.useCase,
      tier: gap.tier,
      demandScore: gap.demandScore,
      ffpRaw: gap.ffpRaw,
      availability: gap.availability,
      uni: gap.uni,
      band: gap.band,
      audit: binding ? auditDataRequest(binding.request, opts.licenses) : null,
      roi: binding ? summarizeRoi(binding.roi) : null,
      decision: opts.dispositions?.[strategyNeedKey(gap.ta, gap.useCase)] ?? null,
    }
  })

  return { kpis: computeKpis(needs), needs, licenses: opts.licenses }
}

/**
 * Narrows the board's needs by a pure predicate (ta/useCase/band) and recomputes
 * the KPIs from the surviving set. Licenses are carried through unchanged.
 */
export function filterStrategyBoard(
  board: DataStrategyBoard,
  filters: StrategyFilters
): DataStrategyBoard {
  const needs = board.needs.filter(
    (n) =>
      (filters.ta === undefined || n.ta === filters.ta) &&
      (filters.useCase === undefined || n.useCase === filters.useCase) &&
      (filters.band === undefined || n.band === filters.band)
  )
  return { kpis: computeKpis(needs), needs, licenses: board.licenses }
}
