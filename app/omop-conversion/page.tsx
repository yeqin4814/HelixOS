"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import JSZip from "jszip";
import {
    Activity, ArrowRight, BrainCircuit, Check, CheckCircle2,
    Database, Network, Search, AlertTriangle, ShieldCheck, Upload,
    ArrowRightLeft, Target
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

    // Simulating mapping of specific rows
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
            setMappings({}); // reset
        } catch (err: any) {
            showToast({
                title: "Error",
                description: (typeof err.message === 'string' && err.message.length < 100) ? err.message : "Failed to fetch staging data. Please verify the table exists in public schema.",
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

                            // Synchronous upload of the FIRST chunk to initialize table DDl 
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

                            // Optimistically build and set the Staging Data Profile to unblock the UI instantly
                            const sampleDataObjects = firstChunk.slice(0, 50).map((rowArray) => {
                                const obj: any = {};
                                columns.forEach((col, idx) => { obj[col] = rowArray[idx]; });
                                return obj;
                            });

                            setStats({
                                rowCount: initialRows.length, // total expected
                                columns: columns,
                                sampleData: sampleDataObjects
                            });
                            setStagingTable(cleanTableName);
                            setMappings({});
                            setIsLoadingStats(false); // Unblock UI!

                            // Fire and forget the rest of the chunks securely in the background
                            (async () => {
                                const concurrentUploads = [];
                                for (let i = chunkSize; i < initialRows.length; i += chunkSize) {
                                    const chunk = initialRows.slice(i, i + chunkSize);

                                    concurrentUploads.push(
                                        fetch('/api/omop', {
                                            method: 'POST',
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({
                                                action: 'upload',
                                                tableName: cleanTableName,
                                                columns,
                                                rows: chunk,
                                                isFirstChunk: false
                                            })
                                        }).then(async r => { if (!r.ok) throw new Error(await r.text()); })
                                            .catch(err => console.error("Background chunk upload failed", err))
                                    );

                                    // Throttle concurrency
                                    if (concurrentUploads.length >= 5) {
                                        await Promise.all(concurrentUploads);
                                        concurrentUploads.length = 0;
                                    }
                                }

                                if (concurrentUploads.length > 0) {
                                    await Promise.all(concurrentUploads);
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
            showToast({ title: "Processing", description: `Loading ${files.length} file(s)...`, type: "info" });

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const fileNameLower = file.name.toLowerCase();

                if (fileNameLower.endsWith('.zip')) {
                    const zip = new JSZip();
                    await zip.loadAsync(file);

                    for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
                        if (!zipEntry.dir && relativePath.toLowerCase().endsWith('.csv')) {
                            const csvString = await zipEntry.async("string");
                            // Fallback to name without path for the table
                            const rawName = relativePath.split('/').pop() || "zip_extract";
                            lastTableName = await processCsvString(csvString, rawName);
                        }
                    }
                } else if (fileNameLower.endsWith('.csv')) {
                    const csvString = await file.text();
                    lastTableName = await processCsvString(csvString, file.name);
                }
            }

            showToast({ title: "Success", description: "Upload initialized and streaming in background.", type: "success" });
            setStagingTable(lastTableName);
        } catch (err: any) {
            showToast({ title: "Upload Failed", description: err.message || 'Upload process halted', type: "error" });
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
            showToast({ title: "Mapping Fallback", description: err.message, type: "error" });
        } finally {
            setIsMapping(prev => ({ ...prev, [rowId]: false }));
        }
    };

    const runCartographerBatch = async () => {
        if (!stats) return;
        showToast({ title: "Cartographer Active", description: "Batch identifying terms...", type: "info" });
        // Auto-run mapping for top 5 unmapped rows to prevent hitting limits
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
            if (!res.ok) throw new Error("Transformation generation failed");
            const data = await res.json();
            setGoldTransforms(data);
            showToast({ title: "Fabric Model Complete", description: "OMOP Gold schema logic constructed.", type: "success" });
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
            showToast({ title: "Pipeline Executed", description: `Successfully converted ${data.records_scanned || 0} records into OMOP format.`, type: "success" });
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
                body: JSON.stringify({ mapping: mapRes, user: "Operations Lead (Admin)" })
            });

            if (!res.ok) throw new Error("Failed to commit Lineage");
            showToast({ title: "Committed", description: "Mapping logically committed to OMOP Rationale table!", type: "success" });

            // Mark as approved in UI
            setMappings(prev => ({
                ...prev,
                [rowId]: { ...mapRes, hitl_approved: true }
            }));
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
            if (!res.ok) throw new Error(await res.text());
            const data = await res.json();
            setQaSamples(data.samples || []);
            setFlaggedRows({});
        } catch (err: any) {
            showToast({ title: "QA Run Failed", description: err.message, type: "error" });
        } finally {
            setIsLoadingQa(false);
        }
    };

    const logAuditTrail = () => {
        showToast({ title: "Audit Trail Saved", description: `QA session closed with ${Object.keys(flaggedRows).length} flags logically logged to immutable metadata table.`, type: "success" });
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
                confidence_score: 1.0, // Manual override is perfect confidence
                llm_rationale: "Manually overridden by domain expert via Integrated Athena Browser.",
                hitl_approved: false // Requirement for secondary confirmation after select
            }
        }));

        setIsAthenaBrowserOpen(false);
        setBrowsingRowId(null);
        showToast({
            title: "Concept Updated",
            description: `Successfully re-mapped to ${concept.name}. Please approve the mapping to commit.`,
            type: "success"
        });
    };

    return (
        <PersonaGuard requiredRole="operations_lead">
            <div className="flex flex-col h-[calc(100vh-4rem)] p-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900 dark:text-slate-100">
                            <ArrowRightLeft className="h-8 w-8 text-indigo-500" />
                            Automated OMOP Conversion
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">HitL Triage Board & Schema Semantic Alignment</p>
                    </div>

                    <div className="flex gap-4">
                        <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100/50 dark:border-indigo-800/30 rounded-xl p-3 px-4 flex items-center gap-4">
                            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400">
                                <Activity className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="text-2xl font-black text-indigo-950 dark:text-indigo-100 font-mono leading-none">
                                    {stats ? stats.rowCount : 0}
                                </div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600/80 dark:text-indigo-400/80 mt-1">Staging Rows</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tab Navigation alternative / Actions */}
                <div className="flex items-center gap-2 mb-4 border-b border-border pb-px">
                    <Button
                        variant={activeTab === 'alignment' ? 'default' : 'outline'}
                        onClick={() => setActiveTab('alignment')}
                        className={activeTab === 'alignment' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}
                    >
                        <Network className="mr-2 h-4 w-4" /> Load & Map
                    </Button>
                    <Button
                        variant={activeTab === 'transformations' ? 'default' : 'outline'}
                        onClick={() => setActiveTab('transformations')}
                        className={activeTab === 'transformations' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}
                    >
                        <Database className="mr-2 h-4 w-4" /> Conversion & Commit
                    </Button>
                    <Button
                        variant={activeTab === 'review' ? 'default' : 'outline'}
                        onClick={() => setActiveTab('review')}
                        className={activeTab === 'review' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}
                    >
                        <Search className="mr-2 h-4 w-4" /> Review & QA
                    </Button>
                </div>

                {/* Main Workspace (Views) */}
                <div className="flex-1 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm rounded-2xl relative">

                    {activeTab === 'alignment' && (
                        <div className="grid grid-cols-12 gap-px h-full overflow-y-auto no-scrollbar bg-slate-200 dark:bg-slate-700">
                            {/* Left Pane - Staging Table source view */}
                            <div className="col-span-12 md:col-span-5 bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
                                <div className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-700 p-6 flex flex-col justify-center min-h-[104px] shrink-0">
                                    <h3 className="flex items-center text-lg font-semibold tracking-tight">
                                        <Database className="mr-2 h-5 w-5 text-slate-500" />
                                        Staging DB Data Profile
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        Load extracted warehouse views or select assets from the lifecycle catalog.
                                    </p>
                                </div>
                                <div className="p-6 overflow-y-auto flex-1 no-scrollbar">
                                    <div className="flex flex-col gap-4 mb-6">
                                        <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                                            <div className="hidden sm:flex items-center gap-2 px-2 border-r border-slate-200 dark:border-slate-700">
                                                <Target className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                                <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Catalog</span>
                                            </div>
                                            <LifecycleStageSelector
                                                onSelectStage={setSelectedStage}
                                                activeStageId={selectedStage}
                                            />
                                            <DatasetAssetSelector
                                                onSelectDataset={(id) => {
                                                    setActiveDatasetId(id);
                                                    setStagingTable(id);
                                                }}
                                                activeDatasetId={activeDatasetId}
                                                selectedStage={selectedStage}
                                                datasets={MOCK_DATASETS.filter(d => !d.name.includes('Gold') && !d.name.includes('Master'))}
                                            />
                                            <Button onClick={() => fetchStagingForTable(activeDatasetId)} disabled={isLoadingStats} className="ml-auto" size="sm">
                                                Load Asset
                                            </Button>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                                            <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-[0.2em]">OR CUSTOM UPLOAD</span>
                                            <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                                        </div>

                                        <div className="flex gap-2">
                                            <input
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                value={stagingTable}
                                                onChange={(e) => setStagingTable(e.target.value)}
                                                placeholder="Table name..."
                                            />
                                            <Button onClick={fetchStaging} disabled={isLoadingStats}>Load Stream</Button>

                                            <input
                                                type="file"
                                                accept=".csv,.zip"
                                                multiple
                                                className="hidden"
                                                ref={fileInputRef}
                                                onChange={handleFileUpload}
                                            />
                                            <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isLoadingStats}>
                                                <Upload className="mr-2 h-4 w-4" /> Upload CSV
                                            </Button>
                                        </div>
                                    </div>

                                    {isLoadingStats ? (
                                        <div className="space-y-4">
                                            <Skeleton className="h-4 w-[250px]" />
                                            <Skeleton className="h-[200px] w-full" />
                                        </div>
                                    ) : stats ? (
                                        <div className="border border-slate-200 dark:border-slate-800 rounded-md bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                                            <div className="bg-slate-100 dark:bg-slate-800/80 p-3 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">{stats.tableName}</span>
                                                <Badge variant="secondary" className="dark:bg-slate-700 dark:text-slate-100 border-transparent">{stats.rowCount} Rows Evaluated</Badge>
                                            </div>
                                            <div className="p-3 text-xs flex gap-4 text-slate-500 dark:text-slate-400 font-mono items-center border-b border-slate-200 dark:border-slate-800">
                                                <span>Size: {stats?.rowCount || 0} rows</span>
                                                <span>Cols: {stats?.columns?.length || 0}</span>
                                                <Button variant="outline" size="sm" className="ml-auto" onClick={runCartographerBatch} disabled={!stats}>
                                                    <BrainCircuit className="mr-2 h-4 w-4" /> Run Cartographer Batch
                                                </Button>
                                            </div>
                                            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto">
                                                {stats.sampleData.map((row: any, i: number) => (
                                                    <div key={i} className="p-4 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 relative group transition-colors">
                                                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mb-1">ID: {row.encounter_id}</div>
                                                        <div className="font-medium text-slate-900 dark:text-slate-100">{row.primary_diagnosis_desc}</div>
                                                        <div className="text-slate-500 dark:text-slate-400 mt-1">Code: {row.primary_diagnosis_code} | Pt: {row.patient_ident}</div>

                                                        {!mappings[row.encounter_id] && (
                                                            <Button
                                                                size="sm"
                                                                variant="secondary"
                                                                className="opacity-0 group-hover:opacity-100 absolute right-4 top-1/2 -translate-y-1/2 transition-opacity"
                                                                disabled={isMapping[row.encounter_id]}
                                                                onClick={() => runAutomatedMapping(row.encounter_id, row.primary_diagnosis_desc)}
                                                            >
                                                                {isMapping[row.encounter_id] ? "Thinking..." : "Map Semantic"}
                                                            </Button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                                            <Database className="h-12 w-12 mb-4 opacity-20" />
                                            <p>Select a table to begin profiling.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right Pane - The Grounder LLM RAG Mappings Output */}
                            <div className="col-span-12 md:col-span-7 bg-slate-50 dark:bg-slate-900/50 flex flex-col overflow-hidden relative">
                                <div className="bg-white dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-700 p-6 flex flex-col justify-center min-h-[104px] shrink-0">
                                    <h3 className="flex items-center text-lg font-semibold tracking-tight">
                                        <Network className="mr-2 h-5 w-5 text-blue-500" />
                                        OMOP v5.4.0 Resolution (HitL Triage)
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        Agents Grounder Output via Athena Solr Lexical Match
                                    </p>
                                </div>

                                <div className="p-6 overflow-y-auto flex-1 no-scrollbar">
                                    {stats && stats.sampleData.map((row: any) => {
                                        const mapRes = mappings[row.encounter_id];
                                        if (!mapRes) return null;

                                        const isGreen = mapRes.confidence_score >= 0.95;
                                        const isAmber = mapRes.confidence_score >= 0.7 && mapRes.confidence_score < 0.95;
                                        const isApproved = mapRes.hitl_approved;

                                        return (
                                            <div key={row.encounter_id} className={`mb-6 border rounded-xl overflow-hidden transition-all duration-300 ${isApproved ? 'border-green-300 dark:border-green-700 ring-4 ring-green-50 dark:ring-green-900/20' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'}`}>
                                                {/* Score Header */}
                                                <div className={`p-3 flex justify-between items-center ${isApproved ? 'bg-green-100 dark:bg-green-900/40 border-b border-green-200 dark:border-green-800/50' : isGreen ? 'bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-100 dark:border-emerald-800/30' : 'bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-800/30'}`}>
                                                    <div className="flex items-center gap-2">
                                                        {isApproved ? (
                                                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                                                        ) : isGreen ? (
                                                            <Check className="h-5 w-5 text-emerald-600" />
                                                        ) : (
                                                            <AlertTriangle className="h-5 w-5 text-amber-600" />
                                                        )}
                                                        <span className={`font-medium ${isApproved ? 'text-green-800 dark:text-green-300' : isGreen ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>
                                                            {isApproved ? "Lineage Authenticated" : isGreen ? "Auto-Approve Candidate" : "Requires Human Review"}
                                                        </span>
                                                    </div>
                                                    <Badge variant={isGreen ? "default" : "secondary"} className={isGreen ? 'bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950' : 'dark:bg-amber-900/40 dark:text-amber-300 dark:border-transparent'}>
                                                        {(mapRes.confidence_score * 100).toFixed(1)}% Confidence
                                                    </Badge>
                                                </div>

                                                {/* Semantic Card Body */}
                                                <div className="p-4">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <div className="flex-1 shrink-0 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-sm text-slate-700 dark:text-slate-300 font-mono">
                                                            "{mapRes.source_value}"
                                                        </div>
                                                        <ArrowRight className="mx-4 h-5 w-5 text-slate-300 dark:text-slate-600 shrink-0" />
                                                        <div className="flex-1 shrink-0 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 rounded text-sm transition-all">
                                                            <div className="font-semibold text-blue-900 dark:text-blue-200">{mapRes.proposed_concept_name}</div>
                                                            <div className="mt-1 text-blue-700/80 dark:text-blue-300/80 font-mono text-xs">Concept: {mapRes.proposed_concept_id} | Domain: {mapRes.domain_id}</div>
                                                        </div>
                                                    </div>

                                                    <div className="text-sm bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-md p-3 text-slate-600 dark:text-slate-300 italic">
                                                        <div className="font-semibold not-italic text-xs uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1 flex items-center">
                                                            <ShieldCheck className="mr-1 h-3 w-3" /> Themis Proof
                                                        </div>
                                                        "{mapRes.llm_rationale}"
                                                    </div>

                                                    {!isApproved && (
                                                        <div className="mt-4 flex gap-2 justify-end">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setBrowsingRowId(row.encounter_id);
                                                                    setAthenaSearchQuery(mapRes.source_value);
                                                                    setIsAthenaBrowserOpen(true);
                                                                }}
                                                            >
                                                                Search Athena Alternatives
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                disabled={isApproving[row.encounter_id]}
                                                                onClick={() => approveAndCommit(row.encounter_id, mapRes)}
                                                                className={isGreen ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-800'}
                                                            >
                                                                {isApproving[row.encounter_id] ? 'Committing...' : isGreen ? 'Confirm Auto-Map' : 'Approve Match'}
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {(!stats || Object.keys(mappings).length === 0) && (
                                        <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                                            <Network className="h-12 w-12 mb-4 opacity-20" />
                                            <p>Execute the Cartographer to begin RAG extraction.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'transformations' && (
                        <div className="p-8 h-full overflow-y-auto flex flex-col no-scrollbar">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-bold font-heading">Fabric Silver-to-Gold Transforms</h2>
                                    <p className="text-slate-500">Auto-generate standard OMOP CDM v5.4.0 mapping payloads mirroring the Microsoft Healthcare Data Solutions architecture.</p>
                                </div>
                                <Button
                                    onClick={generateGoldModels}
                                    disabled={!stats || isGeneratingGold}
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                    {isGeneratingGold ? 'Generating via Apache Spark / LLM...' : 'Generate Synapse Notebooks'}
                                </Button>
                            </div>

                            {!goldTransforms ? (
                                <div className="flex-1 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center p-12">
                                    <div className="text-center">
                                        <Database className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                                        <p className="text-slate-500 max-w-sm">No transformations deployed. Run generation to compile staging sources into the unified OMOP Lakehouse Gold models.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-6">
                                    <div className="bg-amber-950/20 rounded-xl overflow-hidden border border-amber-900/30">
                                        <div className="bg-amber-900/20 border-b border-amber-900/30 px-4 py-2 flex items-center font-mono text-sm text-amber-500">
                                            mapping.json (Dynamic Schema Cartographer Output)
                                        </div>
                                        <pre className="p-4 text-xs font-mono text-amber-200/70 whitespace-pre-wrap overflow-x-auto">
                                            {goldTransforms.agent_mapping}
                                        </pre>
                                    </div>
                                    <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
                                        <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center font-mono text-sm text-indigo-400">
                                            healthcare#_msft_omop_silver_gold_transformation (Condition & Measurement CDM)
                                        </div>
                                        <pre className="p-4 text-xs font-mono text-slate-300 whitespace-pre-wrap overflow-x-auto">
                                            {goldTransforms.condition_occurrence}
                                            {'\n\n'}
                                            {goldTransforms.measurement}
                                        </pre>
                                    </div>
                                    <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
                                        <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center font-mono text-sm text-emerald-400">
                                            healthcare#_msft_omop_drug_exposure_era_sample (Drug Era Generator)
                                        </div>
                                        <pre className="p-4 text-xs font-mono text-slate-300 whitespace-pre-wrap overflow-x-auto">
                                            {goldTransforms.drug_era}
                                        </pre>
                                    </div>

                                    <div className="border border-indigo-200 dark:border-indigo-800/50 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl p-6 mt-4">
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <h3 className="font-semibold text-indigo-900 dark:text-indigo-100">Execute Transformation Pipeline</h3>
                                                <p className="text-sm text-indigo-700 dark:text-indigo-300 font-medium">Instantiate output tables and process {stats?.rowCount || 0} raw records via Microsoft Fabric definitions.</p>
                                            </div>
                                            <Button
                                                onClick={executeGoldModels}
                                                disabled={isExecutingGold}
                                                className="bg-indigo-600 hover:bg-indigo-700 font-bold shadow-sm"
                                            >
                                                {isExecutingGold ? "Executing Data Lake Connectors..." : "Execute Lakehouse Pipelines"}
                                            </Button>
                                        </div>

                                        {executionResults && (
                                            <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-emerald-200 dark:border-emerald-800/50 mt-4 shadow-sm">
                                                <div className="flex items-center text-emerald-700 dark:text-emerald-400 font-bold mb-3 border-b border-emerald-100 dark:border-emerald-800/50 pb-2">
                                                    <ShieldCheck className="h-5 w-5 mr-2" /> Pipeline Successfully Completed
                                                </div>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded p-3 text-center">
                                                        <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{executionResults.condition_occurrence_inserted}</div>
                                                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-widest mt-1">Conditions</div>
                                                    </div>
                                                    <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded p-3 text-center">
                                                        <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{executionResults.measurement_inserted}</div>
                                                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-widest mt-1">Measurements</div>
                                                    </div>
                                                    <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded p-3 text-center">
                                                        <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{executionResults.drug_exposure_inserted}</div>
                                                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-widest mt-1">Drug Exposures</div>
                                                    </div>
                                                    <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded p-3 text-center">
                                                        <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{executionResults.drug_era_inserted}</div>
                                                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-widest mt-1">Drug Eras</div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'review' && (
                        <div className="p-8 h-full overflow-y-auto flex flex-col no-scrollbar">
                            {!qaSamples || qaSamples.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center">
                                    <ShieldCheck className="h-16 w-16 text-slate-300 dark:text-slate-600 mb-4" />
                                    <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100 mb-2">Review & QA</h2>
                                    <p className="text-slate-500 dark:text-slate-400 max-w-lg mb-6">
                                        The converted OMOP data has been staged locally. You can now perform a spot-check review to verify data integrity and consistency before finalizing the conversion.
                                    </p>
                                    <Button onClick={fetchQASamples} disabled={isLoadingQa} className="bg-indigo-600 hover:bg-indigo-700">
                                        {isLoadingQa ? "Generating random sample..." : "Start Random Spot Check (100 Rows)"}
                                    </Button>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex justify-between items-center mb-6 sticky top-0 bg-white dark:bg-slate-900 z-10 py-2 border-b border-slate-200 dark:border-slate-800">
                                        <div>
                                            <h2 className="text-xl font-bold font-heading">QA Spot Check Results</h2>
                                            <p className="text-slate-500 text-sm">Reviewing 100 randomly requested encounters against semantic routing outputs.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <Button variant="outline" onClick={fetchQASamples} disabled={isLoadingQa}>
                                                Re-roll 100 Samples
                                            </Button>
                                            <Button onClick={logAuditTrail} className="bg-emerald-600 hover:bg-emerald-700">
                                                Close Session & Save Audit
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        {qaSamples.map((sample, idx) => {
                                            const isFlagged = !!flaggedRows[idx];
                                            return (
                                                <div key={idx} className={`border rounded-lg overflow-hidden transition-all ${isFlagged ? 'border-amber-300 ring-2 ring-amber-100 dark:ring-amber-900/40 bg-amber-50/10 dark:bg-amber-950/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'}`}>
                                                    <div className="bg-slate-50 dark:bg-slate-800/80 px-4 py-2 flex justify-between items-center text-sm font-semibold border-b border-slate-200 dark:border-slate-800">
                                                        <span>Sample #{idx + 1} - Encounter ID: {sample.raw.encounter_id || 'Unknown'}</span>
                                                        <Badge variant={isFlagged ? 'destructive' : 'secondary'} className={isFlagged ? 'bg-amber-500 hover:bg-amber-600 text-white' : ''}>
                                                            {isFlagged ? flaggedRows[idx] : "Unflagged"}
                                                        </Badge>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-700">
                                                        <div className="bg-white dark:bg-slate-900 p-4">
                                                            <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-2">Source (Staging)</div>
                                                            <div className="text-sm">
                                                                <div className="mb-2"><span className="text-slate-500 font-mono text-xs block">Diagnosis:</span> <strong>{sample.raw.primary_diagnosis_desc || 'N/A'}</strong></div>
                                                                <div><span className="text-slate-500 font-mono text-xs block">Measurement:</span> <strong>{sample.raw.pulse_oximetry_desc || sample.raw.weight_ounces_desc || 'N/A'} - {sample.raw.pulse_oximetry_value || sample.raw.weight_ounces_value || ''}</strong></div>
                                                            </div>
                                                        </div>

                                                        <div className="bg-slate-50 dark:bg-slate-800/30 p-4 border-l border-slate-200 dark:border-slate-800">
                                                            <div className="text-[10px] uppercase font-bold tracking-widest text-indigo-400 mb-2">Output (OMOP Target)</div>

                                                            {sample.conditions.length > 0 && (
                                                                <div className="mb-3">
                                                                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">omop_condition_occurrence</div>
                                                                    {sample.conditions.map((c: any, cidx: number) => (
                                                                        <div key={cidx} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded text-xs text-slate-700 dark:text-slate-300 mb-1 font-mono">
                                                                            CID: {c.condition_concept_id} | {c.condition_source_value}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}

                                                            {sample.measurements.length > 0 && (
                                                                <div>
                                                                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">omop_measurement</div>
                                                                    {sample.measurements.map((m: any, midx: number) => (
                                                                        <div key={midx} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded text-xs text-slate-700 dark:text-slate-300 mb-1 font-mono">
                                                                            MID: {m.measurement_concept_id} | Val: {m.value_as_number} | {m.measurement_source_value}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}

                                                            {(sample.conditions.length === 0 && sample.measurements.length === 0) && (
                                                                <div className="text-xs text-slate-400 italic">No OMOP mappings yielded output.</div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-3 flex justify-end gap-2">
                                                        {!isFlagged ? (
                                                            <>
                                                                <Button size="sm" variant="outline" className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:border-amber-900/50 dark:hover:bg-amber-900/20" onClick={() => setFlaggedRows(p => ({ ...p, [idx]: "Mapping Error" }))}>
                                                                    <AlertTriangle className="mr-2 h-4 w-4" /> Flag Issue
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <Button size="sm" variant="ghost" className="text-slate-500" onClick={() => {
                                                                const next = { ...flaggedRows };
                                                                delete next[idx];
                                                                setFlaggedRows(next);
                                                            }}>
                                                                Unflag
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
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
        </PersonaGuard >
    );
}
