"use client";

import { useState, useRef } from "react";
import { 
    Flame, Upload, CheckCircle2, ChevronRight, FileJson, 
    Server, Download, Search, AlertCircle, Info, Database,
    FileUp, ArrowRight, ShieldCheck, RefreshCcw, Sparkles,
    LayoutGrid, List, FileText, BadgeCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { Progress } from "@/components/atomic/progress";
import { ScrollArea } from "@/components/atomic/scroll-area";
import { 
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/atomic/table";
import { useFhirConversion } from "@/app/omop-conversion/hooks/use-fhir-conversion";
import { DatasetAssetSelector } from "@/components/features/agentic-dqm/dataset-asset-selector";
import { MOCK_DATASETS } from "@/packages/core/agents/src/agentic-dqm/data/mocks";



export function FHIRConversionTab({ setActiveTab }: { setActiveTab: (tab: any) => void }) {
    const { 
        suggestions, isAnalyzing, hasResults, bundle, certificate,
        sourceType, activeAssetId,
        analyzeSource, analyzeWarehouseAsset, updateMapping, clearWorkspace, downloadReport 
    } = useFhirConversion();

    const [sourceMode, setSourceMode] = useState<'upload' | 'warehouse'>('upload');
    const [pendingAssetId, setPendingAssetId] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        analyzeSource(e.target.files);
    };

    const handleWarehouseSelection = (id: string) => {
        setPendingAssetId(id);
    };

    const handleConfirmWarehouseIngest = () => {
        if (pendingAssetId) {
            analyzeWarehouseAsset(pendingAssetId);
        }
    };

    if (!hasResults && !isAnalyzing) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl w-full"
                >
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 mb-4">
                            <Flame className="h-4 w-4 text-orange-600" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-orange-700">FHIR Standard Conversion</span>
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Select Data Source</h2>
                        <p className="text-slate-500 max-w-lg mx-auto text-sm leading-relaxed">
                            Convert OMOP formatted clinical data into validated FHIR R4 resources. Choose a local file or pull directly from the Golden Warehouse.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                        <motion.button
                            onClick={() => {
                                setSourceMode('upload');
                                fileInputRef.current?.click();
                            }}
                            whileHover={{ scale: 1.02, translateY: -4 }}
                            className="group relative flex flex-col items-start p-8 bg-white border-2 border-slate-100 rounded-3xl text-left transition-all hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-200/40"
                        >
                            <div className="h-14 w-14 rounded-2xl bg-orange-50 flex items-center justify-center mb-6 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                                <FileUp className="h-7 w-7" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">Upload Dataset</h3>
                            <p className="text-slate-500 text-xs leading-relaxed mb-6">
                                Upload a local CSV or JSON file containing OMOP CDM formatted patient encounters.
                            </p>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-orange-600">
                                <span>Browse Local</span>
                                <ArrowRight className="h-3 w-3" />
                            </div>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileUpload} 
                                className="hidden" 
                                accept=".csv,.json"
                            />
                        </motion.button>

                        <motion.div
                            whileHover={{ scale: 1.02, translateY: -4 }}
                            className="group relative flex flex-col items-start p-8 bg-slate-950 border-2 border-slate-900 rounded-3xl text-left transition-all hover:border-orange-500/40 hover:shadow-2xl hover:shadow-orange-900/40"
                        >
                            <div className="h-14 w-14 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-6 group-hover:bg-orange-600 transition-colors">
                                <Database className="h-7 w-7 text-orange-500 group-hover:text-white" />
                            </div>
                            <h3 className="text-xl font-black text-white mb-2">Golden Warehouse</h3>
                            <p className="text-slate-400 text-xs leading-relaxed mb-6">
                                Pull curated, high-fidelity datasets directly from the validated production warehouse.
                            </p>
                            
                            <div className="w-full space-y-4">
                                <DatasetAssetSelector 
                                    onSelectDataset={handleWarehouseSelection}
                                    activeDatasetId={pendingAssetId || ""}
                                    selectedStage="production"
                                    datasets={MOCK_DATASETS}
                                />

                                <AnimatePresence>
                                    {pendingAssetId && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                        >
                                            <Button 
                                                onClick={handleConfirmWarehouseIngest}
                                                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-black uppercase tracking-widest text-[10px] h-10 rounded-xl shadow-lg shadow-orange-950/40 group/btn"
                                            >
                                                Connect & Analyze Asset
                                                <ChevronRight className="ml-2 h-3 w-3 group-hover/btn:translate-x-1 transition-transform" />
                                            </Button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="mt-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <ShieldCheck className="h-3.5 w-3.5 text-orange-500" />
                                <span>Certified Lineage</span>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full overflow-hidden bg-[#F8FAFC] dark:bg-[#020617] relative">
            {/* Background Decorative Mesh */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px] animate-pulse delay-700" />
            </div>

            {/* Top Region: Header & Upload */}
            <div className="px-8 py-6 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl sticky top-0 z-20">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-figtree font-black text-slate-900 dark:text-white uppercase tracking-tighter flex items-center gap-2">
                            <Flame className="h-5 w-5 text-orange-500 fill-orange-500/20" />
                            FHIR Interoperability Hub
                        </h2>
                        <p className="text-xs text-slate-500 font-medium font-sans">Standalone OMOP-to-FHIR R4 transformation and validation utility.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => {
                                clearWorkspace();
                                setPendingAssetId(null);
                            }} 
                            className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-orange-600 transition-colors"
                        >
                            <RefreshCcw className="h-3 w-3 mr-2" />
                            Reset Hub
                        </Button>
                        <Button size="sm" className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase tracking-widest text-[10px] h-9 px-6 rounded-lg shadow-xl shadow-slate-200 dark:shadow-none hover:scale-105 transition-all">
                            <Download className="h-3.5 w-3.5 mr-2" />
                            Export Bundle
                        </Button>
                    </div>
                </div>

                {!hasResults ? (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="border-[1.5px] border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] p-16 flex flex-col items-center justify-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm group hover:border-orange-400 dark:hover:border-orange-600 transition-all cursor-pointer relative overflow-hidden text-center shadow-sm"
                        onClick={() => {
                            if (sourceMode === 'upload') fileInputRef.current?.click();
                        }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        
                        {sourceMode === 'upload' ? (
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileUpload} 
                                className="hidden" 
                                accept=".csv,.sql,.json"
                            />
                        ) : null}
                        
                        <div className="h-20 w-20 rounded-[1.5rem] bg-white dark:bg-slate-800 flex items-center justify-center shadow-2xl shadow-slate-200/50 dark:shadow-none mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 relative">
                            <div className="absolute inset-0 bg-orange-500/20 rounded-[1.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            {isAnalyzing ? (
                                <RefreshCcw className="h-8 w-8 text-orange-500 animate-spin relative z-10" />
                            ) : (
                                sourceMode === 'upload' ? (
                                    <Upload className="h-8 w-8 text-slate-400 group-hover:text-orange-500 transition-colors relative z-10" />
                                ) : (
                                    <Database className="h-8 w-8 text-orange-500 relative z-10" />
                                )
                            )}
                        </div>
                        <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-[0.1em]">
                            {isAnalyzing ? "Processing Resources" : sourceMode === 'upload' ? "Ingest OMOP Dataset" : "Data Warehouse Active"}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-2 uppercase font-black tracking-wider opacity-60">
                            {sourceMode === 'upload' ? "Drag and drop CSV/JSON (OMOP CDM v5.4)" : "Browse and select from validated production assets"}
                        </p>
                        
                        {isAnalyzing && (
                            <div className="w-full max-w-xs mt-8 space-y-3">
                                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: '100%' }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                        className="h-full bg-gradient-to-r from-orange-500 to-orange-300"
                                    />
                                </div>
                                <div className="text-[10px] text-center font-black text-orange-600 animate-pulse tracking-[0.3em] uppercase italic">
                                    Applying Structural Crosswalks
                                </div>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <div className="flex items-center gap-6 bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl animate-in fade-in slide-in-from-top-4 shadow-xl shadow-slate-200/20 dark:shadow-none relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/[0.03] via-transparent to-transparent" />
                        <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center relative z-10 border border-orange-500/20 shadow-inner group-hover:scale-110 transition-transform">
                            {sourceType === 'warehouse' ? (
                                <BadgeCheck className="h-6 w-6 text-orange-600" />
                            ) : (
                                <FileText className="h-6 w-6 text-orange-600" />
                            )}
                        </div>
                        <div className="flex-1 relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">
                                    {sourceType === 'warehouse' ? 'Golden Source System' : 'Local File Reference'}
                                </div>
                                {sourceType === 'warehouse' && (
                                    <Badge className="h-4 px-2 py-0 bg-gradient-to-r from-orange-600 to-orange-400 text-white border-none text-[8px] font-black tracking-widest uppercase rounded shadow-lg shadow-orange-500/20">
                                        TRUSTED
                                    </Badge>
                                )}
                            </div>
                            <div className="flex items-center gap-3 mt-1.5">
                                <span className="text-sm font-black text-slate-900 dark:text-white font-figtree tracking-tight">
                                    {sourceType === 'warehouse' 
                                        ? (MOCK_DATASETS.find(d => d.id === activeAssetId)?.name)
                                        : 'patient_encounter_rwd_2024.csv'}
                                </span>
                                <div className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
                                    {suggestions.length} Mappings Detected
                                </span>
                            </div>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => {
                                clearWorkspace();
                                setPendingAssetId(null);
                            }} 
                            className="text-[10px] uppercase font-black tracking-widest h-9 px-6 relative z-10 border-slate-200 dark:border-slate-800 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 transition-all rounded-lg shadow-sm font-figtree"
                        >
                            Change Data
                        </Button>
                    </div>
                )}
            </div>

            {/* Main Content: Mapping Table & JSON Preview */}
            <div className="flex-1 flex overflow-hidden">
                <div className="flex-1 flex flex-col border-r border-slate-200/50 dark:border-slate-800/50 overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-900 bg-slate-50/30 dark:bg-slate-900/30 flex items-center justify-between">
                        <div className="flex items-center gap-2 px-2">
                            <Search className="h-3.5 w-3.5 text-slate-400" />
                            <input 
                                aria-label="Filter mapping definitions"
                                placeholder="Filter mappings..." 
                                className="bg-transparent border-none text-xs focus:ring-0 placeholder:text-slate-400 w-48 font-sans"
                            />
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                            <Button variant="ghost" size="sm" className="h-6 px-2 text-[9px] text-indigo-500 hover:text-indigo-600 font-black tracking-widest uppercase">
                                Bulk Approve
                            </Button>
                            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
                            <div className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-indigo-500" /> Approved: 12
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-amber-400" /> Suggested: 4
                            </div>
                        </div>
                    </div>

                    <ScrollArea className="flex-1">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent border-slate-100 dark:border-slate-900">
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest px-8">Source OMOP</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest px-4">FHIR Target</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest px-4">Confidence</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest px-8 text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <AnimatePresence mode="popLayout">
                                    {suggestions.map((suggestion, idx) => (
                                        <motion.tr 
                                            key={idx}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors border-slate-100 dark:border-slate-900 relative overflow-hidden"
                                        >
                                            <TableCell className="px-8">
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">{suggestion.table}</span>
                                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">{suggestion.column}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4">
                                                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 group-hover:border-indigo-200 dark:group-hover:border-indigo-900 transition-colors cursor-pointer">
                                                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{suggestion.targetResource}</div>
                                                    <ChevronRight className="h-3 w-3 text-slate-400" />
                                                    <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">{suggestion.targetElement}</div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4">
                                                <div className="flex flex-col gap-1 w-24">
                                                    <div className="flex justify-between items-center text-[10px] font-black text-slate-500">
                                                        <span>{Math.round(suggestion.confidence * 100)}%</span>
                                                    </div>
                                                    <Progress value={suggestion.confidence * 100} className={`h-1 ${suggestion.confidence > 0.9 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-8 text-right">
                                                <Badge 
                                                    variant="outline" 
                                                    className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                                                        suggestion.confidence > 0.9 ? 'border-emerald-500/20 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' : 
                                                        'border-amber-500/20 text-amber-600 bg-amber-50 dark:bg-amber-950/20'
                                                    }`}
                                                >
                                                    {suggestion.confidence > 0.9 ? 'approved' : 'suggested'}
                                                </Badge>
                                            </TableCell>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>

                {/* Right Side: Sentient JSON Preview */}
                <div className="w-[400px] flex flex-col bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden">
                    <div className="p-5 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between bg-white dark:bg-slate-950">
                        <div className="flex items-center gap-2">
                            <FileJson className="h-4 w-4 text-orange-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-white">Live Resource Preview</span>
                        </div>
                        <Badge variant="outline" className="text-[9px] font-black text-indigo-500 uppercase">Patient Resource</Badge>
                    </div>
                    <ScrollArea className="flex-1 p-6 bg-[#020617]">
                        <div className="font-mono text-[11px] leading-relaxed text-slate-400">
                            {bundle ? (
                                <div className="space-y-1">
                                    <span className="text-orange-400">{"{"}</span>
                                    <div className="pl-4">
                                        <span className="text-blue-400">"resourceType"</span>: <span className="text-emerald-400">"Bundle"</span>,
                                        <br />
                                        <span className="text-blue-400">"type"</span>: <span className="text-emerald-400">"transaction"</span>,
                                        <br />
                                        <span className="text-blue-400">"entry"</span>: [
                                        <div className="pl-4">
                                            <span className="text-orange-400">{"{"}</span>
                                            <div className="pl-4">
                                                <span className="text-blue-400">"fullUrl"</span>: <span className="text-emerald-400">"urn:uuid:653b-e85d"</span>,
                                                <br />
                                                <span className="text-blue-400">"resource"</span>:{" "}
                                                <span className="text-orange-400">{"{"}</span>
                                                <div className="pl-4 text-slate-500">
                                                    // Mapping logic active...
                                                    <br />
                                                    {JSON.stringify(bundle, null, 2).split('\n').slice(5, 15).join('\n')}
                                                </div>
                                                <span className="text-orange-400">{"}"}</span>
                                            </div>
                                            <span className="text-orange-400">{"}"}</span>
                                        </div>
                                        ]
                                    </div>
                                    <span className="text-orange-400">{"}"}</span>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-slate-600 opacity-40 italic mt-20">
                                    <FileJson className="h-12 w-12 mb-4 animate-pulse" />
                                    <span>Waiting for resource serialization...</span>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-950">
                        <Button size="sm" variant="outline" className="w-full text-[10px] font-black uppercase tracking-tighter h-9 group">
                            <Server className="h-3.5 w-3.5 mr-2 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            Push to FHIR Server
                        </Button>
                    </div>
                </div>
            </div>

            {/* Bottom Sticky Action Bar */}
            <div className="px-8 py-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm z-30 flex items-center justify-between shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
                <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Total Payload</div>
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans">1,240 FHIR Resources</div>
                    </div>
                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                    <div className="flex flex-col">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Validation Score</div>
                        <div className="flex items-center gap-1.5 text-emerald-600">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span className="text-xs font-bold font-sans">98.2% Accurate</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" onClick={downloadReport} className="text-[10px] font-black uppercase tracking-widest border-slate-200 dark:border-slate-800 h-10 px-6 hover:bg-slate-50 transition-all">
                        Download Lineage
                    </Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-950/20 text-[10px] font-black uppercase tracking-widest px-8 h-10 transition-all active:scale-95">
                        Ship to Registry
                    </Button>
                </div>
            </div>
        </div>
    );
}
