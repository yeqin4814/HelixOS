/**
 * ROI Ledger — curated demo seed (Data Council C4, §9).
 *
 * Split out of `roi-ledger.ts` (SRP) so the attribution engine stays seed-free
 * and reusable against real ledger data. `RoiRecord` is imported type-only from
 * `roi-ledger.ts`, so there is no runtime import cycle.
 */

import type { RoiRecord } from "@/lib/domain/partnerships/roi-ledger"

/** Curated ROI ledger for the demo (assets from the C2 license seed). */
export const ROI_LEDGER: RoiRecord[] = [
  {
    assetFqn: "HelixMarketplace.Market_Access_Analytics",
    vendorFqn: "Vendor.IQVIA",
    annualCost: 250_000,
    events: [
      { kind: "pipeline-progression", description: "CV launch market-access readiness", valueUsd: 400_000, occurredAt: "2026-03-01" },
      { kind: "submission", description: "FDA RWE evidence package", valueUsd: 350_000, occurredAt: "2026-05-01" },
      { kind: "access-deal", description: "EU payer dossier reuse", valueUsd: 180_000, occurredAt: "2026-05-20" },
    ],
  },
  {
    assetFqn: "HelixMarketplace.Oncology_RWE_Cohort",
    vendorFqn: "Vendor.Flatiron",
    annualCost: 900_000,
    events: [
      { kind: "submission", description: "Oncology SCA regulatory filing", valueUsd: 1_200_000, occurredAt: "2026-04-10" },
      { kind: "label-expansion", description: "Second-line indication support", valueUsd: 600_000, occurredAt: "2026-06-01" },
    ],
  },
  {
    assetFqn: "HelixMarketplace.Immunology_EU_EMR",
    vendorFqn: "Vendor.TriNetX",
    annualCost: 420_000,
    events: [
      { kind: "pipeline-progression", description: "Immunology HCP targeting", valueUsd: 220_000, occurredAt: "2026-05-15" },
    ],
  },
]
