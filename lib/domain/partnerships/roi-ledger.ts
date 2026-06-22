/**
 * ROI Ledger — dataset value attribution (Data Council C4, §9).
 *
 * Maps a licensed dataset (`asset_fqn`) to the pipeline-progression / submission
 * events it enabled, and attributes value so a CDO can see which data spend
 * actually moved the portfolio. Pure, deterministic, no DB/LLM — the ranking is
 * computed in code (verdict boundary: the model never invents the multiple).
 */

export type ValueEventKind =
  | "pipeline-progression"
  | "submission"
  | "label-expansion"
  | "access-deal"

export interface ValueEvent {
  kind: ValueEventKind
  description: string
  /** Attributed value of this event in USD. */
  valueUsd: number
  occurredAt: string
}

/** A licensed dataset and the value events attributed to it. */
export interface RoiRecord {
  assetFqn: string
  vendorFqn: string
  /** Annual license cost in USD. */
  annualCost: number
  events: ValueEvent[]
}

export interface RoiSummary {
  assetFqn: string
  vendorFqn: string
  totalAttributedValue: number
  annualCost: number
  /** totalAttributedValue / annualCost; 0 when cost is 0 (no finite multiple). */
  roiMultiple: number
  /** totalAttributedValue − annualCost. */
  netValue: number
}

/** Computes the value attribution + ROI multiple for a single dataset. */
export function summarizeRoi(record: RoiRecord): RoiSummary {
  const totalAttributedValue = record.events.reduce((sum, e) => sum + e.valueUsd, 0)
  const roiMultiple = record.annualCost > 0 ? totalAttributedValue / record.annualCost : 0
  return {
    assetFqn: record.assetFqn,
    vendorFqn: record.vendorFqn,
    totalAttributedValue,
    annualCost: record.annualCost,
    roiMultiple,
    netValue: totalAttributedValue - record.annualCost,
  }
}

/** Ranks a ledger of datasets by ROI multiple, highest first. */
export function rankRoiLedger(records: RoiRecord[]): RoiSummary[] {
  return records.map(summarizeRoi).sort((a, b) => b.roiMultiple - a.roiMultiple)
}

/** Curated ROI ledger (re-exported from the seed module for callers/tests). */
export { ROI_LEDGER } from "@/lib/domain/partnerships/roi-ledger-seed"
