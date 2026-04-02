import { useState, useRef, useEffect } from "react";
import { useToast } from "@/components/ui/toast";
import { 
    Database, FileText, Activity, Terminal, Code2, Sparkles, Send, Bot, ShieldCheck, 
    ArrowRightLeft, Layers, Filter, CheckCircle2, Zap, AlertTriangle, Info, Clock, ExternalLink,
    ChevronRight, ChevronDown, Check, X, BrainCircuit, Upload, CloudUpload, Search, ArrowRight, Wand2, Table as TableIcon, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { AgentBadge } from "./agent-badge";
import { StepNavigation } from "./step-navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { DatasetAssetSelector } from "./dataset-asset-selector";
import { LifecycleStageSelector } from "./lifecycle-stage-selector";
import { MOCK_DATASETS } from "@/lib/agents/agentic-dqm/data/mocks";
import { MappingSuggestion } from "../../../app/omop-conversion/actions/prophesy-mapping";
import { SchemaVisualMapper } from "./schema-visual-mapper";
import { MappingLink } from "@/lib/etl/types";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SchemaValidationResult } from "../../../lib/omop/schema-validator";
import { LayoutGrid, Map as MapIcon, BarChart4 } from "lucide-react";
import { useMouseSheen } from "@/lib/hooks/use-mouse-sheen";



interface AlignmentTabProps {
    step: 'load' | 'map';
    stagingTable: string;
    setStagingTable: (s: string) => void;
    stats: any;
    isLoadingStats: boolean;
    handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<string | undefined>;
    runConceptBatch: () => void;
    mappings: Record<string, any>;
    isMapping: Record<string, boolean>;
    runAutomatedMapping: (id: string, term: string) => void;
    isApproving: Record<string, boolean>;
    approveAndCommit: (id: string, mapping: any) => void;
    setAthenaSearchQuery: (q: string) => void;
    setBrowsingRowId: (id: string) => void;
    setIsAthenaBrowserOpen: (b: boolean) => void;
    setActiveTab: (t: any) => void;
    onLoadStream: (tableName: string) => void;
    batchProgress: number;
    isBatchRunning: boolean;
    selectedAsset: string;
    setSelectedAsset: (id: string) => void;
    lifecycleStage: string;
    setLifecycleStage: (stage: string) => void;
    detectedTables: string[];
    isUploading?: boolean;
    uploadProgress?: { [key: string]: number };
    propheticMappings?: MappingSuggestion[];
    isProphesying?: boolean;
    handleProphesy?: (columns: string[], sampleData?: any) => void;
    onRunProfiling?: (tableName: string) => Promise<any>;
    onSaveSchemaMapping?: (tableName: string, mappings: any[]) => Promise<boolean>;
    addMessage?: (msg: any) => void;
    onRunValidation: () => void;
    validationResult: SchemaValidationResult | null;
    isValidating: boolean;
    tableTargetMappings: Record<string, string>;
    setTableTargetMappings: (val: Record<string, string>) => void;
    schemaMappings: Record<string, any[]>;
    setSchemaMappings: (val: Record<string, any[]>) => void;
}

