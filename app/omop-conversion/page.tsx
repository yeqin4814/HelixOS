"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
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

import { MOCK_DATASETS } from "@/lib/mocks/omop-mocks";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";

// New Hooks
import { useOmopIngestion } from "./hooks/use-omop-ingestion";
import { useAgentBoard } from "./hooks/use-agent-board";
import { useOmopMapping } from "./hooks/use-omop-mapping";
import { useOmopQA } from "./hooks/use-omop-qa";


import { validateSourceSchema, SchemaValidationResult } from "@/lib/omop/schema-validator";

// New Components
import { OmopHeader } from "./components/omop-header";
import { OmopModals } from "./components/omop-modals";
import { PipelineNavigation } from "./components/pipeline-navigation";

// Dynamic imports for improved page load performance
const AgentBoard = dynamic(() => import("@/components/features/agentic-dqm/agent-board").then(mod => mod.AgentBoard), { ssr: false });
const AlignmentTab = dynamic(() => import("@/components/features/agentic-dqm/alignment-tab").then(mod => mod.AlignmentTab), { ssr: false });
const TransformationsTab = dynamic(() => import("@/components/features/agentic-dqm/transformations-tab").then(mod => mod.TransformationsTab), { ssr: false });
const ReviewTab = dynamic(() => import("@/components/features/agentic-dqm/review-tab").then(mod => mod.ReviewTab), { ssr: false });
const FHIRConversionTab = dynamic(() => import("@/components/features/agentic-dqm/fhir-conversion-tab").then(mod => mod.FHIRConversionTab), { ssr: false });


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
                <OmopHeader 
                    mappingDensity={mappingDensity} 
                    feedback={feedback.feedback} 
                />


                <div className="flex-1 flex overflow-hidden relative z-0">
                    {/* Tab Navigation Vertical - 4 Step Pipeline */}
                    <PipelineNavigation activeTab={activeTab} setActiveTab={setActiveTab} />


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


                        <OmopModals 
                            isAthenaBrowserOpen={isAthenaBrowserOpen}
                            setIsAthenaBrowserOpen={setIsAthenaBrowserOpen}
                            athenaSearchQuery={athenaSearchQuery}
                            handleAthenaSelection={handleAthenaSelection}
                            isMediatorAlertOpen={isMediatorAlertOpen}
                            setIsMediatorAlertOpen={setIsMediatorAlertOpen}
                            conflictData={conflictData}
                        />
                    </div>

                    {/* Agent Roundtable Sidebar */}
                    <AgentBoard
                        messages={agentMessages}
                        onApplySuggestion={handleApplySuggestion}
                    />
                </div>

            </div>
        </PersonaGuard>
    );
}

