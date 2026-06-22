"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import dynamic from 'next/dynamic'

const SelectionAssistant = dynamic(() => import('@/components/features/agentic-dqm/selection-assistant').then(mod => mod.SelectionAssistant), {
    loading: () => <div className="h-full w-full bg-background/50 animate-pulse rounded-lg" />,
    ssr: false
})

const ConfidenceScorecard = dynamic(() => import('@/components/features/agentic-dqm/confidence-scorecard').then(mod => mod.ConfidenceScorecard), {
    loading: () => <div className="h-64 w-full bg-background/50 animate-pulse rounded-lg" />
})

import { AssessmentResult, toScore, toDatasetId } from "@/packages/core/agents/src/agentic-dqm/types";
import { calculateFitScore } from "@/lib/domain/quality/fit-score-service";
import { calculateIntrinsicIndex, intrinsicInput } from "@/lib/domain/quality/intrinsic-quality-service";
import { resolveRegulatoryProfile, type RegulatoryFrameId } from "@/lib/domain/quality/regulatory-registry";
import { Button } from "@/components/atomic/button";
import { Sparkles, Activity, FileText, Loader2, CheckCircle, AlertCircle, ShieldAlert, LayoutDashboard, Target, Database } from "lucide-react";
import Link from "next/link";

import { useSentinel } from "@/hooks/use-sentinel";
import { DatasetAssetSelector } from "@/components/features/agentic-dqm/dataset-asset-selector";
import { LifecycleStageSelector } from "@/components/features/agentic-dqm/lifecycle-stage-selector";
import { MOCK_DATASETS } from "@/packages/core/agents/src/agentic-dqm/data/mocks";

import { useFeedback } from "@/lib/hooks/use-feedback";
import { InlineStatus } from "@/components/atomic/inline-status";

import { Badge } from "@/components/atomic/badge";
import { PageHeader } from "@/components/atomic/page-header"
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";

