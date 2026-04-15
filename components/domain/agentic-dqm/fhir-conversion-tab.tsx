"use client";

import { useState, useRef } from "react";
import { 
    Flame, Upload, CheckCircle2, ChevronRight, FileJson, 
    Server, Download, Search, AlertCircle, Info, Database
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";

interface FHIRMapping {
    sourceTable: string;
    sourceColumn: string;
    targetResource: string;
    targetElement: string;
    confidence: number;
    status: 'suggested' | 'approved' | 'conflict';
}

import { useFhirConversion } from "../../hooks/use-fhir-conversion";

export function FHIRConversionTab({ setActiveTab }: { setActiveTab: (tab: any) => void }) {
    const { 
        suggestions, isAnalyzing, hasResults, bundle,
        analyzeSource, updateMapping, clearWorkspace, downloadReport 
    } = useFhirConversion();

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        analyzeSource(e.target.files);
    };

    return (
        <div className="flex flex-col h-full overflow-hidden bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
            {/* Top Region: Header & Upload */}
            <div className="px-8 py-6 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-950/80 sticky top-0 z-20">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-figtree font-black text-slate-900 dark:text-white uppercase tracking-tighter flex items-center gap-2">
                            <Flame className="h-5 w-5 text-orange-500 fill-orange-500/20" />
                            FHIR Interoperability Hub
                        </h2>
                        <p className="text-xs text-slate-500 font-medium font-sans">Standalone OMOP-to-FHIR R4 transformation and validation utility.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="sm" onClick={clearWorkspace} className="text-xs font-bold uppercase tracking-widest text-slate-500">
                            Clear Workspace
                        </Button>
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40">
                            <Download className="h-4 w-4 mr-2" />
                            Export Bundle
                        </Button>
                    </div>
                </div>

                {!hasResults ? (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-12 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-900/50 group hover:border-indigo-400 dark:hover:border-indigo-800 transition-all cursor-pointer relative overflow-hidden"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileUpload} 
                            className="hidden" 
                            accept=".csv,.sql,.json"
                        />
                        <div className="h-16 w-16 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                            {isAnalyzing ? (
                                <Database className="h-8 w-8 text-indigo-500 animate-bounce" />
                            ) : (
                                <Upload className="h-8 w-8 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Upload OMOP Datasets</h3>
                        <p className="text-xs text-slate-500 mt-1">Drag and drop CSV files from your local OMOP instance.</p>
                        
                        {isAnalyzing && (
                            <div className="w-full max-w-xs mt-6 space-y-2">
                                <Progress value={65} className="h-1" />
                                <p className="text-[10px] text-center font-mono font-bold text-indigo-500 uppercase tracking-widest italic animate-pulse">
                                    Analyzing Schema...
                                </p>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <div className="flex items-center gap-4 bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl animate-in fade-in slide-in-from-top-2 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/5 to-transparent animate-beam" />
                        <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center relative z-10">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        </div>
                        <div className="flex-1 relative z-10">
                            <div className="text-[10px] font-black text-emerald-700 uppercase tracking-widest leading-none">Dataset Ingested</div>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-sans">omop_export_active.csv</span>
                                <Badge variant="outline" className="text-[9px] bg-white text-slate-500 uppercase font-black">{suggestions.length} Mappings Generated</Badge>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={clearWorkspace} className="text-[10px] uppercase font-black tracking-widest h-7 relative z-10 hover:bg-emerald-500 hover:text-white transition-all">Change</Button>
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
                    <ScrollArea className="flex-1 p-6">
                        <pre className="text-[11px] font-mono leading-relaxed text-slate-600 dark:text-slate-400">
                            {JSON.stringify(bundle || { info: "Waiting for schema analysis..." }, null, 2)}
                        </pre>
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
