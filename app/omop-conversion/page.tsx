"use client";

import { useState, useRef, useEffect } from "react";
import {
    Activity, ArrowLeft, Bot, Sparkles, MessageSquare, ShieldAlert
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
    const [selectedStage, setSelectedStage] = useState('ingestion');
    const [activeDatasetId, setActiveDatasetId] = useState('ds-claims-2024');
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

    // Initial load
    useEffect(() => {
        fetchStagingForTable('upld_sample_clinical_data');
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

    const handleAthenaSelection = (concept: any) => {
        if (!browsingRowId) return;
        const currentMapping = mappings[browsingRowId];
        setMappings(prev => ({
            ...prev,
            [browsingRowId]: {
                ...currentMapping,
                original_suggestion: currentMapping?.is_manual
                    ? currentMapping.original_suggestion
                    : {
                        matched_concept_name: currentMapping?.matched_concept_name,
                        athena_id: currentMapping?.athena_id,
                        domain_id: currentMapping?.domain_id,
                        confidence: currentMapping?.confidence
                    },
                source_term: athenaSearchQuery,
                source_value: athenaSearchQuery,
                athena_id: concept.id,
                proposed_concept_id: parseInt(concept.id, 10),
                matched_concept_name: concept.name,
                proposed_concept_name: concept.name,
                domain_id: concept.domainId || concept.domain_id,
                confidence: 1.0,
                confidence_score: 1.0,
                is_manual: true,
                hitl_approved: true, // Manual selection is auto-approved
                agent_insights: {
                    lex: "User manually overrode mapping with Athena Browser.",
                    provost: "Clinical feasibility verified by human operator.",
                    scrivener: "Lineage branch updated: Manually remediated."
                },
                llm_rationale: "User manually overrode mapping with Athena Browser."
            }
        }));
        setIsAthenaBrowserOpen(false);
    };

    return (
        <PersonaGuard requiredRole="operations_lead">
            <div className="flex flex-col h-screen bg-white dark:bg-slate-950 overflow-hidden">
                {/* Global Context Header */}
                <div className="px-8 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-8">
                        <div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                <Activity className="h-3 w-3 text-indigo-500" /> System: Helix Fabric v2.4
                            </div>
                            <h1 className="text-xl font-extrabold font-heading tracking-tight flex items-center gap-3">
                                Agentic OMOP Conversion
                                <Badge variant="secondary" className="bg-indigo-600 text-white border-none text-[9px] px-2 h-4 uppercase font-black tracking-widest shadow-sm">Agentic-DQM</Badge>
                            </h1>
                        </div>

                        <div className="h-10 w-px bg-slate-200 dark:bg-slate-800 mx-2" />

                        <div className="flex gap-4">
                            <DatasetAssetSelector
                                activeDatasetId={activeDatasetId}
                                onSelectDataset={setActiveDatasetId}
                                selectedStage={selectedStage}
                                datasets={MOCK_DATASETS}
                            />
                            <div className="w-48">
                                <LifecycleStageSelector
                                    activeStageId={selectedStage}
                                    onSelectStage={setSelectedStage}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex flex-col items-end">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Processing Node</div>
                            <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">CLU-US-EAST-04</div>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    </div>
                </div>

                {/* Main Workspace */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Tab Navigation Vertical */}
                    <div className="w-20 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col items-center py-8 gap-10 shrink-0">
                        <button
                            onClick={() => setActiveTab('alignment')}
                            className={`flex flex-col items-center gap-2 group transition-all ${activeTab === 'alignment' ? 'text-indigo-600' : 'text-slate-300 hover:text-slate-600'}`}
                        >
                            <div className={`h-11 w-11 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'alignment' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-50 dark:bg-slate-900 group-hover:scale-110'}`}>
                                <Sparkles className="h-5 w-5" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-tighter">Align</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('transformations')}
                            className={`flex flex-col items-center gap-2 group transition-all ${activeTab === 'transformations' ? 'text-indigo-600' : 'text-slate-300 hover:text-slate-600'}`}
                        >
                            <div className={`h-11 w-11 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'transformations' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-50 dark:bg-slate-900 group-hover:scale-110'}`}>
                                <Bot className="h-5 w-5" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-tighter">Distill</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('review')}
                            className={`flex flex-col items-center gap-2 group transition-all ${activeTab === 'review' ? 'text-indigo-600' : 'text-slate-300 hover:text-slate-600'}`}
                        >
                            <div className={`h-11 w-11 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'review' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-50 dark:bg-slate-900 group-hover:scale-110'}`}>
                                <ShieldAlert className="h-5 w-5" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-tighter">Govern</span>
                        </button>
                    </div>

                    {/* Active Viewport */}
                    <div className="flex-1 bg-white dark:bg-slate-950 overflow-hidden">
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
                                            <div className="bg-amber-100 p-1.5 rounded-lg"><Edit3Icon className="h-4 w-4" /></div>
                                            <CardTitle className="text-sm font-bold">Mediator Priority Intervention</CardTitle>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="p-6 text-left">
                                        <div className="space-y-4">
                                            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-xl">
                                                <div className="flex items-start gap-2">
                                                    <ShieldAlert className="h-4 w-4 text-red-600 mt-0.5" />
                                                    <div>
                                                        <div className="text-[10px] font-black text-red-700 uppercase tracking-widest">Ambiguity Cluster Detected</div>
                                                        <p className="text-xs text-red-800 mt-1 italic font-medium leading-relaxed">
                                                            "Source value '{conflictData?.DIAGNOSIS_DESCRIPTION || conflictData?.diagnosis}' matches two highly valid SNOMED concepts (Active vs History)."
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <div className="text-[10px] uppercase font-black text-slate-400 tracking-widest px-1">Select Clinical Context:</div>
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
                                                        <div className="text-[10px] text-slate-500 ml-4 font-mono font-bold mt-0.5">Concept ID: 44054003</div>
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
                                                        <div className="text-[10px] text-slate-500 ml-4 font-mono font-bold mt-0.5">Concept ID: 199042004</div>
                                                    </div>
                                                </Button>
                                            </div>

                                            <div className="pt-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="w-full text-[10px] font-black uppercase text-slate-400 tracking-widest hover:text-indigo-600"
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

const Edit3Icon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
);
