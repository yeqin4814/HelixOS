import React, { useMemo } from "react"
import { AlertCircle, CheckCircle, Clock, TrendingUp, Users } from "lucide-react"
import type { StrategyToolState, DispositionRecommendation, PortfolioAuditResult } from "../types"

interface DecidePhaseProps {
  state: StrategyToolState
  onDecisionMade?: (decision: DecidePhaseProps["state"]["decision"]) => void
}

/**
 * DECIDE Phase: Recommendation and portfolio audit context
 * - Recommendation banner (AI-generated disposition)
 * - Portfolio audit context (related requests, intercept risk)
 * - Action buttons (Reuse / Source / Defer / Monitor)
 */

// Slice 3.1: Recommendation engine — deterministic rules from FFP + demand
function computeRecommendation(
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

// Slice 3.3: Portfolio audit — identify related requests and risks
function computeAuditContext(ta: string, demandScore: number): PortfolioAuditResult {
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

export function DecidePhase({ state, onDecisionMade }: DecidePhaseProps) {
  if (!state.selectedNeed) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            Select a need in the SENSE phase to see recommendations
          </p>
        </div>
      </div>
    )
  }

  // Compute recommendation and audit context
  const recommendation = useMemo(
    () => computeRecommendation(state.selectedNeed!.ffpRaw, state.selectedNeed!.demandScore),
    [state.selectedNeed]
  )

  const auditContext = useMemo(
    () => computeAuditContext(state.selectedNeed!.ta, state.selectedNeed!.demandScore),
    [state.selectedNeed]
  )

  // Map action to display label and color
  const actionLabels = {
    reuse: { label: "Reuse Asset", color: "bg-green-600 hover:bg-green-700 dark:bg-green-700" },
    source: { label: "Source New RFP", color: "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700" },
    defer: { label: "Defer", color: "bg-gray-600 hover:bg-gray-700 dark:bg-gray-700" },
    monitor: { label: "Monitor", color: "bg-purple-600 hover:bg-purple-700 dark:bg-purple-700" },
  }

  const actionConfig = actionLabels[recommendation.action]
  const confidencePercent = (recommendation.confidence * 100).toFixed(0)

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Slice 3.2: Recommendation banner with confidence indicator */}
      <div className="rounded-lg border border-border/40 bg-blue-50 p-6 dark:bg-blue-900/10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground">Recommended Action</h3>
            <div className="mt-3 space-y-2">
              <div className="text-lg font-bold text-foreground">{actionConfig.label}</div>
              <p className="text-sm text-muted-foreground">{recommendation.rationale}</p>
            </div>
          </div>
          <div className="ml-4 flex flex-col items-end gap-2">
            <div className="text-xs text-muted-foreground">Confidence</div>
            <div className="text-2xl font-bold text-primary">{confidencePercent}%</div>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${confidencePercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Estimated timeline if applicable */}
        {recommendation.estimatedDaysToSource && (
          <div className="mt-4 border-t border-blue-200 dark:border-blue-800 pt-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>Estimated timeline: {recommendation.estimatedDaysToSource} business days</span>
            </div>
          </div>
        )}
      </div>

      {/* Slice 3.3: Portfolio audit context */}
      <div className="rounded-lg border border-border/40 bg-amber-50 p-6 dark:bg-amber-900/10">
        <h3 className="text-sm font-semibold text-muted-foreground">Portfolio Audit Context</h3>
        <div className="mt-4 space-y-3">
          {/* Related requests */}
          {auditContext.relatedRequests.length > 0 && (
            <div className="flex items-start gap-2">
              <Users className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-foreground">Related Requests</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {auditContext.relatedRequests.join(", ")}
                </div>
              </div>
            </div>
          )}

          {/* Intercept recommendation */}
          <div className="flex items-start gap-2">
            <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-foreground">Intercept Status</div>
              <div className="text-xs text-muted-foreground mt-1">
                {auditContext.interceptRecommendation === "intercept"
                  ? "🔴 Intercept recommended — high-priority opportunity"
                  : "🟢 Standard processing"}
              </div>
            </div>
          </div>

          {/* Estimated savings */}
          {auditContext.estimatedSavings && (
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-foreground">Estimated Savings</div>
                <div className="text-xs text-muted-foreground mt-1">
                  ${(auditContext.estimatedSavings / 1000).toFixed(0)}K by consolidating requests
                </div>
              </div>
            </div>
          )}

          {/* Risk factors */}
          {auditContext.riskFactors.length > 0 && (
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-foreground">Risk Factors</div>
                <ul className="text-xs text-muted-foreground mt-1 space-y-0.5">
                  {auditContext.riskFactors.map((factor, i) => (
                    <li key={i}>• {factor}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Slice 3.4: Decision buttons */}
      <div className="flex gap-3 border-t border-border pt-6">
        <button
          onClick={() => {
            if (onDecisionMade) {
              onDecisionMade({
                action: recommendation.action,
                timestamp: new Date().toISOString(),
              })
            }
          }}
          className={`flex-1 rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors ${actionConfig.color}`}
        >
          {actionConfig.label}
        </button>
        <button
          onClick={() => {
            if (onDecisionMade) {
              onDecisionMade({
                action: "monitor",
                timestamp: new Date().toISOString(),
              })
            }
          }}
          className="flex-1 rounded-md bg-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-300 transition-colors dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
        >
          Review Again
        </button>
      </div>
    </div>
  )
}
