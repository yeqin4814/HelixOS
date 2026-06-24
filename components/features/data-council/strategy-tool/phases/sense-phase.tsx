import React, { useEffect, useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import type { StrategyNeed, StrategyToolState, StrategyBand, SuccessArtifact } from "../types"
import { InlineWorkflowRail } from "../inline-workflow-rail"
import { getCoverageBoardAction } from "@/lib/actions/ta-coverage-actions"
import { buildDemandHeatmap, PHARM_FUNCTIONS, NOVARTIS_THERAPEUTIC_AREAS, type PharmFunction, type DemandHeatmap, type NovartisTherapeuticArea } from "@/lib/domain/partnerships/demand-heatmap"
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

const TA_ACRONYMS: Record<NovartisTherapeuticArea, string> = {
  cardiovascular: "CVRM",
  immunology: "IMM",
  neuroscience: "NEURO",
  oncology: "ONC",
  ophthalmology: "OPH",
}

interface SensePhaseProps {
  state: StrategyToolState
  onNeedSelected: (need: StrategyNeed) => void
  onActionExecuted?: (artifact: SuccessArtifact) => void
}

interface DisplayGap {
  ta: string
  useCase: string
  tier: PortfolioTier
  ffpRaw: number
  demandScore: number
  band: UnmetNeedBand
}

/**
 * SENSE Phase: Discovery and ranking of unmet needs
 * - Heatmap grid (left sidebar, collapsible): Functions (rows) × TAs (columns)
 * - Brand drill-down (expandable): Shows individual products when TA is clicked
 * - Ranked gaps list (main area, filtered by selected TA)
 * - Inline workflow rail (right sidebar) - NEW in Phase 3
 */
export function SensePhase({ state, onNeedSelected, onActionExecuted }: SensePhaseProps) {
  const [heatmap, setHeatmap] = useState<DemandHeatmap | null>(null)
  const [board, setBoard] = useState<CoverageBoard | null>(null)
  const [loading, setLoading] = useState(true)
  const [heatmapCollapsed, setHeatmapCollapsed] = useState(false)
  const [selectedTa, setSelectedTa] = useState<string | null>(state.selectedNeed?.ta ?? null)
  const [selectedPharmFunction, setSelectedPharmFunction] = useState<PharmFunction | null>(null)
  const [expandedBrandTa, setExpandedBrandTa] = useState<NovartisTherapeuticArea | null>(null)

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

  const normalizeTa = (ta: string): string => ta.trim().toLowerCase()

  const coverageToBand = (covered: number): UnmetNeedBand => {
    if (covered < 0.25) return "CRITICAL GAP"
    if (covered < 0.5) return "TEMPORAL GAP"
    if (covered < 0.75) return "OPTIMIZE"
    return "WATCHLIST"
  }

  // Extract unique TAs from heatmap for sidebar
  const tas = heatmap ? Array.from(new Set(heatmap.cells.flat().map((c) => c.ta))).sort() : []

  // Filter gaps by selected TA and/or PharmFunction
  const filteredGaps = board
    ? board.gaps.filter((g) => {
        // Filter by TA if selected
        if (selectedTa && normalizeTa(g.ta) !== normalizeTa(selectedTa)) return false
        // For now, PharmFunction filtering is for UI state tracking only
        // (actual filtering would need mapping between gap.useCase and cell.needs)
        return true
      })
    : []

  const normalizedSelectedTa = selectedTa ? normalizeTa(selectedTa) : null
  const fallbackNeeds =
    heatmap && normalizedSelectedTa
      ? heatmap.cells
          .flat()
          .filter(
            (cell) =>
              normalizeTa(String(cell.ta)) === normalizedSelectedTa &&
              (!selectedPharmFunction || cell.pharmFunction === selectedPharmFunction)
          )
          .flatMap((cell) => cell.needs)
      : []

  const fallbackGapMap = new Map<string, DisplayGap>()
  for (const need of fallbackNeeds) {
    const key = `${need.ta}:${need.label}`
    if (fallbackGapMap.has(key)) continue
    fallbackGapMap.set(key, {
      ta: String(need.ta),
      useCase: need.label,
      tier: need.priority === 1 ? "T1" : need.priority === 2 ? "T2" : "T3",
      ffpRaw: need.covered,
      demandScore: 1 - need.covered,
      band: coverageToBand(need.covered),
    })
  }

  const boardDisplayGaps: DisplayGap[] = filteredGaps.map((g) => ({
    ta: g.ta,
    useCase: g.useCase,
    tier: g.tier,
    ffpRaw: g.ffpRaw,
    demandScore: g.demandScore,
    band: g.band,
  }))

  const displayGaps: DisplayGap[] =
    boardDisplayGaps.length > 0 ? boardDisplayGaps : [...fallbackGapMap.values()]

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
    <div className="flex flex-1 flex-col lg:flex-row gap-2 lg:gap-3 p-3 lg:p-4" data-testid="sense-phase">
        {/* Left sidebar: Heatmap (collapsible, scrollable on desktop per UI/UX rules) */}
      <div
          className={`transition-all duration-200 lg:border-r border-border/50 lg:pr-3 flex flex-col min-h-0 ${
            heatmapCollapsed ? "w-full lg:w-16" : "w-full lg:max-w-96"
        }`}
        data-testid="heatmap-sidebar"
      >
          {/* Header: Always visible, flex-shrink-0 prevents collapse */}
          <div className="flex items-center justify-between mb-2 flex-shrink-0">
          <h3 className={`text-sm font-semibold text-muted-foreground ${
            heatmapCollapsed ? "hidden lg:inline" : ""
          }`}>
            Demand Heatmap
          </h3>
          <button
            onClick={() => setHeatmapCollapsed(!heatmapCollapsed)}
              className="p-1 hover:bg-muted rounded lg:block transition-colors flex-shrink-0"
            title={heatmapCollapsed ? "Expand" : "Collapse"}
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                heatmapCollapsed ? "-rotate-90" : ""
              }`}
            />
          </button>
        </div>

          {/* Content: Scrollable container with contained overflow */}
          {!heatmapCollapsed && (
            <div className="space-y-3 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-2">
            {loading ? (
              <div className="text-xs text-muted-foreground">Loading...</div>
            ) : !heatmap || heatmap.cells.length === 0 ? (
              <div className="text-xs text-muted-foreground">No heatmap data</div>
            ) : (
              <>
                {/* ═══ Heatmap Grid: PharmFunctions (rows) × TAs (columns) ═══ */}
                  <div className="border border-border/30 rounded-lg overflow-x-auto bg-card/50">
                  {/* Header row: TA column names */}
                    <div className="grid gap-0 min-w-min" style={{ gridTemplateColumns: `120px repeat(${NOVARTIS_THERAPEUTIC_AREAS.length}, minmax(60px, 1fr))` }}>
                    <div className="bg-muted/40 border-b border-r border-border/20 p-2"></div>
                    {NOVARTIS_THERAPEUTIC_AREAS.map((ta) => (
                        <div
                          key={`header-${ta}`}
                          className="bg-muted/40 border-b border-r border-border/20 p-1.5 text-center"
                          title={ta.replace(/-/g, " ")}
                        >
                        <div className="text-xs font-semibold text-foreground">
                          {TA_ACRONYMS[ta]}
                        </div>
                      </div>
                    ))}

                    {/* Data rows: Functions (row headers) + cells */}
                    {heatmap.cells.map((row, fnIdx) => {
                      const fn = PHARM_FUNCTIONS[fnIdx]
                      return (
                        <React.Fragment key={`row-${fn.id}`}>
                            {/* Row header: PharmFunction label, truncate on mobile */}
                            <div className="bg-muted/40 border-b border-r border-border/20 p-1.5 flex items-center">
                              <div className="text-xs font-semibold text-foreground truncate" title={fn.label}>
                              {fn.label}
                            </div>
                          </div>

                          {/* Cells for this function × each TA */}
                          {row.map((cell) => {
                            const cellId = `${cell.pharmFunction}:${cell.ta}`
                            const isSelected = selectedTa === cell.ta && selectedPharmFunction === cell.pharmFunction
                            return (
                              <button
                                key={cellId}
                                onClick={() => {
                                  // Toggle by exact tile identity (TA + function) to avoid TA-only flip-flop behavior.
                                  if (isSelected) {
                                    setSelectedTa(null)
                                    setSelectedPharmFunction(null)
                                    setExpandedBrandTa(null)
                                    return
                                  }

                                  setSelectedTa(cell.ta as NovartisTherapeuticArea)
                                  setSelectedPharmFunction(cell.pharmFunction)
                                  setExpandedBrandTa(cell.ta as NovartisTherapeuticArea)
                                }}
                                  className={`relative border-b border-r border-border/20 transition-all cursor-pointer h-10 min-w-[60px] ${
                                  isSelected
                                    ? "ring-2 ring-primary ring-inset"
                                    : "hover:bg-muted/20"
                                }`}
                                data-testid={`heatmap-cell-${cellId}`}
                                title={`${fn.label} × ${cell.ta.replace(/-/g, " ")}\n${(cell.coverageScore * 100).toFixed(0)}% covered\n${cell.needs.length} needs\nClick to show brands`}
                              >
                                <div className={`absolute inset-0 ${getCellColorClass(cell.coverageScore)}`} />
                                  <div className={`relative flex items-center justify-center h-full font-bold text-xs ${getCellTextColor(cell.coverageScore)}`}>
                                  {(cell.coverageScore * 100).toFixed(0)}%
                                </div>
                              </button>
                            )
                          })}
                        </React.Fragment>
                      )
                    })}
                  </div>
                </div>

                {/* ═══ Brand Drill-Down Panel ═══ */}
                {expandedBrandTa && (
                  <div className="bg-card border border-border/30 rounded-lg p-3 mt-auto pt-2 max-h-48 overflow-y-auto overscroll-contain" data-testid="brand-panel">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-foreground capitalize">
                        {expandedBrandTa.replace(/-/g, " ")} Brands
                      </h4>
                      <button
                        onClick={() => setExpandedBrandTa(null)}
                        className="p-1 hover:bg-muted rounded flex-shrink-0 transition-colors"
                      >
                        ×
                      </button>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {heatmap.cells.flatMap((row) =>
                        row
                          .filter((cell) => cell.ta === expandedBrandTa)
                          .flatMap((cell) => cell.brands || [])
                      ).map((brand, idx) => (
                        <div
                          key={`${brand.name}-${idx}`}
                          className="flex items-center justify-between rounded-md bg-white/50 dark:bg-slate-800/50 p-2 text-xs"
                        >
                          <div>
                            <div className="font-medium text-foreground">{brand.name}</div>
                            <div className="text-muted-foreground">
                              {brand.needs.length} needs across functions
                            </div>
                          </div>
                          <div className={`px-2 py-1 rounded font-semibold ${getCellColorClass(brand.avgCoverage)} ${getCellTextColor(brand.avgCoverage)}`}>
                            {(brand.avgCoverage * 100).toFixed(0)}%
                            </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Legend */}
                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-foreground mb-2">Coverage Legend</div>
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
                  <div className="text-muted-foreground pt-1 mt-1 border-t border-border/20">
                    Click cell to show brands
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Main: Ranked gaps list (flex-1 on mobile, can scroll) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-0" data-testid="gaps-list-section">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-muted-foreground">
            Ranked Unmet Needs
            {selectedTa && ` — ${selectedTa.charAt(0).toUpperCase() + selectedTa.slice(1)}`}
            {selectedPharmFunction && ` (${PHARM_FUNCTIONS.find((pf) => pf.id === selectedPharmFunction)?.label})`}
          </h3>
          {(board || displayGaps.length > 0) && (
            <span className="text-xs text-muted-foreground">
              {displayGaps.length} gaps
            </span>
          )}
        </div>

        <div className="space-y-1.5 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-2" data-testid="gaps-list">
          {loading ? (
            <div className="text-xs text-muted-foreground">Loading gaps...</div>
          ) : displayGaps.length === 0 ? (
            <div className="text-xs text-muted-foreground">No gaps for selected TA</div>
          ) : (
            displayGaps.map((gap) => {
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
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/10 dark:bg-primary/15"
                      : "border-border/30 hover:border-border/70 hover:bg-muted/40 dark:hover:bg-slate-800/40"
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
                      <div className="text-xs text-muted-foreground mt-0.5">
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

      {/* Right sidebar: Inline workflow rail (Phase 3 new feature) */}
      <div className="hidden lg:flex flex-col w-full lg:w-80 border-l border-border/50 pl-3" data-testid="inline-workflow-rail">
        {state.selectedNeed ? (
          <>
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">
              Workflow
            </h3>
            <InlineWorkflowRail
              need={state.selectedNeed}
              ffpRaw={state.selectedNeed.ffpRaw}
              demandScore={state.selectedNeed.demandScore}
              onActionExecuted={onActionExecuted}
            />
          </>
        ) : selectedTa ? (
          <>
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">
              Filtered Results
            </h3>
            <div className="space-y-2 rounded-lg border border-border/30 bg-muted/15 dark:bg-slate-900/30 p-3">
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
                <div className="text-lg font-bold text-foreground mt-0.5">
                  {displayGaps.length}
                </div>
              </div>
              {displayGaps.length > 0 && (
                <div className="pt-1.5 border-t border-border/15">
                  <div className="text-xs text-muted-foreground mb-1">Top Gaps</div>
                  <div className="space-y-0.5 max-h-40 overflow-y-auto">
                    {displayGaps.slice(0, 5).map((gap) => (
                      <div key={`${gap.ta}:${gap.useCase}`} className="text-xs text-foreground/70 truncate">
                        {gap.useCase.replace(/-/g, " ")}
                      </div>
                    ))}
                    {displayGaps.length > 5 && (
                      <div className="text-xs text-muted-foreground italic">
                        +{displayGaps.length - 5} more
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
