/**
 * TA Alignment — coverage gap board + the three insight feeds (Data Council C4, §9.1).
 *
 * The TA Alignment ("Foresight") agent's deterministic core. It turns a request
 * ledger + portfolio tiers + pipeline milestones into a RANKED unmet-need
 * worklist (via the UNI engine) plus three actionable feeds:
 *   1. Threshold-Failure  — needs the company *thinks* it covers but can't use.
 *   2. Cross-Brand Demand — separate brands requesting adjacent data → bundle.
 *   3. Predictive Foresight — pipeline milestones outrunning the sourcing runway.
 *
 * Verdict-boundary discipline (P10): FFP availability is DELEGATED to `/quality`
 * via C3's `assessFfpGap` (which calls `calculateFitScore`); the threshold gate
 * and UNI ranking are decided here, deterministically. Pure: no DB, no LLM, no
 * React. The `/quality` dependency is injected (DIP) so it's unit-testable.
 */

import {
  assessFfpGap,
  type FfpTherapeuticArea,
  type FfpUseCase,
  type FitRequest,
} from "@/lib/domain/partnerships/ffp-intake"
import {
  computeUnmetNeedIndex,
  bandUnmetNeed,
  applyFfpThreshold,
  FFP_USABILITY_THRESHOLD,
  type PortfolioTier,
  type UnmetNeedBand,
} from "@/lib/domain/partnerships/unmet-need-index"
import {
  PORTFOLIO_TIERS,
  INDICATION_MODALITIES,
  INTERNAL_COVERAGE,
  DEFAULT_SOURCING_RUNWAY_MONTHS,
  PIPELINE_MILESTONES,
  TA_REQUEST_LEDGER,
} from "@/lib/domain/partnerships/ta-coverage-seed"

/** Curated demo request ledger (re-exported from the seed module for callers/tests). */
export { TA_REQUEST_LEDGER } from "@/lib/domain/partnerships/ta-coverage-seed"

export type Urgency = "low" | "medium" | "high"

/** A single inbound data request, keyed by need + provenance (§9.1 data model). */
export interface RequestLedgerEntry {
  id: string
  ta: FfpTherapeuticArea
  brand: string
  useCase: FfpUseCase
  modality: string
  region: string
  /** ISO timestamp; demand reads a rolling 90-day window. */
  requestedAt: string
  urgency: Urgency
  requesterFn: string
}

// --- Demand scoring -------------------------------------------------------

const WINDOW_DAYS = 90
const WINDOW_MS = WINDOW_DAYS * 24 * 60 * 60 * 1000

const URGENCY_WEIGHT: Record<Urgency, number> = { low: 0.34, medium: 0.67, high: 1.0 }

/** Request volume at which the volume component saturates to 1. */
const VOLUME_SATURATION = 12
/** Distinct requester functions at which the cross-functional component saturates. */
const FN_SATURATION = 4
const DEMAND_WEIGHTS = { volume: 0.5, urgency: 0.3, crossFn: 0.2 } as const

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

/**
 * Demand Score (0–1) for a set of requests for the SAME need, over the rolling
 * 90-day window ending at `now`: a weighted blend of volume, average urgency,
 * and cross-functional breadth. Out-of-window requests are ignored.
 */
export function computeDemandScore(entries: RequestLedgerEntry[], now: Date): number {
  const nowMs = now.getTime()
  const windowed = entries.filter((e) => {
    const age = nowMs - new Date(e.requestedAt).getTime()
    return age >= 0 && age <= WINDOW_MS
  })
  if (windowed.length === 0) return 0

  const volume = Math.min(windowed.length / VOLUME_SATURATION, 1)
  const urgency =
    windowed.reduce((sum, e) => sum + URGENCY_WEIGHT[e.urgency], 0) / windowed.length
  const distinctFns = new Set(windowed.map((e) => e.requesterFn)).size
  const crossFn = Math.min(distinctFns / FN_SATURATION, 1)

  return clamp01(
    DEMAND_WEIGHTS.volume * volume +
      DEMAND_WEIGHTS.urgency * urgency +
      DEMAND_WEIGHTS.crossFn * crossFn
  )
}

// --- Coverage analysis ----------------------------------------------------

export interface CoverageGap {
  ta: FfpTherapeuticArea
  useCase: FfpUseCase
  tier: PortfolioTier
  demandScore: number
  /** Raw FFP (0–1) from `/quality`, before the threshold gate. */
  ffpRaw: number
  /** Threshold-gated availability (0 when FFP fails the 60% bar). */
  availability: number
  uni: number
  band: UnmetNeedBand
}

export interface ThresholdFailure {
  ta: FfpTherapeuticArea
  useCase: FfpUseCase
  ffpRaw: number
  message: string
}

export interface CrossBrandBundle {
  modality: string
  region: string
  brands: string[]
  requestCount: number
}

export interface ForesightAlert {
  asset: string
  indication: string
  milestone: string
  etaMonths: number
  sourcingRunwayMonths: number
  /** Internal coverage of required modalities, 0–1. */
  coverage: number
  message: string
}

