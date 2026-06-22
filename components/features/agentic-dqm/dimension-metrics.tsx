"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";
import { Progress } from "@/components/atomic/progress";
import type { Score } from "@/packages/core/agents/src/agentic-dqm/types";

/**
 * Self-contained view model for the dimension panel. Decoupled from
 * `AssessmentResult['dimensionScores']` (M8 Phase 0c) so the evolving two-tier
 * model can change the assessment shape without breaking this presenter.
 *
 * Fit factors (`bias`, `granularity`) are `Score | null`: `null` means "not
 * assessed" (no use-case fit profile attached) and renders as a dash — NEVER a
 * fabricated 0, which would be indistinguishable from a measured zero (M8
 * unmeasured≠zero invariant).
 */
export interface DimensionMetricsData {
    timeliness: Score;
    completeness: Score;
    bias: Score | null;
    granularity: Score | null;
}

interface DimensionMetricsProps {
    dimensionScores: DimensionMetricsData;
}

/**
 * SRP: Component for rendering dimension-specific metrics.
 */
export function DimensionMetrics({ dimensionScores }: DimensionMetricsProps) {
    const dimensions: { label: string; value: Score | null }[] = [
        { label: "Timeliness", value: dimensionScores.timeliness },
        { label: "Completeness", value: dimensionScores.completeness },
        { label: "Bias Representation", value: dimensionScores.bias },
        { label: "Granularity Match", value: dimensionScores.granularity }
    ];

    return (
        <Card className="lg:col-span-2 bg-background/50 border-border shadow-none">
            <CardHeader className="p-5">
                <CardTitle className="text-sm font-semibold text-foreground">Fit to Purpose Dimensions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 p-5 pt-0">
                {dimensions.map((dim) => {
                    const assessed = dim.value !== null;
                    return (
                        <div key={dim.label} className="p-3 rounded-lg border border-border bg-background/50">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">{dim.label}</span>
                                <span className={assessed ? "text-primary font-semibold text-xs" : "text-muted-foreground text-xs"}>
                                    {assessed ? `${dim.value}%` : "Not assessed"}
                                </span>
                            </div>
                            <Progress value={assessed ? (dim.value as number) : 0} className="h-2 bg-muted"
                                indicatorClassName={assessed ? "bg-blue-500" : "bg-muted-foreground/30"}
                            />
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}
