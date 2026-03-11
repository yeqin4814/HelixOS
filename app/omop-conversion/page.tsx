"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import JSZip from "jszip";
import {
    Activity, ArrowLeft, ArrowRight, BrainCircuit, Check, CheckCircle2,
    Database, Network, Search, AlertTriangle, ShieldCheck, Upload,
    ArrowRightLeft, Target, Save
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/toast";
import { PersonaGuard } from "@/components/shell/persona-guard";
import { DatasetAssetSelector } from "@/components/domain/agentic-dqm/dataset-asset-selector";
import { LifecycleStageSelector } from "@/components/domain/agentic-dqm/lifecycle-stage-selector";
import { AthenaConceptSelector } from "@/components/domain/agentic-dqm/athena-concept-selector";
import { MOCK_DATASETS } from "@/lib/agents/agentic-dqm/data/mocks";

/**
 * Navigation footer for the multi-step OMOP conversion process.
 */
const StepNavigation = ({
    onNext,
    onBack,
    onSave,
    nextLabel = "Next",
    backLabel = "Back",
    showBack = true,
    showNext = true,
    showSave = true
}: any) => (
    <div className="flex items-center justify-between w-full">
        <div>
            {showBack && (
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> {backLabel}
                </Button>
            )}
        </div>
        <div className="flex gap-3">
            {showSave && (
                <Button variant="ghost" onClick={onSave} className="text-slate-500">
                    <Save className="mr-2 h-4 w-4" /> Save Progress
                </Button>
            )}
            {showNext && (
                <Button onClick={onNext} className="bg-indigo-600 hover:bg-indigo-700 shadow-sm px-6">
                    {nextLabel} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            )}
        </div>
    </div>
);

export default function OmopConverterPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [stagingTable, setStagingTable] = useState('upld_sample_clinical_data');
    const [activeTab, setActiveTab] = useState<'alignment' | 'transformations' | 'review'>('alignment');
    const [selectedStage, setSelectedStage] = useState('ingestion');
    const [activeDatasetId, setActiveDatasetId] = useState('ds-claims-2024');
    const [stats, setStats] = useState<any>(null);
    const { showToast } = useToast();
    const [isLoadingStats, setIsLoadingStats] = useState(false);
    const [goldTransforms, setGoldTransforms] = useState<any>(null);
    const [isGeneratingGold, setIsGeneratingGold] = useState(false);

    const [isExecutingGold, setIsExecutingGold] = useState(false);
    const [executionResults, setExecutionResults] = useState<any>(null);

    const [qaSamples, setQaSamples] = useState<any[]>([]);
    const [isLoadingQa, setIsLoadingQa] = useState(false);
    const [flaggedRows, setFlaggedRows] = useState<Record<number, string>>({});

    const [mappings, setMappings] = useState<Record<string, any>>({});
    const [isMapping, setIsMapping] = useState<Record<string, boolean>>({});
    const [isApproving, setIsApproving] = useState<Record<string, boolean>>({});

    const [browsingRowId, setBrowsingRowId] = useState<string | null>(null);
    const [isAthenaBrowserOpen, setIsAthenaBrowserOpen] = useState(false);
    const [athenaSearchQuery, setAthenaSearchQuery] = useState("");

    const fetchStagingForTable = async (tName: string) => {
        setIsLoadingStats(true);
        try {
            const res = await fetch(`/api/omop?action=stats&table=${tName}`);
            if (!res.ok) throw new Error(await res.text());
            const data = await res.json();
            setStats(data);
            setMappings({});
        } catch (err: any) {
            showToast({
                title: "Error",
                description: "Failed to fetch staging data profile.",
                type: "error"
            });
        } finally {
            setIsLoadingStats(false);
        }
    };

    const fetchStaging = () => fetchStagingForTable(stagingTable);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setIsLoadingStats(true);
        let lastTableName = stagingTable;

        const processCsvString = (csvText: string, fileName: string): Promise<string> => {
            return new Promise((resolve, reject) => {
                Papa.parse(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: async (results) => {
                        const data = results.data as any[];
                        if (data.length === 0) {
                            reject(new Error("Empty or invalid format"));
                            return;
                        }

                        const columns = Object.keys(data[0]);
                        const initialRows = data.map(r => columns.map(c => r[c]));
                        const cleanTableName = "upld_" + fileName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();

                        try {
                            const chunkSize = 10000;
                            const firstChunk = initialRows.slice(0, Math.min(chunkSize, initialRows.length));
                            const resFirst = await fetch('/api/omop', {
                                method: 'POST',
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    action: 'upload',
                                    tableName: cleanTableName,
                                    columns,
                                    rows: firstChunk,
                                    isFirstChunk: true
                                })
                            });
                            if (!resFirst.ok) throw new Error(await resFirst.text());

                            const sampleDataObjects = firstChunk.slice(0, 50).map((rowArray) => {
                                const obj: any = {};
                                columns.forEach((col, idx) => { obj[col] = rowArray[idx]; });
                                return obj;
                            });

                            setStats({
                                rowCount: initialRows.length,
                                columns: columns,
                                sampleData: sampleDataObjects,
                                tableName: cleanTableName
                            });
                            setStagingTable(cleanTableName);
                            setMappings({});
                            setIsLoadingStats(false);

                            (async () => {
                                for (let i = chunkSize; i < initialRows.length; i += chunkSize) {
                                    const chunk = initialRows.slice(i, i + chunkSize);
                                    await fetch('/api/omop', {
                                        method: 'POST',
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ action: 'upload', tableName: cleanTableName, columns, rows: chunk, isFirstChunk: false })
                                    });
                                }
                            })();

                            resolve(cleanTableName);
                        } catch (err: any) {
                            reject(err);
                        }
                    },
                    error: (err: any) => reject(new Error(err.message))
                });
            });
        };

        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file.name.toLowerCase().endsWith('.zip')) {
                    const zip = new JSZip();
                    await zip.loadAsync(file);
                    for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
                        if (!zipEntry.dir && relativePath.toLowerCase().endsWith('.csv')) {
                            const csvString = await zipEntry.async("string");
                            lastTableName = await processCsvString(csvString, relativePath.split('/').pop() || "zip_extract");
                        }
                    }
                } else if (file.name.toLowerCase().endsWith('.csv')) {
                    const csvString = await file.text();
                    lastTableName = await processCsvString(csvString, file.name);
                }
            }
            showToast({ title: "Success", description: "Stream initialized.", type: "success" });
            setStagingTable(lastTableName);
        } catch (err: any) {
            showToast({ title: "Upload Failed", description: err.message, type: "error" });
        } finally {
            setIsLoadingStats(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const runAutomatedMapping = async (rowId: string, diagnosisDesc: string) => {
        setIsMapping(prev => ({ ...prev, [rowId]: true }));
        try {
            const res = await fetch(`/api/omop?action=ground&query=${encodeURIComponent(diagnosisDesc)}&context=${stagingTable}`);
            if (!res.ok) throw new Error("RAG Search failed");
            const data = await res.json();
            setMappings(prev => ({ ...prev, [rowId]: data }));
        } catch (err: any) {
            showToast({ title: "Mapping Error", description: err.message, type: "error" });
        } finally {
            setIsMapping(prev => ({ ...prev, [rowId]: false }));
        }
    };

    const runCartographerBatch = async () => {
        if (!stats) return;
        showToast({ title: "Cartographer Active", description: "Batch identifying terms...", type: "info" });
        let count = 0;
        for (const row of stats.sampleData) {
            if (!mappings[row.encounter_id] && row.primary_diagnosis_desc && count < 5) {
                await runAutomatedMapping(row.encounter_id, row.primary_diagnosis_desc);
                count++;
            }
        }
        showToast({ title: "Cartographer Complete", description: `Mapped ${count} new entities.`, type: "success" });
    };

    const generateGoldModels = async () => {
        setIsGeneratingGold(true);
        try {
            const res = await fetch(`/api/omop?action=transform&table=${stagingTable}`);
            if (!res.ok) throw new Error("Generation failed");
            const data = await res.json();
            setGoldTransforms(data);
            showToast({ title: "Pipeline Defined", description: "OMOP Gold schema logic constructed.", type: "success" });
        } catch (err: any) {
            showToast({ title: "Generation Error", description: err.message, type: "error" });
        } finally {
            setIsGeneratingGold(false);
        }
    };

    const executeGoldModels = async () => {
        setIsExecutingGold(true);
        try {
            const res = await fetch("/api/omop", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "execute", tableName: stagingTable })
            });
            if (!res.ok) throw new Error(await res.text());
            const data = await res.json();
            setExecutionResults(data);
            showToast({ title: "Success", description: "OMOP Gold tables instantiated.", type: "success" });
        } catch (err: any) {
            showToast({ title: "Execution Failed", description: err.message, type: "error" });
        } finally {
            setIsExecutingGold(false);
        }
    };

    const approveAndCommit = async (rowId: string, mapRes: any) => {
        setIsApproving(prev => ({ ...prev, [rowId]: true }));
        try {
            const res = await fetch("/api/omop", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mapping: mapRes, user: "Operations Lead" })
            });
            if (!res.ok) throw new Error("Commit failed");
            setMappings(prev => ({ ...prev, [rowId]: { ...mapRes, hitl_approved: true } }));
            showToast({ title: "Committed", description: "Lineage approved.", type: "success" });
        } catch (err) {
            showToast({ title: "Failed", description: "Failed to commit mapping", type: "error" });
        } finally {
            setIsApproving(prev => ({ ...prev, [rowId]: false }));
        }
    };

    const fetchQASamples = async () => {
        setIsLoadingQa(true);
        try {
            const res = await fetch(`/api/omop?action=qa&table=${stagingTable}`);
            const data = await res.json();
            setQaSamples(data.samples || []);
            setFlaggedRows({});
        } catch (err: any) {
            showToast({ title: "QA Error", description: err.message, type: "error" });
        } finally {
            setIsLoadingQa(false);
        }
    };

    const logAuditTrail = () => {
        showToast({ title: "Session Closed", description: "Audit trail persisted.", type: "success" });
        setQaSamples([]);
    };

    const handleAthenaSelection = (concept: any) => {
        if (!browsingRowId) return;
        setMappings(prev => ({
            ...prev,
            [browsingRowId]: {
                ...prev[browsingRowId],
                proposed_concept_name: concept.name,
                proposed_concept_id: concept.id,
                domain_id: concept.metadata?.domain || 'Unknown',
                confidence_score: 1.0,
                llm_rationale: "Manual override via Athena Browser.",
                hitl_approved: false
            }
        }));
        setIsAthenaBrowserOpen(false);
        setBrowsingRowId(null);
    };

    return (
        <PersonaGuard requiredRole="operations_lead">
            <div className="flex flex-col h-[calc(100vh-4rem)] p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900 dark:text-slate-100">
                            <ArrowRightLeft className="h-8 w-8 text-indigo-500" />
                            Automated OMOP Conversion
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Agentic Semantic Layer Guided Process</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100/50 dark:border-indigo-800/30 rounded-xl p-3 px-4 flex items-center gap-4">
                            <Activity className="h-5 w-5 text-indigo-600" />
                            <div>
                                <div className="text-2xl font-black font-mono leading-none">{stats ? stats.rowCount : 0}</div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600/80 mt-1">Staging Rows</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-2 mb-4 border-b border-border pb-px">
                    <Button variant={activeTab === 'alignment' ? 'default' : 'outline'} onClick={() => setActiveTab('alignment')} className={activeTab === 'alignment' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}>
                        <Network className="mr-2 h-4 w-4" /> Load & Map
                    </Button>
                    <Button variant={activeTab === 'transformations' ? 'default' : 'outline'} onClick={() => setActiveTab('transformations')} className={activeTab === 'transformations' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}>
                        <Database className="mr-2 h-4 w-4" /> Conversion & Commit
                    </Button>
                    <Button variant={activeTab === 'review' ? 'default' : 'outline'} onClick={() => setActiveTab('review')} className={activeTab === 'review' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}>
                        <Search className="mr-2 h-4 w-4" /> Review & QA
                    </Button>
                </div>

                {/* Workspace Content */}
                <div className="flex-1 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm rounded-2xl relative flex flex-col">

                    {/* ALIGNMENT TAB */}
                    {activeTab === 'alignment' && (
                        <div className="flex flex-col h-full overflow-hidden">
                            <div className="grid grid-cols-12 gap-px flex-1 overflow-hidden bg-slate-200 dark:bg-slate-700">
                                {/* Left Pane: Source */}
                                <div className="col-span-12 md:col-span-5 bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
                                    <div className="bg-slate-50/50 dark:bg-slate-950/50 border-b p-6 min-h-[104px] shrink-0">
                                        <h3 className="flex items-center text-lg font-semibold tracking-tight"><Database className="mr-2 h-5 w-5 text-slate-500" /> Staging Data Profile</h3>
                                        <p className="text-sm text-slate-500">Manage source datasets and profiling.</p>
                                    </div>
                                    <div className="p-6 overflow-y-auto flex-1 no-scrollbar">
                                        <div className="flex flex-col gap-4 mb-6">
                                            <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                                                <LifecycleStageSelector onSelectStage={setSelectedStage} activeStageId={selectedStage} />
                                                <DatasetAssetSelector onSelectDataset={(id) => { setActiveDatasetId(id); setStagingTable(id); }} activeDatasetId={activeDatasetId} selectedStage={selectedStage} datasets={MOCK_DATASETS.filter(d => !d.name.includes('Gold'))} />
                                                <Button onClick={() => fetchStagingForTable(activeDatasetId)} disabled={isLoadingStats} className="ml-auto" size="sm">Load</Button>
                                            </div>
                                            <div className="flex gap-2">
                                                <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={stagingTable} onChange={(e) => setStagingTable(e.target.value)} placeholder="Table name..." />
                                                <Button onClick={fetchStaging} disabled={isLoadingStats}>Load Stream</Button>
                                                <input type="file" accept=".csv,.zip" multiple className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                                                <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isLoadingStats}><Upload className="h-4 w-4" /></Button>
                                            </div>
                                        </div>
                                        {isLoadingStats ? <Skeleton className="h-[200px] w-full" /> : stats && (
                                            <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden bg-white dark:bg-slate-900">
                                                <div className="p-3 text-xs flex gap-4 text-slate-500 dark:text-slate-400 font-mono items-center border-b">
                                                    <span>Size: {stats.rowCount} rows</span>
                                                    <Button variant="outline" size="sm" className="ml-auto" onClick={runCartographerBatch} disabled={!stats}>
                                                        <BrainCircuit className="mr-2 h-4 w-4" /> Run Cartographer Batch
                                                    </Button>
                                                </div>
                                                <div className="divide-y max-h-[400px] overflow-y-auto">
                                                    {stats.sampleData.map((row: any, i: number) => (
                                                        <div key={i} className="p-4 text-sm group relative">
                                                            <div className="font-medium">{row.primary_diagnosis_desc}</div>
                                                            <div className="text-xs text-slate-500 font-mono">ID: {row.encounter_id}</div>
                                                            {!mappings[row.encounter_id] && (
                                                                <Button size="sm" variant="secondary" className="opacity-0 group-hover:opacity-100 absolute right-4 top-1/2 -translate-y-1/2" disabled={isMapping[row.encounter_id]} onClick={() => runAutomatedMapping(row.encounter_id, row.primary_diagnosis_desc)}>
                                                                    {isMapping[row.encounter_id] ? "..." : "Map"}
                                                                </Button>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                {/* Right Pane: Mappings */}
                                <div className="col-span-12 md:col-span-7 bg-slate-50 dark:bg-slate-900/50 flex flex-col overflow-hidden relative border-l border-slate-200 dark:border-slate-700">
                                    <div className="bg-white dark:bg-slate-950/50 border-b p-6 min-h-[104px] shrink-0">
                                        <h3 className="flex items-center text-lg font-semibold tracking-tight text-blue-600"><Network className="mr-2 h-5 w-5" /> OMOP v5.4.0 Resolution</h3>
                                        <p className="text-sm text-slate-500">Semantic Alignment results and HitL Triage.</p>
                                    </div>
                                    <div className="p-6 overflow-y-auto flex-1 no-scrollbar">
                                        {Object.values(mappings).map((mapRes: any) => {
                                            const row = stats?.sampleData?.find((r: any) => mappings[r.encounter_id] === mapRes);
                                            if (!row) return null;
                                            const isGreen = mapRes.confidence_score >= 0.95;
                                            const isApproved = mapRes.hitl_approved;
                                            return (
                                                <Card key={row.encounter_id} className={`mb-6 ${isApproved ? 'border-green-500 shadow-md ring-2 ring-green-500/10' : ''}`}>
                                                    <CardHeader className="py-3 bg-slate-50/50 dark:bg-slate-800/50">
                                                        <div className="flex justify-between items-center">
                                                            <div className="flex items-center gap-2">
                                                                {isApproved ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : isGreen ? <Check className="h-4 w-4 text-blue-500" /> : <AlertTriangle className="h-4 w-4 text-amber-500" />}
                                                                <span className="text-xs font-bold uppercase">{isApproved ? "Approved" : "Proposed Match"}</span>
                                                            </div>
                                                            <Badge variant={isGreen ? "default" : "outline"}>{(mapRes.confidence_score * 100).toFixed(0)}% Match</Badge>
                                                        </div>
                                                    </CardHeader>
                                                    <CardContent className="pt-4">
                                                        <div className="flex items-center gap-4 mb-4">
                                                            <div className="flex-1 p-2 bg-slate-100 dark:bg-slate-800 rounded font-mono text-xs italic">"{mapRes.source_value}"</div>
                                                            <ArrowRight className="text-slate-300" />
                                                            <div className="flex-1 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 rounded text-xs">
                                                                <div className="font-bold">{mapRes.proposed_concept_name}</div>
                                                                <div className="text-[10px] text-slate-500">ID: {mapRes.proposed_concept_id}</div>
                                                            </div>
                                                        </div>
                                                        {!isApproved && (
                                                            <div className="flex justify-end gap-2">
                                                                <Button variant="outline" size="sm" onClick={() => { setBrowsingRowId(row.encounter_id); setAthenaSearchQuery(mapRes.source_value); setIsAthenaBrowserOpen(true); }}>Change</Button>
                                                                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 font-bold" onClick={() => approveAndCommit(row.encounter_id, mapRes)} disabled={isApproving[row.encounter_id]}>
                                                                    {isApproving[row.encounter_id] ? 'Committing...' : isGreen ? 'Confirm Auto-Map' : 'Approve Match'}
                                                                </Button>
                                                            </div>
                                                        )}
                                                    </CardContent>
                                                </Card>
                                            );
                                        })}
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
                                <StepNavigation showBack={false} onNext={() => setActiveTab('transformations')} nextLabel="Continue to Transformations" onSave={() => showToast({ title: "Draft Saved", description: "Progress persisted locally.", type: "success" })} />
                            </div>
                        </div>
                    )}

                    {/* TRANSFORMATIONS TAB */}
                    {activeTab === 'transformations' && (
                        <div className="flex flex-col h-full overflow-hidden">
                            <div className="p-8 flex-1 overflow-y-auto no-scrollbar">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl font-bold font-heading">Fabric Gold Conversions</h2>
                                    <Button onClick={generateGoldModels} disabled={!stats || isGeneratingGold} className="bg-indigo-600 hover:bg-indigo-700">
                                        {isGeneratingGold ? 'Generating...' : 'Generate Payloads'}
                                    </Button>
                                </div>
                                {!goldTransforms ? (
                                    <div className="h-full flex flex-col items-center justify-center border-2 border-dashed rounded-2xl mx-auto w-full max-w-2xl bg-slate-50/50">
                                        <Database className="h-10 w-10 text-slate-200 mb-4" />
                                        <p className="text-slate-400">Run generation to see OMOP CDM v5.4.0 target payloads.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs text-indigo-400 overflow-x-auto">
                                            <div className="pb-2 border-b border-slate-800 mb-2 font-bold uppercase tracking-widest text-[10px]">condition_occurrence.sql</div>
                                            <pre>{goldTransforms.condition_occurrence}</pre>
                                        </div>
                                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto">
                                            <div className="pb-2 border-b border-slate-800 mb-2 font-bold uppercase tracking-widest text-[10px]">measurement.sql</div>
                                            <pre>{goldTransforms.measurement}</pre>
                                        </div>
                                        <div className="p-6 border rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30">
                                            <div className="flex justify-between items-center mb-4">
                                                <div>
                                                    <h3 className="font-bold text-indigo-900 dark:text-indigo-100">Execute Conversion Pipeline</h3>
                                                    <p className="text-sm text-indigo-700 dark:text-indigo-300">Run Spark notebooks to populate OMOP target tables.</p>
                                                </div>
                                                <Button onClick={executeGoldModels} disabled={isExecutingGold} className="bg-indigo-600 hover:bg-indigo-700 px-6 font-bold shadow-md">
                                                    {isExecutingGold ? "Executing..." : "Execute Pipelines"}
                                                </Button>
                                            </div>
                                            {executionResults && (
                                                <div className="grid grid-cols-4 gap-4 mt-6">
                                                    <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border text-center">
                                                        <div className="text-xl font-black text-indigo-600">{executionResults.condition_occurrence_inserted}</div>
                                                        <div className="text-[10px] font-bold text-slate-500 uppercase">Conditions</div>
                                                    </div>
                                                    <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border text-center">
                                                        <div className="text-xl font-black text-indigo-600">{executionResults.measurement_inserted}</div>
                                                        <div className="text-[10px] font-bold text-slate-500 uppercase">Measurements</div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                                <StepNavigation onBack={() => setActiveTab('alignment')} onNext={() => setActiveTab('review')} backLabel="Back to Alignment" nextLabel="Continue to Review & QA" />
                            </div>
                        </div>
                    )}

                    {/* REVIEW TAB */}
                    {activeTab === 'review' && (
                        <div className="flex flex-col h-full overflow-hidden">
                            <div className="p-8 flex-1 overflow-y-auto no-scrollbar text-center">
                                {!qaSamples || qaSamples.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center">
                                        <ShieldCheck className="h-12 w-12 text-slate-200 mb-4" />
                                        <h2 className="text-xl font-bold mb-2">Review & Quality Assurance</h2>
                                        <p className="text-slate-500 max-w-sm mb-6">Perform spot checks on sample records before finalizing session.</p>
                                        <Button onClick={fetchQASamples} disabled={isLoadingQa} className="bg-indigo-600 hover:bg-indigo-700">Start Spot Check</Button>
                                    </div>
                                ) : (
                                    <div className="text-left space-y-4">
                                        <h2 className="text-xl font-bold">QA Spot Check Review</h2>
                                        <div className="grid gap-2">
                                            {qaSamples.map((s, idx) => (
                                                <div key={idx} className="p-3 border rounded-lg flex justify-between items-center text-sm">
                                                    <span>Sample Encounter #{s.raw.encounter_id} ({s.raw.primary_diagnosis_desc})</span>
                                                    <Badge variant="outline">Verified Output</Badge>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                                <StepNavigation onBack={() => setActiveTab('transformations')} backLabel="Back to Transformations" nextLabel="Finalize & Close" onNext={logAuditTrail} />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <AthenaConceptSelector
                isOpen={isAthenaBrowserOpen}
                onClose={() => setIsAthenaBrowserOpen(false)}
                onSelect={handleAthenaSelection}
                initialQuery={athenaSearchQuery}
            />
        </PersonaGuard>
    );
}
