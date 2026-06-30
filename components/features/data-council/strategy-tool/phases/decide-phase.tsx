import React, { useMemo } from "react"
import { AlertCircle, CheckCircle, Clock, TrendingUp, Users } from "lucide-react"
import type { StrategyToolState } from "../types"
import {
  computeRecommendation,
  computeAuditContext,
  getActionConfig,
} from "../../../../../lib/services/strategy-tool/recommendation-helpers"

interface DecidePhaseProps {
  state: StrategyToolState
  onDecisionMade?: (decision: DecidePhaseProps["state"]["decision"]) => void
}

/**
 * DECIDE Phase: Recommendation and portfolio audit context
 * - Recommendation banner (AI-generated disposition)
 * - Portfolio audit context (related requests, intercept risk)
 * - Action buttons (Reuse / Source / Defer / Monitor)
 * 
 * Recommendation logic extracted to: lib/services/strategy-tool/recommendation-helpers.ts
 */


export function DecidePhase({ state, onDecisionMade }: DecidePhaseProps) {
  const selectedNeed = state.selectedNeed

  // Hooks must execute in a stable order for every render.
  const recommendation = useMemo(
    () =>
      selectedNeed
        ? computeRecommendation(selectedNeed.ffpRaw, selectedNeed.demandScore)
        : null,
    [selectedNeed]
  )

  const auditContext = useMemo(
    () =>
      selectedNeed
        ? computeAuditContext(selectedNeed.ta, selectedNeed.demandScore)
        : null,
    [selectedNeed]
  )

  if (!selectedNeed || !recommendation || !auditContext) {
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

  // Map action to display label and color
  const actionConfig = getActionConfig(recommendation.action)
  const confidencePercent = (recommendation.confidence * 100).toFixed(0)

  return (
    <div className="flex-1 space-y-6 p-6" data-testid="decide-phase">
      {/* Slice 3.2: Recommendation banner with confidence indicator */}
      <div className="rounded-lg border border-border/40 bg-blue-50 p-6 dark:bg-blue-900/10" data-testid="recommendation-section">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground">Recommended Action</h3>
            <div className="mt-3 space-y-2">
              <div className="text-lg font-bold text-foreground" data-testid="action-badge">{actionConfig.label}</div>
              <p className="text-sm text-muted-foreground" data-testid="recommendation-rationale">{recommendation.rationale}</p>
            </div>
          </div>
          <div className="ml-4 flex flex-col items-end gap-2">
            <div className="text-xs text-muted-foreground">Confidence</div>
            <div className="text-2xl font-bold text-primary" data-testid="confidence-score">{confidencePercent}%</div>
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
      <div className="rounded-lg border border-border/40 bg-amber-50 p-6 dark:bg-amber-900/10" data-testid="audit-section">
        <h3 className="text-sm font-semibold text-muted-foreground">Portfolio Audit Context</h3>
        <div className="mt-4 space-y-3">
          {/* Related requests */}
          {auditContext.relatedRequests.length > 0 && (
            <div className="flex items-start gap-2" data-testid="related-requests">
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
          <div className="flex items-start gap-2" data-testid="intercept-recommendation">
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
                  {auditContext.riskFactors.map((factor: string, i: number) => (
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
          data-testid="action-button"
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
          data-testid="review-button"
        >
          Review Again
        </button>
      </div>
    </div>
  )
}
