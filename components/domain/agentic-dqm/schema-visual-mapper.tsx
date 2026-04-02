"use client";

import * as React from 'react';
import { useMemo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Table as TableIcon, Database, ArrowRight, BrainCircuit, Info, ShieldCheck, Zap, BarChart3, Fingerprint, MousePointer2, Plus, X, Search, ChevronDown, ChevronUp, Layers, Layout, Maximize2, Minimize2, Bot, Sparkles, Eye, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from "@/components/ui/progress";
import { cn } from '@/lib/utils';
import { ColumnProfile, MappingLink } from '@/lib/etl/types';
import { OMOP_V54_SCHEMA, OmopTable, OmopField } from '@/lib/etl/omop-schema';

interface SchemaVisualMapperProps {
    availableTables?: string[];
    selectedTable?: string | null;
    onTableSelect?: (tableName: string) => void;
    sourceColumns: string[];
    mappings: MappingLink[];
    isProphesying?: boolean;
    profiles?: ColumnProfile[];
    onRunProfiling?: () => void;
    isProfiling?: boolean;
    tableTargetMappings: Record<string, string>;
    setTableTargetMappings: (val: Record<string, string>) => void;
    schemaMappings: Record<string, MappingLink[]>;
    setSchemaMappings: (val: Record<string, MappingLink[]>) => void;
    onSaveMapping?: (mapping: MappingLink[]) => Promise<void>;
    propheticMappings?: MappingLink[];
}

const OMOP_CORE_TABLES = [
    'PERSON',
    'OBSERVATION',
    'CONDITION_OCCURRENCE',
    'DRUG_EXPOSURE',
    'PROCEDURE_OCCURRENCE',
    'MEASUREMENT',
    'VISIT_OCCURRENCE',
    'DEVICE_EXPOSURE'
];

export const SchemaVisualMapper = ({ 
    availableTables = [], 
    selectedTable, 
    onTableSelect, 
    sourceColumns, 
    mappings, 
    isProphesying, 
    profiles, 
    onRunProfiling, 
    isProfiling,
    tableTargetMappings,
    setTableTargetMappings,
    schemaMappings,
    setSchemaMappings,
    onSaveMapping,
    propheticMappings = []
}: SchemaVisualMapperProps) => {
    const [selectedSource, setSelectedSource] = useState<string | null>(null);
    const [isInspectorOpen, setIsInspectorOpen] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedTable, setExpandedTable] = useState<string | null>(null);
    const [hoveredMapping, setHoveredMapping] = useState<MappingLink | null>(null);
    const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);
    const [sourceRefs] = useState(() => new Map<string, HTMLElement>());
    const [targetRefs] = useState(() => new Map<string, HTMLElement>());
    const [, forceUpdate] = useState({});

    // Update lines when scrolling or resizing
    useEffect(() => {
        const handleUpdate = () => forceUpdate({});
        window.addEventListener('resize', handleUpdate);
        return () => window.removeEventListener('resize', handleUpdate);
    }, []);

    // Calculate mapping progress
    const mappedSourceCount = useMemo(() => {
        const mapped = new Set(mappings.map(m => m.sourceColumn));
        return mapped.size;
    }, [mappings]);

    const progressPercentage = (mappedSourceCount / sourceColumns.length) * 100;


    // Group mappings by target table
    const mappingsByTable = useMemo(() => {
        const grouped: Record<string, MappingLink[]> = {};
        mappings.forEach(m => {
            const tableKey = m.targetTable.toUpperCase();
            if (!grouped[tableKey]) grouped[tableKey] = [];
            grouped[tableKey].push(m);
        });
        return grouped;
    }, [mappings]);

    // Track active target tables (those that have mappings) vs others
    const targetTables = useMemo(() => {
        const active = new Set(mappings.map(m => m.targetTable.toUpperCase()));
        const allAvailable = Object.keys(OMOP_V54_SCHEMA);
        
        if (searchTerm) {
            return allAvailable.filter(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        // Always show active tables first, then core tables
        const sorted = [...allAvailable].sort((a, b) => {
            if (active.has(a) && !active.has(b)) return -1;
            if (!active.has(a) && active.has(b)) return 1;
            return 0;
        });

        return sorted;
    }, [mappings, searchTerm]);

    const handleCreateMapping = async (source: string, targetTable: string, targetCol: string) => {
        const existing = mappings.find(m => m.sourceColumn === source && m.targetTable === targetTable && m.targetColumn === targetCol);
        if (existing) return;

        const newLink: MappingLink = {
            sourceColumn: source,
            targetTable: targetTable,
            targetColumn: targetCol,
            confidence: 1.0, 
            logic: `Researcher-verified alignment between ${source} and ${targetTable}.${targetCol}.`,
            status: 'verified'
        };
        
        if (onSaveMapping) {
            await onSaveMapping([...mappings, newLink]);
        }
    };

    const removeMapping = async (source: string, targetTable: string, targetCol: string) => {
        if (onSaveMapping) {
            await onSaveMapping(mappings.filter(m => !(m.sourceColumn === source && m.targetTable === targetTable && m.targetColumn === targetCol)));
        }
    };

    const handleApplyAll = async () => {
        if (!propheticMappings || propheticMappings.length === 0 || !onSaveMapping) return;
        
        // Merge prophetic mappings into current mappings (deduplicate by source/target column)
        const newMappings = [...mappings];
        propheticMappings.forEach(pm => {
            const exists = newMappings.some(m => m.sourceColumn === pm.sourceColumn && m.targetColumn === pm.targetColumn && m.targetTable === pm.targetTable);
            if (!exists) {
                newMappings.push({
                    ...pm,
                    status: pm.status || 'draft'
                });
            }
        });
        
        await onSaveMapping(newMappings);
    };

    return (
        <Card className="p-8 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[40px] shadow-2xl relative overflow-hidden h-full min-h-[850px] flex flex-col">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                <BrainCircuit className="h-40 w-40 text-indigo-500" />
            </div>

            <div className="flex justify-between items-center mb-8 relative z-10">
                <div>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
                        <Zap className="h-4 w-4 fill-current" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Oracle Map | Structural Cartography</h3>
                    </div>
                    <div className="flex items-center gap-4">
                        <h2 className="text-2xl font-black font-heading tracking-tight text-slate-900 dark:text-white uppercase italic">Rabbit <span className="text-indigo-600">In A Hat</span></h2>
                        <Badge variant="outline" className="rounded-full px-4 py-1 border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[9px] tracking-widest flex items-center gap-2">
                            <Layers className="h-3 w-3" />
                            {availableTables.length} Sources Detected
                        </Badge>
                    </div>
                </div>
                <div className="flex gap-4">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button 
                                    className={cn(
                                        "rounded-full px-5 py-2 border-2 text-slate-600 dark:text-slate-400 font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-all",
                                        isProfiling 
                                            ? "border-amber-500 bg-amber-500/10 text-amber-600 animate-pulse" 
                                            : "border-slate-100 dark:border-slate-800 hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                                    )}
                                    onClick={onRunProfiling}
                                    disabled={isProfiling}
                                >
                                    <BarChart3 className={cn("h-3.5 w-3.5", isProfiling && "animate-spin")} />
                                    {isProfiling ? "Profiling..." : "Profiler"}
                                </button>
                            </TooltipTrigger>
                            <TooltipContent className="bg-slate-950 text-white border-slate-800 rounded-xl p-3">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-1">Execute White Rabbit</p>
                                <p className="text-[9px] opacity-60">Generate value distributions and column metrics</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <button 
                        onClick={() => setIsInspectorOpen(!isInspectorOpen)}
                        className={cn(
                            "rounded-full px-5 py-2 border-2 font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-all",
                            isInspectorOpen 
                                ? "border-indigo-600/30 bg-indigo-600 text-white shadow-lg" 
                                : "border-slate-100 dark:border-slate-800 text-slate-400 hover:border-indigo-500"
                        )}
                    >
                        <Info className="h-3.5 w-3.5" />
                        AI Inspector
                    </button>
                    
                    <Badge variant="outline" className="rounded-full px-4 py-1.5 border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold uppercase text-[9px] tracking-widest flex items-center gap-2">
                        <ShieldCheck className="h-3 w-3" />
                        Validated
                    </Badge>
                </div>
            </div>

            <div 
                ref={setContainerRef}
                className="flex-1 flex gap-8 relative overflow-hidden"
                onScroll={() => forceUpdate({})}
            >
                {/* SVG Overlay Layer */}
                <svg className="absolute inset-0 pointer-events-none z-0 overflow-visible">
                    <defs>
                        <linearGradient id="mappingGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgb(79, 70, 229)" stopOpacity="0.6" />
                            <stop offset="100%" stopColor="rgb(236, 72, 153)" stopOpacity="0.6" />
                        </linearGradient>
                        <linearGradient id="mappingGradientActive" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgb(79, 70, 229)" stopOpacity="1" />
                            <stop offset="100%" stopColor="rgb(236, 72, 153)" stopOpacity="1" />
                        </linearGradient>
                    </defs>
                    {containerRef && mappings.map((m, idx) => {
                        const sourceEl = sourceRefs.get(m.sourceColumn);
                        const targetKey = `${m.targetTable}-${m.targetColumn}`;
                        const targetEl = targetRefs.get(targetKey);
                        
                        if (!sourceEl || !targetEl) return null;
                        
                        const rect = containerRef.getBoundingClientRect();
                        const sRect = sourceEl.getBoundingClientRect();
                        const tRect = targetEl.getBoundingClientRect();
                        
                        const x1 = sRect.right - rect.left;
                        const y1 = sRect.top + sRect.height / 2 - rect.top;
                        const x2 = tRect.left - rect.left;
                        const y2 = tRect.top + tRect.height / 2 - rect.top;
                        
                        const isActive = selectedSource === m.sourceColumn || hoveredMapping === m;
                        const isVerified = m.status === 'verified';
                        const isConflict = m.status === 'conflict' || m.status === 'violation';

                        return (
                            <motion.path
                                key={`line-${idx}`}
                                d={`M ${x1} ${y1} C ${x1 + (x2 - x1) / 2} ${y1}, ${x1 + (x2 - x1) / 2} ${y2}, ${x2} ${y2}`}
                                stroke={isConflict ? "rgb(244, 63, 94)" : (isActive ? "url(#mappingGradientActive)" : (isVerified ? "rgba(16, 185, 129, 0.4)" : "url(#mappingGradient)"))}
                                strokeWidth={isActive ? 3 : 1.5}
                                strokeDasharray={isVerified ? "0" : "5 5"}
                                fill="none"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ 
                                    pathLength: 1, 
                                    opacity: isActive ? 1 : 0.4,
                                    strokeWidth: isActive ? 3 : 1.5
                                }}
                                transition={{ duration: 0.5, delay: idx * 0.02 }}
                            />
                        );
                    })}
                </svg>

                {/* Source Table Browser */}
                <div className="w-[380px] shrink-0 flex flex-col gap-4 overflow-y-auto no-scrollbar py-6 pr-4 border-r border-slate-100/50 dark:border-slate-800/50">
                    <div className="flex items-center justify-between mb-2 sticky top-0 bg-white dark:bg-slate-900 z-10 pb-2">
                        <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Layout className="h-3 w-3" />
                            Source Selection
                        </div>
                        <Badge variant="secondary" className="text-[8px] font-black bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {availableTables.length} Tables
                        </Badge>
                    </div>

                    <div className="space-y-3">
                        {availableTables.map((tableName) => {
                            const isSelected = selectedTable === tableName;
                            const tableMappings = mappings.filter(m => m.sourceColumn.startsWith(`${tableName}.`) || (isSelected && mappings.some(mx => sourceColumns.includes(mx.sourceColumn))));
                            // Note: The mapping logic might need adjustment if sourceColumn doesn't include table prefix. 
                            // For now, we assume the parent handles the field list for the ONE selected table.
                            
                            return (
                                <div key={tableName} className="space-y-2">
                                    <motion.div
                                        onClick={() => onTableSelect?.(tableName)}
                                        className={cn(
                                            "p-4 rounded-[24px] border-2 transition-all cursor-pointer group relative overflow-hidden",
                                            isSelected 
                                                ? "border-indigo-600 bg-indigo-600 shadow-lg shadow-indigo-600/20" 
                                                : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/30"
                                        )}
                                    >
                                        <div className="flex items-center justify-between relative z-10">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "h-9 w-9 rounded-xl flex items-center justify-center transition-all",
                                                    isSelected ? "bg-white/20 text-white" : "bg-slate-50 dark:bg-slate-950 text-slate-400 group-hover:text-indigo-500"
                                                )}>
                                                    <TableIcon className="h-4.5 w-4.5" />
                                                </div>
                                                <div>
                                                    <div className={cn(
                                                        "text-[8px] font-black uppercase tracking-widest leading-none mb-1",
                                                        isSelected ? "text-indigo-200" : "text-slate-400"
                                                    )}>
                                                        Raw Source
                                                    </div>
                                                    <span className={cn(
                                                        "text-[11px] font-black uppercase tracking-tight",
                                                        isSelected ? "text-white" : "text-slate-900 dark:text-white"
                                                    )}>
                                                        {tableName.replace(/^upld_/, '')}
                                                    </span>
                                                </div>
                                            </div>
                                            {isSelected ? (
                                                <ChevronUp className="h-4 w-4 text-white/60" />
                                            ) : (
                                                <ChevronDown className="h-4 w-4 text-slate-300" />
                                            )}
                                        </div>
                                    </motion.div>

                                    <AnimatePresence>
                                        {isSelected && (
                                            <motion.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="pl-4 space-y-4 overflow-hidden border-l-2 border-indigo-100 dark:border-indigo-900/30 ml-4 py-4"
                                            >
                                                {/* Table-to-Table Mapping Selector */}
                                                <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                                                    <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest text-slate-400">
                                                        <Database className="h-2.5 w-2.5" />
                                                        Primary Target OMOP Table
                                                    </div>
                                                    <select 
                                                        value={tableTargetMappings[tableName] || ""}
                                                        onChange={(e) => setTableTargetMappings({
                                                            ...tableTargetMappings,
                                                            [tableName]: e.target.value
                                                        })}
                                                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                                    >
                                                        <option value="">Select Target...</option>
                                                        {Object.keys(OMOP_V54_SCHEMA).sort().map(t => (
                                                            <option key={t} value={t}>{t}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="space-y-2">
                                                    <div className="text-[8px] font-black uppercase tracking-widest text-slate-400 px-1">Source Columns</div>
                                                    {sourceColumns.map((col, i) => {
                                                    const isFieldSelected = selectedSource === col;
                                                    const colMappings = mappings.filter(m => m.sourceColumn === col);
                                                    const isMapped = colMappings.length > 0;
                                                    const profile = profiles?.find(p => p.columnName === col);

                                                    return (
                                                        <motion.div
                                                            key={col}
                                                            initial={{ x: -10, opacity: 0 }}
                                                            animate={{ x: 0, opacity: 1 }}
                                                            transition={{ delay: i * 0.03 }}
                                                            className={cn(
                                                                "p-3 rounded-2xl border-2 transition-all cursor-pointer group relative",
                                                                isFieldSelected 
                                                                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30" 
                                                                    : isMapped 
                                                                        ? "border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/40"
                                                                        : "border-slate-50 dark:border-slate-800 bg-transparent hover:border-slate-200"
                                                            )}
                                                            ref={el => { if (el) sourceRefs.set(col, el); }}
                                                            onClick={(e) => { e.stopPropagation(); setSelectedSource(isFieldSelected ? null : col); }}
                                                        >
                                                            <div className="flex justify-between items-center">
                                                                <div className="flex items-center gap-2">
                                                                    <div className={cn(
                                                                        "h-6 w-6 rounded-lg flex items-center justify-center text-[10px]",
                                                                        isFieldSelected ? "bg-indigo-600 text-white" : isMapped ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                                                                    )}>
                                                                        {isMapped ? <ShieldCheck className="h-3 w-3" /> : <Fingerprint className="h-3 w-3" />}
                                                                    </div>
                                                                    <span className={cn(
                                                                        "text-[10px] font-black uppercase tracking-tight",
                                                                        isFieldSelected ? "text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-300"
                                                                    )}>
                                                                        {col}
                                                                    </span>
                                                                </div>
                                                                {isMapped && (
                                                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    );
                                                })}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* AI Prophecy Section (Center) */}
                <div className="w-1/3 flex flex-col items-center justify-center relative px-6 text-center border-x border-slate-100/50 dark:border-slate-800/50">
                    {selectedSource ? (
                        <div className="flex flex-col items-center w-full">
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="h-24 w-24 rounded-full bg-indigo-600/10 border-2 border-indigo-600 flex items-center justify-center relative shadow-[0_0_60px_rgba(79,70,229,0.3)] mb-8"
                            >
                                <Zap className="h-10 w-10 text-indigo-600 animate-pulse" />
                                <motion.div 
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
                                    className="absolute inset-[-12px] border-2 border-dashed border-indigo-300/40 rounded-full"
                                />
                                <motion.div 
                                    animate={{ rotate: -360 }}
                                    transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                                    className="absolute inset-[-24px] border border-indigo-200/20 rounded-full"
                                />
                            </motion.div>
                            
                            <h3 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] mb-4">Concept Probe</h3>
                            <div className="w-full p-5 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-3 relative overflow-hidden group">
                                <p className="text-[10px] leading-relaxed text-slate-500 font-bold uppercase tracking-tight">
                                    Analyzing target alignments for <span className="text-indigo-600 font-black">{selectedSource}</span>
                                </p>
                                <div className="text-[9px] font-medium text-slate-400 bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm leading-snug">
                                    "Pick a target column on the right stack to complete the mapping. The Oracle recommends searching in <span className="text-indigo-500 font-black">PERSON</span> or <span className="text-indigo-500 font-black">OBSERVATION</span> based on semantic profile."
                                </div>
                                
                                {mappings.filter(m => m.sourceColumn === selectedSource).length > 0 && (
                                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-left">Active Lineage:</div>
                                        {mappings.filter(m => m.sourceColumn === selectedSource).map((m, idx) => (
                                            <div 
                                                key={idx} 
                                                onMouseEnter={() => setHoveredMapping(m)}
                                                onMouseLeave={() => setHoveredMapping(null)}
                                                className={cn(
                                                    "flex items-center justify-between px-3 py-2 rounded-xl border transition-all",
                                                    m.confidence === 1 
                                                        ? "bg-emerald-500/5 border-emerald-500/20 dark:border-emerald-500/10" 
                                                        : "bg-white dark:bg-slate-900 border-indigo-100 dark:border-indigo-900/40"
                                                )}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <ArrowRight className={cn("h-2 w-2", m.confidence === 1 ? "text-emerald-400" : "text-indigo-400")} />
                                                    <span className={cn(
                                                        "text-[9px] font-black uppercase",
                                                        m.confidence === 1 ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-white"
                                                    )}>
                                                        {m.targetTable}.{m.targetColumn}
                                                    </span>
                                                </div>
                                                <button 
                                                    onClick={() => removeMapping(m.sourceColumn, m.targetTable, m.targetColumn)} 
                                                    className="text-slate-300 hover:text-red-500 transition-colors"
                                                >
                                                    <X className="h-2 w-2" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                
                                <div className="absolute bottom-0 left-0 w-full h-1 bg-indigo-600/30">
                                    <motion.div 
                                        animate={{ x: [-100, 100] }}
                                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                        className="h-full w-20 bg-indigo-600"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center opacity-40 group">
                            <div className="h-28 w-28 rounded-full border-4 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center mb-8 transition-all group-hover:border-indigo-500/40">
                                <BrainCircuit className="h-14 w-14 text-slate-300 dark:text-slate-700" />
                            </div>
                            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1.5">Waiting for selection</h3>
                            <p className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter max-w-[180px]">Select a source field to start the cartography process</p>
                        </div>
                    )}
                </div>

                {/* Target OMOP Stack - High Density Design */}
                <div className="w-80 flex flex-col gap-6 overflow-y-auto no-scrollbar py-4 pl-2 border-l border-slate-100 dark:border-slate-800/50">
                    <div className="sticky top-0 bg-white dark:bg-slate-900 z-20 pb-2 space-y-4">
                        <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] flex items-center justify-between px-2">
                            <div className="flex items-center gap-2">
                                <Database className="h-3 w-3" />
                                Target Model (v5.4)
                            </div>
                            <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-400 border-0 text-[8px] font-black px-1.5 py-0">CDM</Badge>
                        </div>
                        <div className="relative group px-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            <input 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search OMOP Tables..."
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 rounded-xl py-2 pl-9 pr-3 text-[10px] font-extrabold uppercase tracking-tight transition-all placeholder:text-slate-300"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 px-1">
                        {targetTables.map((tableName, i) => {
                            const tableMappings = mappings.filter(m => m.targetTable.toUpperCase() === tableName.toUpperCase());
                            const isActive = tableMappings.length > 0;
                            const tableData = OMOP_V54_SCHEMA[tableName];
                            const isExpanded = expandedTable === tableName || (selectedSource && tableMappings.length > 0);

                            return (
                                <motion.div
                                    key={`target-${tableName}`}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className={cn(
                                        "rounded-2xl border transition-all duration-300 relative overflow-hidden group/target",
                                        isActive 
                                            ? "border-pink-500/30 bg-pink-500/5 shadow-sm" 
                                            : "border-slate-100 dark:border-slate-800/50 bg-white dark:bg-slate-900/50 opacity-60 hover:opacity-100"
                                    )}
                                >
                                    <div 
                                        className="p-3 flex justify-between items-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                        onClick={() => setExpandedTable(isExpanded ? null : tableName)}
                                    >
                                        <div className="flex items-center gap-2">
                                            <div className={cn(
                                                "h-1.5 w-1.5 rounded-full",
                                                isActive ? "bg-pink-500" : "bg-slate-300"
                                            )} />
                                            <h4 className="text-[11px] font-black text-slate-900 dark:text-white tracking-wider uppercase">{tableName}</h4>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            {isActive && (
                                                <span className="text-[9px] font-black text-pink-600 bg-pink-50 px-1 rounded-md">{tableMappings.length}</span>
                                            )}
                                            {isExpanded ? <ChevronUp className="h-3 w-3 text-slate-300" /> : <ChevronDown className="h-3 w-3 text-slate-300" />}
                                        </div>
                                    </div>

                                    {isExpanded && (
                                        <div className="px-2 pb-3 space-y-1.5 border-t border-slate-50 dark:border-slate-800/50 pt-2 bg-slate-50/30 dark:bg-slate-950/20">
                                            {/* Mapped Fields */}
                                            {tableMappings.map((tm, midx) => {
                                                const isHighlighted = (selectedSource === tm.sourceColumn) || (hoveredMapping === tm);
                                                
                                                return (
                                                    <div 
                                                        key={`tm-${midx}`} 
                                                        className={cn(
                                                            "flex items-center justify-between gap-2 p-2 rounded-xl border transition-all shadow-sm",
                                                            isHighlighted 
                                                                ? "bg-indigo-600 border-indigo-500 text-white" 
                                                                : "bg-white dark:bg-slate-900 border-indigo-50/50 dark:border-indigo-900/20"
                                                        )}
                                                    >
                                                        <div className="flex flex-col min-w-0">
                                                            <div className="flex items-center gap-1 mb-0.5">
                                                                <Zap className={cn("h-2 w-2", isHighlighted ? "text-indigo-200" : "text-indigo-400")} />
                                                                <span className={cn("text-[8px] font-black uppercase truncate", isHighlighted ? "text-indigo-100" : "text-indigo-400")}>
                                                                    {tm.sourceColumn}
                                                                </span>
                                                            </div>
                                                            <span className="text-[10px] font-black uppercase tracking-tight truncate"
                                                                  ref={el => { if (el) targetRefs.set(`${tm.targetTable}-${tm.targetColumn}`, el); }}>
                                                                {tm.targetColumn}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1 flex-shrink-0">
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); removeMapping(tm.sourceColumn, tm.targetTable, tm.targetColumn); }}
                                                                className={cn(
                                                                    "p-1 rounded-md transition-all",
                                                                    isHighlighted 
                                                                        ? "bg-white/20 text-white hover:bg-white hover:text-indigo-600" 
                                                                        : "text-slate-300 hover:text-red-500 hover:bg-red-50"
                                                                )}
                                                            >
                                                                <X className="h-2.5 w-2.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            {/* Selectable Fields */}
                                            {selectedSource && tableData && (
                                                <div className="space-y-1">
                                                    {tableData.fields.filter(f => !tableMappings.some(tm => tm.targetColumn === f.name)).map(field => (
                                                        <button
                                                            key={field.name}
                                                            onClick={() => handleCreateMapping(selectedSource, tableName, field.name)}
                                                            className="w-full flex items-center justify-between p-2 rounded-xl bg-white/40 dark:bg-slate-900/40 hover:bg-indigo-600 hover:text-white group/field transition-all border border-transparent hover:border-indigo-400 shadow-sm"
                                                        >
                                                            <div className="flex flex-col text-left min-w-0">
                                                                <span className="text-[10px] font-extrabold uppercase tracking-tighter truncate">{field.name}</span>
                                                                <span className="text-[7px] font-bold opacity-40 uppercase truncate">{field.type}</span>
                                                            </div>
                                                            <Plus className="h-2.5 w-2.5 opacity-0 group-hover/field:opacity-100 transition-opacity" />
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* AI Inspector Side-Panel (Contextual Overlay) */}
                <AnimatePresence>
                    {isInspectorOpen && (
                        <motion.div
                            initial={{ x: 400, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 400, opacity: 0 }}
                            className="absolute top-4 bottom-4 right-4 w-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] shadow-2xl z-40 overflow-hidden flex flex-col"
                        >
                            <div className="p-5 border-b border-slate-50 dark:border-slate-800/60 flex items-center justify-between bg-indigo-50/30 dark:bg-indigo-900/10">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                                        <Bot className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <h3 className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-widest">AI Inspector</h3>
                                        <p className="text-[8px] font-bold text-indigo-500 uppercase tracking-tighter">Prophetic Reasoning Engine</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsInspectorOpen(false)}
                                    className="h-8 w-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto no-scrollbar p-5">
                                {selectedSource ? (
                                    <div className="space-y-6">
                                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5">
                                                <Layers className="h-2 w-2" />
                                                Active Investigation
                                            </div>
                                            <div className="text-[13px] font-black text-slate-900 dark:text-white uppercase tracking-tight break-all">
                                                {selectedSource}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Mapping Logic</h4>
                                            {mappings.find(m => m.sourceColumn === selectedSource) ? (
                                                <div className="space-y-4">
                                                    <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100/50 dark:border-indigo-900/20">
                                                        <div className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-2 flex items-center justify-between">
                                                            Logic Confidence
                                                            <span className="text-xs">{Math.round(mappings.find(m => m.sourceColumn === selectedSource)!.confidence * 100)}%</span>
                                                        </div>
                                                        <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 leading-relaxed italic">
                                                            "{mappings.find(m => m.sourceColumn === selectedSource)?.logic || "No specific reasoning provided for this link."}"
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="p-8 text-center bg-slate-50/50 dark:bg-slate-900/30 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                                                    <Sparkles className="h-8 w-8 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
                                                    <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-tighter leading-tight">
                                                        No active mapping found. Map to a target field to see AI derivation logic.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-300 dark:text-slate-700">
                                        <div className="h-16 w-16 rounded-full border-4 border-dashed border-current flex items-center justify-center mb-4">
                                            <Eye className="h-8 w-8" />
                                        </div>
                                        <p className="text-[9px] font-black uppercase tracking-widest">Select a field to inspect</p>
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-50 dark:border-slate-800 space-y-2">
                                {propheticMappings.length > 0 && (
                                    <Button 
                                        onClick={handleApplyAll}
                                        className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-[9px] gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
                                    >
                                        <CheckCircle2 className="h-3 w-3" />
                                        Apply All Suggestions ({propheticMappings.length})
                                    </Button>
                                )}
                                <Button className="w-full h-10 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase tracking-widest text-[9px] gap-2">
                                    <Sparkles className="h-3 w-3" />
                                    Refine Logic
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {isProphesying && (
                <div className="absolute inset-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-12 text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        className="mb-6 relative"
                    >
                        <div className="absolute inset-0 blur-2xl bg-indigo-500/20 rounded-full animate-pulse" />
                        <BrainCircuit className="h-16 w-16 text-indigo-600 relative z-10" />
                    </motion.div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Architecting Cartography</h2>
                    <p className="text-slate-500 text-[11px] max-w-xs font-bold uppercase tracking-tight leading-relaxed opacity-60">Agentic engines are predicting optimal mappings...</p>
                    
                    <div className="mt-8 w-64 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                            className="h-full bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.5)]"
                            animate={{ x: [-256, 256] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        />
                    </div>
                </div>
            )}

            {/* Bottom Insight Bar */}
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 relative z-30 bg-white dark:bg-slate-900">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-4 mr-4">
                        <div className="flex items-center gap-2">
                            <span className="text-pink-600 dark:text-pink-400 font-black">{mappings.length}</span>
                            <span className="opacity-30">Active Links</span>
                        </div>
                        <div className="w-[1px] h-3 bg-slate-200 dark:bg-slate-800" />
                        <div className="flex items-center gap-2">
                            <span className="text-indigo-600 dark:text-indigo-400">{mappedSourceCount}/{sourceColumns.length}</span>
                            <span className="opacity-30">Fields Covered</span>
                        </div>
                        <div className="w-24 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ml-2 shadow-inner">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercentage}%` }}
                                className={cn(
                                    "h-full transition-colors duration-1000",
                                    progressPercentage > 80 ? "bg-emerald-500" : "bg-indigo-600"
                                )}
                            />
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-indigo-500 opacity-60">
                        <Sparkles className="h-3 w-3" />
                        <span>AI Suggestion Mode Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Database className="h-3.5 w-3.5 text-slate-400 opacity-50" />
                        <span>OMOP 5.4 Standard v2.1</span>
                    </div>
                </div>
            </div>
        </Card>
    );
};

