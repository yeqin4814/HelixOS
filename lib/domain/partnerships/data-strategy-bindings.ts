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
}
