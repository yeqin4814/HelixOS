import React from "react"
import type { StrategyToolState } from "../types"

interface DecidePhaseProps {
  state: StrategyToolState
}

/**
 * DECIDE Phase: Recommendation and portfolio audit context
 * - Recommendation banner (AI-generated disposition)
 * - Portfolio audit context (related requests, intercept risk)
 * - Action buttons (Reuse / Source / Defer / Monitor)
 */
export function DecidePhase({ state }: DecidePhaseProps) {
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

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Recommendation banner */}
      <div className="rounded-lg border border-border/40 bg-blue-50 p-6 dark:bg-blue-900/10">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Recommended Action
        </h3>
        <div className="mt-4 space-y-2 rounded-lg border border-border bg-muted/20 p-4">
          <div className="text-sm text-muted-foreground">
            [Disposition recommendation coming in Phase 3]
          </div>
        </div>
      </div>

      {/* Portfolio audit context */}
      <div className="rounded-lg border border-border/40 bg-amber-50 p-6 dark:bg-amber-900/10">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Portfolio Audit Context
        </h3>
        <div className="mt-4 space-y-2 rounded-lg border border-border bg-muted/20 p-4">
          <div className="text-sm text-muted-foreground">
            [Audit results coming in Phase 3]
          </div>
        </div>
      </div>

      {/* Decision buttons */}
      <div className="flex gap-3 border-t border-border pt-6">
        <button
          disabled
          className="flex-1 rounded-md bg-green-600/80 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Reuse Asset
        </button>
        <button
          disabled
          className="flex-1 rounded-md bg-blue-600/80 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Source New RFP
        </button>
        <button
          disabled
          className="flex-1 rounded-md bg-gray-600/80 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Defer
        </button>
        <button
          disabled
          className="flex-1 rounded-md bg-purple-600/80 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Monitor
        </button>
      </div>
    </div>
  )
}
