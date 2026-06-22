/**
 * TA Alignment — curated demo seed data (Data Council C4, §9.1).
 *
 * Split out of `ta-coverage.ts` (SRP) so the analysis engine stays seed-free and
 * reusable against real ledger data. These constants encode the four §9.1 worked
 * examples + the cross-brand bundle + the foresight alert. Types are imported
 * type-only from `ta-coverage.ts`, so there is no runtime import cycle.
 */

import type { RequestLedgerEntry } from "@/lib/domain/partnerships/ta-coverage"
import type { FfpTherapeuticArea } from "@/lib/domain/partnerships/ffp-intake"
import type { PortfolioTier } from "@/lib/domain/partnerships/unmet-need-index"

/** Portfolio tier per TA (v1 curated; spec keys it by asset/brand). */
export const PORTFOLIO_TIERS: Record<FfpTherapeuticArea, PortfolioTier> = {
  oncology: "T1", // pre-launch flagship
  immunology: "T1", // growth brand
  cardiovascular: "T2", // mature
  "rare-disease": "T3", // early pipeline
}

/** Required modalities per indication (the curated synonym/indication map, §9). */
export const INDICATION_MODALITIES: Record<string, string[]> = {
  immunology: ["ehr", "biomarker"],
  oncology: ["ehr", "genomic"],
}

/** Modalities actually available internally per indication (v1 curated). */
export const INTERNAL_COVERAGE: Record<string, string[]> = {
  immunology: [], // EU EMR void — the foresight alert
  oncology: ["ehr"],
}

export const DEFAULT_SOURCING_RUNWAY_MONTHS = 6

/** Upcoming pipeline milestones for the foresight feed. */
export interface PipelineMilestone {
  asset: string
  indication: string
  milestone: string
  etaMonths: number
  sourcingRunwayMonths?: number
}

export const PIPELINE_MILESTONES: PipelineMilestone[] = [
  // Brand Y enters Phase III within the sourcing runway, EU EMR coverage 0 → alert.
  { asset: "BrandY", indication: "immunology", milestone: "Phase III", etaMonths: 5 },
  // Oncology Phase II further out — present but not yet urgent.
  { asset: "AssetX", indication: "oncology", milestone: "Phase II", etaMonths: 14 },
]

function mkEntries(
  count: number,
  base: Omit<RequestLedgerEntry, "id">,
  fnRotation: string[]
): RequestLedgerEntry[] {
  return Array.from({ length: count }, (_, i) => ({
    ...base,
    id: `${base.ta}-${base.useCase}-${base.brand}-${i}`,
    requesterFn: fnRotation[i % fnRotation.length],
  }))
}

const RECENT = "2026-06-01T00:00:00Z"

/** Curated request ledger producing the four §9.1 demand levels + a cross-brand bundle. */
export const TA_REQUEST_LEDGER: RequestLedgerEntry[] = [
  // Oncology SCA — high volume, high urgency, 4 functions → demand ≈ 0.99 (one brand).
  ...mkEntries(
    11,
    {
      ta: "oncology",
      brand: "BrandX",
      useCase: "synthetic-control-arm",
      modality: "genomic",
      region: "US",
      requestedAt: RECENT,
      urgency: "high",
      requesterFn: "medical-affairs",
    },
    ["medical-affairs", "biostats", "rwe", "regulatory"]
  ),
  { id: "onco-sca-med", ta: "oncology", brand: "BrandX", useCase: "synthetic-control-arm", modality: "genomic", region: "US", requestedAt: RECENT, urgency: "medium", requesterFn: "commercial" },

  // Immunology HCP segmentation — medium demand, 3 BRANDS, EU EHR → cross-brand bundle.
  ...["BrandY1", "BrandY2", "BrandY3"].flatMap((brand) =>
    mkEntries(
      2,
      {
        ta: "immunology",
        brand,
        useCase: "hcp-segmentation",
        modality: "ehr",
        region: "EU",
        requestedAt: RECENT,
        urgency: "medium",
        requesterFn: "commercial",
      },
      ["commercial", "medical-affairs", "market-access"]
    )
  ),

  // Cardiovascular RWE safety — high demand but the asset passes FFP (OPTIMIZE).
  ...mkEntries(
    9,
    {
      ta: "cardiovascular",
      brand: "BrandZ",
      useCase: "rwe-safety",
      modality: "claims",
      region: "US",
      requestedAt: RECENT,
      urgency: "high",
      requesterFn: "pharmacovigilance",
    },
    ["pharmacovigilance", "medical-affairs", "rwe"]
  ),

  // Rare disease natural history — single low-urgency request → WATCHLIST.
  { id: "rare-nh-1", ta: "rare-disease", brand: "AssetW", useCase: "natural-history", modality: "registry", region: "US", requestedAt: RECENT, urgency: "low", requesterFn: "medical-affairs" },
]
