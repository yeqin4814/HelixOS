/**
 * Demand Heatmap — cross-function × TA data needs view (Data Strategy Module).
 *
 * A pure read-model that maps pharma org functions (R&D, Clinical Dev, Medical
 * Affairs, Market Access, Commercial) against Therapeutic Areas to produce a
 * colour-coded 4×5 coverage matrix. Each cell carries:
 *   - coverageScore (0–1): fraction of seeded needs considered "covered"
 *   - needs[]: the curated DataNeed entries for that (TA, function) pair
 *
 * No DB, no LLM, no React — fully testable pure functions.
 */

import type { FfpTherapeuticArea } from "@/lib/domain/partnerships/ffp-intake"

// ─── Types ────────────────────────────────────────────────────────────────

export type PharmFunction =
  | "rd"
  | "clinical-development"
  | "medical-affairs"
  | "market-access"
  | "commercial"

export interface PharmFunctionDef {
  id: PharmFunction
  label: string
}

export interface DataNeed {
  ta: FfpTherapeuticArea
  pharmFunction: PharmFunction
  /** Human-readable label for the data need / use-case */
  label: string
  /** 1 = high priority, 2 = medium, 3 = low */
  priority: 1 | 2 | 3
  /** 0–1: fraction this need is currently met by known assets */
  covered: number
}

export interface DemandCell {
  ta: FfpTherapeuticArea
  pharmFunction: PharmFunction
  /** 0 = fully uncovered, 1 = fully covered */
  coverageScore: number
  needs: DataNeed[]
}

export interface DemandHeatmap {
  /** rows: TAs × columns: PharmFunctions */
  cells: DemandCell[][]
  totalNeeds: number
  criticalGapCells: number
}

// ─── Constants ────────────────────────────────────────────────────────────

export const PHARM_FUNCTIONS: PharmFunctionDef[] = [
  { id: "rd", label: "R&D" },
  { id: "clinical-development", label: "Clinical Development" },
  { id: "medical-affairs", label: "Medical Affairs" },
  { id: "market-access", label: "Market Access" },
  { id: "commercial", label: "Commercial" },
]

const THERAPEUTIC_AREAS: FfpTherapeuticArea[] = [
  "oncology",
  "immunology",
  "cardiovascular",
  "rare-disease",
]

/**
 * Curated catalog of 20+ data needs across all TAs and pharma functions.
 * Includes R&D, Clinical Dev, Medical Affairs, Market Access, and Commercial
 * analytics/insights examples (HCP segmentation, market share, etc.).
 */
export const DATA_NEEDS_SEEDS: DataNeed[] = [
  // ── R&D ─────────────────────────────────────────────────────────────────
  {
    ta: "oncology",
    pharmFunction: "rd",
    label: "Genomic biomarker enrichment cohort",
    priority: 1,
    covered: 0.4,
  },
  {
    ta: "immunology",
    pharmFunction: "rd",
    label: "Mechanism of action pathway dataset",
    priority: 2,
    covered: 0.6,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "rd",
    label: "Cardiac biomarker longitudinal panel",
    priority: 1,
    covered: 0.3,
  },
  {
    ta: "rare-disease",
    pharmFunction: "rd",
    label: "Natural history registry data",
    priority: 1,
    covered: 0.2,
  },

  // ── Clinical Development ─────────────────────────────────────────────────
  {
    ta: "oncology",
    pharmFunction: "clinical-development",
    label: "Synthetic control arm (EHR + genomic)",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "immunology",
    pharmFunction: "clinical-development",
    label: "Site selection & diversity planning data",
    priority: 2,
    covered: 0.7,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "clinical-development",
    label: "RWE safety surveillance — claims",
    priority: 1,
    covered: 0.8,
  },
  {
    ta: "rare-disease",
    pharmFunction: "clinical-development",
    label: "Patient recruitment feasibility dataset",
    priority: 1,
    covered: 0.1,
  },

  // ── Medical Affairs ──────────────────────────────────────────────────────
  {
    ta: "oncology",
    pharmFunction: "medical-affairs",
    label: "Standard of care evolution & treatment pathways",
    priority: 2,
    covered: 0.6,
  },
  {
    ta: "immunology",
    pharmFunction: "medical-affairs",
    label: "Patient journey mapping — biologic naive/switcher",
    priority: 2,
    covered: 0.5,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "medical-affairs",
    label: "KOL publication & conference landscape",
    priority: 3,
    covered: 0.9,
  },
  {
    ta: "rare-disease",
    pharmFunction: "medical-affairs",
    label: "Unmet medical need evidence synthesis",
    priority: 1,
    covered: 0.3,
  },

  // ── Market Access ────────────────────────────────────────────────────────
  {
    ta: "oncology",
    pharmFunction: "market-access",
    label: "Budget impact model — payer claims data",
    priority: 1,
    covered: 0.4,
  },
  {
    ta: "immunology",
    pharmFunction: "market-access",
    label: "Formulary positioning & prior authorization data",
    priority: 1,
    covered: 0.3,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "market-access",
    label: "Comparative effectiveness evidence (HEOR)",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "rare-disease",
    pharmFunction: "market-access",
    label: "Payer coverage & reimbursement analytics",
    priority: 1,
    covered: 0.2,
  },

  // ── Commercial ───────────────────────────────────────────────────────────
  {
    ta: "oncology",
    pharmFunction: "commercial",
    label: "HCP segmentation & targeting (oncologist prescribing)",
    priority: 1,
    covered: 0.4,
  },
  {
    ta: "immunology",
    pharmFunction: "commercial",
    label: "Market share & brand switch analysis",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "commercial",
    label: "Persistency & adherence analytics",
    priority: 2,
    covered: 0.6,
  },
  {
    ta: "rare-disease",
    pharmFunction: "commercial",
    label: "Promotional response & promotional mix modeling",
    priority: 2,
    covered: 0.3,
  },
]

// ─── Core function ────────────────────────────────────────────────────────

/**
 * Builds the 4×5 demand heatmap from DATA_NEEDS_SEEDS.
 * Pure — no DB, no LLM. Can accept custom seeds for testing.
 */
export function buildDemandHeatmap(seeds: DataNeed[] = DATA_NEEDS_SEEDS): DemandHeatmap {
  const fnIds = PHARM_FUNCTIONS.map((f) => f.id)

  const cells: DemandCell[][] = THERAPEUTIC_AREAS.map((ta) =>
    fnIds.map((fn): DemandCell => {
      const needs = seeds.filter(
        (n) => n.ta === ta && n.pharmFunction === fn
      )
      const coverageScore =
        needs.length === 0
          ? 0
          : needs.reduce((sum, n) => sum + n.covered, 0) / needs.length
      return { ta, pharmFunction: fn, coverageScore, needs }
    })
  )

  const allNeeds = seeds.length
  // A cell is a "critical gap" when average coverage < 0.35
  const criticalGapCells = cells
    .flat()
    .filter((c) => c.coverageScore < 0.35 && c.needs.length > 0).length

  return { cells, totalNeeds: allNeeds, criticalGapCells }
}
