import type { DataRequest } from "@/lib/domain/partnerships/portfolio-auditor"
import type { RoiRecord } from "@/lib/domain/partnerships/roi-ledger"
import type { FfpTherapeuticArea, FfpUseCase } from "@/lib/domain/partnerships/ffp-intake"

export function strategyNeedKey(ta: FfpTherapeuticArea, useCase: FfpUseCase): string {
  return `${ta}:${useCase}`
}

export interface StrategyNeedBinding {
  request: DataRequest
  roi: RoiRecord
}

/** Curated need -> (audit request, ROI record) bindings. NO scoring, only wiring. */
export const STRATEGY_NEED_BINDINGS: Record<string, StrategyNeedBinding> = {
  "oncology:synthetic-control-arm": {
    request: {
      label: "Oncology synthetic control arm (external buy)",
      fingerprint: {
        patientCount: 110_000,
        longitudinalDepthMonths: 60,
        conditionCodes: ["C50", "C34"],
        modalities: ["ehr", "genomic"],
      },
      estimatedCost: 250_000,
    },
    roi: {
      assetFqn: "HelixMarketplace.Oncology_RWE_Cohort",
      vendorFqn: "Vendor.Flatiron",
      annualCost: 180_000,
      events: [
        {
          kind: "pipeline-progression",
          description: "BrandX Phase III synthetic-control enablement",
          valueUsd: 560_000,
          occurredAt: "2026-03-01",
        },
      ],
    },
  },
  // Cardiovascular RWE safety (OPTIMIZE) — the request overlaps the broad,
  // under-utilized, cross-functional IQVIA claims license: the Auditor
  // intercepts and the fix is to reuse + raise utilization on a paid-for asset.
  "cardiovascular:rwe-safety": {
    request: {
      label: "Cardiovascular RWE safety surveillance (external buy)",
      fingerprint: {
        patientCount: 80_000,
        longitudinalDepthMonths: 48,
        conditionCodes: ["I25", "I10"],
        modalities: ["claims"],
      },
      estimatedCost: 150_000,
    },
    roi: {
      assetFqn: "HelixMarketplace.Market_Access_Analytics",
      vendorFqn: "Vendor.IQVIA",
      annualCost: 250_000,
      events: [
        {
          kind: "pipeline-progression",
          description: "CV launch market-access readiness",
          valueUsd: 400_000,
          occurredAt: "2026-03-01",
        },
        {
          kind: "submission",
          description: "FDA RWE evidence package",
          valueUsd: 350_000,
          occurredAt: "2026-05-01",
        },
        {
          kind: "access-deal",
          description: "EU payer dossier reuse",
          valueUsd: 180_000,
          occurredAt: "2026-05-20",
        },
      ],
    },
  },
  // Immunology HCP segmentation (TEMPORAL GAP) — no internal asset covers the
  // EU immunology cohort, so the Auditor proceeds (external buy justified). The
  // recently-acquired EU EMR asset's ROI is still maturing (< 1x).
  "immunology:hcp-segmentation": {
    request: {
      label: "Immunology HCP segmentation — EU EMR cohort (external buy)",
      fingerprint: {
        patientCount: 95_000,
        longitudinalDepthMonths: 36,
        conditionCodes: ["M05", "L40"], // rheumatoid arthritis + psoriasis
        modalities: ["ehr"],
      },
      estimatedCost: 280_000,
    },
    roi: {
      assetFqn: "HelixMarketplace.Immunology_EU_EMR",
      vendorFqn: "Vendor.TriNetX",
      annualCost: 420_000,
      events: [
        {
          kind: "pipeline-progression",
          description: "Immunology HCP targeting (ramping)",
          valueUsd: 220_000,
          occurredAt: "2026-05-15",
        },
      ],
    },
  },
}
