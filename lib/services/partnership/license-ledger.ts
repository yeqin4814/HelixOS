/**
 * License Ledger loader — reads the `license_agreements` table and maps rows to
 * the auditor's `LicenseRecord` shape (Data Council C2).
 *
 * Server-only: imported lazily by `PortfolioStrategyOrchestrator`'s default
 * loader so the DB never leaks into a client bundle. Rows missing the C1
 * fingerprint migration columns (`schema_fingerprint`) are skipped — they can't
 * be audited for reuse overlap.
 */

import { db } from "@/lib/db"
import type {
  CrossUseRights,
  LicenseRecord,
} from "@/lib/domain/partnerships/portfolio-auditor"
import type { SchemaFingerprint } from "@/lib/domain/partnerships/schema-fingerprint"

interface LicenseRow {
  asset_fqn: string
  vendor_fqn: string
  schema_fingerprint: string | null
  utilization: number | null
  cross_use_rights: string | null
  cost_center: string | null
}

const VALID_RIGHTS: ReadonlySet<string> = new Set<CrossUseRights>([
  "cross-functional",
  "restricted",
  "single-use",
])

function parseFingerprint(raw: string | null): SchemaFingerprint | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<SchemaFingerprint>
    if (
      typeof parsed.patientCount !== "number" ||
      typeof parsed.longitudinalDepthMonths !== "number" ||
      !Array.isArray(parsed.conditionCodes) ||
      !Array.isArray(parsed.modalities)
    ) {
      return null
    }
    return {
      patientCount: parsed.patientCount,
      longitudinalDepthMonths: parsed.longitudinalDepthMonths,
      conditionCodes: parsed.conditionCodes,
      modalities: parsed.modalities,
    }
  } catch {
    return null
  }
}

/** Default rights are the most restrictive when unset, so reuse is never over-granted. */
function normalizeRights(raw: string | null): CrossUseRights {
  return raw && VALID_RIGHTS.has(raw) ? (raw as CrossUseRights) : "single-use"
}

/**
 * Loads all auditable licenses from the ledger. Rows without a parseable
 * fingerprint are omitted (cannot participate in overlap scoring).
 */
export async function loadLicenseLedger(): Promise<LicenseRecord[]> {
  const rows = (await db.query(
    `SELECT asset_fqn, vendor_fqn, schema_fingerprint, utilization, cross_use_rights, cost_center
     FROM license_agreements`,
    []
  )) as unknown as LicenseRow[]

  const records: LicenseRecord[] = []
  for (const row of rows ?? []) {
    const fingerprint = parseFingerprint(row.schema_fingerprint)
    if (!fingerprint) continue
    records.push({
      assetFqn: row.asset_fqn,
      vendorFqn: row.vendor_fqn,
      fingerprint,
      utilization: typeof row.utilization === "number" ? row.utilization : 0,
      crossUseRights: normalizeRights(row.cross_use_rights),
      costCenter: row.cost_center ?? undefined,
    })
  }
  return records
}
