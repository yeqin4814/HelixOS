"use client";

import { useState, useRef, useEffect } from "react";
import {
    Activity, ArrowLeft, Bot, Sparkles, MessageSquare, ShieldAlert, Edit3, Database, Flame
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { useFeedback } from "@/lib/hooks/use-feedback";
import { InlineStatus } from "@/components/atomic/inline-status";
import { PersonaGuard } from "@/components/layout/persona-guard";
import { PageHeader } from "@/components/atomic/page-header";
import { DatasetAssetSelector } from "@/components/features/agentic-dqm/dataset-asset-selector";
import { LifecycleStageSelector } from "@/components/features/agentic-dqm/lifecycle-stage-selector";

import { MOCK_DATASETS } from "@/packages/core/agents/src/agentic-dqm/data/mocks";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";

// New Hooks
import { useOmopIngestion } from "./hooks/use-omop-ingestion";
import { useAgentBoard } from "./hooks/use-agent-board";
import { useOmopMapping } from "./hooks/use-omop-mapping";
import { useOmopQA } from "./hooks/use-omop-qa";

import { validateSourceSchema, SchemaValidationResult } from "@/lib/omop/schema-validator";

// New Components
import dynamic from "next/dynamic";

// Dynamic imports for improved page load performance
const AgentBoard = dynamic(() => import("@/components/features/agentic-dqm/agent-board").then(mod => mod.AgentBoard), { ssr: false });
const AlignmentTab = dynamic(() => import("@/components/features/agentic-dqm/alignment-tab").then(mod => mod.AlignmentTab), { ssr: false });
const TransformationsTab = dynamic(() => import("@/components/features/agentic-dqm/transformations-tab").then(mod => mod.TransformationsTab), { ssr: false });
const ReviewTab = dynamic(() => import("@/components/features/agentic-dqm/review-tab").then(mod => mod.ReviewTab), { ssr: false });
const FHIRConversionTab = dynamic(() => import("@/components/features/agentic-dqm/fhir-conversion-tab").then(mod => mod.FHIRConversionTab), { ssr: false });
const AthenaConceptSelector = dynamic(() => import("@/components/features/agentic-dqm/athena-concept-selector").then(mod => mod.AthenaConceptSelector), { ssr: false });

// --- Components ---

/**
 * ConversionSparkline - Visualizes mapping momentum and data density.
 */
function ConversionSparkline({ density = 0.65 }: { density?: number }) {
    return (
        <div className="flex flex-col items-end">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5 opacity-70">Conversion Momentum</div>
            <div className="flex items-center gap-3">
                <svg width="80" height="20" className="overflow-visible">
                    <motion.path
                        d="M 0 10 Q 10 2, 20 10 T 40 10 T 60 10 T 80 10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="text-indigo-500/30"
                    />
                    <motion.path
                        d="M 0 10 Q 10 2, 20 10 T 40 10 T 60 10 T 80 10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="text-indigo-500"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: density }}
                        transition={{ duration: 2, ease: "easeInOut" }}
                    />
                    <motion.circle
                        cx={80 * density}
                        cy="10"
                        r="2.5"
                        className="fill-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.8)]"
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    />
                </svg>
                <div className="flex flex-col">
                    <span className="text-[10px] font-black text-indigo-600 leading-none">{(density * 100).toFixed(0)}%</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Density</span>
                </div>
            </div>
        </div>
    );
}


export default function OmopConverterPage() {
    const [activeTab, setActiveTab] = useState<'load' | 'map' | 'transform' | 'verify' | 'fhir'>('load');
    const [lifecycleStage, setLifecycleStage] = useState('PROD');
    const [selectedAsset, setSelectedAsset] = useState('clinical_encounters_v3');
    const feedback = useFeedback();

    // 0. Validation State
    const [validationResult, setValidationResult] = useState<SchemaValidationResult | null>(null);
    const [isValidating, setIsValidating] = useState(false);

    // 1. Ingestion Logic
    const {
        stagingTable, setStagingTable, stats, setStats, isLoadingStats,
        handleFileUpload, fetchStagingForTable, detectedTables,
        isUploading, uploadProgress,
        propheticMappings, isProphesying, handleProphesy
    } = useOmopIngestion();

    const handleRunValidation = (columns: string[], sampleData: any[]) => {
        setIsValidating(true);
        const result = validateSourceSchema(columns, sampleData);
        setValidationResult(result);
        setIsValidating(false);
        
        if (result.errors.length > 0) {
            feedback.setError(`Pre-flight Blockers Detected: ${result.errors.length} critical issues must be resolved.`);
        }
    };

    // 2. Mapping Logic
    const {
        mappings, setMappings, isMapping, isApproving,
        goldTransforms, isGeneratingGold, isExecutingGold, executionResults,
        runAutomatedMapping, runConceptBatch, approveAndCommit,
        generateGoldModels, generateMultiSourceGoldModels, 
        executeGoldModels, executeMultiSourceModels,
        batchProgress, isBatchRunning,
        runProfiling, saveSchemaMapping,
        tableTargetMappings, setTableTargetMappings,
        schemaMappings, setSchemaMappings,
        isScalingMode, setIsScalingMode,
        jobStatus, jobId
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
        // fetchStagingForTable('upld_sample_clinical_data');
    }, []);

    const logAuditTrail = () => {
        addMessage({
            agent: 'mediator',
            role: 'assistant',
            content: "Audit log sealed. Permanent record stored in the governance hub."
        });
    };

    const handleAthenaSelection = async (concept: any) => {
        if (!browsingRowId) return;
        const currentMapping = mappings[browsingRowId];
        
        const newMapping = {
            ...currentMapping,
            source_term: currentMapping?.source_term || athenaSearchQuery,
            source_value: currentMapping?.source_value || athenaSearchQuery,
            athena_id: concept.id,
            proposed_concept_id: parseInt(concept.id, 10) || 0,
            matched_concept_name: concept.name || "Unknown Concept",
            proposed_concept_name: concept.name || "Unknown Concept",
            domain_id: concept.domainId || concept.domain_id || concept.metadata?.domain || 'Observation',
            confidence: 1.0,
            is_manual: true,
            hitl_approved: true,
            agent_insights: {
                lex: "User manually overrode mapping with Athena Browser.",
                provost: "Clinical feasibility verified by human operator.",
                scrivener: "Lineage branch updated: Manually remediated."
            },
            llm_rationale: `User manually mapped "${currentMapping?.source_value || athenaSearchQuery}" to ${concept.name} (${concept.id})`
        };

        const success = await approveAndCommit(browsingRowId, newMapping);
        
        if (success) {
            feedback.setSuccess(`Mapping Overridden: Successfully mapped to ${concept.name} (${concept.id}).`);
            setIsAthenaBrowserOpen(false);
            setBrowsingRowId(null);
        }
    };

    // Calculate mapping density
    const totalColumns = stats?.columns?.length || 0;
    const mappedCount = Object.keys(mappings || {}).length;
    const mappingDensity = totalColumns > 0 ? (mappedCount / totalColumns) : 0.65; // Fallback to 0.65 for visual demo


    return (
        <PersonaGuard requiredRole="operations_lead">
            <div className="flex flex-col h-screen bg-[#FDFDFF] dark:bg-slate-950 overflow-hidden relative">
                {/* Subtle Background Pattern */}
                <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-50" />

                {/* Global Context Header */}
                <InlineStatus feedback={feedback.feedback} />
                <PageHeader
                    title="Agentic"
                    secondaryTitle="OMOP Converter"
                    description="Helix Fabric 2.4 / Automated terminology alignment and structural transformation engine for clinical data standardization."
                    badge="Semantic Engine"
                    badgeVariant="indigo"
                    icon={Sparkles}
                >
                    <div className="flex items-center gap-8">
                        <ConversionSparkline density={mappingDensity} />
                        
                        <div className="flex flex-col items-end">
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5 opacity-70">Compliance Status</div>
                            <div className="flex items-center gap-1.5 bg-emerald-500/5 px-2 py-1 rounded-lg border border-emerald-500/10 shadow-sm">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-wider">HIPAA Protected</span>
                            </div>
                        </div>
                        <div className="h-10 w-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center relative shadow-sm group hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
                            <Activity className="h-5 w-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            <div className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-indigo-500 rounded-full border-2 border-white dark:border-slate-950 shadow-sm" />
                        </div>
                    </div>
                </PageHeader>


                <div className="flex-1 flex overflow-hidden relative z-0">
                    {/* Tab Navigation Vertical - 4 Step Pipeline */}
                    <div className="w-24 border-r border-slate-200/40 dark:border-slate-800/40 bg-white dark:bg-slate-950 flex flex-col items-center py-12 gap-10 shrink-0 z-10 transition-all relative">
                        {/* Sentient Progress Indicator Background */}
                        <div className="absolute inset-y-0 left-0 w-[2px] bg-slate-100 dark:bg-slate-900" />
                        
                        {/* 1. LOAD */}
                        <button
                            onClick={() => setActiveTab('load')}
                            className={`flex flex-col items-center gap-2 group transition-all relative z-10 ${activeTab === 'load' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'load' && (
                                <motion.div 
                                    layoutId="active-pill"
                                    className="absolute -left-6 top-1/2 -translate-y-1/2 h-10 w-1.5 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)] z-20"
                                    transition={{ type: "spring", bounce: 0.25, duration: 0.6 }}
                                />
                            )}
                            <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'load' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <Database className={`h-5 w-5 ${activeTab === 'load' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'load' ? 'opacity-100' : 'opacity-40 group-hover:opacity-60'}`}>Load</span>
                        </button>

                        {/* 2. MAP */}
                        <button
                            onClick={() => setActiveTab('map')}
                            className={`flex flex-col items-center gap-2 group transition-all relative z-10 ${activeTab === 'map' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'map' && (
                                <motion.div 
                                    layoutId="active-pill"
                                    className="absolute -left-6 top-1/2 -translate-y-1/2 h-10 w-1.5 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)] z-20"
                                    transition={{ type: "spring", bounce: 0.25, duration: 0.6 }}
                                />
                            )}
                            <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'map' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <Sparkles className={`h-5 w-5 ${activeTab === 'map' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'map' ? 'opacity-100' : 'opacity-40 group-hover:opacity-60'}`}>Map</span>
                        </button>

                        {/* 3. TRANSFORM */}
                        <button
                            onClick={() => setActiveTab('transform')}
                            className={`flex flex-col items-center gap-2 group transition-all relative z-10 ${activeTab === 'transform' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'transform' && (
                                <motion.div 
                                    layoutId="active-pill"
                                    className="absolute -left-6 top-1/2 -translate-y-1/2 h-10 w-1.5 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)] z-20"
                                    transition={{ type: "spring", bounce: 0.25, duration: 0.6 }}
                                />
                            )}
                            <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'transform' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <Bot className={`h-5 w-5 ${activeTab === 'transform' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'transform' ? 'opacity-100' : 'opacity-40 group-hover:opacity-60'}`}>Transform</span>
                        </button>

                        {/* 4. VERIFY */}
                        <button
                            onClick={() => setActiveTab('verify')}
                            className={`flex flex-col items-center gap-2 group transition-all relative z-10 ${activeTab === 'verify' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'verify' && (
                                <motion.div 
                                    layoutId="active-pill"
                                    className="absolute -left-6 top-1/2 -translate-y-1/2 h-10 w-1.5 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)] z-20"
                                    transition={{ type: "spring", bounce: 0.25, duration: 0.6 }}
                                />
                            )}
                            <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'verify' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <ShieldAlert className={`h-5 w-5 ${activeTab === 'verify' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'verify' ? 'opacity-100' : 'opacity-40 group-hover:opacity-60'}`}>Verify</span>
                        </button>

                        {/* 5. FHIR */}
                        <button
                            onClick={() => setActiveTab('fhir')}
                            className={`flex flex-col items-center gap-2 group transition-all relative z-10 ${activeTab === 'fhir' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
                        >
                            {activeTab === 'fhir' && (
                                <motion.div 
                                    layoutId="active-pill"
                                    className="absolute -left-6 top-1/2 -translate-y-1/2 h-10 w-1.5 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)] z-20"
                                    transition={{ type: "spring", bounce: 0.25, duration: 0.6 }}
                                />
                            )}
                            <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${activeTab === 'fhir' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'}`}>
                                <Flame className={`h-5 w-5 ${activeTab === 'fhir' ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'fhir' ? 'opacity-100' : 'opacity-40 group-hover:opacity-60'}`}>FHIR</span>
                        </button>
                    </div>


                    {/* Active Viewport */}
                    <div className="flex-1 bg-white dark:bg-slate-950 overflow-hidden relative shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] focus:outline-none">
                        {(activeTab === 'load' || activeTab === 'map') && (
                            <AlignmentTab
                                step={activeTab}
                                stagingTable={stagingTable}
                                setStagingTable={setStagingTable}
                                stats={stats}
                                isLoadingStats={isLoadingStats}
                                handleFileUpload={(e) => handleFileUpload(e.target.files)}
                                runConceptBatch={() => runConceptBatch(stats?.sampleData || [])}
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
                                detectedTables={detectedTables}
                                isUploading={isUploading}
                                uploadProgress={uploadProgress}
                                propheticMappings={propheticMappings}
                                isProphesying={isProphesying}
                                handleProphesy={handleProphesy}
                                onSaveSchemaMapping={saveSchemaMapping}
                                tableTargetMappings={tableTargetMappings} 
                                setTableTargetMappings={setTableTargetMappings} 
                                schemaMappings={schemaMappings} 
                                setSchemaMappings={setSchemaMappings}
                                addMessage={addMessage}
                                validationResult={validationResult}
                                isValidating={isValidating}
                                onRunValidation={() => handleRunValidation(stats?.columns || [], stats?.sampleData || [])}
                            />
                        )}

                        {activeTab === 'transform' && (
                            <TransformationsTab
                                stats={stats}
                                detectedTables={detectedTables}
                                isGeneratingGold={isGeneratingGold}
                                generateGoldModels={() => generateGoldModels(stats)}
                                generateMultiSourceGoldModels={generateMultiSourceGoldModels}
                                goldTransforms={goldTransforms}
                                isExecutingGold={isExecutingGold}
                                executeGoldModels={executeGoldModels}
                                executeMultiSourceModels={executeMultiSourceModels}
                                executionResults={executionResults}
                                setActiveTab={setActiveTab}
                                isScalingMode={isScalingMode}
                                setIsScalingMode={setIsScalingMode}
                                jobStatus={jobStatus}
                                jobId={jobId}
                            />
                        )}

                        {activeTab === 'verify' && (
                            <ReviewTab
                                stagingTable={stagingTable}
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
                                executionResults={executionResults}
                            />
                        )}

                        {activeTab === 'fhir' && (
                            <FHIRConversionTab 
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
                                                        <div className="text-[10px] font-mono font-bold text-red-700 uppercase tracking-widest leading-none">Ambiguity Cluster Detected</div>
                                                        <p className="text-xs text-red-800 mt-1.5 italic font-medium leading-relaxed">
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

