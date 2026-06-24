/**
 * Demand Heatmap — cross-function × TA data needs view (Data Strategy Module).
 *
 * A pure read-model that maps pharma org functions (R&D, Clinical Dev, Medical
 * Affairs, Market Access, Commercial) against Therapeutic Areas to produce a
 * colour-coded coverage matrix. Supports drill-down to brand-level detail.
 * Each cell carries:
 *   - coverageScore (0–1): fraction of seeded needs considered "covered"
 *   - needs[]: the curated DataNeed entries for that (TA, function) pair
 *   - brands[]: product-level drill-down data with per-brand coverage
 *
 * No DB, no LLM, no React — fully testable pure functions.
 */

import type { FfpTherapeuticArea } from "@/lib/domain/partnerships/ffp-intake"

// ─── Types ────────────────────────────────────────────────────────────────

export type NovartisTherapeuticArea = 
  | "cardiovascular"
  | "immunology"
  | "neuroscience"
  | "oncology"
  | "ophthalmology"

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

export interface BrandDataNeed {
  brand: string
  pharmFunction: PharmFunction
  /** Human-readable label for the data need / use-case */
  label: string
  /** 1 = high priority, 2 = medium, 3 = low */
  priority: 1 | 2 | 3
  /** 0–1: fraction this need is currently met by known assets */
  covered: number
}

export interface BrandProfile {
  name: string
  ta: NovartisTherapeuticArea
  /** 0–1: average coverage across all functions */
  avgCoverage: number
  needs: BrandDataNeed[]
}

export interface DataNeed {
  ta: NovartisTherapeuticArea | FfpTherapeuticArea
  pharmFunction: PharmFunction
  /** Human-readable label for the data need / use-case */
  label: string
  /** 1 = high priority, 2 = medium, 3 = low */
  priority: 1 | 2 | 3
  /** 0–1: fraction this need is currently met by known assets */
  covered: number
}

export interface DemandCell {
  ta: NovartisTherapeuticArea | FfpTherapeuticArea
  pharmFunction: PharmFunction
  /** 0 = fully uncovered, 1 = fully covered */
  coverageScore: number
  needs: DataNeed[]
  brands?: BrandProfile[]
}

