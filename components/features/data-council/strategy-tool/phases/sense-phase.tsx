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
  const [selectedPharmFunction, setSelectedPharmFunction] = useState<PharmFunction | null>(null)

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

  // Filter gaps by selected TA and/or PharmFunction
  const filteredGaps = board
    ? board.gaps.filter((g) => {
        // Filter by TA if selected
        if (selectedTa && g.ta !== selectedTa) return false
        // For now, PharmFunction filtering is for UI state tracking only
        // (actual filtering would need mapping between gap.useCase and cell.needs)
        return true
      })
    : []

  // Coverage score styling helper
  const getCellColorClass = (score: number): string => {
    if (score >= 0.75) return "bg-emerald-500 dark:bg-emerald-600"
    if (score >= 0.5) return "bg-yellow-500 dark:bg-yellow-600"
    if (score >= 0.25) return "bg-orange-500 dark:bg-orange-600"
    return "bg-rose-500 dark:bg-rose-600"
  }

  const getCellTextColor = (score: number): string => {
    if (score >= 0.75) return "text-emerald-900 dark:text-emerald-100"
    if (score >= 0.5) return "text-yellow-900 dark:text-yellow-100"
    if (score >= 0.25) return "text-orange-900 dark:text-orange-100"
    return "text-rose-900 dark:text-rose-100"
  }

  // Tier badge styling
  const tierBgClass = {
    critical: "bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-100",
    high: "bg-orange-100 dark:bg-orange-950 text-orange-900 dark:text-orange-100",
    medium: "bg-yellow-100 dark:bg-yellow-950 text-yellow-900 dark:text-yellow-100",
    low: "bg-green-100 dark:bg-green-950 text-green-900 dark:text-green-100",
  }

  return (
    <div className="flex flex-1 flex-col lg:flex-row gap-4 p-4 lg:p-6" data-testid="sense-phase">
      {/* Left sidebar: Heatmap (collapsible, stacks on mobile) */}
      <div className={`transition-all duration-200 lg:border-r border-border lg:pr-4 ${
        heatmapCollapsed ? "w-full lg:w-16" : "w-full lg:w-80"
      }`} data-testid="heatmap-sidebar">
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
          <div className="space-y-3">
            {loading ? (
              <div className="text-xs text-muted-foreground">Loading...</div>
            ) : !heatmap || heatmap.cells.length === 0 ? (
              <div className="text-xs text-muted-foreground">No heatmap data</div>
            ) : (
              <>
                {/* Column headers (PharmFunctions) */}
                <div className="grid gap-1" style={{ gridTemplateColumns: `60px repeat(${PHARM_FUNCTIONS.length}, 1fr)` }}>
                  <div></div>
                  {PHARM_FUNCTIONS.map((pf) => (
                    <div key={pf.id} className="text-xs font-semibold text-center truncate text-muted-foreground px-1" title={pf.label}>
                      {pf.label.split(" ")[0]}
                    </div>
                  ))}

                  {/* Row headers (TAs) + cells */}
                  {heatmap.cells.map((row, taIdx) => (
                    <React.Fragment key={taIdx}>
                      <div className="text-xs font-semibold text-right truncate text-muted-foreground pr-2" title={row[0]?.ta || ""}>
                        {row[0]?.ta.substring(0, 3).toUpperCase()}
                      </div>
                      {row.map((cell) => {
                        const cellId = `${cell.ta}:${cell.pharmFunction}`
                        const isSelected = selectedTa === cell.ta && selectedPharmFunction === cell.pharmFunction
                        return (
                          <button
                            key={cellId}
                            onClick={() => {
                              setSelectedTa(selectedTa === cell.ta ? null : cell.ta)
                              setSelectedPharmFunction(isSelected ? null : cell.pharmFunction)
                            }}
                            className={`relative h-12 rounded border-2 transition-all ${
                              isSelected
                                ? "border-primary ring-2 ring-primary ring-offset-1"
                                : "border-border/20 hover:border-border/50"
                            }`}
                            data-testid={`heatmap-cell-${cellId}`}
                            title={`${cell.ta} × ${cell.pharmFunction}\n${(cell.coverageScore * 100).toFixed(0)}% covered\n${cell.needs.length} needs`}
                          >
                            <div className={`absolute inset-1 rounded ${getCellColorClass(cell.coverageScore)}`} />
                            <div className={`relative flex items-center justify-center h-full font-bold text-xs ${getCellTextColor(cell.coverageScore)}`}>
                              {(cell.coverageScore * 100).toFixed(0)}%
                            </div>
                          </button>
                        )
                      })}
                    </React.Fragment>
                  ))}
                </div>

                {/* Legend */}
                <div className="mt-4 pt-3 border-t border-border/30 space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-emerald-500" />
                    <span className="text-muted-foreground">75%+ Covered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-yellow-500" />
                    <span className="text-muted-foreground">50–75%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-orange-500" />
                    <span className="text-muted-foreground">25–50%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-rose-500" />
                    <span className="text-muted-foreground">&lt;25%</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Main: Ranked gaps list (flex-1 on mobile, can scroll) */}
      <div className="flex-1 min-w-0" data-testid="gaps-list-section">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground">
            Ranked Unmet Needs
            {selectedTa && ` — ${selectedTa.charAt(0).toUpperCase() + selectedTa.slice(1)}`}
            {selectedPharmFunction && ` (${PHARM_FUNCTIONS.find((pf) => pf.id === selectedPharmFunction)?.label})`}
          </h3>
          {board && (
            <span className="text-xs text-muted-foreground">
              {filteredGaps.length} gaps
            </span>
          )}
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-2" data-testid="gaps-list">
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
                  data-testid="gap-item"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm text-foreground truncate" data-testid="gap-ta">
                        {gap.ta}
                      </div>
                      <div className="font-medium text-sm text-foreground truncate" data-testid="gap-use-case">
                        {gap.useCase}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        FFP: {(gap.ffpRaw * 100).toFixed(0)}% • Demand: {(gap.demandScore * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                      tierBgClass[gap.band.toLowerCase() as keyof typeof tierBgClass] ||
                      tierBgClass.low
                    }`} data-testid="tier-badge">
                      {gap.band}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Right sidebar: Need detail or filtered summary (hidden on mobile, visible on lg+) */}
      <div className="hidden lg:block w-full lg:w-80 border-l border-border pl-4" data-testid="need-detail-pane">
        {state.selectedNeed ? (
          <>
            <h3 className="text-sm font-semibold text-muted-foreground mb-4">
              Need Details
            </h3>
            <div className="space-y-4 rounded-lg border border-border/40 bg-muted/20 p-4">
              <div>
                <div className="text-xs text-muted-foreground">TA</div>
                <div className="font-medium text-foreground mt-1" data-testid="detail-ta">
                  {state.selectedNeed.ta.charAt(0).toUpperCase() + state.selectedNeed.ta.slice(1)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Use Case</div>
                <div className="font-medium text-foreground mt-1" data-testid="detail-use-case">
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
          </>
        ) : selectedTa ? (
          <>
            <h3 className="text-sm font-semibold text-muted-foreground mb-4">
              Filtered Results
            </h3>
            <div className="space-y-3 rounded-lg border border-border/40 bg-muted/20 p-4">
              <div>
                <div className="text-xs text-muted-foreground">Therapeutic Area</div>
                <div className="font-medium text-foreground mt-1 capitalize">
                  {selectedTa.replace(/-/g, " ")}
                </div>
              </div>
              {selectedPharmFunction && (
                <div>
                  <div className="text-xs text-muted-foreground">Pharma Function</div>
                  <div className="font-medium text-foreground mt-1">
                    {PHARM_FUNCTIONS.find((pf) => pf.id === selectedPharmFunction)?.label}
                  </div>
                </div>
              )}
              <div>
                <div className="text-xs text-muted-foreground">Matching Gaps</div>
                <div className="text-lg font-bold text-foreground mt-1">
                  {filteredGaps.length}
                </div>
              </div>
              {filteredGaps.length > 0 && (
                <div className="pt-2 border-t border-border/20">
                  <div className="text-xs text-muted-foreground mb-2">Top Gaps</div>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {filteredGaps.slice(0, 5).map((gap) => (
                      <div key={`${gap.ta}:${gap.useCase}`} className="text-xs text-foreground/70 truncate">
                        {gap.useCase.replace(/-/g, " ")}
                      </div>
                    ))}
                    {filteredGaps.length > 5 && (
                      <div className="text-xs text-muted-foreground italic">
                        +{filteredGaps.length - 5} more
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
