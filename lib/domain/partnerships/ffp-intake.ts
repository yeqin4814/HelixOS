/**
 * FFP Intake — conversational fit-for-purpose intake & gap surfacing (Data Council C3).
 *
 * The "FFP Evaluator" sub-agent of the Portfolio Strategy triad. It does NOT
 * score fitness — scoring is DELEGATED to `/quality`'s `calculateFitScore` per
 * the design spec (§2, §9): Data Council never reimplements a scorer. This
 * module's net-new responsibility is the *conversational intake* that turns a
 * vague request ("I need oncology data") into a clarified, structured
 * `FitRequest`, then surfaces the real-time FFP gap from quality.
 *
 * Verdict-boundary rule (loop-engineering P10): `score` / `verdict` / `gateReason`
 * come verbatim from quality's deterministic scorer. The only thing decided
 * HERE is the *gap presentation* — which dimensions fall below the attention bar
 * — which is a pure display computation, never the fitness verdict itself.
 *
 * Pure: no DB, no LLM, no React. Fully unit-testable.
 */

import {
  calculateFitScore,
  type FitVerdict,
} from "@/lib/domain/quality/fit-score-service"
import { resolveRegulatoryProfile, type RegulatoryFrameId } from "@/lib/domain/quality/regulatory-registry"
import { toScore, type FitProfile } from "@/lib/domain/quality/kernel"

export type FfpTherapeuticArea =
  | "oncology"
  | "immunology"
  | "cardiovascular"
  | "rare-disease"

export type FfpUseCase =
  | "synthetic-control-arm"
  | "hcp-segmentation"
  | "rwe-safety"
  | "natural-history"

/** A clarified, structured fit request ready to score against an internal asset. */
export interface FitRequest {
  ta: FfpTherapeuticArea
  useCase: FfpUseCase
  regulatoryFrameId: RegulatoryFrameId
  /** The phrase the request was clarified from (for the narrative). */
  rawQuery: string
  /** True when the use case was inferred from the TA default rather than stated. */
  inferredUseCase: boolean
}

/** Returned when the query is too vague to score — the intake must ask back. */
export interface FitClarificationNeeded {
  needsClarification: true
  ta: FfpTherapeuticArea | null
  useCase: FfpUseCase | null
  prompt: string
}

export type ClarifyResult = FitRequest | FitClarificationNeeded

/** A dimension below this score is flagged as a gap driver (display only, not the verdict). */
export const DIMENSION_ATTENTION_BAR = 60

const TA_PATTERNS: Array<[RegExp, FfpTherapeuticArea]> = [
  [/\bonco|oncology|tumou?r|cancer\b/, "oncology"],
  [/\bimmuno|immunology|autoimmune\b/, "immunology"],
  [/\bcardio|cardiovascular|\bcv\b|heart\b/, "cardiovascular"],
  [/\brare[- ]?disease|orphan\b/, "rare-disease"],
]

const USE_CASE_PATTERNS: Array<[RegExp, FfpUseCase]> = [
  [/\bsynthetic control arm|\bsca\b|external control\b/, "synthetic-control-arm"],
  [/\bhcp segment|segmentation|targeting\b/, "hcp-segmentation"],
  [/\brwe safety|safety monitoring|post[- ]?market|pharmacovigilance\b/, "rwe-safety"],
  [/\bnatural history|disease journey|symptom[- ]to[- ]diagnosis\b/, "natural-history"],
]

/** The highest-value default use case per TA — what the intake assumes when unstated. */
const TA_DEFAULT_USE_CASE: Record<FfpTherapeuticArea, FfpUseCase> = {
  oncology: "synthetic-control-arm",
  immunology: "hcp-segmentation",
  cardiovascular: "rwe-safety",
  "rare-disease": "natural-history",
}

function matchFirst<T>(query: string, patterns: Array<[RegExp, T]>): T | null {
  for (const [re, value] of patterns) if (re.test(query)) return value
  return null
}

/**
 * Turns a free-form request into a structured `FitRequest`, or asks for
 * clarification. Deterministic: TA + use case are keyword-extracted; when only
 * a TA is present, the highest-value use case for that TA is inferred (the
 * single-turn "clarified intent"), flagged via `inferredUseCase`.
 */
