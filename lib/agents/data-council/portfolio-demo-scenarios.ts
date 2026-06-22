/**
 * Portfolio family — deterministic family classifier + curated demo scenarios
 * (Data Council C2).
 *
 * `routeDataCouncilFamily` is a PURE keyword classifier used by the SSE route to
 * pick the orchestrator (alliance vs portfolio) without an LLM call. It is the
 * route-level dispatch; the LLM intent router (`intent-router.ts`) remains for
 * the launcher's tool-suggestion chip. Defaulting to `alliance` preserves the
 * original behavior for ambiguous queries.
 *
 * `resolvePortfolioDemoScenario` provides the curated "$250k saved" duplicate-
 * spend interception walkthrough: a data request + a seeded ledger containing a
 * broad, under-utilized, cross-functional EU claims license that the auditor
 * will intercept. Verdict-boundary preserved — the scenario supplies only data
 * (request + licenses); the deterministic `auditDataRequest` decides
 * intercept/proceed.
 */

import type {
  DataRequest,
  LicenseRecord,
} from "@/lib/domain/partnerships/portfolio-auditor"
import type { DataCouncilFamily } from "@/lib/agents/data-council/stream-contract"
import {
  classifyPortfolioIntent,
  isPortfolioQuery,
  type PortfolioIntent,
} from "@/lib/agents/data-council/portfolio-sub-agents"

/** Re-exported canonical family type (single source of truth in stream-contract). */
export type { DataCouncilFamily }

/** Re-exported from the sub-agent registry (single source of truth). */
export { classifyPortfolioIntent } from "@/lib/agents/data-council/portfolio-sub-agents"
export type { PortfolioIntent } from "@/lib/agents/data-council/portfolio-sub-agents"

/**
 * Deterministically classifies a free-form query into a Data Council family.
 * Pure; defaults to `alliance` (the original family) when no portfolio sub-agent
 * pattern matches. Derives from the sub-agent registry (single source of truth).
 */
export function routeDataCouncilFamily(query: string): DataCouncilFamily {
  return isPortfolioQuery(query) ? "portfolio" : "alliance"
}


/** A curated portfolio scenario: a data request audited against a seeded ledger. */
export type PortfolioDemoScenario = {
  id: string
  request: DataRequest
  licenses: LicenseRecord[]
}

/**
 * The "$250k saved" duplicate-spend interception. A medical-affairs team wants
 * to buy a regional claims dataset for a CV launch (CV + CKD comorbidity). The
 * seeded ledger already holds a broad, under-utilized, cross-functional EU
 * claims license (IQVIA) that contains the CKD cohort — the auditor intercepts.
 */
const DUPLICATE_SPEND_INTERCEPTION: PortfolioDemoScenario = {
  id: "duplicate-spend-interception",
  request: {
    label: "Regional claims for a CV drug launch — CV patients with CKD comorbidity",
    estimatedCost: 250_000,
    fingerprint: {
      patientCount: 50_000,
      longitudinalDepthMonths: 36,
      conditionCodes: ["I25", "N18"], // ischemic heart disease + CKD
      modalities: ["claims"],
    },
  },
  licenses: [
    {
      assetFqn: "HelixMarketplace.Market_Access_Analytics",
      vendorFqn: "Vendor.IQVIA",
      utilization: 0.18,
      crossUseRights: "cross-functional",
      costCenter: "COMM-MKT-EU",
      fingerprint: {
        patientCount: 2_000_000,
        longitudinalDepthMonths: 84,
        conditionCodes: ["I25", "N18", "I10", "E11", "J44"],
        modalities: ["claims", "ehr"],
      },
    },
    {
      assetFqn: "HelixMarketplace.Oncology_RWE_Cohort",
      vendorFqn: "Vendor.Flatiron",
      utilization: 0.81,
      crossUseRights: "cross-functional",
      costCenter: "R&D-ONCO-GLOBAL",
      fingerprint: {
        patientCount: 120_000,
        longitudinalDepthMonths: 72,
        conditionCodes: ["C50", "C34", "C18"],
        modalities: ["ehr", "genomic"],
      },
    },
  ],
}

const SCENARIOS: PortfolioDemoScenario[] = [DUPLICATE_SPEND_INTERCEPTION]

/**
 * Resolves a curated portfolio demo for a recognized query, or null. Derives
 * directly from `classifyPortfolioIntent` so dispatch and demo-resolution can
 * never disagree (single source of truth). C2 ships one curated audit scenario,
 * so every AUDIT-intent query maps to the duplicate-spend interception; FFP-
 * intent queries resolve no audit scenario.
 */
export function resolvePortfolioDemoScenario(query: string): PortfolioDemoScenario | null {
  if (classifyPortfolioIntent(query) !== "audit") return null
  return SCENARIOS[0]
}
