"use client";

import { AssessmentResult } from "@/packages/core/agents/src/agentic-dqm/types";
import { ScoreCircle } from "./score-circle";
import { DimensionMetrics, type DimensionMetricsData } from "./dimension-metrics";
import { InsightsPanel } from "./insights-panel";

interface ConfidenceScorecardProps {
    assessment: AssessmentResult;
}

/**
 * Maps an assessment onto the dimension panel's view model. `bias`/`granularity`
 * are fit-for-purpose concepts read from `fitProfile` (their canonical home since
 * Phase 0d). When no use-case fit profile is attached they are `null` ("not
 * assessed") — never a fabricated 0 (M8 unmeasured≠zero invariant).
 */
function toDimensionMetrics(assessment: AssessmentResult): DimensionMetricsData {
    const ds = assessment.dimensionScores;
    const fit = assessment.fitProfile;
    return {
        timeliness: ds.timeliness,
        completeness: ds.completeness,
        bias: fit?.bias ?? null,
        granularity: fit?.granularityMatch ?? null,
    };
}

/**
 * Helix OS - Confidence Scorecard
 * orchestrates decomposed components: ScoreCircle, DimensionMetrics, and InsightsPanel.
 * Implements US-011: Scorecard Decomposition & Responsive Grid.
 */
export function ConfidenceScorecard({ assessment }: ConfidenceScorecardProps) {
    return (
        <div className="flex flex-col gap-6">
            {/* Primary Metrics Row - Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-4">
                {/* ScoreCircle takes 1 column on tablet/desktop */}
                <div className="md:col-span-1">
                    <ScoreCircle score={assessment.fitScore} verdict={assessment.verdict} />
                </div>

                {/* DimensionMetrics takes 3 columns on tablet/desktop to fulfill the 4-column requirement */}
                <div className="md:col-span-3">
                    <DimensionMetrics dimensionScores={toDimensionMetrics(assessment)} />
                </div>
            </div>

            {/* Qualitative Insights Row */}
            <InsightsPanel reasoning={assessment.reasoning} risks={assessment.risks} />
        </div>
    );
}