export interface DemandHeatmap {
  /** rows: PharmFunctions × columns: TAs (swapped for visibility) */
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

export const NOVARTIS_THERAPEUTIC_AREAS: NovartisTherapeuticArea[] = [
  "cardiovascular",
  "immunology",
  "neuroscience",
  "oncology",
  "ophthalmology",
]

export const NOVARTIS_BRANDS: Record<NovartisTherapeuticArea, string[]> = {
  cardiovascular: ["Entresto", "Leqvio"],
  immunology: ["Cosentyx", "Ilaris", "Fabhalta"],
  neuroscience: ["Kesimpta", "Aimovig"],
  oncology: ["Kisqali", "Pluvicto", "Tasigna", "Gleevec"],
  ophthalmology: ["Lucentis", "Beovu"],
}

/**
 * Curated catalog of data needs across Novartis TAs and pharma functions.
 * Includes R&D, Clinical Dev, Medical Affairs, Market Access, and Commercial
 * analytics/insights for each Novartis therapeutic area.
 */
export const DATA_NEEDS_SEEDS: DataNeed[] = [
  // ── CARDIOVASCULAR ──────────────────────────────────────────────────────
  // R&D needs
  {
    ta: "cardiovascular",
    pharmFunction: "rd",
    label: "Cardiac biomarker longitudinal panel (Entresto, Leqvio)",
    priority: 1,
    covered: 0.4,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "rd",
    label: "LDL reduction mechanism validation cohort (Leqvio)",
    priority: 1,
    covered: 0.5,
  },
  // Clinical Dev
  {
    ta: "cardiovascular",
    pharmFunction: "clinical-development",
    label: "RWE safety surveillance — cardiac events (Entresto)",
    priority: 1,
    covered: 0.8,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "clinical-development",
    label: "Patient recruitment feasibility — HF phenotypes (Entresto)",
    priority: 2,
    covered: 0.7,
  },
  // Medical Affairs
  {
    ta: "cardiovascular",
    pharmFunction: "medical-affairs",
    label: "KOL landscape & publication analysis (CVRM)",
    priority: 2,
    covered: 0.85,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "medical-affairs",
    label: "Cardiology SOC evolution & guideline tracking",
    priority: 2,
    covered: 0.8,
  },
  // Market Access
  {
    ta: "cardiovascular",
    pharmFunction: "market-access",
    label: "HEOR claims data — HF hospitalization trends (Entresto)",
    priority: 1,
    covered: 0.6,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "market-access",
    label: "Payer coverage policies — LDL targets (Leqvio)",
    priority: 1,
    covered: 0.4,
  },
  // Commercial
  {
    ta: "cardiovascular",
    pharmFunction: "commercial",
    label: "Cardiologist segmentation & HF specialist targeting (Entresto)",
    priority: 1,
    covered: 0.6,
  },
  {
    ta: "cardiovascular",
    pharmFunction: "commercial",
    label: "Persistency & adherence analytics (CVRM portfolio)",
    priority: 2,
    covered: 0.7,
  },

  // ── IMMUNOLOGY ──────────────────────────────────────────────────────────
  // R&D needs
  {
    ta: "immunology",
    pharmFunction: "rd",
    label: "Mechanism of action pathway dataset (Cosentyx, Ilaris, Fabhalta)",
    priority: 1,
    covered: 0.65,
  },
  {
    ta: "immunology",
    pharmFunction: "rd",
    label: "Biomarker-stratified patient cohorts — rare disease indications",
    priority: 1,
    covered: 0.4,
  },
  // Clinical Dev
  {
    ta: "immunology",
    pharmFunction: "clinical-development",
    label: "Site selection & diversity planning — global sites (Cosentyx)",
    priority: 1,
    covered: 0.7,
  },
  {
    ta: "immunology",
    pharmFunction: "clinical-development",
    label: "Patient recruitment — rare disease patient registries",
    priority: 1,
    covered: 0.3,
  },
  // Medical Affairs
  {
    ta: "immunology",
    pharmFunction: "medical-affairs",
    label: "Patient journey mapping — biologic naive/switcher progression",
    priority: 2,
    covered: 0.55,
  },
  {
    ta: "immunology",
    pharmFunction: "medical-affairs",
    label: "Treatment pathway analytics — dermato/rheumatology/GI",
    priority: 2,
    covered: 0.6,
  },
  // Market Access
  {
    ta: "immunology",
    pharmFunction: "market-access",
    label: "Formulary positioning & PA data (Cosentyx, Ilaris, Fabhalta)",
    priority: 1,
    covered: 0.4,
  },
  {
    ta: "immunology",
    pharmFunction: "market-access",
    label: "Budget impact model — biologic alternatives comparison",
    priority: 1,
    covered: 0.45,
  },
  // Commercial
  {
    ta: "immunology",
    pharmFunction: "commercial",
    label: "Specialist segmentation — dermatologists, rheumatologists, GI",
    priority: 1,
    covered: 0.55,
  },
  {
    ta: "immunology",
    pharmFunction: "commercial",
    label: "Market share & brand switch analysis (Immunology portfolio)",
    priority: 1,
    covered: 0.6,
  },

  // ── NEUROSCIENCE ────────────────────────────────────────────────────────
  // R&D needs
  {
    ta: "neuroscience",
    pharmFunction: "rd",
    label: "CNS biomarker & cognitive testing dataset (Kesimpta, Aimovig)",
    priority: 1,
    covered: 0.35,
  },
  {
    ta: "neuroscience",
    pharmFunction: "rd",
    label: "Mechanism validation — CGRP pathway & MS neuroimmunology",
    priority: 1,
    covered: 0.45,
  },
  // Clinical Dev
  {
    ta: "neuroscience",
    pharmFunction: "clinical-development",
    label: "Synthetic control arm — MS natural history EHR cohort (Kesimpta)",
    priority: 1,
    covered: 0.4,
  },
  {
    ta: "neuroscience",
    pharmFunction: "clinical-development",
    label: "Patient recruitment feasibility — migraine population (Aimovig)",
    priority: 1,
    covered: 0.25,
  },
  // Medical Affairs
  {
    ta: "neuroscience",
    pharmFunction: "medical-affairs",
    label: "MS SOC evolution & disability progression literature",
    priority: 2,
    covered: 0.5,
  },
  {
    ta: "neuroscience",
    pharmFunction: "medical-affairs",
    label: "Migraine phenotyping & preventive therapy adoption",
    priority: 2,
    covered: 0.4,
  },
  // Market Access
  {
    ta: "neuroscience",
    pharmFunction: "market-access",
    label: "Budget impact — MS disease progression & HEOR (Kesimpta)",
    priority: 1,
    covered: 0.35,
  },
  {
    ta: "neuroscience",
    pharmFunction: "market-access",
    label: "Payer coverage policies — migraine preventives (Aimovig)",
    priority: 1,
    covered: 0.3,
  },
  // Commercial
  {
    ta: "neuroscience",
    pharmFunction: "commercial",
    label: "Neurologist segmentation & MS specialist targeting (Kesimpta)",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "neuroscience",
    pharmFunction: "commercial",
    label: "Primary care targeting — migraine prevention adoption (Aimovig)",
    priority: 1,
    covered: 0.35,
  },

  // ── ONCOLOGY ────────────────────────────────────────────────────────────
  // R&D needs
  {
    ta: "oncology",
    pharmFunction: "rd",
    label: "Genomic biomarker enrichment — CDK4/6i & BCDT (Kisqali, Pluvicto, Gleevec)",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "oncology",
    pharmFunction: "rd",
    label: "Mechanism validation — PSMA targeting & hormone resistance pathways",
    priority: 1,
    covered: 0.45,
  },
  // Clinical Dev
  {
    ta: "oncology",
    pharmFunction: "clinical-development",
    label: "Synthetic control arm — HR+/HER2- breast cancer EHR (Kisqali)",
    priority: 1,
    covered: 0.55,
  },
  {
    ta: "oncology",
    pharmFunction: "clinical-development",
    label: "Patient recruitment feasibility — prostate cancer PSMA+ (Pluvicto)",
    priority: 1,
    covered: 0.35,
  },
  // Medical Affairs
  {
    ta: "oncology",
    pharmFunction: "medical-affairs",
    label: "Standard of care — breast cancer & prostate cancer pathways",
    priority: 2,
    covered: 0.7,
  },
  {
    ta: "oncology",
    pharmFunction: "medical-affairs",
    label: "Treatment guideline evolution — NCCN & ASCO recommendations",
    priority: 2,
    covered: 0.75,
  },
  // Market Access
  {
    ta: "oncology",
    pharmFunction: "market-access",
    label: "Budget impact model — maintenance therapy economics (Kisqali)",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "oncology",
    pharmFunction: "market-access",
    label: "Payer coverage & patient access programs (Oncology portfolio)",
    priority: 1,
    covered: 0.45,
  },
  // Commercial
  {
    ta: "oncology",
    pharmFunction: "commercial",
    label: "Oncologist segmentation & high-volume center targeting",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "oncology",
    pharmFunction: "commercial",
    label: "Market share & competitive set analysis (Oncology franchises)",
    priority: 1,
    covered: 0.55,
  },

  // ── OPHTHALMOLOGY ───────────────────────────────────────────────────────
  // R&D needs
  {
    ta: "ophthalmology",
    pharmFunction: "rd",
    label: "Ocular biomarker & OCT imaging cohort (Lucentis, Beovu)",
    priority: 1,
    covered: 0.4,
  },
  {
    ta: "ophthalmology",
    pharmFunction: "rd",
    label: "Anti-VEGF & complement inhibition mechanism validation",
    priority: 1,
    covered: 0.5,
  },
  // Clinical Dev
  {
    ta: "ophthalmology",
    pharmFunction: "clinical-development",
    label: "Real-world disease progression — wet AMD natural history (Lucentis, Beovu)",
    priority: 1,
    covered: 0.45,
  },
  {
    ta: "ophthalmology",
    pharmFunction: "clinical-development",
    label: "Patient recruitment — ophthalmic clinic networks & patient registries",
    priority: 1,
    covered: 0.35,
  },
  // Medical Affairs
  {
    ta: "ophthalmology",
    pharmFunction: "medical-affairs",
    label: "Retinal specialist SOC & treatment sequencing",
    priority: 2,
    covered: 0.65,
  },
  {
    ta: "ophthalmology",
    pharmFunction: "medical-affairs",
    label: "Publication landscape & key opinion leader influence",
    priority: 2,
    covered: 0.7,
  },
  // Market Access
  {
    ta: "ophthalmology",
    pharmFunction: "market-access",
    label: "Medicare/payer coverage policies — wet AMD treatment",
    priority: 1,
    covered: 0.5,
  },
  {
    ta: "ophthalmology",
    pharmFunction: "market-access",
    label: "Budget impact — administration frequency & cost drivers",
    priority: 1,
    covered: 0.45,
  },
  // Commercial
  {
    ta: "ophthalmology",
    pharmFunction: "commercial",
    label: "Retinal specialist targeting & clinic engagement (Ophthalmology)",
    priority: 1,
    covered: 0.55,
  },
  {
    ta: "ophthalmology",
    pharmFunction: "commercial",
    label: "Patient persistence & re-treatment compliance analytics",
    priority: 2,
    covered: 0.4,
  },
]

// ─── Core functions ───────────────────────────────────────────────────────

/**
 * Builds a brand profile for a specific Novartis product.
 * Aggregates all needs for that brand across all functions.
 */
export function buildBrandProfile(
  brand: string,
  ta: NovartisTherapeuticArea,
  seeds: DataNeed[] = DATA_NEEDS_SEEDS
): BrandProfile {
  // Filter seeds that match any Novartis brand mention in the label
  const brandNeeds = seeds
    .filter((n) => n.ta === ta && n.label.toLowerCase().includes(brand.toLowerCase()))
    .map(
      (n): BrandDataNeed => ({
        brand,
        pharmFunction: n.pharmFunction,
        label: n.label,
        priority: n.priority,
        covered: n.covered,
      })
    )

  const avgCoverage =
    brandNeeds.length === 0
      ? 0
      : brandNeeds.reduce((sum, n) => sum + n.covered, 0) / brandNeeds.length

  return { name: brand, ta, avgCoverage, needs: brandNeeds }
}

/**
 * Builds the demand heatmap with rows=PharmFunctions, columns=TAs (swapped layout).
 * This makes function names fully visible on the left instead of truncated.
 * Pure — no DB, no LLM. Can accept custom seeds for testing.
 */
export function buildDemandHeatmap(seeds: DataNeed[] = DATA_NEEDS_SEEDS): DemandHeatmap {
  const taIds = NOVARTIS_THERAPEUTIC_AREAS
  const fnIds = PHARM_FUNCTIONS.map((f) => f.id)

  // Build cells: rows=PharmFunctions, columns=TAs
  // This is different from the old layout (rows=TAs, columns=PharmFunctions)
  const cells: DemandCell[][] = fnIds.map((fn) =>
    taIds.map((ta): DemandCell => {
      const needs = seeds.filter(
        (n) => n.ta === ta && n.pharmFunction === fn
      )
      const coverageScore =
        needs.length === 0
          ? 0
          : needs.reduce((sum, n) => sum + n.covered, 0) / needs.length

      // Build brand profiles for this TA
      const brands = NOVARTIS_BRANDS[ta].map((brandName) =>
        buildBrandProfile(brandName, ta, seeds)
      )

      return { ta, pharmFunction: fn, coverageScore, needs, brands }
    })
  )

  const allNeeds = seeds.length
  // A cell is a "critical gap" when average coverage < 0.35
  const criticalGapCells = cells
    .flat()
    .filter((c) => c.coverageScore < 0.35 && c.needs.length > 0).length

  return { cells, totalNeeds: allNeeds, criticalGapCells }
}
