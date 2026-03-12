"use client";

import { useState, useRef, useEffect } from "react";
import {
    Activity, ArrowLeft, Bot, Sparkles, MessageSquare, ShieldAlert, Edit3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { PersonaGuard } from "@/components/shell/persona-guard";
import { AthenaConceptSelector } from "@/components/domain/agentic-dqm/athena-concept-selector";
import { DatasetAssetSelector } from "@/components/domain/agentic-dqm/dataset-asset-selector";
import { LifecycleStageSelector } from "@/components/domain/agentic-dqm/lifecycle-stage-selector";
import { MOCK_DATASETS } from "@/lib/agents/agentic-dqm/data/mocks";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// New Hooks
import { useOmopIngestion } from "./hooks/use-omop-ingestion";
import { useAgentBoard } from "./hooks/use-agent-board";
import { useOmopMapping } from "./hooks/use-omop-mapping";
import { useOmopQA } from "./hooks/use-omop-qa";

// New Components
import { AgentBoard } from "@/components/domain/agentic-dqm/agent-board";
import { AlignmentTab } from "@/components/domain/agentic-dqm/alignment-tab";
import { TransformationsTab } from "@/components/domain/agentic-dqm/transformations-tab";
import { ReviewTab } from "@/components/domain/agentic-dqm/review-tab";

export default function OmopConverterPage() {
    const [activeTab, setActiveTab] = useState<'alignment' | 'transformations' | 'review'>('alignment');
    const [lifecycleStage, setLifecycleStage] = useState('PROD');
    const [selectedAsset, setSelectedAsset] = useState('clinical_encounters_v3');
    const { showToast } = useToast();

    // 1. Ingestion Logic
    const {
        stagingTable, setStagingTable, stats, setStats, isLoadingStats,
        handleFileUpload, fetchStagingForTable
    } = useOmopIngestion();

    // 2. Mapping Logic
    const {
        mappings, setMappings, isMapping, isApproving,
        goldTransforms, isGeneratingGold, isExecutingGold, executionResults,
        runAutomatedMapping, runCartographerBatch, approveAndCommit,
        generateGoldModels, executeGoldModels,
        batchProgress, isBatchRunning
    } = useOmopMapping(stagingTable);

    // 3. Agent Roundtable Logic
    const {
        agentMessages, setAgentMessages, handleApplySuggestion, addMessage
    } = useAgentBoard();

    // 4. QA Logic
    const {
        qaSamples, isLoadingQa, flaggedRows, fetchQASamples, toggleFlag
    } = useOmopQA(stagingTable);

    // UI state for modals
    const [browsingRowId, setBrowsingRowId] = useState<string | null>(null);
    const [isAthenaBrowserOpen, setIsAthenaBrowserOpen] = useState(false);
    const [athenaSearchQuery, setAthenaSearchQuery] = useState("");
    const [isMediatorAlertOpen, setIsMediatorAlertOpen] = useState(false);
    const [conflictData, setConflictData] = useState<any>(null);

    // Initial load - Empty per user request to ensure clean start
    useEffect(() => {
        // fetchStagingForTable('upld_sample_clinical_data');
    }, []);

    const logAuditTrail = () => {
        addMessage({
            agent: 'mediator',
            role: 'assistant',
            content: "Audit log sealed. Permanent record stored in the governance hub."
        });
        // Removing toast per user request for subtle feedback
        // showToast({ title: "Compliance record generated.", type: "success" });
    };

    const handleAthenaSelection = async (concept: any) => {
        if (!browsingRowId) return;
        const currentMapping = mappings[browsingRowId];
        
        const newMapping = {
            ...currentMapping,
            original_suggestion: currentMapping?.is_manual
                ? currentMapping.original_suggestion
                : {
                    matched_concept_name: currentMapping?.matched_concept_name,
                    athena_id: currentMapping?.athena_id,
                    domain_id: currentMapping?.domain_id,
                    confidence: currentMapping?.confidence
                },
            source_term: currentMapping?.source_term || athenaSearchQuery,
            source_value: currentMapping?.source_value || athenaSearchQuery,
            athena_id: concept.id,
            proposed_concept_id: parseInt(concept.id, 10) || 0,
            matched_concept_name: concept.name || "Unknown Concept",
            proposed_concept_name: concept.name || "Unknown Concept",
            domain_id: concept.domainId || concept.domain_id || concept.metadata?.domain || 'Observation',
            confidence: 1.0,
            confidence_score: 1.0,
            is_manual: true,
            hitl_approved: true,
            from_reinforcement: false,
            agent_insights: {
                lex: "User manually overrode mapping with Athena Browser.",
                provost: "Clinical feasibility verified by human operator.",
                scrivener: "Lineage branch updated: Manually remediated."
            },
            llm_rationale: `User manually mapped "${currentMapping?.source_value || athenaSearchQuery}" to ${concept.name} (${concept.id})`
        };

        const success = await approveAndCommit(browsingRowId, newMapping);
        
        if (success) {
            showToast({
                title: "Mapping Overridden",
                description: `Successfully mapped to ${concept.name} (${concept.id}).`,
                type: "success"
            });
            setIsAthenaBrowserOpen(false);
            setBrowsingRowId(null);
        } else {
            showToast({
                title: "Mapping Failed",
                description: "The database could not persist this choice. Check terminal logs.",
                type: "error"
            });
        }
    };

    return (
        <PersonaGuard requiredRole="operations_lead">
            <div className="flex flex-col h-screen bg-[#FDFDFF] dark:bg-slate-950 overflow-hidden relative">
                {/* Subtle Background Pattern */}
                <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-50" />

                {/* Global Context Header */}
                <div className="px-10 py-6 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl flex items-center justify-between shrink-0 z-20 shadow-sm">
                    <div className="flex items-center gap-12">
                        <div className="flex items-center gap-5">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 border border-indigo-500/10 shadow-sm shrink-0">
                                <Sparkles className="h-6 w-6" />
                            </div>
                            <div>
                                <div className="text-[10px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-[0.3em] mb-1.5 flex items-center gap-2">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                    </span>
                                    Helix Fabric 2.4 / Semantic Engine
                                </div>
                                <h1 className="text-3xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">
                                    Agentic OMOP Conversion
                                </h1>
                            </div>
                        </div>

                        <div className="flex gap-4 items-center">
                            {/* Selectors moved to AlignmentTab for refined workflow */}
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Compliance Status</div>
                            <div className="flex items-center gap-1.5">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">HIPAA Protected</span>
                            </div>
                        </div>
                        <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center relative shadow-inner">
                            <Activity className="h-4 w-4 text-slate-400 animate-pulse" />
                            <div className="absolute -top-1 -right-1 h-3 w-3 bg-indigo-500 rounded-full border-2 border-white dark:border-slate-950 shadow-sm" />
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden relative z-0">
                    {/* Tab Navigation Vertical */}
                    <div className="w-24 border-r border-slate-200/40 dark:border-slate-800/40 bg-white dark:bg-slate-950 flex flex-col items-center py-12 gap-12 shrink-0 z-10 transition-all">
                        <button
                            onClick={() => setActiveTab('alignment')}
                            className={`flex flex-col items-center gap-2.5 group transition-all relative ${activeTab === 'alignment' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'alignment' && (
                                <div className="absolute -left-6 top-1/2 -translate-y-1/2 h-8 w-2 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
                            )}
                            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'alignment' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-indigo-900/40 ring-4 ring-indigo-50 dark:ring-indigo-900/20' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:scale-105 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <Sparkles className={`h-5 w-5 ${activeTab === 'alignment' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-xs font-bold uppercase tracking-wider ${activeTab === 'alignment' ? 'opacity-100' : 'opacity-60'}`}>Map</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('transformations')}
                            className={`flex flex-col items-center gap-2.5 group transition-all relative ${activeTab === 'transformations' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'transformations' && (
                                <div className="absolute -left-6 top-1/2 -translate-y-1/2 h-8 w-2 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
                            )}
                            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'transformations' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-indigo-900/40 ring-4 ring-indigo-50 dark:ring-indigo-900/20' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:scale-105 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <Bot className={`h-5 w-5 ${activeTab === 'transformations' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-xs font-bold uppercase tracking-wider ${activeTab === 'transformations' ? 'opacity-100' : 'opacity-60'}`}>Convert</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('review')}
                            className={`flex flex-col items-center gap-2.5 group transition-all relative ${activeTab === 'review' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'review' && (
                                <div className="absolute -left-6 top-1/2 -translate-y-1/2 h-8 w-2 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
                            )}
                            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'review' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-indigo-900/40 ring-4 ring-indigo-50 dark:ring-indigo-900/20' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:scale-105 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <ShieldAlert className={`h-5 w-5 ${activeTab === 'review' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-xs font-bold uppercase tracking-wider ${activeTab === 'review' ? 'opacity-100' : 'opacity-60'}`}>Verify</span>
                        </button>
                    </div>

                    {/* Active Viewport */}
                    <div className="flex-1 bg-white dark:bg-slate-950 overflow-hidden relative shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] focus:outline-none">
                        {activeTab === 'alignment' && (
                            <AlignmentTab
                                stagingTable={stagingTable}
                                setStagingTable={setStagingTable}
                                stats={stats}
                                isLoadingStats={isLoadingStats}
                                handleFileUpload={(e) => handleFileUpload(e.target.files)}
                                runCartographerBatch={() => runCartographerBatch(stats?.sampleData || [])}
                                mappings={mappings}
                                isMapping={isMapping}
                                runAutomatedMapping={runAutomatedMapping}
                                isApproving={isApproving}
                                approveAndCommit={approveAndCommit}
                                setAthenaSearchQuery={setAthenaSearchQuery}
                                setBrowsingRowId={setBrowsingRowId}
                                setIsAthenaBrowserOpen={setIsAthenaBrowserOpen}
                                setActiveTab={setActiveTab}
                                onLoadStream={fetchStagingForTable}
                                batchProgress={batchProgress}
                                isBatchRunning={isBatchRunning}
                                selectedAsset={selectedAsset}
                                setSelectedAsset={setSelectedAsset}
                                lifecycleStage={lifecycleStage}
                                setLifecycleStage={setLifecycleStage}
                            />
                        )}

                        {activeTab === 'transformations' && (
                            <TransformationsTab
                                stats={stats}
                                isGeneratingGold={isGeneratingGold}
                                generateGoldModels={() => generateGoldModels(stats)}
                                goldTransforms={goldTransforms}
                                isExecutingGold={isExecutingGold}
                                executeGoldModels={executeGoldModels}
                                executionResults={executionResults}
                                setActiveTab={setActiveTab}
                            />
                        )}

                        {activeTab === 'review' && (
                            <ReviewTab
                                isLoadingQa={isLoadingQa}
                                qaSamples={qaSamples}
                                fetchQASamples={() => fetchQASamples((conflict) => {
                                    setConflictData(conflict);
                                    setIsMediatorAlertOpen(true);
                                })}
                                flaggedRows={flaggedRows}
                                toggleFlag={toggleFlag}
                                logAuditTrail={logAuditTrail}
                                setActiveTab={setActiveTab}
                            />
                        )}

                        {/* Mediator Intervention Modal */}
                        {isMediatorAlertOpen && (
                            <div className="absolute inset-0 z-50 flex items-center justify-center p-8 bg-slate-900/40 backdrop-blur-sm">
                                <Card className="max-w-md w-full shadow-2xl border-amber-200 dark:border-amber-900/50 animate-in fade-in zoom-in duration-300">
                                    <CardHeader className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-800/30">
                                        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                                            <div className="bg-amber-100 p-1.5 rounded-lg"><Edit3 className="h-4 w-4" /></div>
                                            <CardTitle className="text-sm font-bold uppercase tracking-wider">Mediator Priority Intervention</CardTitle>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="p-6 text-left">
                                        <div className="space-y-4">
                                            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-xl">
                                                <div className="flex items-start gap-2">
                                                    <ShieldAlert className="h-4 w-4 text-red-600 mt-0.5" />
                                                    <div>
                                                        <div className="text-xs font-bold text-red-700 uppercase tracking-wider">Ambiguity Cluster Detected</div>
                                                        <p className="text-xs text-red-800 mt-1 italic font-medium leading-relaxed">
                                                            "Source value '{conflictData?.DIAGNOSIS_DESCRIPTION || conflictData?.diagnosis}' matches two highly valid SNOMED concepts (Active vs History)."
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <div className="text-xs uppercase font-bold text-slate-400 tracking-wider px-1">Select Clinical Context:</div>
                                                <Button
                                                    variant="outline"
                                                    className="justify-start text-xs h-auto py-3 text-left border-indigo-100 hover:bg-slate-50 hover:border-indigo-300 transition-all rounded-xl"
                                                    onClick={() => setIsMediatorAlertOpen(false)}
                                                >
                                                    <div>
                                                        <div className="font-bold flex items-center gap-2 text-indigo-900">
                                                            <div className="h-2 w-2 rounded-full bg-indigo-500" />
                                                            Active Condition (Standard)
                                                        </div>
                                                        <div className="text-xs text-slate-500 ml-4 font-mono font-bold mt-0.5">Concept ID: 44054003</div>
                                                    </div>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="justify-start text-xs h-auto py-3 text-left border-slate-200 hover:bg-slate-50 hover:border-slate-400 transition-all rounded-xl"
                                                    onClick={() => setIsMediatorAlertOpen(false)}
                                                >
                                                    <div>
                                                        <div className="font-bold flex items-center gap-2 text-slate-700">
                                                            <div className="h-2 w-2 rounded-full bg-slate-300" />
                                                            Personal History (Reported)
                                                        </div>
                                                        <div className="text-xs text-slate-500 ml-4 font-mono font-bold mt-0.5">Concept ID: 199042004</div>
                                                    </div>
                                                </Button>
                                            </div>

                                            <div className="pt-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="w-full text-xs font-bold uppercase text-slate-400 tracking-wider hover:text-indigo-600"
                                                    onClick={() => setIsMediatorAlertOpen(false)}
                                                >
                                                    Defer to Manual Curation
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>

                    {/* Agent Roundtable Sidebar */}
                    <AgentBoard
                        messages={agentMessages}
                        onApplySuggestion={handleApplySuggestion}
                    />
                </div>

                {/* Modals */}
                <AthenaConceptSelector
                    isOpen={isAthenaBrowserOpen}
                    onClose={() => setIsAthenaBrowserOpen(false)}
                    initialQuery={athenaSearchQuery}
                    onSelect={handleAthenaSelection}
                />
            </div>
        </PersonaGuard>
    );
}