export function clarifyFitRequest(query: string): ClarifyResult {
  const q = query.trim().toLowerCase()
  const ta = matchFirst(q, TA_PATTERNS)
  const useCase = matchFirst(q, USE_CASE_PATTERNS)

  if (!ta) {
    return {
      needsClarification: true,
      ta: null,
      useCase,
      prompt:
        "Which therapeutic area is this for (oncology, immunology, cardiovascular, or rare disease)?",
    }
  }

  if (useCase) {
    return {
      ta,
      useCase,
      regulatoryFrameId: "internal-sop",
      rawQuery: query,
      inferredUseCase: false,
    }
  }

  return {
    ta,
    useCase: TA_DEFAULT_USE_CASE[ta],
    regulatoryFrameId: "internal-sop",
    rawQuery: query,
    inferredUseCase: true,
  }
}

/** A seeded internal fit measurement for a (TA, use case) pair. */
interface FfpFixture {
  cdeCoverage: number
  longitudinalCoverage: number
  granularityMatch: number
  bias: number
  /** Tier-1 intrinsic index; null when not yet measured. */
  intrinsicIndex: number | null
  satisfiedRequirementIds?: string[]
}

/**
 * Curated internal fit measurements backing the demo (the §9.1 worked examples).
 * Keyed `${ta}:${useCase}`. These are the dataset-side inputs; quality computes
 * the verdict from them.
 */
const FFP_FIXTURES: Record<string, FfpFixture> = {
  // Oncology SCA — fails on poor longitudinal follow-up (~35%).
  "oncology:synthetic-control-arm": {
    cdeCoverage: 70,
    longitudinalCoverage: 15,
    granularityMatch: 30,
    bias: 25,
    intrinsicIndex: 72,
  },
  // Immunology HCP segmentation — data lag drags it under the bar (~55%).
  "immunology:hcp-segmentation": {
    cdeCoverage: 65,
    longitudinalCoverage: 40,
    granularityMatch: 60,
    bias: 55,
    intrinsicIndex: 74,
  },
  // Cardiovascular RWE safety — strong internal asset that passes (~75%).
  "cardiovascular:rwe-safety": {
    cdeCoverage: 80,
    longitudinalCoverage: 78,
    granularityMatch: 72,
    bias: 70,
    intrinsicIndex: 80,
  },
  // Rare disease natural history — near-total data void (~10%).
  "rare-disease:natural-history": {
    cdeCoverage: 10,
    longitudinalCoverage: 10,
    granularityMatch: 10,
    bias: 10,
    intrinsicIndex: null,
  },
}

export type FfpDimensionName =
  | "cdeCoverage"
  | "longitudinalCoverage"
  | "granularityMatch"
  | "bias"

export interface FfpDimensionGap {
  dimension: FfpDimensionName
  score: number
  /** Below `DIMENSION_ATTENTION_BAR` — a gap driver (display only). */
  weak: boolean
}

export interface FfpGapResult {
  request: FitRequest
  /** From quality's scorer (0–100) — the verdict boundary. */
  score: number
  /** From quality's scorer — never decided here. */
  verdict: FitVerdict
  /** Present only when quality's deterministic gate forced the verdict. */
  gateReason?: string
  dimensions: FfpDimensionGap[]
  /** Weak dimensions, weakest first — the deterministic gap presentation. */
  weakest: FfpDimensionName[]
}

/**
 * Surfaces the real-time FFP gap for a clarified request by delegating the
 * verdict to `/quality`. Returns null when no internal measurement exists for
 * the (TA, use case) pair — i.e. a total data void the Auditor/TA agents handle.
 */
export function assessFfpGap(request: FitRequest): FfpGapResult | null {
  const fixture = FFP_FIXTURES[`${request.ta}:${request.useCase}`]
  if (!fixture) return null

  const profile: FitProfile = {
    cdeCoverage: toScore(fixture.cdeCoverage),
    longitudinalCoverage: toScore(fixture.longitudinalCoverage),
    granularityMatch: toScore(fixture.granularityMatch),
    bias: toScore(fixture.bias),
    regulatory: resolveRegulatoryProfile(
      request.regulatoryFrameId,
      fixture.satisfiedRequirementIds ?? []
    ),
  }

  // Verdict boundary: quality decides the score/verdict, deterministically.
  const { score, verdict, gateReason } = calculateFitScore(profile, {
    intrinsicIndex: fixture.intrinsicIndex === null ? null : toScore(fixture.intrinsicIndex),
  })

  const dimensions: FfpDimensionGap[] = (
    ["cdeCoverage", "longitudinalCoverage", "granularityMatch", "bias"] as const
  ).map((dimension) => {
    const dimScore = fixture[dimension]
    return { dimension, score: dimScore, weak: dimScore < DIMENSION_ATTENTION_BAR }
  })

  const weakest = dimensions
    .filter((d) => d.weak)
    .sort((a, b) => a.score - b.score)
    .map((d) => d.dimension)

  return { request, score, verdict, gateReason, dimensions, weakest }
}
