"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BrainCircuit, ShieldAlert, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { AssessmentResult, Score } from "@/lib/agents/agentic-dqm/types";

interface ConfidenceScorecardProps {
    assessment: AssessmentResult;
}

/**
 * SRP: Component for rendering the circular Data Trust Score.
 */
function ScoreCircle({ score, verdict }: { score: Score; verdict: string }) {
    return (
        <Card className="md:col-span-1 border-border relative overflow-hidden bg-background/50 shadow-none">
            <CardHeader className="p-5">
                <CardTitle className="text-[11px] font-black text-foreground uppercase tracking-widest">Data Trust Score</CardTitle>
                <CardDescription className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">Overall Fit-for-Purpose</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center pt-0 pb-6">
                <div className="relative h-28 w-28 flex items-center justify-center">
                    <svg className="h-full w-full rotate-[-90deg]">
                        <circle
                            cx="56"
                            cy="56"
                            r="48"
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth="8"
                            className="text-muted/30"
                        />
                        <circle
                            cx="56"
                            cy="56"
                            r="48"
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth="8"
                            strokeDasharray={301.59}
                            strokeDashoffset={301.59 - (301.59 * score) / 100}
                            strokeLinecap="round"
                            className="text-blue-500 transition-all duration-1000 ease-out"
                        />
                    </svg>
                    <span className="absolute text-3xl font-black text-foreground italic">{score}</span>
                </div>
                <Badge className={cn(
                    "mt-6 font-black uppercase tracking-tighter text-[11px] px-3 py-1 ring-1",
                    verdict === 'FIT' ? "bg-emerald-50 text-emerald-700 ring-emerald-100" :
                        verdict === 'UNFIT' ? "bg-red-50 text-red-700 ring-red-100" :
                            "bg-amber-50 text-amber-700 ring-amber-100"
                )}>
                    {verdict}
                </Badge>
            </CardContent>
        </Card>
    );
}

/**
 * SRP: Component for rendering dimension-specific metrics.
 */
function DimensionMetrics({ dimensionScores }: { dimensionScores: AssessmentResult['dimensionScores'] }) {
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

/**
 * SRP: Component for rendering qualitative insights (Reasoning & Risks).
 */
function InsightsPanel({ reasoning, risks }: { reasoning: string[]; risks: string[] }) {
    const getReasoningIcon = (text: string) => {
        const lower = text.toLowerCase();
        if (lower.includes('high') || lower.includes('correct') || lower.includes('fidelity') || lower.includes('verified') || lower.includes(' soc-2') || lower.includes('production-grade')) {
            return <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />;
        }
        if (lower.includes('drift') || lower.includes('null') || lower.includes('variation') || lower.includes('noise') || lower.includes('skewed') || lower.includes('risk')) {
            return <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />;
        }
        return <Info className="h-3 w-3 text-blue-400 shrink-0 mt-0.5" />;
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-background/50 border-border overflow-hidden shadow-none">
                <CardHeader className="py-3 px-5 bg-muted/20 border-b border-border">
                    <CardTitle className="text-[11px] font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                        <BrainCircuit className="h-3.5 w-3.5 text-blue-500" />
                        Reasoning
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                    <ul className="space-y-3">
                        {reasoning.map((r, i) => (
                            <li key={i} className="flex gap-2 text-[11px] font-medium leading-tight text-muted-foreground">
                                {getReasoningIcon(r)}
                                {r}
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            <Card className="bg-destructive/5 border-destructive/15 overflow-hidden shadow-none">
                <CardHeader className="py-3 px-5 bg-destructive/10 border-b border-destructive/10">
                    <CardTitle className="text-[11px] font-black text-destructive uppercase tracking-widest flex items-center gap-2">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Critical Risks
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                    <ul className="space-y-3">
                        {risks.map((r, i) => (
                            <li key={i} className="flex gap-2 text-[11px] font-bold leading-tight text-destructive/90">
                                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                {r}
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}

export function ConfidenceScorecard({ assessment }: ConfidenceScorecardProps) {
    return (
        <div className="flex flex-col gap-4">
            {/* Primary Metrics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <ScoreCircle score={assessment.fitScore} verdict={assessment.verdict} />
                <DimensionMetrics dimensionScores={assessment.dimensionScores} />
            </div>

            {/* Secondary Insights Row */}
            <InsightsPanel reasoning={assessment.reasoning} risks={assessment.risks} />
        </div>
    );
}
