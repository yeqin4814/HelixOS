"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AssessmentResult } from "@/lib/agents/agentic-dqm/types";

interface DimensionMetricsProps {
    dimensionScores: AssessmentResult['dimensionScores'];
}

/**
 * SRP: Component for rendering dimension-specific metrics.
 */
export function DimensionMetrics({ dimensionScores }: DimensionMetricsProps) {
    const dimensions = [
        { label: "Timeliness", value: dimensionScores.timeliness },
        { label: "Completeness", value: dimensionScores.completeness },
        { label: "Bias Representation", value: dimensionScores.bias },
        { label: "Granularity Match", value: dimensionScores.granularity }
    ];

    return (
        <Card className="lg:col-span-2 bg-background/50 border-border shadow-none">
            <CardHeader className="p-5">
                <CardTitle className="text-[11px] font-black text-foreground uppercase tracking-widest">Fit to Purpose Dimensions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 p-5 pt-0">
                {dimensions.map((dim) => (
                    <div key={dim.label} className="p-3 rounded-xl border border-border bg-background/50">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[11px] font-black uppercase text-muted-foreground tracking-tight">{dim.label}</span>
                            <span className="text-blue-500 font-mono font-bold text-xs">{dim.value}%</span>
                        </div>
                        <Progress value={dim.value} className="h-2 bg-muted"
                            indicatorClassName="bg-blue-500"
                        />
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
