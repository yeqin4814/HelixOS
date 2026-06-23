import React, { useEffect, useState } from "react"
import { ChevronDown } from "lucide-react"
import type { StrategyNeed, StrategyToolState, StrategyBand } from "../types"
import { getCoverageBoardAction } from "@/lib/actions/ta-coverage-actions"
import { buildDemandHeatmap, PHARM_FUNCTIONS, type PharmFunction, type DemandHeatmap } from "@/lib/domain/partnerships/demand-heatmap"
import type { CoverageBoard } from "@/lib/domain/partnerships/coverage-board"
import type { PortfolioTier, UnmetNeedBand } from "@/lib/domain/partnerships/unmet-need-index"

// Map PortfolioTier (T1/T2/T3) to StrategyNeed tier format
function mapTierToNeedTier(tier: PortfolioTier): "critical" | "high" | "medium" | "low" {
  const tierMap: Record<PortfolioTier, "critical" | "high" | "medium" | "low"> = {
    T1: "critical",
    T2: "high",
    T3: "medium",
  }
  return tierMap[tier]
}

// Map domain UnmetNeedBand to StrategyBand
function mapBandToStrategyBand(band: UnmetNeedBand): StrategyBand {
  const bandMap: Record<UnmetNeedBand, StrategyBand> = {
    "CRITICAL GAP": "critical",
    "TEMPORAL GAP": "high",
    "OPTIMIZE": "medium",
    "WATCHLIST": "low",
  }
  return bandMap[band]
}

interface SensePhaseProps {
  state: StrategyToolState
  onNeedSelected: (need: StrategyNeed) => void
}

/**
 * SENSE Phase: Discovery and ranking of unmet needs
 * - Heatmap grid (left sidebar, collapsible)
 * - Ranked gaps list (main area, filtered by selected TA)
 * - Need detail pane (right sidebar)
 */
export function SensePhase({ state, onNeedSelected }: SensePhaseProps) {
  const [heatmap, setHeatmap] = useState<DemandHeatmap | null>(null)
  const [board, setBoard] = useState<CoverageBoard | null>(null)
  const [loading, setLoading] = useState(true)
  const [heatmapCollapsed, setHeatmapCollapsed] = useState(false)
  const [selectedTa, setSelectedTa] = useState<string | null>(state.selectedNeed?.ta ?? null)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const [newHeatmap, newBoard] = await Promise.all([
          Promise.resolve(buildDemandHeatmap()),
          getCoverageBoardAction(),
        ])
        setHeatmap(newHeatmap)
        setBoard(newBoard)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Extract unique TAs from heatmap for sidebar
  const tas = heatmap ? Array.from(new Set(heatmap.cells.flat().map((c) => c.ta))).sort() : []

  // Filter gaps by selected TA
  const filteredGaps = board
    ? selectedTa
      ? board.gaps.filter((g) => g.ta === selectedTa)
      : board.gaps
    : []

  // Tier badge styling
  const tierBgClass = {
    critical: "bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-100",
    high: "bg-orange-100 dark:bg-orange-950 text-orange-900 dark:text-orange-100",
    medium: "bg-yellow-100 dark:bg-yellow-950 text-yellow-900 dark:text-yellow-100",
    low: "bg-green-100 dark:bg-green-950 text-green-900 dark:text-green-100",
  }

  return (
    <div className="flex flex-1 flex-col lg:flex-row gap-4 p-4 lg:p-6">
      {/* Left sidebar: Heatmap (collapsible, stacks on mobile) */}
      <div className={`transition-all duration-200 lg:border-r border-border lg:pr-4 ${
        heatmapCollapsed ? "w-full lg:w-16" : "w-full lg:w-80"
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-sm font-semibold text-muted-foreground ${
            heatmapCollapsed ? "hidden lg:inline" : ""
          }`}>
            Demand Heatmap
          </h3>
          <button
            onClick={() => setHeatmapCollapsed(!heatmapCollapsed)}
            className="p-1 hover:bg-muted rounded lg:block"
            title={heatmapCollapsed ? "Expand" : "Collapse"}
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                heatmapCollapsed ? "-rotate-90" : ""
              }`}
            />
          </button>
        </div>

        {!heatmapCollapsed && (
          <div className="space-y-2">
            {loading ? (
              <div className="text-xs text-muted-foreground">Loading...</div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-1 lg:space-y-1">
                {tas.map((ta) => (
                  <button
                    key={ta}
                    onClick={() => setSelectedTa(selectedTa === ta ? null : ta)}
                    className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition-colors ${
                      selectedTa === ta
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    {ta.charAt(0).toUpperCase() + ta.slice(1)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main: Ranked gaps list (flex-1 on mobile, can scroll) */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground">
            Ranked Unmet Needs
            {selectedTa && ` — ${selectedTa.charAt(0).toUpperCase() + selectedTa.slice(1)}`}
          </h3>
          {board && (
            <span className="text-xs text-muted-foreground">
              {filteredGaps.length} gaps
            </span>
          )}
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {loading ? (
            <div className="text-xs text-muted-foreground">Loading gaps...</div>
          ) : filteredGaps.length === 0 ? (
            <div className="text-xs text-muted-foreground">No gaps for selected TA</div>
          ) : (
            filteredGaps.map((gap) => {
              const needKey = `${gap.ta}:${gap.useCase}`
              const isSelected = state.selectedNeed && 
                state.selectedNeed.ta === gap.ta && 
                state.selectedNeed.useCase === gap.useCase

              return (
                <button
                  key={needKey}
                  onClick={() =>
                    onNeedSelected({
                      ta: gap.ta,
                      useCase: gap.useCase,
                      tier: mapTierToNeedTier(gap.tier),
                      ffpRaw: gap.ffpRaw,
                      demandScore: gap.demandScore,
                      band: mapBandToStrategyBand(gap.band),
                      existingAssets: undefined,
                    })
                  }
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/10 dark:bg-primary/20"
                      : "border-border/40 hover:border-border/80 hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm text-foreground truncate">
                        {gap.useCase}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        FFP: {(gap.ffpRaw * 100).toFixed(0)}% • Demand: {(gap.demandScore * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                      tierBgClass[gap.band.toLowerCase() as keyof typeof tierBgClass] ||
                      tierBgClass.low
                    }`}>
                      {gap.band}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Right sidebar: Need detail (hidden on mobile, visible on lg+) */}
      {state.selectedNeed && (
        <div className="hidden lg:block w-full lg:w-80 border-l border-border pl-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-4">
            Need Details
          </h3>
          <div className="space-y-4 rounded-lg border border-border/40 bg-muted/20 p-4">
            <div>
              <div className="text-xs text-muted-foreground">TA</div>
              <div className="font-medium text-foreground mt-1">
                {state.selectedNeed.ta.charAt(0).toUpperCase() + state.selectedNeed.ta.slice(1)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Use Case</div>
              <div className="font-medium text-foreground mt-1">
                {state.selectedNeed.useCase}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Tier</div>
              <div className="mt-1">
                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                  tierBgClass[state.selectedNeed.band.toLowerCase() as keyof typeof tierBgClass] ||
                  tierBgClass.low
                }`}>
                  {state.selectedNeed.band}
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">FFP Coverage</div>
              <div className="font-medium text-foreground mt-1">
                {(state.selectedNeed.ffpRaw * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Demand Score</div>
              <div className="font-medium text-foreground mt-1">
                {(state.selectedNeed.demandScore * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
