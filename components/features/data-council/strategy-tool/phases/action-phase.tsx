import React from "react"
import type { StrategyToolState } from "../types"

interface ActionPhaseProps {
  state: StrategyToolState
}

/**
 * ACTION Phase: Execution flows
 * - Reuse Asset flow (asset selector + confirmation)
 * - Source New RFP flow (launcher + confirmation)
 * - Defer flow (review-date picker + notes)
 * - Monitor flow (alert configuration)
 */
export function ActionPhase({ state }: ActionPhaseProps) {
  if (!state.selectedNeed) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            No need selected. Complete SENSE → DECIDE first.
          </p>
        </div>
      </div>
    )
  }

  if (!state.decision) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            Complete the DECIDE phase first to see execution options.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Execution flow based on decision.action */}
      <div className="rounded-lg border border-border/40 bg-green-50 p-6 dark:bg-green-900/10">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Execution Plan
        </h3>
        <div className="mt-4 space-y-2 rounded-lg border border-border bg-muted/20 p-4">
          <div className="text-sm text-muted-foreground">
            [Execution flow for "{state.decision.action}" coming in Phase 4]
          </div>
        </div>
      </div>

      {/* Confirmation and commit button */}
      <div className="flex gap-3 border-t border-border pt-6">
        <button
          disabled
          className="flex-1 rounded-md bg-gray-600/80 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          disabled
          className="flex-1 rounded-md bg-green-600/80 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Execute & Record
        </button>
      </div>
    </div>
  )
}