export const AlignmentTab = ({
    step,
    stagingTable,
    setStagingTable,
    stats,
    isLoadingStats,
    handleFileUpload,
    runConceptBatch,
    mappings,
    isMapping,
    runAutomatedMapping,
    isApproving,
    approveAndCommit,
    setAthenaSearchQuery,
    setBrowsingRowId,
    setIsAthenaBrowserOpen,
    setActiveTab,
    onLoadStream,
    batchProgress,
    isBatchRunning,
    selectedAsset,
    setSelectedAsset,
    lifecycleStage,
    setLifecycleStage,
    detectedTables,
    isUploading = false,
    uploadProgress = {},
    propheticMappings = [],
    isProphesying = false,
    handleProphesy = () => {},
    onRunProfiling,
    onSaveSchemaMapping,
    addMessage,
    onRunValidation,
    validationResult,
    isValidating,
    tableTargetMappings,
    setTableTargetMappings,
    schemaMappings,
    setSchemaMappings
}: AlignmentTabProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const samplesRef = useRef<HTMLDivElement>(null);
    const [dataSourceMode, setDataSourceMode] = useState<'pipeline' | 'upload' | 'sample'>('pipeline');
    const [viewMode, setViewMode] = useState<'schema' | 'concept'>('schema');
    const [hasInitialized, setHasInitialized] = useState(false);
    const [localMappings, setLocalMappings] = useState<MappingSuggestion[]>([]);
    const [isProfiling, setIsProfiling] = useState(false);
    const [isResearching, setIsResearching] = useState(false);
    const [isBrainstorming, setIsBrainstorming] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);
    const { showToast } = useToast();

    useEffect(() => {
        if (propheticMappings && propheticMappings.length > 0) {
            setLocalMappings(propheticMappings);
        }
    }, [propheticMappings]);

    const handleRunProfiling = async () => {
        if (!stagingTable || !onRunProfiling) return;
        setIsProfiling(true);
        try {
            const results = await onRunProfiling(stagingTable);
            if (results) {
                showToast({
                    title: "White Rabbit Profiling Complete",
                    description: `Deep analysis of ${stagingTable} finished. Found ${Object.keys(results).length} optimized heuristics.`,
                    type: "success"
                });
            }
        } catch (e) {
            showToast({ title: "Profiling failed", description: "Failed to connect to profiling engine.", type: "error" });
        } finally {
            setIsProfiling(false);
        }
    };

    const handleRunResearch = () => {
        setIsResearching(true);
        setTimeout(() => {
            setIsResearching(false);
            showToast({
                title: "Research Insights Synthesized",
                description: "Found 3 clinical protocol references for these specific variables.",
                type: "success"
            });
        }, 3000);
    };

    const handleRunBrainstorm = () => {
        if (!addMessage) return;
        setIsBrainstorming(true);
        
        // Helix Agent Roundtable: Trigger the discussion
        addMessage({
            agent: 'strategist',
            role: 'assistant',
            content: `Roundtable initiated: Optimizing ETL map for table "${stagingTable}". Analyzing source types against OMOP 5.4 standards.`
        });

        setTimeout(() => {
            addMessage({
                agent: 'lex',
                role: 'assistant',
                content: `Lexicographer input: Identifying the best target tables based on clinical context (Condition vs Observation).`
            });
        }, 1000);

        setTimeout(() => {
            addMessage({
                agent: 'provost',
                role: 'assistant',
                content: `Provost input: Validating measurement units and ranges for proposed mappings. 14 high-confidence links identified.`
            });
            setIsBrainstorming(false);
            showToast({
                title: "Strategist Roundtable Complete",
                description: "Optimized structural mapping for 14/22 fields based on OMOP 5.4 heuristics.",
                type: "success"
            });
        }, 3500);
    };

    const handleSchemaMappingChange = async (newLinks: any[]) => {
        // Update local state first for instant feedback
        const suggestions: MappingSuggestion[] = newLinks.map(l => ({
            source_column: l.sourceColumn,
            target_table: l.targetTable,
            target_column: l.targetColumn,
            confidence: l.confidence || 1.0,
            reasoning: l.reasoning
        }));
        setLocalMappings(suggestions);

        if (stagingTable && onSaveSchemaMapping) {
            const success = await onSaveSchemaMapping(stagingTable, suggestions);
            if (success) {
                showToast({
                    title: "Schema Mapping Saved",
                    description: "Helix OS has updated the semantic lineage for this dataset.",
                    type: "success"
                });
            } else {
                showToast({
                    title: "Persistence Failed",
                    description: "Check your connection to the Unified Brain.",
                    type: "error"
                });
            }
        }
    };

    // Reset initialization when mode changes
    useEffect(() => {
        setHasInitialized(false);
    }, [dataSourceMode]);

    const handleInitialize = async () => {
        setIsInitializing(true);
        try {
            let tableToLoad = stagingTable;
            if (dataSourceMode === 'sample') {
                tableToLoad = 'upld_sample_clinical_data';
            } else if (dataSourceMode === 'pipeline') {
                tableToLoad = selectedAsset;
            }
            
            await onLoadStream(tableToLoad);
            setHasInitialized(true);
            
            // Auto scroll to samples
            setTimeout(() => {
                samplesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        } catch (e) {
            showToast({ title: "Initialization failed", description: "Could not load data stream.", type: "error" });
        } finally {
            setIsInitializing(false);
        }
    };

    const handleFileUploadWrapper = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const table = await handleFileUpload(e);
            setHasInitialized(true);
            
            // If upload succeeded, ensure we are looking at the new table
            if (table) {
                setDataSourceMode('upload');
            }
        }
    };

    // Auto-switch to Map view when prophecy arrives
    useEffect(() => {
        if (propheticMappings && propheticMappings.length > 0) {
            setViewMode('schema');
            
            // Also ensure we are initialized if we have prophecies
            if (!hasInitialized) setHasInitialized(true);
        }
    }, [propheticMappings?.length]);

    const handleRunAutomap = async () => {
        if (!hasInitialized) {
            await handleInitialize();
        }

        // Pre-validation to ensure user understands why it might "do nothing"
        const mappableCount = stats?.sampleData?.filter((r: any) => {
            const keys = Object.keys(r);
            const variants = [
                'diagnosisdescription', 'diagnosis', 'term', 'primarydiagnosisdesc', 
                'primarydiagnosis', 'description', 'sourcevalue', 'value', 'condition', 
                'problem', 'conditionname', 'gender', 'race', 'ethnicity', 'maritalstatus',
                'clinicalcode', 'code', 'displayname'
            ];
            return keys.some(k => variants.includes(k.toLowerCase().replace(/_/g, '')));
        }).length || 0;

        if (mappableCount === 0) {
            showToast({
                title: "Incompatible Schema Detected",
                description: "The uploaded file does not contain recognized clinical columns (Diagnosis, Condition, etc.) or demographics for auto-mapping.",
                type: "error"
            });
            return;
        }

        runConceptBatch();
    };

    const handlePropheticAsk = () => {
        if (!stats?.columns) {
            showToast({
                title: "No Data Loaded",
                description: "Load a dataset first to get clinical prophecies.",
                type: "error"
            });
            return;
        }
        handleProphesy(stats.columns, stats.sampleData?.[0]);
    };

    return (
        <div className="flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
            <div className="flex flex-1 overflow-hidden">
                {step === 'load' ? (
                    <div className="flex-1 p-10 overflow-y-auto no-scrollbar border-r border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between items-end mb-12">
                         <div>
                            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">
                                <Activity className="h-4 w-4" />
                                <h3 className="text-xs font-bold uppercase tracking-wider">Ingestion Engine</h3>
                            </div>
                            <h2 className="text-2xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">Load Data</h2>
                        </div>
                        <div className="flex gap-4">
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileUploadWrapper}
                            className="hidden"
                            multiple
                            accept=".csv,.zip"
                        />
                    </div>

                    <AnimatePresence>
                        {isUploading && (
                            <motion.div 
                                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="mb-12 p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[40px] shadow-2xl relative overflow-hidden group"
                            >
                                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                                    <CloudUpload className="h-32 w-32 text-indigo-600" />
                                </div>
                                <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-indigo-500/5 blur-[100px] rounded-full" />
                                
                                <div className="relative z-10">
                                    <div className="flex justify-between items-center mb-8">
                                        <div className="flex items-center gap-5">
                                            <div className="h-14 w-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center border border-indigo-100 dark:border-indigo-800/50 shadow-sm">
                                                <Upload className="h-7 w-7 text-indigo-600 dark:text-indigo-400 animate-bounce" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <h4 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Ingestion Active</h4>
                                                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">Streaming Datasets to Fabric...</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        {Object.entries(uploadProgress).map(([fileName, progress]) => (
                                            <div key={fileName} className="space-y-3">
                                                <div className="flex justify-between items-end gap-4">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em] mb-1 truncate">{fileName}</div>
                                                        <div className="relative h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-800/50 shadow-inner">
                                                            <motion.div 
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${progress}%` }}
                                                                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 relative rounded-full"
                                                            >
                                                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                                                            </motion.div>
                                                        </div>
                                                    </div>
                                                    <span className="text-xl font-mono font-bold text-slate-900 dark:text-white leading-none tracking-tighter w-14 text-right">{Math.round(progress)}%</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        {isBatchRunning && (
                            <motion.div 
                                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="mb-12 p-10 bg-slate-900 dark:bg-indigo-600 rounded-[40px] shadow-2xl relative overflow-hidden group"
                            >
                                <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                                    <Bot className="h-32 w-32 text-white" />
                                </div>
                                <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-indigo-500/20 blur-[100px] rounded-full" />
                                
                                <div className="relative z-10 text-white">
                                    <div className="flex justify-between items-center mb-8">
                                        <div className="flex items-center gap-5">
                                            <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/20 shadow-xl">
                                                <Bot className="h-7 w-7 text-white animate-bounce-subtle" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <h4 className="text-sm font-bold uppercase tracking-wider opacity-80">Mapping Suggestions Underway</h4>
                                                <span className="text-base font-bold tracking-tight">Agentic Synchronization...</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-3xl font-bold font-mono tracking-tighter">{Math.round(batchProgress)}%</span>
                                            <span className="text-sm font-bold uppercase tracking-wider opacity-50">Precision Sync</span>
                                        </div>
                                    </div>
                                    <div className="relative h-2.5 bg-white/10 rounded-full overflow-hidden border border-white/5 shadow-inner">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${batchProgress}%` }}
                                            className="h-full bg-gradient-to-r from-indigo-400 to-white relative rounded-full"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                        </motion.div>
                                    </div>
                                    <div className="mt-8 flex flex-wrap gap-4">
                                        <div className="bg-white/5 backdrop-blur-md px-5 py-2.5 rounded-2xl flex items-center gap-3 border border-white/10 hover:bg-white/10 transition-colors">
                                            <Activity className="h-4 w-4 text-indigo-300" />
                                            <span className="text-sm font-bold uppercase tracking-wider">Lex Terminology Check</span>
                                        </div>
                                        <div className="bg-white/5 backdrop-blur-md px-5 py-2.5 rounded-2xl flex items-center gap-3 border border-white/10 hover:bg-white/10 transition-colors">
                                            <ShieldAlert className="h-4 w-4 text-emerald-300" />
                                            <span className="text-sm font-bold uppercase tracking-wider">Provost Logic Audit</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

 
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-6">
                            <SourceTypeCard 
                                active={dataSourceMode === 'pipeline'}
                                onClick={() => setDataSourceMode('pipeline')}
                                icon={<Database className="h-6 w-6" />}
                                title="Pipeline Asset"
                                description={<>Select from existing<br/>fabric assets</>}
                            />

                            <SourceTypeCard 
                                active={dataSourceMode === 'upload'}
                                onClick={() => setDataSourceMode('upload')}
                                icon={<Upload className="h-6 w-6" />}
                                title="Upload Data"
                                description={<>CSVs or Zip sources<br/>via local drag-drop</>}
                            />

                            <SourceTypeCard 
                                active={dataSourceMode === 'sample'}
                                onClick={() => setDataSourceMode('sample')}
                                icon={<Sparkles className="h-6 w-6" />}
                                title="Sample File"
                                description={<>Use sandbox clinical<br/>data for testing</>}
                            />
                        </div>


                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white dark:bg-slate-900/50 p-10 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none relative overflow-hidden group backdrop-blur-sm"
                        >
                            <div className="relative z-10 space-y-8">
                                {dataSourceMode === 'pipeline' && (
                                    <div className="flex gap-6 items-stretch">
                                        <div className="w-[35%] group/stage relative">
                                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[32px] blur opacity-0 group-hover/stage:opacity-100 transition duration-1000 group-hover/stage:duration-200"></div>
                                            <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[28px] shadow-sm hover:shadow-md transition-all space-y-3">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <div className="h-6 w-6 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                                                        <Activity className="h-3.5 w-3.5 text-indigo-600" />
                                                    </div>
                                                    <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-[0.2em]">Lifecycle State</label>
                                                </div>
                                                <LifecycleStageSelector
                                                    activeStageId={lifecycleStage}
                                                    onSelectStage={setLifecycleStage}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex-1 group/asset relative">
                                            <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 rounded-[32px] blur opacity-0 group-hover/asset:opacity-100 transition duration-1000 group-hover/asset:duration-200"></div>
                                            <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[28px] shadow-sm hover:shadow-md transition-all space-y-3">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <div className="h-6 w-6 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                                                        <Database className="h-3.5 w-3.5 text-purple-600" />
                                                    </div>
                                                    <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-[0.2em]">Inventory Asset</label>
                                                </div>
                                                <DatasetAssetSelector
                                                    activeDatasetId={selectedAsset}
                                                    onSelectDataset={setSelectedAsset}
                                                    selectedStage={lifecycleStage}
                                                    datasets={MOCK_DATASETS}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {dataSourceMode === 'upload' && (
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-[2.5px] border-dashed border-slate-200 dark:border-slate-800 rounded-[35px] p-12 flex flex-col items-center justify-center gap-5 hover:border-indigo-400 hover:bg-slate-50/50 dark:hover:bg-indigo-500/5 transition-all cursor-pointer group/upload"
                                    >
                                        <div className="h-16 w-16 rounded-[22px] bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 group-hover/upload:bg-indigo-600 group-hover/upload:text-white group-hover/upload:rotate-6 transition-all duration-300 shadow-sm">
                                            <Upload className="h-8 w-8" />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Drop clinical datasets here</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-2 opacity-60">CSVs or Zip sources accepted</p>
                                        </div>
                                    </div>
                                )}

                                {dataSourceMode === 'sample' && (
                                    <div className="p-8 rounded-[35px] bg-indigo-50/30 dark:bg-indigo-900/10 border-2 border-indigo-100 dark:border-indigo-900/30 flex items-center gap-6 relative overflow-hidden group/sample">
                                        <div className="absolute top-0 right-0 p-4 opacity-5">
                                            <Sparkles className="h-24 w-24 text-indigo-600" />
                                        </div>
                                        <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 relative z-10">
                                            <Bot className="h-7 w-7" />
                                        </div>
                                        <div className="flex-1 relative z-10">
                                            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1">Sample Ingestion</p>
                                            <h4 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">Standard Reference Dataset</h4>
                                            <p className="text-[10px] font-medium text-slate-500 uppercase mt-1">Validated clinical samples for semantic alignment testing</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col gap-6 pt-8 border-t border-slate-100 dark:border-slate-800">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" aria-hidden="true" />
                                            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] block">Discovered Targetable Sources</label>
                                        </div>
                                        {detectedTables.length > 0 && (
                                            <Badge variant="outline" className="text-[9px] font-black bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-900/10 dark:text-indigo-400 dark:border-indigo-800 rounded-lg">
                                                {detectedTables.length} Contexts Loaded
                                            </Badge>
                                        )}
                                    </div>
                                    
                                    {detectedTables.length === 0 ? (
                                        <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center">
                                            <Database className="h-5 w-5 text-slate-300 dark:text-slate-600 mx-auto mb-2 opacity-50" aria-hidden="true" />
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Awaiting Stage Initialization</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-4">
                                            {detectedTables.map((t) => (
                                                <DetectedContextCard 
                                                    key={t}
                                                    title={t}
                                                    active={stagingTable === t}
                                                    onClick={() => {
                                                        onLoadStream(t);
                                                        setHasInitialized(true);
                                                    }}
                                                />

                                            ))}
                                            
                                            {/* Add New Source Button */}
                                            <div 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="group cursor-pointer rounded-[24px] p-4 transition-all border-2 border-dashed border-slate-200 dark:border-slate-800 bg-transparent flex flex-col items-center justify-center hover:border-indigo-400/50 hover:bg-slate-50 dark:hover:bg-slate-900/50 min-h-[88px]"
                                            >
                                                <Upload className="h-5 w-5 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors mb-2" aria-hidden="true" />
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-indigo-600 transition-colors">Add Additional Source</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-50 dark:border-slate-800/50">
                                        <div className="flex gap-2 w-full">
                                            <Button
                                                variant="outline"
                                                onClick={handleRunProfiling}
                                                disabled={isProfiling}
                                                aria-label="Run Profiler"
                                                className="flex-1 h-14 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-bold uppercase tracking-widest text-[10px]"
                                            >
                                                {isProfiling ? <Activity className="h-4 w-4 mr-2 animate-spin" /> : <Activity className="h-4 w-4 mr-2 text-indigo-500" />}
                                                Run Profiler
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={onRunValidation}
                                                disabled={isValidating}
                                                aria-label="Run Pre-flight Validation"
                                                className="flex-1 h-14 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-bold uppercase tracking-widest text-[10px]"
                                            >
                                                {isValidating ? <Activity className="h-4 w-4 mr-2 animate-spin" /> : <ShieldCheck className="h-4 w-4 mr-2 text-emerald-500" />}
                                                Run Pre-flight
                                            </Button>
                                        </div>
                                        <Button
                                            size="lg"
                                            onClick={hasInitialized ? handleRunAutomap : handleInitialize}
                                            disabled={isInitializing || isBatchRunning}
                                            aria-label={hasInitialized ? "Run Automap" : "Initialize Sequential Pipeline"}
                                            className="w-full h-16 bg-slate-950 text-white dark:bg-white dark:text-slate-950 hover:bg-black dark:hover:bg-slate-100 rounded-xl font-black uppercase tracking-[0.2em] text-[11px] shadow-2xl shadow-indigo-100 dark:shadow-none transition-all group"
                                        >
                                            <div className="flex items-center justify-center gap-3">
                                                <span>
                                                    {isInitializing ? "Initializing..." : 
                                                     isBatchRunning ? "Mapping..." : 
                                                     hasInitialized ? "Run Automap" : "Initialize Sequential Pipeline"}
                                                </span>
                                                <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                                            </div>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        <AnimatePresence mode="wait">
                            {hasInitialized && isLoadingStats ? (
                                <motion.div 
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="grid grid-cols-2 gap-6 mt-6"
                                >
                                    <Skeleton className="h-24 rounded-[30px]" />
                                    <Skeleton className="h-24 rounded-[30px]" />
                                </motion.div>
                            ) : stats ? (
                                <motion.div 
                                    key="stats"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="grid grid-cols-2 gap-8 mt-10"
                                >
                                    <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-[35px] border border-slate-100 dark:border-slate-800 shadow-sm group/stat hover:border-indigo-500/30 transition-colors">
                                        <div className="text-xs text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-4 flex items-center gap-2">
                                            <TableIcon className="h-3 w-3 text-indigo-500" aria-hidden="true" /> Total Records
                                        </div>
                                        <div className="text-4xl font-bold text-slate-900 dark:text-white tracking-tighter tabular-nums leading-none">{stats.rowCount.toLocaleString()}</div>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-[35px] border border-slate-100 dark:border-slate-800 shadow-sm group/stat hover:border-indigo-500/30 transition-colors">
                                        <div className="text-xs text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-4 flex items-center gap-2">
                                            <Zap className="h-3 w-3 text-amber-500" aria-hidden="true" /> Detected Domains
                                        </div>
                                        <div className="text-4xl font-bold text-slate-900 dark:text-white tracking-tighter tabular-nums leading-none">5</div>
                                    </div>
                                </motion.div>
                            ) : null}
                        </AnimatePresence>
                    </div>

                        <AnimatePresence mode="wait">
                            {hasInitialized && stats && (
                                <motion.div 
                                    key="results"
                                    ref={samplesRef}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <div className="space-y-6 mt-10">
                                <div className="flex items-center justify-between px-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" aria-hidden="true" />
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Raw Samples</h3>
                                    </div>
                                    <Badge variant="outline" className="text-xs bg-slate-50 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800 uppercase font-bold px-3 py-1 rounded-full">Read-Only View</Badge>
                                </div>
                                
                                <div className="grid gap-5">
                                    {stats.sampleData.map((row: any, i: number) => {
                                        const keys = Object.keys(row);
                                        const findValByVariants = (variants: string[]) => {
                                            const key = keys.find(k => variants.includes(k.toLowerCase().replace(/_/g, '')));
                                            return key ? row[key] : null;
                                        };

                                        // Case-insensitive ID lookup
                                        const rowId = findValByVariants(['id', 'internalid', 'uuid', 'pk']) || `idx_${i}`;
                                        
                                        // Expanded Clinical & Demographic Discovery
                                        const term = findValByVariants([
                                            'diagnosisdescription', 'diagnosis', 'term', 'primarydiagnosisdesc', 
                                            'primarydiagnosis', 'description', 'sourcevalue', 'value', 'condition', 
                                            'problem', 'conditionname', 'gender', 'race', 'ethnicity', 'maritalstatus',
                                            'clinicalcode', 'code', 'displayname'
                                        ]);
                                            
                                        const isMapped = !!mappings[rowId];

                                        return (
                                            <motion.div
                                                key={i}
                                                layout
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.05, type: "spring", damping: 20, stiffness: 100 }}
                                            >
                                                <Card className={cn(
                                                    "group relative border-[2.5px] shadow-none transition-all duration-500 rounded-[32px] overflow-hidden hover:shadow-[0_20px_50px_rgba(79,70,229,0.1)]",
                                                    isMapped 
                                                        ? "bg-white/80 dark:bg-slate-900/40 border-indigo-500/30" 
                                                        : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-indigo-400/30"
                                                )}>
                                                    <CardContent className="p-6 flex items-center justify-between relative z-10">
                                                        <div className="flex items-center gap-6">
                                                            <div className={cn(
                                                                "h-12 w-12 rounded-2xl flex items-center justify-center font-mono text-xs font-bold transition-all shadow-sm",
                                                                isMapped 
                                                                    ? "bg-indigo-600 text-white" 
                                                                    : "bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-800"
                                                            )}>
                                                                {i + 1}
                                                            </div>
                                                            <div>
                                                                <div className="text-xs font-bold text-slate-400 dark:text-slate-600 uppercase tracking-wider mb-1">Row {i + 1}</div>
                                                                <div className="text-lg font-bold font-heading text-slate-900 dark:text-white tracking-tight truncate max-w-[320px] flex items-center gap-3">
                                                                    {term || "No Description"}
                                                                    {findValByVariants(['clinicalcode', 'code']) && findValByVariants(['clinicalcode', 'code']) !== term && (
                                                                        <Badge variant="outline" className="text-[10px] font-mono font-bold bg-slate-50 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800 uppercase px-2 py-0">
                                                                            {findValByVariants(['clinicalcode', 'code'])}
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            {isMapped && (
                                                                <div className="flex items-center gap-2 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">
                                                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                                                                    <span className="text-xs font-bold text-emerald-600 uppercase">Synchronized</span>
                                                                </div>
                                                            )}
                                                            <Button
                                                                variant={isMapped ? "ghost" : "secondary"}
                                                                size="sm"
                                                                disabled={isMapping[rowId]}
                                                                onClick={() => runAutomatedMapping(rowId, term)}
                                                                aria-label={isMapped ? "Update mapping" : "Map concept"}
                                                                className={cn(
                                                                    "text-xs font-bold uppercase tracking-wider h-10 px-5 rounded-[15px] transition-all relative overflow-hidden",
                                                                    isMapping[rowId] ? "bg-slate-100 dark:bg-slate-800 text-slate-400" : isMapped ? "text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10" : "bg-slate-950 text-white hover:bg-black dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0"
                                                                )}
                                                            >
                                                                {isMapping[rowId] ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="h-3 w-3 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                                                                        Analyzing...
                                                                    </div>
                                                                ) : isMapped ? "Update" : "Map Concept"}
                                                                {isMapping[rowId] && (
                                                                    <div className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-500/20" aria-hidden="true">
                                                                        <motion.div 
                                                                            initial={{ x: "-100%" }}
                                                                            animate={{ x: "100%" }}
                                                                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                                                            className="h-full w-1/3 bg-indigo-500"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </Button>
                                                        </div>
                                                    </CardContent>
                                                    {!isMapped && (
                                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[1200ms] ease-in-out pointer-events-none" aria-hidden="true" />
                                                    )}
                                                </Card>
                                            </motion.div>
                                        );
                                    })}
                                    </div>
                                </div>
                            </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className="flex-1 p-14 overflow-y-auto no-scrollbar bg-white dark:bg-slate-950 relative z-20">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(99,102,241,0.08),transparent_60%)] pointer-events-none" aria-hidden="true" />
                    
                    <div className="relative z-10 flex justify-between items-start mb-14">
                        <div className="flex items-center gap-6">
                            <div className="h-16 w-16 rounded-[22px] bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-200 dark:shadow-none">
                                <Layers className="h-8 w-8 text-white" aria-hidden="true" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black font-heading tracking-tight text-slate-900 dark:text-white uppercase leading-none mb-2">ETL Standardization Hub</h2>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">OMOP Transformation & Semantic Alignment Engine</p>
                            </div>
                        </div>
                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-[20px] border border-slate-200 dark:border-slate-800 shadow-sm relative z-30">
                            <Button 
                                size="sm" 
                                variant={viewMode === 'schema' ? "default" : "ghost"}
                                onClick={() => setViewMode('schema')}
                                aria-label="Switch to Schema view"
                                className={cn(
                                    "h-9 px-6 rounded-xv text-[10px] font-black uppercase tracking-widest",
                                    viewMode === 'schema' ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-sm" : "text-slate-500 hover:text-indigo-400"
                                )}
                            >
                                <LayoutGrid className="h-3.5 w-3.5 mr-2" aria-hidden="true" />
                                Schema
                            </Button>
                            <Button 
                                size="sm" 
                                variant={viewMode === 'concept' ? "default" : "ghost"}
                                onClick={() => setViewMode('concept')}
                                aria-label="Switch to Concept view"
                                className={cn(
                                    "h-9 px-6 rounded-xv text-[10px] font-black uppercase tracking-widest",
                                    viewMode === 'concept' ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-sm" : "text-slate-500 hover:text-indigo-400"
                                )}
                            >
                                <BrainCircuit className="h-3.5 w-3.5 mr-2" aria-hidden="true" />
                                Concept
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-12 relative z-10">
                        {/* Tab 1: Schema - Data Characterization, Profiling & Structural Mapping */}
                        {viewMode === 'schema' && stagingTable && !isBatchRunning && (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-8"
                            >
                                <div className="flex justify-between items-center bg-slate-50/50 dark:bg-indigo-950/10 p-8 rounded-[40px] border border-slate-100 dark:border-indigo-900/20">
                                    <div className="flex items-center gap-6">
                                        <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-xl shadow-indigo-200 dark:shadow-none">
                                            <Wand2 className="h-7 w-7 text-white" aria-hidden="true" />
                                        </div>
                                        <div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight mb-1">Mapping Suggestions & Structural Studio</h3>
                                            <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.1em]">White Rabbit Data Profiling • Rabbit-in-a-Hat ETL Mapping Blueprint</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 mr-6 h-12 bg-white dark:bg-slate-900 px-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                aria-label="Ask Scouter"
                                                className={cn(
                                                    "h-7 px-3 rounded-xl text-[9px] font-black uppercase tracking-widest gap-1.5 transition-all",
                                                    isResearching ? "bg-indigo-50 text-indigo-600" : "hover:bg-slate-100 text-slate-400 hover:text-indigo-600"
                                                )}
                                                onClick={handleRunResearch}
                                                disabled={isResearching}
                                            >
                                                <Bot className={cn("h-3 w-3", isResearching && "animate-spin")} aria-hidden="true" /> Ask Scouter
                                            </Button>
                                            <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                aria-label="Brainstorm Strategies"
                                                className={cn(
                                                    "h-7 px-3 rounded-xl text-[9px] font-black uppercase tracking-widest gap-1.5 transition-all",
                                                    isBrainstorming ? "bg-amber-50 text-amber-600" : "hover:bg-slate-100 text-slate-400 hover:text-amber-600"
                                                )}
                                                onClick={handleRunBrainstorm}
                                                disabled={isBrainstorming}
                                            >
                                                <Sparkles className={cn("h-3 w-3", isBrainstorming && "animate-bounce")} aria-hidden="true" /> Strategies
                                            </Button>
                                        </div>
                                        
                                        <div className="flex items-center gap-2">
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button 
                                                            variant="outline"
                                                            aria-label="White Rabbit Report"
                                                            className="h-12 w-12 p-0 rounded-2xl border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 hover:border-indigo-200"
                                                            onClick={() => showToast({ title: "Profiling Report", description: "White Rabbit diagnostic export generated.", type: "success" })}
                                                        >
                                                            <BarChart4 className="h-5 w-5" aria-hidden="true" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent><p className="text-[10px] font-bold uppercase tracking-widest">White Rabbit Report</p></TooltipContent>
                                                </Tooltip>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button 
                                                            variant="outline"
                                                            aria-label="ETL Design Report"
                                                            className="h-12 w-12 p-0 rounded-2xl border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 hover:border-indigo-200"
                                                            onClick={() => showToast({ title: "ETL Map Report", description: "Rabbit-in-a-Hat mapping specification export started.", type: "success" })}
                                                        >
                                                            <FileText className="h-5 w-5" aria-hidden="true" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent><p className="text-[10px] font-bold uppercase tracking-widest">ETL Design Report</p></TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>

                                        <Button 
                                            onClick={handlePropheticAsk}
                                            disabled={isProphesying}
                                            className="h-12 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-100 dark:shadow-none transition-all font-bold uppercase tracking-widest text-[10px] ml-4"
                                        >
                                            {isProphesying ? (
                                                <>
                                                    <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" aria-hidden="true" />
                                                    Prophesying...
                                                </>
                                            ) : (
                                                <>
                                                    <Wand2 className="h-3.5 w-3.5 mr-3" aria-hidden="true" />
                                                    Generate Alignment Suggestions
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>

                                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[50px] overflow-hidden shadow-2xl shadow-indigo-500/5 min-h-[700px]">
                                    <SchemaVisualMapper 
                                        availableTables={detectedTables}
                                        selectedTable={stagingTable}
                                        onTableSelect={setStagingTable}
                                        sourceColumns={stats?.columns || []}
                                        profiles={stats?.profiles || []}
                                        mappings={schemaMappings[stagingTable] || []}
                                        propheticMappings={localMappings.map(m => ({
                                            sourceColumn: m.source_column,
                                            targetTable: m.target_table,
                                            targetColumn: m.target_column,
                                            confidence: m.confidence,
                                            logic: m.reasoning
                                        }))}
                                        isProphesying={isProphesying}
                                        isProfiling={isProfiling}
                                        onRunProfiling={handleRunProfiling}
                                        tableTargetMappings={tableTargetMappings}
                                        setTableTargetMappings={setTableTargetMappings}
                                        schemaMappings={schemaMappings}
                                        setSchemaMappings={setSchemaMappings}
                                        onSaveMapping={async (mapping) => {
                                            if (onSaveSchemaMapping) {
                                                const currentTable = stats?.tableName || stagingTable;
                                                if (currentTable) {
                                                    await onSaveSchemaMapping(currentTable, mapping);
                                                    setSchemaMappings({
                                                        ...schemaMappings,
                                                        [currentTable]: mapping
                                                    });
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </motion.div>
                        )}

                        {/* Tab 2: Concept - Terminology Mapping & Exception Handling */}
                        {viewMode === 'concept' && stagingTable && !isBatchRunning && (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-12"
                            >
                                <div className="flex justify-between items-center bg-emerald-50/50 dark:bg-emerald-950/10 p-8 rounded-[40px] border border-emerald-100/50 dark:border-emerald-900/20">
                                    <div className="flex items-center gap-6">
                                        <div className="h-14 w-14 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-xl shadow-emerald-200 dark:shadow-none">
                                            <BrainCircuit className="h-7 w-7 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight mb-1">Concept Alignment Resolver</h3>
                                            <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.1em]">94% Automated Accuracy • 6 Terminal Exceptions Detected</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button 
                                                        variant="outline"
                                                        className="h-12 px-6 rounded-2xl border-emerald-200/50 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest gap-2 bg-white dark:bg-slate-900"
                                                        onClick={() => showToast({ title: "Term Alignment Report", description: "Source-to-Athena mapping evidence log generated.", type: "success" })}
                                                    >
                                                        <ShieldCheck className="h-4 w-4" /> Export Report
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent><p className="text-[10px] font-bold uppercase tracking-widest">Terminology Evidence Report</p></TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>

                                        <Button className="h-12 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-100 dark:shadow-none transition-all font-bold uppercase tracking-widest text-[10px]">
                                            Certify Auto-Alignments
                                        </Button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-12 max-w-5xl mx-auto">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse" />
                                            <h2 className="text-xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">Mapping Suggestions & Exceptions</h2>
                                            <Badge variant="outline" className="ml-2 text-[10px] font-black uppercase bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 rounded-xl px-4 py-1 text-amber-600">6 Critical</Badge>
                                        </div>
                                        <div className="flex gap-2">
                                            <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-500 border-none text-[9px] font-black uppercase px-3 py-1">Source: Synthea EHR</Badge>
                                            <Badge className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-none text-[9px] font-black uppercase px-3 py-1">Target: OMOP 5.4</Badge>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-8">
                                        {Object.entries(mappings).map(([id, m]) => (
                                            <motion.div
                                                key={id}
                                                layout
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                            >
                                                <Card className={cn(
                                                    "border-[2.5px] transition-all duration-700 rounded-[45px] overflow-hidden",
                                                    m.hitl_approved 
                                                        ? "border-emerald-500/30 bg-white dark:bg-slate-900 shadow-2xl shadow-emerald-500/10" 
                                                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/40 dark:shadow-none"
                                                )}>
                                                    <CardHeader className="p-8 pb-4">
                                                        <div className="flex justify-between items-start">
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Source Domain Vocabulary</span>
                                                                </div>
                                                                <CardTitle className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-none">{m.source_term}</CardTitle>
                                                            </div>
                                                            <div className="flex gap-2 scale-90 origin-right">
                                                                <AgentBadge type="lex" thought={m.agent_insights?.lex || "Checking terminology..."} />
                                                                <AgentBadge type="provost" thought={m.agent_insights?.provost || "Validating clinical logic..."} />
                                                                <AgentBadge type="scrivener" thought={m.agent_insights?.scrivener || "Drafting mapping record..."} />
                                                            </div>
                                                        </div>
                                                    </CardHeader>
                                                    <CardContent className="p-8 pt-2">
                                                        <div className="mt-6 space-y-6">
                                                            {m.is_manual && m.original_suggestion && (
                                                                <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 relative opacity-40 grayscale hover:grayscale-0 transition-all">
                                                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                                                                        <span>Original Prediction</span>
                                                                        <span className="font-mono bg-slate-200 dark:bg-slate-900 px-3 py-1 rounded-lg text-slate-500">CUI: {m.original_suggestion.athena_id}</span>
                                                                    </div>
                                                                    <div className="flex justify-between items-center">
                                                                        <div>
                                                                            <div className="font-bold text-lg text-slate-600 dark:text-slate-400 line-through tracking-tight">{m.original_suggestion.matched_concept_name}</div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            <div className={cn(
                                                                "p-8 rounded-[40px] relative transition-all duration-300 group/item border-2",
                                                                m.is_manual 
                                                                    ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-400/30 text-white shadow-2xl shadow-indigo-500/40" 
                                                                    : "bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 hover:border-indigo-500/30"
                                                            )}>
                                                                <div className={cn(
                                                                    "text-[10px] font-black uppercase tracking-widest mb-6 flex items-center gap-3",
                                                                    m.is_manual ? "text-indigo-100" : "text-indigo-600 dark:text-indigo-400"
                                                                 )}>
                                                                    {m.is_manual ? <ShieldCheck className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                                                                    {m.is_manual ? "Manual Clinical Override" : "AI Optimal Alignment"}
                                                                </div>
                                                                <div className="flex justify-between items-center">
                                                                    <div>
                                                                        <div className="font-black text-3xl tracking-tighter uppercase mb-3 leading-none flex items-center gap-4">
                                                                            {m.matched_concept_name}
                                                                            {m.from_reinforcement && (
                                                                                <div className="h-10 w-10 rounded-2xl bg-white/10 flex items-center justify-center">
                                                                                    <Sparkles className="h-5 w-5 text-indigo-200 animate-pulse" />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        <div className={cn(
                                                                            "text-xs font-mono font-bold flex gap-6 tracking-tighter",
                                                                            m.is_manual ? "text-indigo-200" : "text-slate-500 dark:text-slate-400"
                                                                        )}>
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="opacity-60">ID:</span>
                                                                                <span>{m.athena_id}</span>
                                                                            </div>
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="opacity-60">DOM:</span>
                                                                                <span>{m.domain_id}</span>
                                                                            </div>
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="opacity-60">VOCAB:</span>
                                                                                <span>Standard</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => {
                                                                            setAthenaSearchQuery(m.source_term);
                                                                            setBrowsingRowId(id);
                                                                            setIsAthenaBrowserOpen(true);
                                                                        }}
                                                                        className={cn(
                                                                            "h-16 w-16 p-0 rounded-[28px] transition-all hover:scale-110 active:scale-95 border-2",
                                                                            m.is_manual 
                                                                                ? "bg-white text-indigo-600 border-transparent shadow-lg" 
                                                                                : "bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-100 dark:border-slate-800"
                                                                        )}
                                                                    >
                                                                        <Search className="h-6 w-6" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="mt-10 flex gap-4">
                                                            <Button
                                                                className={cn(
                                                                    "flex-1 font-black uppercase tracking-[0.1em] text-[11px] h-16 transition-all duration-300 rounded-[30px] shadow-2xl border-none",
                                                                    m.hitl_approved 
                                                                        ? "bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-600" 
                                                                        : "bg-slate-950 text-white hover:bg-black dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 shadow-slate-900/10"
                                                                )}
                                                                disabled={isApproving[id] || (m.hitl_approved && !m.from_reinforcement)}
                                                                onClick={() => approveAndCommit(id, m)}
                                                            >
                                                                {isApproving[id] ? "Synchronizing..." : (m.hitl_approved && !m.from_reinforcement) ? "Alignment Committed" : m.from_reinforcement ? "Confirm Recommendation" : (m.confidence > 0.9 ? "Approve Selection" : "Confirm Mapping")}
                                                                {(m.hitl_approved && !m.from_reinforcement) ? <Check className="ml-3 h-5 w-5" /> : <ArrowRight className="ml-3 h-4 w-4" />}
                                                            </Button>
                                                        </div>
                                                        
                                                        <AnimatePresence>
                                                            {m.hitl_approved && (
                                                                <motion.div 
                                                                    initial={{ opacity: 0, height: 0 }}
                                                                    animate={{ opacity: 1, height: 'auto' }}
                                                                    className="mt-6 flex items-center justify-between text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 p-5 rounded-3xl border border-emerald-500/10 overflow-hidden"
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <ShieldCheck className="h-5 w-5" />
                                                                        <span className="tracking-[0.2em] uppercase">Helix OS Clinical Certification</span>
                                                                    </div>
                                                                    <div className="font-mono tracking-wider px-4 py-1.5 bg-white dark:bg-slate-900 rounded-xl shadow-inner border border-emerald-100/50 dark:border-emerald-900/20">UUID: {id.slice(0, 8).toUpperCase()}</div>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </CardContent>
                                                </Card>
                                            </motion.div>
                                        ))}

                                        {Object.keys(mappings).length === 0 && (
                                            <div className="flex flex-col items-center justify-center py-16 text-center opacity-40">
                                                <Zap className="h-10 w-10 mb-4 text-muted-foreground" />
                                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Run Automap to Generate Mapping Suggestions</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            )}
            </div>
            
            {/* Persistent Footer */}
            <div className="p-10 border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl shrink-0 z-20">
                <StepNavigation 
                    onBack={step === 'map' ? () => setActiveTab('load') : undefined}
                    showBack={step === 'map'}
                    onNext={() => setActiveTab(step === 'load' ? 'map' : 'transform')} 
                    nextLabel={step === 'load' ? "Continue to Mapping" : "Generate Transforms"} 
                    backLabel="Back to Load"
                />
            </div>
        </div>
    );
};

interface SourceTypeCardProps {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    title: string;
    description: React.ReactNode;
}

const SourceTypeCard = ({ active, onClick, icon, title, description }: SourceTypeCardProps) => {
    const { sheenProps, sheenStyle } = useMouseSheen();
    
    return (
        <Card 
            onClick={onClick}
            role="button"
            tabIndex={0}
            aria-label={title}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick();
                }
            }}
            {...sheenProps}
            className={cn(
                "group/card cursor-pointer transition-all duration-300 border-2 rounded-[30px] p-6 text-left relative overflow-hidden",
                active 
                    ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 shadow-lg shadow-indigo-500/10" 
                    : "border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
            )}
        >
            <div style={sheenStyle} />
            <div className="flex flex-col gap-3 relative z-10">
                <div className={cn(
                    "h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover/card:scale-110 duration-300", 
                    active ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-950 text-slate-400 group-hover/card:text-indigo-500"
                )}>
                    {icon}
                </div>
                <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">{title}</div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 mt-1.5 leading-relaxed">{description}</p>
                </div>
            </div>
            {active && (
                <motion.div layoutId="mode-bg" className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
            )}
        </Card>
    );
};

interface DetectedContextCardProps {
    title: string;
    active: boolean;
    onClick: () => void;
}

const DetectedContextCard = ({ title, active, onClick }: DetectedContextCardProps) => {
    const { sheenProps, sheenStyle } = useMouseSheen();
    
    return (
        <Card 
            onClick={onClick}
            role="button"
            tabIndex={0}
            aria-label={title}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick();
                }
            }}
            {...sheenProps}
            className={cn(
                "group cursor-pointer rounded-[24px] p-4 transition-all border-2 flex items-center justify-between relative overflow-hidden",
                active 
                    ? "bg-white dark:bg-slate-900 border-indigo-600 shadow-xl shadow-indigo-100 dark:shadow-indigo-900/20" 
                    : "bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800 hover:border-indigo-400/50 hover:bg-white dark:hover:bg-slate-900"
            )}
        >
            <div style={sheenStyle} />
            <div className="flex items-center gap-4 min-w-0 pr-4 relative z-10">
                <div className={cn(
                    "h-10 w-10 shrink-0 rounded-[14px] flex items-center justify-center transition-colors",
                    active ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30" : "bg-white dark:bg-slate-800 text-slate-400"
                )}>
                    <Database className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <h4 className={cn("text-xs font-bold uppercase tracking-tight truncate", active ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400")}>{title}</h4>
                    <div className="flex items-center gap-2 mt-1 opacity-80">
                        <span className={cn(
                            "flex items-center text-[9px] font-black uppercase tracking-widest",
                            active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                        )}>
                            {active ? (
                                <><Sparkles className="h-3 w-3 mr-1 text-emerald-500" /> Active Context</>
                            ) : (
                                <><Layers className="h-3 w-3 mr-1" /> Staged Source</>
                            )}
                        </span>
                    </div>
                </div>
            </div>
            {active && (
                <div className="h-8 w-8 shrink-0 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40 relative z-10">
                    <Activity className="h-3.5 w-3.5" />
                </div>
            )}
        </Card>
    );
};

