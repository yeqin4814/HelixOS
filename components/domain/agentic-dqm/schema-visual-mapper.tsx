"use client";

import * as React from 'react';
import { useMemo, useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Table as TableIcon, Database, ArrowRight, BrainCircuit, Info, ShieldCheck, Zap, BarChart3, Fingerprint, MousePointer2, Plus, X, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from "@/components/ui/progress";
import { cn } from '@/lib/utils';
import { ColumnProfile } from '@/lib/etl/types';
import { OMOP_V54_SCHEMA, OmopTable, OmopField } from '@/lib/etl/omop-schema';

export interface MappingLink {
    sourceColumn: string;
    targetTable: string;
    targetColumn: string;
    confidence: number;
    reasoning: string;
}

interface SchemaVisualMapperProps {
    sourceColumns: string[];
    mappings: MappingLink[];
    isProphesying?: boolean;
    profiles?: ColumnProfile[];
    onMappingChange?: (newMappings: MappingLink[]) => void;
    onRunProfiling?: () => void;
    isProfiling?: boolean;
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

export const SchemaVisualMapper = ({ sourceColumns, mappings, isProphesying, profiles, onMappingChange, onRunProfiling, isProfiling }: SchemaVisualMapperProps) => {
    const [selectedSource, setSelectedSource] = useState<string | null>(null);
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

    const handleCreateMapping = (source: string, targetTable: string, targetCol: string) => {
        const existing = mappings.find(m => m.sourceColumn === source && m.targetTable === targetTable && m.targetColumn === targetCol);
        if (existing) return;

        const newLink: MappingLink = {
            sourceColumn: source,
            targetTable: targetTable,
            targetColumn: targetCol,
            confidence: 1.0, // Manual mapping is 100% researcher confirmed
            reasoning: `Researcher-verified alignment between ${source} and ${targetTable}.${targetCol}.`
        };
        onMappingChange?.([...mappings, newLink]);
        // setSelectedSource(null); // Keep selected to allow reviewing
    };

    const removeMapping = (source: string, targetTable: string, targetCol: string) => {
        onMappingChange?.(mappings.filter(m => !(m.sourceColumn === source && m.targetTable === targetTable && m.targetColumn === targetCol)));
    };

    return (
        <Card className="p-8 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[40px] shadow-2xl relative overflow-hidden h-[750px] flex flex-col">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                <BrainCircuit className="h-40 w-40 text-indigo-500" />
            </div>

            <div className="flex justify-between items-center mb-10 relative z-10">
                <div>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
                        <Zap className="h-4 w-4 fill-current" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Oracle Structural Mapper | Map Stage</h3>
                    </div>
                    <h2 className="text-xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">Visual Schema Alignment (Rabbit In A Hat)</h2>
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
                                            : "border-slate-100 dark:border-slate-800 hover:border-indigo-500"
                                    )}
                                    onClick={onRunProfiling}
                                    disabled={isProfiling}
                                >
                                    <BarChart3 className={cn("h-3.5 w-3.5", isProfiling && "animate-spin")} />
                                    {isProfiling ? "Profiling active..." : "Run WhiteRabbit Profiling"}
                                </button>
                            </TooltipTrigger>
                            <TooltipContent className="bg-slate-950 text-white border-slate-800 rounded-xl p-3">
                                <p className="text-[10px] font-bold uppercase tracking-widest">Execute White Rabbit Scan</p>
                                <p className="text-[9px] opacity-60">Generate value distributions and completeness metrics</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    
                    <Badge variant="outline" className="rounded-full px-4 py-1.5 border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold uppercase text-[9px] tracking-widest flex items-center gap-2">
                        <ShieldCheck className="h-3 w-3" />
                        Validated Mode
                    </Badge>
                </div>
            </div>

            <div 
                ref={setContainerRef}
                className="flex-1 flex gap-12 relative overflow-hidden px-4 py-2"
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
                        const isVerified = m.confidence === 1.0;

                        return (
                            <motion.path
                                key={`line-${idx}`}
                                d={`M ${x1} ${y1} C ${x1 + (x2 - x1) / 2} ${y1}, ${x1 + (x2 - x1) / 2} ${y2}, ${x2} ${y2}`}
                                stroke={isActive ? "url(#mappingGradientActive)" : isVerified ? "rgba(16, 185, 129, 0.2)" : "url(#mappingGradient)"}
                                strokeWidth={isActive ? 3 : 1.5}
                                fill="none"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: isActive ? 1 : 0.4 }}
                                transition={{ duration: 0.5, delay: idx * 0.02 }}
                            />
                        );
                    })}
                </svg>

                {/* Source Column Stack */}
                <div className="w-1/3 flex flex-col gap-3 overflow-y-auto no-scrollbar py-4 pr-2">
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2 sticky top-0 bg-white dark:bg-slate-900 z-10">
                        <TableIcon className="h-3 w-3" />
                        Source Table ({sourceColumns.length} Fields)
                    </div>
                    {sourceColumns.map((col, i) => {
                        const isSelected = selectedSource === col;
                        const colMappings = mappings.filter(m => m.sourceColumn === col);
                        const isMapped = colMappings.length > 0;
                        const profile = profiles?.find(p => p.columnName === col);

                        return (
                            <motion.div
                                key={col}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0, scale: isSelected ? 1.02 : 1 }}
                                transition={{ delay: i * 0.05 }}
                                className={cn(
                                    "p-4 rounded-[28px] border-2 transition-all duration-300 cursor-pointer group relative overflow-hidden",
                                    isSelected 
                                        ? "border-indigo-600 bg-indigo-600 shadow-xl shadow-indigo-600/20" 
                                        : isMapped 
                                            ? "border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/40 opacity-100"
                                            : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-60 hover:opacity-100"
                                )}
                                ref={el => { if (el) sourceRefs.set(col, el); }}
                                onClick={() => setSelectedSource(isSelected ? null : col)}
                            >
                                <div className="flex justify-between items-center relative z-10">
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "h-10 w-10 rounded-2xl flex items-center justify-center transition-all",
                                            isSelected ? "bg-white/20 text-white" : isMapped ? "bg-emerald-500/20 text-emerald-600" : "bg-slate-50 dark:bg-slate-950 text-slate-400 group-hover:text-indigo-500"
                                        )}>
                                            {isMapped ? <ShieldCheck className="h-5 w-5" /> : <Fingerprint className="h-5 w-5" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-0.5">
                                                <h4 className={cn(
                                                    "text-[9px] font-black tracking-widest uppercase",
                                                    isSelected ? "text-indigo-200" : "text-slate-400"
                                                )}>
                                                    {profile?.dataType || 'VARCHAR'}
                                                </h4>
                                                {profile?.uniqueCount && (
                                                    <span className={cn(
                                                        "text-[8px] font-bold opacity-40 px-1 bg-black/5 rounded",
                                                        isSelected ? "text-white/40" : "text-slate-400"
                                                    )}>
                                                        {profile.uniqueCount} UNIQUE
                                                    </span>
                                                )}
                                            </div>
                                            <span className={cn(
                                                "text-xs font-black uppercase tracking-tight",
                                                isSelected ? "text-white" : "text-slate-900 dark:text-white"
                                            )}>
                                                {col}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {isMapped && !isSelected && (
                                            <Badge className={cn(
                                                "border-0 h-5 px-2 text-[8px] font-black uppercase",
                                                colMappings.every(m => m.confidence === 1) 
                                                    ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                                                    : "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                                            )}>
                                                {colMappings.length} MAPS
                                            </Badge>
                                        )}
                                        {isSelected && (
                                            <motion.div animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                                                <MousePointer2 className="h-4 w-4 text-white fill-current" />
                                            </motion.div>
                                        )}
                                    </div>
                                </div>

                                {isSelected && profile && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="mt-4 pt-4 border-t border-white/10 space-y-3"
                                    >
                                        <div className="flex justify-between items-center">
                                            <span className="text-[8px] font-black text-white/50 uppercase">Completeness</span>
                                            <span className="text-[10px] font-black text-white">
                                                {(100 - (profile.nullPercentage || 0)).toFixed(1)}%
                                            </span>
                                        </div>
                                        <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden text-[0px]">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${100 - (profile.nullPercentage || 0)}%` }}
                                                className="h-full bg-white"
                                            />
                                        </div>
                                        <div className="flex flex-wrap gap-1 mt-2">
                                            {profile.topValues?.slice(0, 3).map((v, idx) => (
                                                <span key={idx} className="text-[7px] font-bold text-white/40 bg-white/5 px-1.5 py-0.5 rounded-sm uppercase tracking-tighter">
                                                    {String(v.value)} ({v.count})
                                                </span>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </motion.div>
                        );
                    })}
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

                {/* Target OMOP Stack */}
                <div className="w-1/3 flex flex-col gap-6 overflow-y-auto no-scrollbar py-4 pl-2">
                    <div className="sticky top-0 bg-white dark:bg-slate-900 z-20 pb-2 space-y-4">
                        <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <Database className="h-3 w-3" />
                            Target OMOP CDM v5.4
                        </div>
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            <input 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search OMOP Tables..."
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-bold uppercase tracking-tight transition-all placeholder:text-slate-300"
                            />
                        </div>
                    </div>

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
                                    "p-5 rounded-[28px] border-2 transition-all duration-500 relative overflow-hidden group/target",
                                    isActive 
                                        ? "border-pink-500/20 bg-pink-500/5 shadow-md" 
                                        : "border-slate-400/10 dark:border-slate-800/20 bg-transparent opacity-60 hover:opacity-100"
                                )}
                            >
                                <div 
                                    className="flex justify-between items-start cursor-pointer group-hover/target:translate-x-1 transition-transform"
                                    onClick={() => setExpandedTable(isExpanded ? null : tableName)}
                                >
                                    <div>
                                        <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase mb-1">{tableName}</h4>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter opacity-70 mb-1 max-w-[200px] leading-tight">
                                            {tableData?.description}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {isActive && (
                                            <Badge className="bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 border-0 text-[8px] font-black px-2 py-0.5">
                                                {tableMappings.length}
                                            </Badge>
                                        )}
                                        {isExpanded ? <ChevronUp className="h-3 w-3 text-slate-300" /> : <ChevronDown className="h-3 w-3 text-slate-300" />}
                                    </div>
                                </div>

                                <div className={cn("space-y-2 mt-4 transition-all duration-500 overflow-hidden", isExpanded ? "max-h-[800px] opacity-100 pb-2" : "max-h-0 opacity-0")}>
                                    {/* Mapped Fields First */}
                                    <div className="space-y-2">
                                        {tableMappings.map((tm, midx) => {
                                            const isHighlighted = (selectedSource === tm.sourceColumn) || (hoveredMapping === tm);
                                            
                                            return (
                                                <div 
                                                    key={`tm-${midx}`} 
                                                    className={cn(
                                                        "flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all relative group/link shadow-sm",
                                                        isHighlighted 
                                                            ? "bg-indigo-600 border-indigo-500 shadow-indigo-200 dark:shadow-none translate-x-1" 
                                                            : "bg-white dark:bg-slate-900 border-indigo-100 dark:border-indigo-900/50"
                                                    )}
                                                >
                                                    <div className="flex flex-col">
                                                        <span className={cn(
                                                            "text-[10px] font-black uppercase tracking-tighter leading-none mb-1.5 flex items-center gap-1",
                                                            isHighlighted ? "text-indigo-100" : "text-indigo-400"
                                                        )}>
                                                            <Zap className="h-2 w-2 fill-current" />
                                                            {tm.sourceColumn}
                                                        </span>
                                                        <span className={cn(
                                                            "text-xs font-black uppercase tracking-tight",
                                                            isHighlighted ? "text-white" : "text-slate-900 dark:text-white"
                                                        )}
                                                        ref={el => { if (el) targetRefs.set(`${tm.targetTable}-${tm.targetColumn}`, el); }}
                                                        >
                                                            {tm.targetColumn}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge className={cn(
                                                            "px-1 py-0 h-4 min-w-8 flex items-center justify-center text-[8px] border-0",
                                                            isHighlighted 
                                                                ? "bg-white/20 text-white" 
                                                                : tm.confidence > 0.8 ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"
                                                        )}>
                                                            {Math.round(tm.confidence * 100)}%
                                                        </Badge>
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); removeMapping(tm.sourceColumn, tm.targetTable, tm.targetColumn); }}
                                                            className={cn(
                                                                "p-1.5 rounded-lg transition-all shadow-sm",
                                                                isHighlighted 
                                                                    ? "bg-white/20 text-white hover:bg-white hover:text-indigo-600" 
                                                                    : "bg-red-50 dark:bg-red-900/30 text-red-500 hover:bg-red-500 hover:text-white"
                                                            )}
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Selectable fields if selectedSource exists */}
                                    {selectedSource && tableData && (
                                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 sticky top-0 bg-transparent flex items-center gap-2">
                                                <Plus className="h-2 w-2" /> 
                                                Map {selectedSource} To...
                                            </div>
                                            <div className="grid grid-cols-1 gap-1 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
                                                {tableData.fields.filter(f => !tableMappings.some(tm => tm.targetColumn === f.name)).map(field => (
                                                    <button
                                                        key={field.name}
                                                        onClick={() => handleCreateMapping(selectedSource, tableName, field.name)}
                                                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 hover:bg-indigo-600 hover:text-white group/field transition-all text-left"
                                                    >
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-black uppercase tracking-tight truncate max-w-[150px]">{field.name}</span>
                                                            <span className="text-[8px] font-bold opacity-40 uppercase truncate max-w-[120px]">{field.description || field.type}</span>
                                                        </div>
                                                        <Plus className="h-3 w-3 opacity-0 group-hover/field:opacity-100 transition-opacity" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {isProphesying && (
                <div className="absolute inset-0 z-50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        className="mb-6"
                    >
                        <BrainCircuit className="h-16 w-16 text-indigo-600 animate-pulse" />
                    </motion.div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Consulting the Oracle</h2>
                    <p className="text-slate-500 text-sm max-w-md font-medium leading-relaxed">Agentic mapping engines are analyzing source column semantics and predicting OMOP CDM v5.4 target alignments...</p>
                    
                    <div className="mt-8 w-64 h-1 bg-slate-100 dark:border-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                            className="h-full bg-indigo-600"
                            animate={{ x: [-256, 256] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        />
                    </div>
                </div>
            )}

            {/* Bottom Insight Bar */}
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 relative z-10">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-4 mr-4">
                        <div className="flex items-center gap-2">
                            <span className="text-indigo-600 dark:text-indigo-400">{mappedSourceCount}</span>
                            <span>/</span>
                            <span>{sourceColumns.length} Fields Mapped</span>
                        </div>
                        <div className="w-24 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercentage}%` }}
                                className="h-full bg-indigo-600"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-6 border-l border-slate-100 dark:border-slate-800 pl-6">
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-emerald-500" />
                            <span>Verified</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-amber-500" />
                            <span>AI Prediction</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Database className="h-3.5 w-3.5 text-indigo-500 opacity-50" />
                    Target Version: OMOP 5.4 Standard
                </div>
            </div>
        </Card>
    );
};

