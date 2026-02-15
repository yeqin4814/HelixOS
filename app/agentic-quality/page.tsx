"use client";

import { useState, useEffect } from "react";
import { SelectionAssistant } from "@/components/domain/agentic-dqm/selection-assistant";
import { ConfidenceScorecard } from "@/components/domain/agentic-dqm/confidence-scorecard";
import { AssessmentResult } from "@/lib/agents/agentic-dqm/types";
import { Button } from "@/components/ui/button";
import { Sparkles, Activity, FileText, Loader2, CheckCircle, AlertCircle, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { useSentinel } from "@/hooks/use-sentinel";
import { DatasetSelector } from "@/components/domain/agentic-dqm/dataset-selector";
import { GovernanceTodoList } from "@/components/domain/agentic-dqm/governance-todo-list";
import { MOCK_DATASETS } from "@/lib/agents/agentic-dqm/data/mocks";

import { PageHeader } from "@/components/ui/page-header"

export default function AgenticQualityPage() {
    const { isSentinelRunning, scanResult, runSentinel } = useSentinel();
    const [activeDatasetId, setActiveDatasetId] = useState("ds-claims-2024");

    const activeDataset = MOCK_DATASETS.find(d => d.id === activeDatasetId) || MOCK_DATASETS[0];

    const [assessment, setAssessment] = useState<AssessmentResult>({
        datasetId: activeDataset.id,
        datasetName: activeDataset.name,
        fitScore: 65,
        verdict: 'CONDITIONAL',
        dimensionScores: {
            timeliness: 85,
            completeness: 60,
            bias: 45,
            granularity: 100
        },
        reasoning: [
            "Data freshness is acceptable based on recent ingestion.",
            "Granularity is suitable for most analyses.",
            "Critical: High null rates detected in key columns."
        ],
        risks: [
            "Missing diagnosis codes may undercount specific cohorts.",
            "Potential bias in geographic coverage."
        ]
    });

    useEffect(() => {
        setAssessment(prev => ({
            ...prev,
            datasetId: activeDataset.id,
            datasetName: activeDataset.name,
            fitScore: activeDataset.riskLevel === 'High' ? 45 : (activeDataset.riskLevel === 'Medium' ? 75 : 92),
            verdict: activeDataset.riskLevel === 'High' ? 'UNFIT' : (activeDataset.riskLevel === 'Medium' ? 'CONDITIONAL' : 'FIT')
        }));
    }, [activeDataset]);

    const handleTaskAction = (datasetId: string, actionType: string) => {
        setActiveDatasetId(datasetId);
    };

    return (
        <div className="h-full w-full bg-background dark:bg-slate-950 overflow-y-auto pb-10 no-scrollbar">
            <div className="max-w-7xl mx-auto px-6 pt-4">
                <PageHeader
                    title="Agentic Data Quality"
                    description="Advanced governance powered by semantic reasoning. Evaluate data by business intent."
                    icon={Sparkles}
                    className="mb-3"
                >
                    <div className="flex items-center gap-4">
                        <DatasetSelector activeDatasetId={activeDatasetId} onSelect={setActiveDatasetId} />
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2" />
                        <Button
                            onClick={runSentinel}
                            disabled={isSentinelRunning}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200 dark:shadow-none min-w-[170px]"
                        >
                            {isSentinelRunning ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Scanning...
                                </>
                            ) : (
                                <>
                                    <Activity className="mr-2 h-4 w-4" />
                                    Run Sentinel Check
                                </>
                            )}
                        </Button>
                        <Link href="/agentic-quality/profiling-report">
                            <Button variant="outline" className="border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                                <FileText className="mr-2 h-4 w-4" />
                                View Audit Log
                            </Button>
                        </Link>
                    </div>
                </PageHeader>

                <div className="mb-1 flex justify-end min-h-[20px]">
                    {scanResult && (
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium animate-in fade-in slide-in-from-right-4 duration-500 ${scanResult.status === 'success'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                            {scanResult.status === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                            {scanResult.message}
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-1 grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Sentinel Status</h3>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-foreground">Ingestion Hygiene</span>
                            <span className="flex items-center text-emerald-600 text-sm font-bold bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
                                Active
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-foreground">PHI Detection</span>
                            <span className="flex items-center text-emerald-600 text-sm font-bold bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Enabled
                            </span>
                        </div>
                        <div className="mt-4 pt-4 border-t border-border">
                            <div className="flex items-center gap-2 text-amber-600 text-sm">
                                <ShieldAlert className="h-4 w-4" />
                                <span>2 Quarantined Datasets (Last 24h)</span>
                            </div>
                        </div>
                    </div>

                    <GovernanceTodoList onTaskAction={handleTaskAction} />
                    <SelectionAssistant onAssessmentUpdate={setAssessment} />
                </div>

                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                        <div className="mb-4 pb-4 border-b border-border flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-foreground">Fit-for-Purpose Assessment</h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Assessing: <span className="font-semibold text-primary">{assessment.datasetName}</span>
                                </p>
                            </div>
                            <div className="text-right">
                                <span className="text-xs text-muted-foreground uppercase font-semibold">Intent</span>
                                <div className="text-sm font-medium text-foreground bg-accent px-3 py-1 rounded-full mt-1">
                                    Standard of Care Analysis
                                </div>
                            </div>
                        </div>

                        <ConfidenceScorecard assessment={assessment} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-card rounded-xl border border-border p-4 shadow-sm h-40 flex flex-col justify-center items-center text-center hover:bg-accent/50 transition-colors cursor-pointer group">
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                <Activity className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h3 className="font-semibold text-foreground">Semantic Graph</h3>
                            <p className="text-sm text-muted-foreground mt-1">Visualizing 12 entity relationships</p>
                            <Link href="/agentic-quality/semantic-graph">
                                <Button variant="link" className="text-blue-600 p-0 h-auto mt-2">Explore Graph &rarr;</Button>
                            </Link>
                        </div>
                        <div className="bg-card rounded-xl border border-border p-4 shadow-sm h-40 flex flex-col justify-center items-center text-center hover:bg-accent/50 transition-colors cursor-pointer group">
                            <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            <h3 className="font-semibold text-foreground">Data Profiling</h3>
                            <p className="text-sm text-muted-foreground mt-1">Deep profile of 14.5M rows</p>
                            <Link href="/agentic-quality/profiling-report">
                                <Button variant="link" className="text-purple-600 p-0 h-auto mt-2">View Report &rarr;</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
