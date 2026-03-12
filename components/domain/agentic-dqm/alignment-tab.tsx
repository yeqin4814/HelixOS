import { useRef } from "react";
import { BrainCircuit, Upload, Bot, Database, Search, Check, ShieldAlert, Sparkles, Activity, Diamond, Zap, ArrowRight, Table as TableIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { AgentBadge } from "./agent-badge";
import { StepNavigation } from "./step-navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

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
    isBatchRunning
}: AlignmentTabProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
            <div className="flex flex-1 overflow-hidden">
                {/* Left Pane: Sources */}
                <div className="flex-1 p-10 overflow-y-auto no-scrollbar border-r border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">
                                <Activity className="h-4 w-4" />
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em]">Ingestion Engine</h3>
                            </div>
                            <h2 className="text-3xl font-black font-heading tracking-tighter text-slate-900 dark:text-white uppercase">Data Entry</h2>
                        </div>
                        <div className="flex gap-4">
                            <Button 
                                variant="outline" 
                                size="lg" 
                                onClick={() => fileInputRef.current?.click()}
                                className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all rounded-[20px] h-12 px-6"
                            >
                                <Upload className="h-4 w-4 mr-3 text-indigo-500" /> 
                                <span className="text-xs font-black uppercase tracking-widest">Upload Sources</span>
                            </Button>
                            <Button 
                                onClick={runCartographerBatch} 
                                disabled={!stats || isBatchRunning} 
                                size="lg"
                                className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-black dark:hover:bg-slate-100 shadow-2xl hover:-translate-y-0.5 transition-all rounded-[20px] h-12 px-6 border-none"
                            >
                                <Bot className="h-4 w-4 mr-3" /> 
                                <span className="text-xs font-black uppercase tracking-widest">{isBatchRunning ? "Mapping..." : "Run Cartographer"}</span>
                            </Button>
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            className="hidden"
                            multiple
                            accept=".csv,.zip"
                        />
                    </div>

                    <AnimatePresence>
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
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Cartographer Active</h4>
                                                <span className="text-sm font-black tracking-tight">Agentic Synchronization...</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-4xl font-black font-mono tracking-tighter">{Math.round(batchProgress)}%</span>
                                            <span className="text-[9px] font-black uppercase tracking-widest opacity-50">Precision Sync</span>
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
                                            <Activity className="h-3 w-3 text-indigo-300" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.15em]">Lex Terminology Check</span>
                                        </div>
                                        <div className="bg-white/5 backdrop-blur-md px-5 py-2.5 rounded-2xl flex items-center gap-3 border border-white/10 hover:bg-white/10 transition-colors">
                                            <ShieldAlert className="h-3 w-3 text-emerald-300" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.15em]">Provost Logic Audit</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="space-y-10">
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white dark:bg-slate-900/50 p-12 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none relative overflow-hidden group backdrop-blur-sm"
                        >
                            <div className="absolute -right-10 -bottom-10 h-64 w-64 bg-indigo-500/5 rounded-full blur-[80px] group-hover:bg-indigo-500/10 transition-colors duration-700 pointer-events-none" />
                            
                            <div className="relative z-10 flex items-center gap-6 mb-10">
                                <div className="h-16 w-16 rounded-3xl bg-indigo-600 text-white shadow-2xl shadow-indigo-500/30 flex items-center justify-center transform group-hover:rotate-6 transition-transform">
                                    <Database className="h-8 w-8" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-2">
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Active Table</h3>
                                    </div>
                                    <input
                                        className="bg-transparent border-none p-0 text-3xl font-black font-heading tracking-tighter uppercase focus:ring-0 w-full placeholder:text-slate-200 dark:placeholder:text-slate-800 text-slate-900 dark:text-white"
                                        value={stagingTable}
                                        onChange={(e) => setStagingTable(e.target.value)}
                                        placeholder="Enter staging table name..."
                                    />
                                </div>
                                <Button
                                    size="lg"
                                    onClick={() => onLoadStream(stagingTable)}
                                    className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-800 shadow-xl rounded-[20px] h-12 px-8 hover:-translate-y-1 transition-all"
                                >
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Initialize</span>
                                </Button>
                            </div>

                            <AnimatePresence mode="wait">
                                {isLoadingStats ? (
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
                                            <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-[0.2em] mb-4 flex items-center gap-2">
                                                <TableIcon className="h-3 w-3 text-indigo-500" /> Total Records
                                            </div>
                                            <div className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums leading-none">{stats.rowCount.toLocaleString()}</div>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-[35px] border border-slate-100 dark:border-slate-800 shadow-sm group/stat hover:border-indigo-500/30 transition-colors">
                                            <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-[0.2em] mb-4 flex items-center gap-2">
                                                <Zap className="h-3 w-3 text-amber-500" /> Detected Domains
                                            </div>
                                            <div className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums leading-none">5</div>
                                        </div>
                                    </motion.div>
                                ) : null}
                            </AnimatePresence>
                        </motion.div>

                        {stats && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between px-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Raw Samples</h3>
                                    </div>
                                    <Badge variant="outline" className="text-[9px] bg-slate-50 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800 uppercase font-black px-3 py-1 rounded-full">Read-Only View</Badge>
                                </div>
                                
                                <div className="grid gap-5">
                                    {stats.sampleData.map((row: any, i: number) => {
                                        const rowId = row.ID || row.id || row.internal_id || Object.values(row)[0];
                                        const term = row.DIAGNOSIS_DESCRIPTION || row.diagnosis || row.term ||
                                            row.primary_diagnosis_desc || row.diagnosis_description ||
                                            row.description || row.source_value || row.value ||
                                            row.PRIMARY_DIAGNOSIS_DESC || row.DIAGNOSIS || row.TERM;
                                            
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
                                                                "h-12 w-12 rounded-2xl flex items-center justify-center font-mono text-[10px] font-black transition-all shadow-sm",
                                                                isMapped 
                                                                    ? "bg-indigo-600 text-white" 
                                                                    : "bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-800"
                                                            )}>
                                                                {i + 1}
                                                            </div>
                                                            <div>
                                                                <div className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em] mb-1">Row {i + 1}</div>
                                                                <div className="text-lg font-black font-heading text-slate-900 dark:text-white tracking-tight truncate max-w-[320px]">
                                                                    {term || "No Description"}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            {isMapped && (
                                                                <div className="flex items-center gap-2 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">
                                                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                    <span className="text-[9px] font-black text-emerald-600 uppercase">Synchronized</span>
                                                                </div>
                                                            )}
                                                            <Button
                                                                variant={isMapped ? "ghost" : "secondary"}
                                                                size="sm"
                                                                disabled={isMapping[rowId]}
                                                                onClick={() => runAutomatedMapping(rowId, term)}
                                                                className={cn(
                                                                    "text-[10px] font-black uppercase tracking-widest h-10 px-5 rounded-[15px] transition-all",
                                                                    isMapping[rowId] ? "animate-pulse" : isMapped ? "text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10" : "bg-slate-900 text-white hover:bg-black dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0"
                                                                )}
                                                            >
                                                                {isMapping[rowId] ? "Analyzing..." : isMapped ? "Update" : "Map Concept"}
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
                        )}
                    </div>
                </div>

                {/* Right Pane: Semantic Alignments */}
                <div className="w-[48%] p-14 overflow-y-auto no-scrollbar bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 relative z-20">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(99,102,241,0.08),transparent_60%)] pointer-events-none" />
                    
                    <div className="relative z-10 flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-black font-heading tracking-tighter text-slate-900 dark:text-white uppercase">Concept Alignments</h2>
                            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 tracking-[0.2em] mt-2 uppercase">Mapping Workspace</p>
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
                                                <div className="text-[10px] font-black text-slate-400 dark:text-slate-600 tracking-[0.2em] uppercase flex items-center gap-3">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Encounter {id}
                                                </div>
                                                <CardTitle className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">{m.source_term}</CardTitle>
                                            </div>
                                            <div className="flex gap-2 scale-90 origin-right">
                                                <AgentBadge type="lex" thought={m.agent_insights?.lex || "Checking terminology..."} />
                                                <AgentBadge type="provost" thought={m.agent_insights?.provost || "Validating clinical logic..."} />
                                                <AgentBadge type="scrivener" thought={m.agent_insights?.scrivener || "Drafting mapping record..."} />
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="p-8 pt-2">
                                        <div className="mt-6 space-y-5">
                                            {m.is_manual && m.original_suggestion && (
                                                <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 relative opacity-40 grayscale hover:grayscale-0 transition-all">
                                                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                                                        <span>Original Mapping</span>
                                                        <span className="font-mono bg-slate-200 dark:bg-slate-900 px-2 py-0.5 rounded-md">{m.original_suggestion.athena_id}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <div>
                                                            <div className="font-bold text-sm text-slate-600 dark:text-slate-400 line-through tracking-tight">{m.original_suggestion.matched_concept_name}</div>
                                                            <div className="text-[9px] text-slate-500 font-black uppercase mt-1 tracking-tighter">Confidence: {(m.original_suggestion.confidence * 100).toFixed(0)}%</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            <div className={cn(
                                                "p-6 rounded-[32px] relative transition-all duration-300 group/item border-2",
                                                m.is_manual 
                                                    ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-400/30 text-white shadow-2xl shadow-indigo-500/40" 
                                                    : "bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800"
                                            )}>
                                                <div className={cn(
                                                    "text-[10px] font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2",
                                                    m.is_manual ? "text-indigo-100" : "text-indigo-600 dark:text-indigo-400"
                                                 )}>
                                                    {m.is_manual ? "Manual Selection" : "Automated Suggestion"}
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <div className="font-black text-2xl tracking-tighter uppercase mb-2 leading-none">{m.matched_concept_name}</div>
                                                        <div className={cn(
                                                            "text-[10px] font-mono font-bold flex gap-4 tracking-tighter",
                                                            m.is_manual ? "text-indigo-100/70" : "text-slate-400"
                                                        )}>
                                                            <span className="flex items-center gap-1.5"><Activity className="h-3 w-3" /> {m.athena_id}</span>
                                                            <span className="flex items-center gap-1.5"><Database className="h-3 w-3" /> {m.domain_id}</span>
                                                        </div>
                                                    </div>
                                                    <div className={cn(
                                                        "flex flex-col items-center gap-1 px-4 py-3 rounded-2xl border-2 backdrop-blur-md transition-all group-hover/item:scale-105",
                                                        m.is_manual 
                                                            ? "bg-white/10 border-white/20" 
                                                            : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-lg shadow-indigo-500/5 text-indigo-600 dark:text-indigo-400"
                                                    )}>
                                                        <span className="text-xl font-black font-mono tracking-tighter leading-none">
                                                            {(m.confidence * 100).toFixed(0)}%
                                                        </span>
                                                        <span className="text-[8px] font-black uppercase tracking-widest opacity-60">Match</span>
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
                                                        "absolute -right-3 -top-3 h-12 w-12 p-0 rounded-[18px] shadow-2xl transition-all hover:scale-110 active:scale-95 border-2 group-hover/item:rotate-6",
                                                        m.is_manual 
                                                            ? "bg-white text-indigo-600 border-indigo-400 shadow-indigo-600/30" 
                                                            : "bg-slate-900 text-white dark:bg-white dark:text-slate-950 border-white dark:border-slate-800 shadow-slate-950/20"
                                                    )}
                                                >
                                                    <Search className="h-5 w-5" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="mt-10 flex gap-4">
                                            <Button
                                                className={cn(
                                                    "flex-1 font-black uppercase tracking-[0.2em] text-[10px] h-14 transition-all duration-300 rounded-[22px] shadow-2xl border-none",
                                                    m.hitl_approved 
                                                        ? "bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-600" 
                                                        : "bg-slate-900 text-white hover:bg-black dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 shadow-slate-900/10"
                                                )}
                                                disabled={isApproving[id] || m.hitl_approved}
                                                onClick={() => approveAndCommit(id, m)}
                                            >
                                                {isApproving[id] ? "Committing..." : m.hitl_approved ? "Committed" : (m.confidence > 0.9 ? "Approve Selection" : "Confirm Manual Mapping")}
                                                {m.hitl_approved ? <Check className="ml-3 h-5 w-5" /> : <ArrowRight className="ml-3 h-4 w-4" />}
                                            </Button>
                                        </div>
                                        
                                        <AnimatePresence>
                                            {m.hitl_approved && (
                                                <motion.div 
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="mt-6 flex items-center justify-between text-[11px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 overflow-hidden"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <ShieldAlert className="h-4 w-4" />
                                                        <span className="tracking-[0.1em] uppercase">Verified by Antigravity Agent</span>
                                                    </div>
                                                    <div className="font-mono tracking-widest px-3 py-1 bg-white dark:bg-slate-900 rounded-lg shadow-inner">CDM-{id.slice(0, 6).toUpperCase()}</div>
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
                                    animate={{ 
                                        scale: [1, 1.05, 1],
                                        rotate: [0, 5, 0, -5, 0]
                                    }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                    className="h-32 w-32 rounded-[40px] bg-slate-50 dark:bg-slate-900 border-4 border-dashed border-slate-100 dark:border-slate-800 flex items-center justify-center mb-10 shadow-inner"
                                >
                                    <BrainCircuit className="h-14 w-14 text-slate-200 dark:text-slate-800" />
                                </motion.div>
                                <p className="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-2">Awaiting Analysis</p>
                                <p className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-400">Enter a table name to begin semantic alignment</p>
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
