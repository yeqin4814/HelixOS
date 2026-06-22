/**
 * Data-acquisition request ledger — the queue of pending external data buys the
 * Portfolio Auditor reviews (Data Council).
 *
 * Server-only. The table is created lazily and idempotently on first use, and
 * seeded once from a curated set when empty, so the queue is self-contained and
 * demoable without a separate seed step (mirrors the disposition store's
 * self-owned-schema approach). Seed requests are engineered so some overlap the
 * live cross-functional licenses (→ intercept) and some do not (→ proceed).
 */

import "server-only"
import { db } from "@/lib/db"
import type { PendingDataRequest } from "@/lib/domain/partnerships/audit-queue"
import type { SchemaFingerprint } from "@/lib/domain/partnerships/schema-fingerprint"

interface RequestRow {
  id: string
  label: string
  estimated_cost: number
  schema_fingerprint: string | null
  requested_by: string | null
  requested_at: string | null
}

/**
 * Curated pending requests. The CV claims buy overlaps the broad cross-functional
 * IQVIA license (intercept); the immunology and rare-disease buys have no internal
 * coverage (proceed); the oncology buy overlaps the cross-functional Flatiron
 * cohort (intercept).
 */
const SEED_REQUESTS: PendingDataRequest[] = [
  {
    id: "dar-cv-claims",
    label: "Cardiovascular claims surveillance — EU",
    fingerprint: {
      patientCount: 80_000,
      longitudinalDepthMonths: 48,
      conditionCodes: ["I25", "I10"],
      modalities: ["claims"],
    },
    estimatedCost: 150_000,
    requestedBy: "CV Launch Team",
  },
  {
    id: "dar-onc-sca",
    label: "Oncology synthetic control arm cohort",
    fingerprint: {
      patientCount: 110_000,
      longitudinalDepthMonths: 60,
      conditionCodes: ["C50", "C34"],
      modalities: ["ehr", "genomic"],
    },
    estimatedCost: 250_000,
    requestedBy: "Oncology Evidence",
  },
  {
    id: "dar-im-emr",
    label: "Immunology HCP segmentation — EU EMR",
    fingerprint: {
      patientCount: 95_000,
      longitudinalDepthMonths: 36,
      conditionCodes: ["M05", "L40"],
      modalities: ["ehr"],
    },
    estimatedCost: 280_000,
    requestedBy: "Immunology Commercial",
  },
  {
    id: "dar-rare-nat",
    label: "Rare disease natural history registry",
    fingerprint: {
      patientCount: 4_000,
      longitudinalDepthMonths: 72,
      conditionCodes: ["E75"],
      modalities: ["registry"],
    },
    estimatedCost: 90_000,
    requestedBy: "Rare Disease R&D",
  },
]

let tableReady = false

async function ensureTable(): Promise<void> {
  if (tableReady) return
  await db.execute(
    `CREATE TABLE IF NOT EXISTS data_acquisition_requests (
       id TEXT PRIMARY KEY,
       label TEXT NOT NULL,
       estimated_cost REAL NOT NULL,
       schema_fingerprint TEXT NOT NULL,
       requested_by TEXT,
       requested_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     )`,
    []
  )
  // Seed once when empty so the queue is demoable on a fresh database.
  const countRows = (await db.query(
    `SELECT COUNT(*) AS n FROM data_acquisition_requests`,
    []
  )) as unknown as { n: number }[]
  if ((countRows?.[0]?.n ?? 0) === 0) {
    for (const req of SEED_REQUESTS) {
      await db.execute(
        `INSERT INTO data_acquisition_requests
           (id, label, estimated_cost, schema_fingerprint, requested_by)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO NOTHING`,
        [
          req.id,
          req.label,
          req.estimatedCost,
          JSON.stringify(req.fingerprint),
          req.requestedBy ?? null,
        ]
      )
    }
  }
  tableReady = true
}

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

/**
 * Loads all pending data-acquisition requests. Rows whose fingerprint cannot be
 * parsed are skipped (they cannot be audited for reuse overlap).
 */
export async function loadPendingDataRequests(): Promise<PendingDataRequest[]> {
  await ensureTable()
  const rows = (await db.query(
    `SELECT id, label, estimated_cost, schema_fingerprint, requested_by, requested_at
     FROM data_acquisition_requests`,
    []
  )) as unknown as RequestRow[]

  const requests: PendingDataRequest[] = []
  for (const row of rows ?? []) {
    const fingerprint = parseFingerprint(row.schema_fingerprint)
    if (!fingerprint) continue
    requests.push({
      id: row.id,
      label: row.label,
      estimatedCost: typeof row.estimated_cost === "number" ? row.estimated_cost : 0,
      fingerprint,
      requestedBy: row.requested_by ?? undefined,
      requestedAt: row.requested_at ?? undefined,
    })
  }
  return requests
}
