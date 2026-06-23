import React from "react"
import type { StrategyNeed, StrategyToolState } from "../types"

interface SensePhaseProps {
  state: StrategyToolState
  onNeedSelected: (need: StrategyNeed) => void
}

/**
 * SENSE Phase: Discovery and ranking of unmet needs
 * - Heatmap grid (left sidebar)
 * - Ranked gaps list (main area)
 * - Need detail pane (right sidebar)
 */
export function SensePhase({ state, onNeedSelected }: SensePhaseProps) {
  return (
    <div className="flex flex-1 gap-4 p-6">
      {/* Left sidebar: Heatmap */}
      <div className="w-80 border-r border-border pr-4">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Demand Heatmap
        </h3>
        <div className="mt-4 space-y-2 rounded-lg border border-border/40 bg-muted/20 p-4">
          <div className="text-xs text-muted-foreground">
            [Heatmap grid coming in Phase 2]
          </div>
        </div>
      </div>

      {/* Main: Ranked gaps */}
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Ranked Unmet Needs
        </h3>
        <div className="mt-4 space-y-2 rounded-lg border border-border/40 bg-muted/20 p-4">
          <div className="text-xs text-muted-foreground">
            [Coverage board list coming in Phase 2]
          </div>
        </div>
      </div>

      {/* Right sidebar: Need detail */}
      {state.selectedNeed && (
        <div className="w-80 border-l border-border pl-4">
          <h3 className="text-sm font-semibold text-muted-foreground">
            Need Details
          </h3>
          <div className="mt-4 space-y-3 rounded-lg border border-border/40 bg-muted/20 p-4">
            <div>
              <div className="text-xs text-muted-foreground">TA</div>
              <div className="font-medium text-foreground">
                {state.selectedNeed.ta}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Use Case</div>
              <div className="font-medium text-foreground">
                {state.selectedNeed.useCase}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Tier</div>
              <div className="font-medium text-foreground">
                {state.selectedNeed.tier}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