export interface TaCoverageReport {
  gaps: CoverageGap[]
  thresholdFailures: ThresholdFailure[]
  crossBrand: CrossBrandBundle[]
  foresight: ForesightAlert[]
}

/** Resolves the raw FFP (0–1) for a need; defaults to `/quality` via `assessFfpGap`. */
export type FfpResolver = (ta: FfpTherapeuticArea, useCase: FfpUseCase) => number | null

const defaultFfpResolver: FfpResolver = (ta, useCase) => {
  const request: FitRequest = {
    ta,
    useCase,
    regulatoryFrameId: "internal-sop",
    rawQuery: `${ta} ${useCase}`,
    inferredUseCase: false,
  }
  const gap = assessFfpGap(request)
  return gap ? gap.score / 100 : null
}

export interface AnalyzeTaCoverageOptions {
  now?: Date
  ledger?: RequestLedgerEntry[]
  ffpResolver?: FfpResolver
}

function computeIndicationCoverage(indication: string): number {
  const required = INDICATION_MODALITIES[indication] ?? []
  if (required.length === 0) return 1
  const internal = new Set(INTERNAL_COVERAGE[indication] ?? [])
  const covered = required.filter((m) => internal.has(m)).length
  return covered / required.length
}

/**
 * Builds the ranked coverage board and the three insight feeds. The ranking is
 * computed in code (UNI); the model only gathers the inputs.
 */
export function analyzeTaCoverage(opts: AnalyzeTaCoverageOptions = {}): TaCoverageReport {
  const now = opts.now ?? new Date()
  const ledger = opts.ledger ?? TA_REQUEST_LEDGER
  const ffpResolver = opts.ffpResolver ?? defaultFfpResolver

  // Group requests by (ta, useCase) need.
  const groups = new Map<string, RequestLedgerEntry[]>()
  for (const entry of ledger) {
    const key = `${entry.ta}:${entry.useCase}`
    const list = groups.get(key) ?? []
    list.push(entry)
    groups.set(key, list)
  }

  const gaps: CoverageGap[] = []
  const thresholdFailures: ThresholdFailure[] = []

  for (const [, entries] of groups) {
    const { ta, useCase } = entries[0]
    const ffpRaw = ffpResolver(ta, useCase)
    if (ffpRaw === null) continue // no internal measurement — handled by other agents
    const tier = PORTFOLIO_TIERS[ta]
    const demandScore = computeDemandScore(entries, now)
    const availability = applyFfpThreshold(ffpRaw)
    const uni = computeUnmetNeedIndex({ demandScore, tier, ffpRaw })
    const band = bandUnmetNeed({ demandScore, ffpRaw })
    gaps.push({ ta, useCase, tier, demandScore, ffpRaw, availability, uni, band })

    if (availability === 0) {
      const pct = Math.round(FFP_USABILITY_THRESHOLD * 100)
      thresholdFailures.push({
        ta,
        useCase,
        ffpRaw,
        message: `${ta} ${useCase}: internal FFP ${Math.round(ffpRaw * 100)}% fails the ${pct}% usability bar — availability treated as 0; secure a compliant source centrally before duplicate buys.`,
      })
    }
  }

  gaps.sort((a, b) => b.uni - a.uni)

  // Cross-brand aggregation: group by normalized (modality, region); ≥2 brands → bundle.
  const bundleMap = new Map<string, { brands: Set<string>; count: number }>()
  for (const entry of ledger) {
    const key = `${entry.modality.toLowerCase()}|${entry.region.toLowerCase()}`
    const agg = bundleMap.get(key) ?? { brands: new Set<string>(), count: 0 }
    agg.brands.add(entry.brand)
    agg.count += 1
    bundleMap.set(key, agg)
  }
  const crossBrand: CrossBrandBundle[] = []
  for (const [key, agg] of bundleMap) {
    if (agg.brands.size < 2) continue
    const [modality, region] = key.split("|")
    crossBrand.push({
      modality,
      region,
      brands: [...agg.brands],
      requestCount: agg.count,
    })
  }
  crossBrand.sort((a, b) => b.brands.length - a.brands.length)

  // Foresight: milestone arrives within the sourcing runway AND coverage incomplete.
  const foresight: ForesightAlert[] = []
  for (const m of PIPELINE_MILESTONES) {
    const runway = m.sourcingRunwayMonths ?? DEFAULT_SOURCING_RUNWAY_MONTHS
    const coverage = computeIndicationCoverage(m.indication)
    if (m.etaMonths <= runway && coverage < 1) {
      foresight.push({
        asset: m.asset,
        indication: m.indication,
        milestone: m.milestone,
        etaMonths: m.etaMonths,
        sourcingRunwayMonths: runway,
        coverage,
        message: `${m.asset} enters ${m.milestone} in ${m.etaMonths} months; ${m.indication} internal coverage ${Math.round(coverage * 100)}% with a ${runway}-month sourcing runway — start sourcing now.`,
      })
    }
  }
  foresight.sort((a, b) => a.etaMonths - b.etaMonths)

  return { gaps, thresholdFailures, crossBrand, foresight }
}
