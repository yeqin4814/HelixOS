"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle, XCircle, Info } from "lucide-react";
import { AssessmentResult } from "@/lib/agents/agentic-dqm/types";

interface ConfidenceScorecardProps {
    assessment: AssessmentResult;
}

export function ConfidenceScorecard({ assessment }: ConfidenceScorecardProps) {
    const getVerdictColor = (verdict: string) => {
        switch (verdict) {
            case 'FIT': return 'text-emerald-500 border-emerald-500';
            case 'CONDITIONAL': return 'text-amber-500 border-amber-500';
            case 'UNFIT': return 'text-red-500 border-red-500';
            default: return 'text-slate-500';
        }
    };

    const getVerdictIcon = (verdict: string) => {
        switch (verdict) {
            case 'FIT': return <CheckCircle className="h-6 w-6 text-emerald-500" />;
            case 'CONDITIONAL': return <AlertTriangle className="h-6 w-6 text-amber-500" />;
            case 'UNFIT': return <XCircle className="h-6 w-6 text-red-500" />;
            default: return <Info className="h-6 w-6 text-slate-500" />;
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Main Score Card */}
                <Card className="md:col-span-1 border-l-4 border-l-indigo-500 shadow-sm relative overflow-hidden bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
                    <CardHeader>
                        <CardTitle className="text-lg font-medium text-slate-600 dark:text-slate-300">Data Trust Score</CardTitle>
                        <CardDescription>Overall Fit-for-Purpose</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center p-4 bg-slate-50/50 dark:bg-slate-900/50 rounded-b-lg">
                        <div className="relative flex items-center justify-center h-32 w-32 rounded-full border-8 border-slate-200 dark:border-slate-700">
                            {/* Circular Progress (Visual approximation) */}
                            <svg className="absolute top-0 left-0 h-full w-full transform -rotate-90" viewBox="0 0 100 100">
                                <circle
                                    className={`text-indigo-500 stroke-current`}
                                    strokeWidth="8"
                                    strokeDasharray={`${assessment.fitScore * 2.8}, 283`} // Approx calc for circle
                                    fill="transparent"
                                    r="45"
                                    cx="50"
                                    cy="50"
                                />
                            </svg>
                            <span className="text-4xl font-bold text-slate-800 dark:text-white z-10">
                                {assessment.fitScore}
                            </span>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            {getVerdictIcon(assessment.verdict)}
                            <span className={`font-semibold ${getVerdictColor(assessment.verdict).split(' ')[0]}`}>
                                {assessment.verdict}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                {/* Dimension Breakdown */}
                <Card className="md:col-span-2 shadow-sm border-0 bg-slate-50 dark:bg-slate-900/40">
                    <CardHeader>
                        <CardTitle className="text-base">Dimension Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="space-y-0.5">
                            <div className="flex justify-between text-sm">
                                <span>Timeliness</span>
                                <span className="font-mono">{assessment.dimensionScores.timeliness}%</span>
                            </div>
                            <Progress value={assessment.dimensionScores.timeliness} className="h-2 bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="space-y-0.5">
                            <div className="flex justify-between text-sm">
                                <span>Completeness</span>
                                <span className="font-mono">{assessment.dimensionScores.completeness}%</span>
                            </div>
                            <Progress value={assessment.dimensionScores.completeness} className="h-2 bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="space-y-0.5">
                            <div className="flex justify-between text-sm">
                                <span>Bias Representation</span>
                                <span className="font-mono">{assessment.dimensionScores.bias}%</span>
                            </div>
                            <Progress value={assessment.dimensionScores.bias} className="h-2 bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="space-y-0.5">
                            <div className="flex justify-between text-sm">
                                <span>Granularity Match</span>
                                <span className="font-mono">{assessment.dimensionScores.granularity}%</span>
                            </div>
                            <Progress value={assessment.dimensionScores.granularity} className="h-2 bg-slate-200 dark:bg-slate-700" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Reasoning & Risks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="shadow-none border border-slate-200 dark:border-slate-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Info className="h-4 w-4 text-blue-500" />
                            Use-Case Reasoning
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                            {assessment.reasoning.map((reason, i) => (
                                <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                                    {reason}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                <Card className="shadow-none border border-amber-200 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="h-4 w-4" />
                            Identified Risks
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                            {assessment.risks.map((risk, i) => (
                                <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                                    {risk}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
