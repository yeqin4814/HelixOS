import { useState, useRef, useEffect } from "react";
import { useToast } from "@/components/ui/toast";
import { BrainCircuit, Upload, CloudUpload, Bot, Database, Search, Check, ShieldAlert, ShieldCheck, Sparkles, Activity, Diamond, Zap, ArrowRight, Wand2, Table as TableIcon } from "lucide-react";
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
import { SchemaVisualMapper, MappingLink } from "./schema-visual-mapper";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { LayoutGrid, Map as MapIcon, Layers } from "lucide-react";


interface AlignmentTabProps {
    stagingTable: string;
    setStagingTable: (s: string) => void;
    stats: any;
    isLoadingStats: boolean;
    handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    runCartographerBatch: () => void;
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
}

export const AlignmentTab = ({
    stagingTable,
    setStagingTable,
    stats,
    isLoadingStats,
    handleFileUpload,
    runCartographerBatch,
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
    handleProphesy = () => {}
}: AlignmentTabProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const samplesRef = useRef<HTMLDivElement>(null);
    const [dataSourceMode, setDataSourceMode] = useState<'pipeline' | 'upload' | 'sample'>('pipeline');
    const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
    const [hasInitialized, setHasInitialized] = useState(false);
    const { showToast } = useToast();

    // Reset initialization when mode changes
    useEffect(() => {
        setHasInitialized(false);
    }, [dataSourceMode]);

    const handleInitialize = async () => {
        const tableToLoad = dataSourceMode === 'sample' ? 'upld_sample_clinical_data' : stagingTable;
        if (dataSourceMode === 'sample') {
            setStagingTable('upld_sample_clinical_data');
        }
        await onLoadStream(tableToLoad);
        setHasInitialized(true);
        
        // Auto scroll to samples
        setTimeout(() => {
            samplesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };

    const handleFileUploadWrapper = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            await handleFileUpload(e);
            setHasInitialized(true);
        }
    };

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

        runCartographerBatch();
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
                {/* Left Pane: Sources */}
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
                                                <h4 className="text-sm font-bold uppercase tracking-wider opacity-80">Automap Engine Active</h4>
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

                    {/* Prophecy Section - Phase 2 Expansion */}
                    {stats && !isBatchRunning && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-12 mt-8"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
                                        <BrainCircuit className="h-4 w-4" />
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Clinical Oracle</h3>
                                    </div>
                                    <h2 className="text-xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">Mapping Guidance</h2>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl mr-4 border border-slate-200 dark:border-slate-700 shadow-inner">
                                        <Button
                                            size="sm"
                                            variant={viewMode === 'grid' ? "default" : "ghost"}
                                            onClick={() => setViewMode('grid')}
                                            className={cn(
                                                "h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all",
                                                viewMode === 'grid' ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-sm" : "text-slate-500 hover:text-indigo-400"
                                            )}
                                        >
                                            <LayoutGrid className="h-3 w-3 mr-2" />
                                            Grid
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant={viewMode === 'map' ? "default" : "ghost"}
                                            onClick={() => setViewMode('map')}
                                            className={cn(
                                                "h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all",
                                                viewMode === 'map' ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-sm" : "text-slate-500 hover:text-indigo-400"
                                            )}
                                        >
                                            <MapIcon className="h-3 w-3 mr-2" />
                                            Cartographer
                                        </Button>
                                    </div>
                                    <Button 
                                        onClick={handlePropheticAsk}
                                        disabled={isProphesying}
                                        className="h-11 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20 group border-0 transition-all font-bold uppercase tracking-widest text-[10px]"
                                    >
                                        {isProphesying ? (
                                            <>
                                                <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" />
                                                Consulting Oracle...
                                            </>
                                        ) : (
                                            <>
                                                <Wand2 className="h-3.5 w-3.5 mr-3 group-hover:rotate-12 transition-transform shadow-sm" />
                                                Analyze with RAG
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>

                            {isProphesying && propheticMappings.length === 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {[1, 2, 3].map((i) => (
                                        <div key={`prophecy-skeleton-${i}`} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-6 shadow-sm overflow-hidden relative">
                                            <div className="flex justify-between items-start mb-6">
                                                <Skeleton className="h-5 w-24 rounded-full" />
                                                <Skeleton className="h-7 w-7 rounded-lg" />
                                            </div>
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <Skeleton className="h-3 w-16" />
                                                    <Skeleton className="h-6 w-full rounded-lg" />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                                    <Skeleton className="h-2 w-2 rounded-full" />
                                                    <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                                </div>
                                                <div className="space-y-3">
                                                    <Skeleton className="h-3 w-24" />
                                                    <Skeleton className="h-10 w-full rounded-xl" />
                                                    <Skeleton className="h-8 w-full rounded-lg opacity-50" />
                                                </div>
                                            </div>
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer pointer-events-none" />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {propheticMappings.length > 0 ? (
                                viewMode === 'grid' ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                        {propheticMappings.map((suggestion, idx) => (
                                            <motion.div
                                                key={`prophecy-${idx}`}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: idx * 0.05 }}
                                                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative"
                                            >
                                                <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-700">
                                                    <BrainCircuit className="h-24 w-24 text-indigo-500" />
                                                </div>
                                                <div className="flex justify-between items-start mb-4 relative z-10">
                                                    <Badge className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800/50 uppercase tracking-widest text-[8px] px-3 py-1 font-black">
                                                        Logic Sync {Math.round(suggestion.confidence * 100)}%
                                                    </Badge>
                                                    <div className="h-7 w-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center border border-emerald-100 dark:border-emerald-800/50">
                                                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                                    </div>
                                                </div>
                                                <div className="space-y-4 relative z-10">
                                                    <div>
                                                        <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                                                            <div className="h-1 w-1 rounded-full bg-slate-300" />
                                                            Source Column
                                                        </div>
                                                        <code className="text-[11px] font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200/50 dark:border-white/5">{suggestion.source_column}</code>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                                        <ArrowRight className="h-2.5 w-2.5 text-slate-300" />
                                                        <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                                    </div>
                                                    <div>
                                                        <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                                                            <div className="h-1 w-1 rounded-full bg-indigo-500 shadow-[0_0_5px_rgba(99,102,241,0.5)]" />
                                                            OMOP Destination
                                                        </div>
                                                        <div className="space-y-2">
                                                            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-100 dark:border-white/5">
                                                                <span className="text-indigo-500">{suggestion.target_table}</span>
                                                                <span className="text-slate-300">/</span>
                                                                <span>{suggestion.target_column}</span>
                                                            </div>
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 cursor-help border-b border-dotted border-slate-200 dark:border-slate-800 pb-1 italic">
                                                                            "{suggestion.reasoning}"
                                                                        </p>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent className="max-w-xs bg-slate-900 text-white rounded-2xl p-4 border-slate-800 shadow-2xl">
                                                                        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-2">Oracle Reasoning</div>
                                                                        <p className="text-xs leading-relaxed font-medium">{suggestion.reasoning}</p>
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                ) : (
                                    <SchemaVisualMapper 
                                        sourceColumns={stats?.columns || []}
                                        mappings={propheticMappings.map(m => ({
                                            sourceColumn: m.source_column,
                                            targetTable: m.target_table,
                                            targetColumn: m.target_column,
                                            confidence: m.confidence,
                                            reasoning: m.reasoning
                                        }))}
                                        isProphesying={isProphesying}
                                    />
                                )
                            ) : (
                                <div className="p-8 rounded-[36px] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center bg-slate-50/50 dark:bg-indigo-950/10">
                                    <div className="h-12 w-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-4 shadow-sm">
                                        <Bot className="h-6 w-6 text-slate-300" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">No predictions yet. Ask the Oracle for clinical guidance.</p>
                                </div>
                            )}
                        </motion.div>
                    )}
 
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-6">
                            <Card 
                                onClick={() => setDataSourceMode('pipeline')}
                                className={cn(
                                    "group/card cursor-pointer transition-all duration-300 border-2 rounded-[30px] p-6 text-left relative overflow-hidden",
                                    dataSourceMode === 'pipeline' 
                                        ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 shadow-lg shadow-indigo-500/10" 
                                        : "border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                                )}
                            >
                                <div className="flex flex-col gap-3 relative z-10">
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover/card:scale-110 duration-300", 
                                        dataSourceMode === 'pipeline' ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-950 text-slate-400 group-hover/card:text-indigo-500"
                                    )}>
                                        <Database className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Pipeline Asset</div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 mt-1.5 leading-relaxed">Select from existing<br/>fabric assets</p>
                                    </div>
                                </div>
                                {dataSourceMode === 'pipeline' && (
                                    <motion.div layoutId="mode-bg" className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
                                )}
                            </Card>

                            <Card 
                                onClick={() => setDataSourceMode('upload')}
                                className={cn(
                                    "group/card cursor-pointer transition-all duration-300 border-2 rounded-[30px] p-6 text-left relative overflow-hidden",
                                    dataSourceMode === 'upload' 
                                        ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 shadow-lg shadow-indigo-500/10" 
                                        : "border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                                )}
                            >
                                <div className="flex flex-col gap-3 relative z-10">
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover/card:scale-110 duration-300", 
                                        dataSourceMode === 'upload' ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-950 text-slate-400 group-hover/card:text-indigo-500"
                                    )}>
                                        <Upload className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Upload Data</div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 mt-1.5 leading-relaxed">CSVs or Zip sources<br/>via local drag-drop</p>
                                    </div>
                                </div>
                                {dataSourceMode === 'upload' && (
                                    <motion.div layoutId="mode-bg" className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
                                )}
                            </Card>

                            <Card 
                                onClick={() => setDataSourceMode('sample')}
                                className={cn(
                                    "group/card cursor-pointer transition-all duration-300 border-2 rounded-[30px] p-6 text-left relative overflow-hidden",
                                    dataSourceMode === 'sample' 
                                        ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 shadow-lg shadow-indigo-500/10" 
                                        : "border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                                )}
                            >
                                <div className="flex flex-col gap-3 relative z-10">
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover/card:scale-110 duration-300", 
                                        dataSourceMode === 'sample' ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-950 text-slate-400 group-hover/card:text-indigo-500"
                                    )}>
                                        <Sparkles className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Sample File</div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 mt-1.5 leading-relaxed">Use sandbox clinical<br/>data for testing</p>
                                    </div>
                                </div>
                                {dataSourceMode === 'sample' && (
                                    <motion.div layoutId="mode-bg" className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
                                )}
                            </Card>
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

                                <div className="flex flex-col gap-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                                    <div className="flex items-center gap-5 min-w-0 max-w-full">
                                        <div className="h-14 w-14 rounded-[22px] bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center shrink-0 shadow-inner">
                                            <Database className="h-7 w-7 text-indigo-500 opacity-70" />
                                        </div>
                                        <div className="min-w-0">
                                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] block mb-1 whitespace-nowrap">Active Workspace Stream</label>
                                            <input
                                                className="bg-transparent border-none p-0 text-xl font-bold font-heading tracking-tight uppercase focus:ring-0 w-full placeholder:text-slate-200 dark:placeholder:text-slate-800 text-slate-900 dark:text-white truncate"
                                                value={stagingTable}
                                                onChange={(e) => setStagingTable(e.target.value)}
                                                placeholder="Initialize context..."
                                            />
                                        </div>
                                    </div>
                                    
                                    {detectedTables.length > 1 && (
                                        <div className="pt-4 space-y-3">
                                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] block">Discovered Source Tables</label>
                                            <div className="flex flex-wrap gap-2">
                                                {detectedTables.map((t) => (
                                                    <Button
                                                        key={t}
                                                        size="sm"
                                                        variant={stagingTable === t ? "default" : "outline"}
                                                        onClick={() => {
                                                            onLoadStream(t);
                                                            setHasInitialized(true);
                                                        }}
                                                        className={cn(
                                                            "rounded-full px-4 h-8 text-[10px] font-bold uppercase tracking-wider transition-all",
                                                            stagingTable === t 
                                                                ? "bg-indigo-600 text-white border-indigo-600" 
                                                                : "border-slate-200 dark:border-slate-800 text-slate-500 hover:border-indigo-400"
                                                        )}
                                                    >
                                                        {t}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-50 dark:border-slate-800/50">
                                        {!hasInitialized && (
                                            <Button
                                                size="lg"
                                                onClick={handleInitialize}
                                                className="bg-white dark:bg-slate-900 text-indigo-600 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-600 dark:hover:border-indigo-500 shadow-sm rounded-[22px] h-14 px-8 transition-all group/init"
                                            >
                                                <span className="text-sm font-bold uppercase tracking-wider group-hover/init:scale-105 transition-transform">Initialize</span>
                                            </Button>
                                        )}
                                        <Button
                                            size="lg"
                                            onClick={handleRunAutomap}
                                            disabled={!stats || isBatchRunning}
                                            className="bg-slate-950 dark:bg-white text-white dark:text-slate-950 shadow-2xl shadow-indigo-500/20 dark:shadow-none rounded-[22px] h-14 px-10 hover:-translate-y-1 transition-all border-none group/automap overflow-hidden relative"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 opacity-0 group-hover/automap:opacity-100 transition-opacity" />
                                            <div className="relative z-10 flex items-center">
                                                {isBatchRunning ? (
                                                    <Activity className="h-5 w-5 mr-3 animate-spin" />
                                                ) : (
                                                    <Wand2 className="h-5 w-5 mr-3 group-hover/automap:rotate-12 transition-transform" />
                                                )}
                                                <span className="text-sm font-bold uppercase tracking-wider">
                                                    {isBatchRunning ? "Mapping..." : "Run Automap"}
                                                </span>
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
                                            <TableIcon className="h-3 w-3 text-indigo-500" /> Total Records
                                        </div>
                                        <div className="text-4xl font-bold text-slate-900 dark:text-white tracking-tighter tabular-nums leading-none">{stats.rowCount.toLocaleString()}</div>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-[35px] border border-slate-100 dark:border-slate-800 shadow-sm group/stat hover:border-indigo-500/30 transition-colors">
                                        <div className="text-xs text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-4 flex items-center gap-2">
                                            <Zap className="h-3 w-3 text-amber-500" /> Detected Domains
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
                                        <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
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
                                                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                    <span className="text-xs font-bold text-emerald-600 uppercase">Synchronized</span>
                                                                </div>
                                                            )}
                                                            <Button
                                                                variant={isMapped ? "ghost" : "secondary"}
                                                                size="sm"
                                                                disabled={isMapping[rowId]}
                                                                onClick={() => runAutomatedMapping(rowId, term)}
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
                                                                    <div className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-500/20">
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
                                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[1200ms] ease-in-out pointer-events-none" />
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

                {/* Right Pane: Semantic Alignments */}
                <div className="w-[48%] p-14 overflow-y-auto no-scrollbar bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 relative z-20">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(99,102,241,0.08),transparent_60%)] pointer-events-none" />
                    
                    <div className="relative z-10 flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">Concept Alignments</h2>
                            <p className="text-sm font-bold text-slate-400 dark:text-slate-600 tracking-wider mt-2 uppercase">Mapping Workspace</p>
                        </div>
                    </div>

                    <div className="space-y-8 relative z-10">
                        {Object.entries(mappings).map(([id, m]) => (
                            <motion.div
                                key={id}
                                layout
                                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ type: "spring", damping: 25, stiffness: 120 }}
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
                                                <CardTitle className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">{m.source_term}</CardTitle>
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
                                                <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 relative opacity-40 grayscale hover:grayscale-0 transition-all">
                                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center justify-between">
                                                        <span>Original Automated Goal</span>
                                                        <span className="font-mono bg-slate-200 dark:bg-slate-900 px-2 py-0.5 rounded-md text-slate-500">{m.original_suggestion.athena_id}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <div>
                                                            <div className="font-bold text-sm text-slate-600 dark:text-slate-400 line-through tracking-tight">{m.original_suggestion.matched_concept_name}</div>
                                                            <div className="text-xs text-slate-500 font-bold uppercase mt-1 tracking-tighter">Confidence: {(m.original_suggestion.confidence * 100).toFixed(0)}%</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            <div className={cn(
                                                "p-6 rounded-[32px] relative transition-all duration-300 group/item border-2",
                                                m.is_manual 
                                                    ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-400/30 text-white shadow-2xl shadow-indigo-500/40" 
                                                    : "bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 hover:border-indigo-500/30"
                                            )}>
                                                <div className={cn(
                                                    "text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2",
                                                    m.is_manual ? "text-indigo-100" : "text-indigo-600 dark:text-indigo-400"
                                                 )}>
                                                    {m.is_manual ? "Manual Override" : "AI Recommended Alignment"}
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <div className="font-bold text-2xl tracking-tighter uppercase mb-2 leading-none flex items-center gap-3">
                                                            {m.matched_concept_name}
                                                            {m.from_reinforcement && (
                                                                <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse shrink-0" />
                                                            )}
                                                        </div>
                                                        <div className={cn(
                                                            "text-xs font-mono font-bold flex gap-4 tracking-tighter",
                                                            m.is_manual ? "text-indigo-200" : "text-slate-500 dark:text-slate-400"
                                                        )}>
                                                            <span>CO: {m.athena_id}</span>
                                                            <span>Domain: {m.domain_id}</span>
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
                                                            "h-12 w-12 p-0 rounded-[18px] transition-all hover:scale-110 active:scale-95 border-2",
                                                            m.is_manual 
                                                                ? "bg-white text-indigo-600 border-transparent shadow-lg" 
                                                                : "bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-100 dark:border-slate-800"
                                                        )}
                                                    >
                                                        <Search className="h-5 w-5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-10 flex gap-4">
                                            <Button
                                                className={cn(
                                                    "flex-1 font-bold uppercase tracking-wider text-sm h-14 transition-all duration-300 rounded-[22px] shadow-2xl border-none",
                                                    m.hitl_approved 
                                                        ? "bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-600" 
                                                        : "bg-slate-950 text-white hover:bg-black dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 shadow-slate-900/10"
                                                )}
                                                disabled={isApproving[id] || (m.hitl_approved && !m.from_reinforcement)}
                                                onClick={() => approveAndCommit(id, m)}
                                            >
                                                {isApproving[id] ? "Processing..." : (m.hitl_approved && !m.from_reinforcement) ? "Alignment Committed" : m.from_reinforcement ? "Confirm Recommendation" : (m.confidence > 0.9 ? "Approve Selection" : "Confirm Mapping")}
                                                {(m.hitl_approved && !m.from_reinforcement) ? <Check className="ml-3 h-5 w-5" /> : <ArrowRight className="ml-3 h-4 w-4" />}
                                            </Button>
                                        </div>
                                        
                                        <AnimatePresence>
                                            {m.hitl_approved && (
                                                <motion.div 
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="mt-6 flex items-center justify-between text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 overflow-hidden"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <ShieldCheck className="h-4 w-4" />
                                                        <span className="tracking-[0.15em] uppercase">Helix OS Certified</span>
                                                    </div>
                                                    <div className="font-mono tracking-wider px-3 py-1 bg-white dark:bg-slate-900 rounded-lg shadow-inner">ID: {id.slice(0, 8).toUpperCase()}</div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}

                        {Object.keys(mappings).length === 0 && (
                            <div className="h-[600px] flex flex-col items-center justify-center">

                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="h-40 w-40 rounded-[50px] bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-10 relative overflow-hidden group/await"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover/await:opacity-100 transition-opacity" />
                                    <BrainCircuit className="h-16 w-16 text-slate-200 dark:text-slate-800 group-hover/await:text-indigo-500/30 transition-colors duration-500" />
                                    <motion.div 
                                        animate={{ 
                                            rotate: 360,
                                            scale: [1, 1.2, 1]
                                        }}
                                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                        className="absolute inset-0 border-2 border-dashed border-indigo-500/10 rounded-full scale-125"
                                    />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight uppercase mb-3">Workspace Optimized</h3>
                                <p className="text-xs uppercase font-bold tracking-[0.2em] text-slate-400 max-w-[280px] text-center leading-relaxed">
                                    Initialize the data stream or upload sources to begin semantic alignment
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            {/* Persistent Footer */}
            <div className="p-12 border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl shrink-0">
                <StepNavigation 
                    showBack={false} 
                    onNext={() => setActiveTab('transformations')} 
                    nextLabel="Next" 
                />
            </div>
        </div>
    );
};
