import { useRef } from "react";
import { BrainCircuit, Upload, Bot, Database, Search, Check, ShieldAlert, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { AgentBadge } from "./agent-badge";
import { StepNavigation } from "./step-navigation";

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
        <div className="flex flex-col h-full overflow-hidden">
            <div className="flex flex-1 overflow-hidden">
                {/* Left Pane: Sources */}
                <div className="flex-1 p-8 overflow-y-auto no-scrollbar border-r border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold font-heading">Data Loading Zone</h2>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                                <Upload className="h-4 w-4 mr-2" /> Upload Sources
                            </Button>
                            <Button onClick={runCartographerBatch} disabled={!stats || isBatchRunning} variant="secondary" size="sm">
                                <Bot className="h-4 w-4 mr-2" /> {isBatchRunning ? "Mapping Batch..." : "Run Cartographer Batch"}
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

                    {isBatchRunning && (
                        <div className="mb-8 p-6 bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30 rounded-2xl animate-in slide-in-from-top-4 duration-500">
                            <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center gap-2">
                                    <Bot className="h-4 w-4 text-indigo-600 animate-bounce" />
                                    <span className="text-sm font-bold text-indigo-900 dark:text-indigo-100">Agentic Synchronization in Progress...</span>
                                </div>
                                <span className="text-xs font-black text-indigo-600">{Math.round(batchProgress)}%</span>
                            </div>
                            <Progress value={batchProgress} className="h-1.5 bg-indigo-100" />
                            <div className="mt-3 flex gap-4">
                                <div className="flex items-center gap-1.5 opacity-60">
                                    <div className="h-1 w-1 rounded-full bg-indigo-600 animate-pulse" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-800">Lex checking terminology</span>
                                </div>
                                <div className="flex items-center gap-1.5 opacity-60">
                                    <div className="h-1 w-1 rounded-full bg-indigo-600 animate-pulse delay-75" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-800">Provost auditing clinical logic</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="space-y-6">
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="h-10 w-10 rounded-xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center">
                                    <Database className="h-5 w-5 text-indigo-500" />
                                </div>
                                <div className="flex-1">
                                    <div className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Active Stream</div>
                                    <input
                                        className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 w-full"
                                        value={stagingTable}
                                        onChange={(e) => setStagingTable(e.target.value)}
                                        placeholder="Table name..."
                                    />
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => onLoadStream(stagingTable)}
                                    className="text-[10px] uppercase font-bold tracking-widest px-4 h-8"
                                >
                                    Load Stream
                                </Button>
                            </div>

                            {isLoadingStats ? (
                                <div className="space-y-2 mt-4">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-3/4" />
                                </div>
                            ) : stats ? (
                                <div className="grid grid-cols-2 gap-4 mt-4">
                                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border">
                                        <div className="text-[9px] text-slate-400 uppercase font-black">Staging Rows</div>
                                        <div className="text-lg font-bold">{stats.rowCount}</div>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border">
                                        <div className="text-[9px] text-slate-400 uppercase font-black">Inferred Domains</div>
                                        <div className="text-lg font-bold">5</div>
                                    </div>
                                </div>
                            ) : null}
                        </div>

                        {stats && (
                            <div className="space-y-3">
                                <div className="text-xs font-bold text-slate-500 px-1">Raw Payload Preview (First 50)</div>
                                {stats.sampleData.map((row: any, i: number) => {
                                    const rowId = row.ID || row.id || row.internal_id || Object.values(row)[0];
                                    const term = row.DIAGNOSIS_DESCRIPTION || row.diagnosis || row.term ||
                                        row.primary_diagnosis_desc || row.diagnosis_description ||
                                        row.description || row.source_value || row.value ||
                                        row.PRIMARY_DIAGNOSIS_DESC || row.DIAGNOSIS || row.TERM;
                                    return (
                                        <Card key={i} className="border shadow-none hover:border-indigo-200 transition-colors group cursor-pointer">
                                            <CardContent className="p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="text-xs font-mono text-slate-400">#{i + 1}</div>
                                                    <div>
                                                        <div className="text-sm font-bold text-slate-700 dark:text-slate-200">Encounter {rowId}</div>
                                                        <div className="text-[10px] text-slate-500 font-mono truncate max-w-[200px]">
                                                            {term || "No Description"}
                                                        </div>
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={isMapping[rowId]}
                                                    onClick={() => runAutomatedMapping(rowId, term)}
                                                    className="opacity-0 group-hover:opacity-100 text-xs text-indigo-600 font-bold"
                                                >
                                                    {isMapping[rowId] ? "Analyzing..." : "Analyze Semantics"}
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Pane: Semantic Alignments */}
                <div className="w-1/2 p-8 overflow-y-auto no-scrollbar bg-slate-50/30 dark:bg-slate-900/30 shadow-inner">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold font-heading">Confirm Mapping</h2>
                        <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 font-black tracking-tighter">
                            HitL Triage Mode
                        </Badge>
                    </div>

                    <div className="space-y-4">
                        {Object.entries(mappings).map(([id, m]) => (
                            <Card key={id} className={`border-2 transition-all ${m.hitl_approved ? 'border-emerald-500/50 bg-emerald-50/20' : 'border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20'}`}>
                                <CardHeader className="p-5 pb-2">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <div className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Source Logic: Encounter {id}</div>
                                            <CardTitle className="text-sm font-bold">{m.source_term}</CardTitle>
                                        </div>
                                        <div className="flex gap-1">
                                            <AgentBadge type="lex" thought={m.agent_insights?.lex || "Analyzing terminology shift..."} />
                                            <AgentBadge type="provost" thought={m.agent_insights?.provost || "Checking clinical feasibility..."} />
                                            <AgentBadge type="scrivener" thought={m.agent_insights?.scrivener || "Recording lineage metadata..."} />
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-5 pt-0">
                                    <div className="mt-4 space-y-3">
                                        {m.is_manual && m.original_suggestion && (
                                            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/50 border-l-4 border-slate-300 relative opacity-60">
                                                <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">AI Proposed (Overridden)</div>
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <div className="font-bold text-xs text-slate-600 line-through">{m.original_suggestion.matched_concept_name}</div>
                                                        <div className="text-[9px] text-slate-500 font-mono">Athena ID: {m.original_suggestion.athena_id} | Domain: {m.original_suggestion.domain_id}</div>
                                                    </div>
                                                    <div className="text-[10px] font-black text-slate-400">
                                                        {(m.original_suggestion.confidence * 100).toFixed(0)}%
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className={`p-4 rounded-xl relative ${m.is_manual ? 'bg-blue-50/50 border-l-4 border-blue-500' : 'bg-white dark:bg-slate-800 border-l-4 border-indigo-500'}`}>
                                            <div className="text-[9px] font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                                                {m.is_manual ? (
                                                    <span className="text-blue-600 flex items-center gap-1">
                                                        <Search className="h-2.5 w-2.5" /> Human Input
                                                    </span>
                                                ) : (
                                                    <span className="text-indigo-500">Proposed Match</span>
                                                )}
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <div className="font-bold text-sm tracking-tight">{m.matched_concept_name}</div>
                                                    <div className="text-[10px] text-slate-500 font-mono">Athena ID: {m.athena_id} | Domain: {m.domain_id}</div>
                                                </div>
                                                <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${m.is_manual ? 'bg-blue-100 border-blue-200' : 'bg-indigo-50 border-indigo-100'}`}>
                                                    {m.is_manual ? <Check className="h-3 w-3 text-blue-600" /> : <Sparkles className="h-3 w-3 text-indigo-600" />}
                                                    <span className={`text-xs font-black ${m.is_manual ? 'text-blue-700' : 'text-indigo-700'}`}>
                                                        {(m.confidence * 100).toFixed(0)}%
                                                    </span>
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
                                                className="absolute -right-2 -top-2 h-7 w-7 p-0 rounded-full bg-slate-100 hover:bg-slate-200 border shadow-sm"
                                            >
                                                <Search className="h-3 w-3 text-slate-600" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex gap-3">
                                        <Button
                                            className={`flex-1 font-bold transition-all ${m.hitl_approved ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-900 hover:bg-black'}`}
                                            disabled={isApproving[id] || m.hitl_approved}
                                            onClick={() => approveAndCommit(id, m)}
                                        >
                                            {isApproving[id] ? "Processing..." : m.hitl_approved ? "Lineage Authenticated" : (m.confidence > 0.9 ? "Confirm Auto-Map" : "Approve Match")}
                                            {m.hitl_approved && <Check className="ml-2 h-4 w-4" />}
                                        </Button>
                                    </div>
                                    {m.hitl_approved && (
                                        <div className="mt-3 flex items-center gap-2 text-[10px] font-medium text-emerald-600 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                                            <ShieldAlert className="h-3 w-3" />
                                            Signed by Operations Lead · Audit ID: CDM-{Math.random().toString(36).substr(2, 6).toUpperCase()}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}

                        {Object.keys(mappings).length === 0 && (
                            <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                                <BrainCircuit className="h-12 w-12 mb-4 opacity-10" />
                                <p className="text-sm">Run Cartographer to see agentic alignments.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* Persistent Footer */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                <StepNavigation showBack={false} onNext={() => setActiveTab('transformations')} nextLabel="Continue to Transformations" />
            </div>
        </div>
    );
};