function FitAssessmentContent() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { isSentinelRunning, scanResult, runSentinel } = useSentinel();
    const { feedback, setLoading, setSuccess, setError } = useFeedback();
    const [isSaving, setIsSaving] = useState(false);

    // RESTful state: derived from URL
    const selectedStage = searchParams.get('stage') || 'ingestion';
    const activeDatasetId = searchParams.get('asset') || 'ds-claims-2024';

    const updateUrl = (updates: Record<string, string>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(updates).forEach(([key, value]) => {
            params.set(key, value);
        });
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const activeDataset = MOCK_DATASETS.find(d => d.id === activeDatasetId) || MOCK_DATASETS[0];

    const [assessment, setAssessment] = useState<AssessmentResult>({
        datasetId: toDatasetId(activeDataset.id),
        datasetName: activeDataset.name,
        fitScore: toScore(65),
        verdict: 'CONDITIONAL',
        dimensionScores: {
            timeliness: toScore(85),
            completeness: toScore(60),
        },
        fitProfile: {
            cdeCoverage: toScore(70),
            longitudinalCoverage: toScore(60),
            granularityMatch: toScore(100),
            bias: toScore(45),
            regulatory: resolveRegulatoryProfile('internal-sop'),
        },
        reasoning: activeDataset.reasoning || [],
        risks: activeDataset.risks || []
    });

    const lastToastedId = useRef<string | null>(null);

    useEffect(() => {
        setAssessment(prev => {
            // Riskier datasets are held to a stricter regulatory frame (UI
            // heuristic — the deterministic gate itself lives in the domain
            // service). This makes the hard gate visibly fire per dataset.
            const frameId: RegulatoryFrameId =
                activeDataset.riskLevel === 'High'
                    ? 'fda-rwe'
                    : activeDataset.riskLevel === 'Medium'
                        ? 'ema'
                        : 'internal-sop';

            const fitProfile = {
                ...prev.fitProfile!,
                regulatory: resolveRegulatoryProfile(frameId),
            };

            // Tier-1 intrinsic index over the dataset's MEASURED dimensions only.
            const intrinsic = calculateIntrinsicIndex({
                timeliness: intrinsicInput(prev.dimensionScores.timeliness, 'measured'),
                completeness: intrinsicInput(prev.dimensionScores.completeness, 'measured'),
            });

            // FitProfile path: fit factors banded, gated deterministically by
            // the regulatory frame + intrinsic index (M8 §5 verdict boundary).
            const { score, verdict, gateReason } = calculateFitScore(fitProfile, {
                intrinsicIndex: intrinsic.index,
            });

            const baseReasoning = activeDataset.reasoning || [];
            const reasoning = gateReason
                ? [`Regulatory gate: ${gateReason}`, ...baseReasoning]
                : baseReasoning;

            return {
                ...prev,
                datasetId: toDatasetId(activeDataset.id),
                datasetName: activeDataset.name,
                fitScore: toScore(score),
                verdict,
                fitProfile,
                reasoning,
                risks: activeDataset.risks || []
            };
        });

        // Feedback on asset change - Deduplicated
        if (lastToastedId.current !== activeDataset.id) {
            // Context window removed as per user request
            lastToastedId.current = activeDataset.id;
        }
    }, [activeDataset, selectedStage]);

    const handleSaveAssessment = () => {
        setIsSaving(true);
        // Simulate API call
        setTimeout(() => {
            setIsSaving(false);
            setSuccess(`Results for ${activeDataset.name} migrated to Fit Library.`);
        }, 1500);
    };

    return (
        <div className="w-full space-y-4 min-h-[calc(100vh-180px)] flex flex-col pt-2 animate-in fade-in duration-700">
            <InlineStatus feedback={feedback} />
            {/* Header Content Bar - The "Command Ribbon" */}
            <div className="bg-background/50 backdrop-blur-sm border border-border rounded-lg p-2 md:p-3 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-none">
                <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                    <div className="hidden md:flex items-center gap-2 px-3 border-r border-border">
                        <Target className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/70">Target Asset</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <LifecycleStageSelector
                            onSelectStage={(stageId) => updateUrl({ stage: stageId })}
                            activeStageId={selectedStage}
                        />
                        <DatasetAssetSelector
                            onSelectDataset={(assetId) => updateUrl({ asset: assetId })}
                            activeDatasetId={activeDatasetId}
                            selectedStage={selectedStage}
                            datasets={MOCK_DATASETS}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 w-full lg:w-auto">
                    <AnimatePresence mode="wait">
                        {scanResult && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest ${scanResult.status === 'success'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 border border-emerald-100'
                                    : 'bg-red-50 dark:bg-red-950/30 text-red-700 border border-red-100'
                                    }`}
                            >
                                {scanResult.status === 'success' ? <CheckCircle className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                                {scanResult.message}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex items-center gap-2 md:gap-3 ml-auto lg:ml-0">
                        <Button
                            onClick={runSentinel}
                            disabled={isSentinelRunning}
                            size="sm"
                            variant="outline"
                            className="border-border bg-background/50 text-foreground/70 hover:bg-muted/50 hover:text-blue-600 dark:text-blue-400 h-9 px-4 font-bold tracking-tight shadow-none"
                        >
                            {isSentinelRunning ? (
                                <>
                                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                                    Analyzing…
                                </>
                            ) : (
                                <>
                                    <Activity className="mr-2 h-3.5 w-3.5" />
                                    Run Anomaly Detection
                                </>
                            )}
                        </Button>
                        <Button
                            onClick={handleSaveAssessment}
                            disabled={isSaving}
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm h-9 px-4 font-bold tracking-tight"
                        >
                            {isSaving ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <>
                                    <Sparkles className="mr-2 h-3.5 w-3.5" />
                                    Save Fit
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Command Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 w-full">
                {/* 1. LEFT COLUMN - AGENT CONTROL (4/12) */}
                <div className="lg:col-span-4 flex flex-col h-full">
                    <SelectionAssistant
                        onAssessmentUpdate={setAssessment}
                        className="flex-1 border-border bg-background/50 rounded-lg overflow-hidden shadow-none"
                    />
                </div>

                {/* 2. RIGHT COLUMN - INTELLIGENCE DASHBOARD (8/12) */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    {/* Results Scorecard */}
                    <div className="bg-background/50 rounded-lg border border-border p-4 md:p-5 flex-1 relative overflow-hidden shadow-none">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-violet-500 to-blue-500 opacity-50" />

                        <div className="mb-6 pb-6 border-b border-border flex justify-between items-start">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 text-[11px] font-black uppercase tracking-widest px-2 py-0.5">
                                        Active Assessment
                                    </Badge>
                                </div>
                                <h2 className="text-2xl font-black text-slate-800 dark:text-slate-200 tracking-tighter uppercase mt-2">
                                    Fitness Verification
                                </h2>
                                <p className="text-[11px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest">
                                    Targeting business intent: <span className="text-blue-600 dark:text-blue-400">Standard of Care Analysis</span>
                                    <span className="mx-2 text-slate-300">|</span>
                                    Stage: <span className="text-violet-600">{selectedStage.toUpperCase()}</span>
                                </p>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                                <div className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.2em]">Selected Asset</div>
                                <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-lg border border-border">
                                    <Database className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                    <span className="text-[11px] font-bold text-foreground/80 truncate max-w-[150px]">{activeDataset.name}</span>
                                </div>
                            </div>
                        </div>

                        <ConfidenceScorecard assessment={assessment} />
                    </div>

                    {/* Secondary Intelligence Row */}
                    <div className="grid grid-cols-1 gap-6 pb-6">
                        <Link href={`/quality/fit-assessment/profiling-report?stage=${selectedStage}&asset=${activeDatasetId}`} className="group block">
                            <Card className="border-border bg-muted/20 transition-all relative overflow-hidden group-hover:border-blue-400/50 h-[180px] shadow-none">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">Data Profiling Intelligence</CardTitle>
                                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </CardHeader>
                                <CardContent>
                                    <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed font-bold">Statistical breakdown and null-rate distribution for diagnostic cohorts.</p>
                                    <Badge className="bg-muted/50 text-muted-foreground border-border text-[9px] font-black px-2 mt-4 shadow-none">DETAILED REPORT</Badge>
                                </CardContent>
                            </Card>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function FitAssessmentPage() {
    return (
        <Suspense fallback={
            <div className="w-full h-[calc(100vh-120px)] flex items-center justify-center bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 text-blue-500 animate-spin opacity-20" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">Loading Assessment Context…</span>
                </div>
            </div>
        }>
            <FitAssessmentContent />
        </Suspense>
    );
}
