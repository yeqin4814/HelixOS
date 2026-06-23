/**
 * Strategy Tool Recommendation Engine
 * Extracted shared helpers for DECIDE phase logic
 * 
 * Used by:
 * - DecidePhase component (legacy page)
 * - InlineWorkflowRail component (new inline workflow in right rail)
 */

import type {
  DispositionRecommendation,
  PortfolioAuditResult,
} from "../../../components/features/data-council/strategy-tool/types"

/**
 * Compute recommendation from FFP coverage and demand score
 * Deterministic rules: high FFP + high demand → reuse, etc.
 * 
 * @param ffpRaw - Coverage percentage (0-1)
 * @param demandScore - Demand signal strength (0-1)
 * @returns Disposition recommendation with rationale and confidence
 */
export function computeRecommendation(
  ffpRaw: number,
  demandScore: number
): DispositionRecommendation {
  // High FFP + high demand → reuse existing assets
  if (ffpRaw > 0.65 && demandScore > 0.7) {
    return {
      action: "reuse",
      rationale: `Strong coverage (${(ffpRaw * 100).toFixed(0)}%) with high demand suggests reusing existing assets is optimal.`,
      confidence: 0.9,
      estimatedDaysToSource: 3,
    }
  }

  // High FFP + medium-low demand → monitor for now
  if (ffpRaw > 0.65 && demandScore <= 0.7) {
    return {
      action: "monitor",
      rationale: `Good coverage (${(ffpRaw * 100).toFixed(0)}%) but lower demand. Monitor for emerging signals before action.`,
      confidence: 0.75,
    }
  }

  // Low FFP + high demand → source new data
  if (ffpRaw < 0.45 && demandScore > 0.6) {
    return {
      action: "source",
      rationale: `Poor coverage (${(ffpRaw * 100).toFixed(0)}%) with high demand requires sourcing new data assets.`,
      confidence: 0.85,
      estimatedDaysToSource: 14,
    }
  }

  // Low FFP + low demand → defer
  if (ffpRaw < 0.45 && demandScore <= 0.6) {
    return {
      action: "defer",
      rationale: `Limited coverage (${(ffpRaw * 100).toFixed(0)}%) and moderate demand. Defer pending higher priority signals.`,
      confidence: 0.7,
    }
  }

  // Medium FFP + any demand → monitor (default safe choice)
  return {
    action: "monitor",
    rationale: `Moderate coverage (${(ffpRaw * 100).toFixed(0)}%). Recommend monitoring demand trends before committing.`,
    confidence: 0.65,
  }
}

/**
 * Compute portfolio audit context for a need
 * Identifies related requests, intercept risk, and estimated savings
 * 
 * @param ta - Therapeutic area
 * @param demandScore - Demand signal strength (0-1)
 * @returns Audit context with related requests, intercept rec, and risks
 */
export function computeAuditContext(
  ta: string,
  demandScore: number
): PortfolioAuditResult {
  // Mock related requests (in production, would query request ledger)
  const relatedRequests = demandScore > 0.7 ? ["REQ-2024-145", "REQ-2024-156"] : []

  // Intercept recommendation based on demand
  const interceptRecommendation = demandScore > 0.8 ? ("intercept" as const) : ("proceed" as const)

  // Risk factors based on demand signals
  const riskFactors: string[] = []
  if (demandScore > 0.8) {
    riskFactors.push("High urgency from multiple functions")
  }
  if (relatedRequests.length > 1) {
    riskFactors.push("Cross-functional interest detected")
  }

  return {
    relatedRequests,
    interceptRecommendation,
    estimatedSavings: relatedRequests.length > 0 ? relatedRequests.length * 50000 : undefined,
    riskFactors,
  }
}

/**
 * Action display configuration mapping
 * Maps disposition actions to UI labels and colors
 * Uses Tailwind CSS classes from design system
 */
export const ACTION_CONFIG = {
  reuse: {
    label: "Reuse Asset",
    color: "bg-green-600 hover:bg-green-700 dark:bg-green-700",
  },
  source: {
    label: "Source New RFP",
    color: "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700",
  },
  defer: {
    label: "Defer",
    color: "bg-gray-600 hover:bg-gray-700 dark:bg-gray-700",
  },
  monitor: {
    label: "Monitor",
    color: "bg-purple-600 hover:bg-purple-700 dark:bg-purple-700",
  },
} as const

/**
 * Get action display config by action type
 * @param action - One of "reuse" | "source" | "defer" | "monitor"
 * @returns Display config with label and color
 */
export function getActionConfig(
  action: "reuse" | "source" | "defer" | "monitor"
) {
  return ACTION_CONFIG[action]
}
