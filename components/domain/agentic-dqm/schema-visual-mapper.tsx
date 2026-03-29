import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Table as TableIcon, Database, ArrowRight, BrainCircuit, Info, ShieldCheck, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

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

export const SchemaVisualMapper = ({ sourceColumns, mappings, isProphesying }: SchemaVisualMapperProps) => {
    // Group mappings by target table
    const mappingsByTable = useMemo(() => {
        const grouped: Record<string, MappingLink[]> = {};
        mappings.forEach(m => {
            if (!grouped[m.targetTable]) grouped[m.targetTable] = [];
            grouped[m.targetTable].push(m);
        });
        return grouped;
    }, [mappings]);

    // Track active target tables (those that have mappings) vs others
    const activeTargetTables = useMemo(() => {
        const active = new Set(mappings.map(m => m.targetTable));
        return OMOP_CORE_TABLES.filter(t => active.has(t) || active.has(t.toLowerCase())).concat(
            Array.from(active).filter(t => !OMOP_CORE_TABLES.includes(t.toUpperCase()))
        );
    }, [mappings]);

    return (
        <Card className="p-8 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[40px] shadow-2xl relative overflow-hidden h-[600px] flex flex-col">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                <BrainCircuit className="h-40 w-40 text-indigo-500" />
            </div>

            <div className="flex justify-between items-center mb-10 relative z-10">
                <div>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
                        <Zap className="h-4 w-4 fill-current" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Oracle Cartographer</h3>
                    </div>
                    <h2 className="text-xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">Visual Schema Mapping</h2>
                </div>
                <div className="flex gap-4">
                    <Badge variant="outline" className="rounded-full px-4 py-1.5 border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold uppercase text-[9px] tracking-widest flex items-center gap-2">
                        <ShieldCheck className="h-3 w-3" />
                        Grounded AI Suggestions
                    </Badge>
                </div>
            </div>

            <div className="flex-1 flex gap-20 relative overflow-hidden px-4 py-2">
                {/* Source Column Stack */}
                <div className="w-1/4 flex flex-col gap-3 overflow-y-auto no-scrollbar py-4 pr-2">
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2 sticky top-0 bg-white dark:bg-slate-900 z-10">
                        <TableIcon className="h-3 w-3" />
                        Source Table
                    </div>
                    {sourceColumns.map((col, i) => {
                        const hasMapping = mappings.some(m => m.sourceColumn === col);
                        return (
                            <motion.div
                                key={`source-${col}`}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className={cn(
                                    "p-3 rounded-2xl border transition-all duration-300 group cursor-pointer",
                                    hasMapping 
                                        ? "border-indigo-200 dark:border-indigo-800/50 bg-indigo-50/30 dark:bg-indigo-900/10 shadow-sm"
                                        : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 opacity-60"
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{col}</span>
                                    {hasMapping && <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse shrink-0" />}
                                </div>
                            </motion.div>
                        );
                    })}
                    {sourceColumns.length === 0 && (
                        <div className="text-xs font-medium text-slate-400 italic">No columns detected...</div>
                    )}
                </div>

                {/* Connectors (Abstracted with Framer Motion for now) */}
                <div className="flex-1 relative">
                    <div className="absolute inset-0 flex items-center justify-center opacity-10">
                        <ArrowRight className="h-20 w-20 text-indigo-500" />
                    </div>
                    {/* Visualizing connections via animated lines could be complex here, 
                        using a placeholder visual strategy */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                        <defs>
                            <linearGradient id="gradient-line" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="rgb(99 102 241)" stopOpacity="0.2" />
                                <stop offset="50%" stopColor="rgb(99 102 241)" stopOpacity="1" />
                                <stop offset="100%" stopColor="rgb(236 72 153)" stopOpacity="0.2" />
                            </linearGradient>
                        </defs>
                        {mappings.map((m, idx) => (
                            <motion.path
                                key={`path-${idx}`}
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.3 }}
                                transition={{ duration: 1.5, delay: idx * 0.1 }}
                                d={`M 0,${100 + (idx * 30)} C 100,${100 + (idx * 30)} ${200},${idx * 50} 350,${idx * 50}`}
                                fill="none"
                                stroke="url(#gradient-line)"
                                strokeWidth="2"
                                strokeDasharray="5,5"
                                className="animate-pulse"
                            />
                        ))}
                    </svg>
                </div>

                {/* Target OMOP Stack */}
                <div className="w-1/3 flex flex-col gap-6 overflow-y-auto no-scrollbar py-4 pl-2">
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2 sticky top-0 bg-white dark:bg-slate-900 z-10">
                        <Database className="h-3 w-3" />
                        Target OMOP CDM v5.4
                    </div>
                    {activeTargetTables.map((table, i) => {
                        const tableMappings = mappings.filter(m => m.targetTable.toUpperCase() === table.toUpperCase());
                        const isActive = tableMappings.length > 0;

                        return (
                            <motion.div
                                key={`target-${table}`}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className={cn(
                                    "p-5 rounded-[28px] border-2 transition-all duration-500 relative overflow-hidden group/target",
                                    isActive 
                                        ? "border-pink-500/20 bg-pink-500/5 shadow-lg" 
                                        : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 opacity-40 hover:opacity-100"
                                )}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase">{table}</h4>
                                    {isActive && (
                                        <Badge className="bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 border-0 text-[8px] font-black px-2 py-0.5">
                                            {tableMappings.length} LINKS
                                        </Badge>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    {tableMappings.map((tm, midx) => (
                                        <TooltipProvider key={`tm-${midx}`}>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:border-pink-300 transition-colors cursor-help">
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-none mb-1">{tm.sourceColumn}</span>
                                                            <span className="text-xs font-black text-slate-900 dark:text-white leading-none tracking-tight">{tm.targetColumn}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <div className={cn(
                                                                "h-1.5 w-1.5 rounded-full",
                                                                tm.confidence > 0.8 ? "bg-emerald-500" : tm.confidence > 0.5 ? "bg-amber-500" : "bg-slate-400"
                                                            )} />
                                                            <Info className="h-3 w-3 text-slate-300" />
                                                        </div>
                                                    </div>
                                                </TooltipTrigger>
                                                <TooltipContent side="left" className="bg-slate-900 text-white border-slate-800 rounded-2xl p-4 max-w-[200px]">
                                                    <div className="text-[8px] font-black text-indigo-400 uppercase mb-1.5">Oracle Insight</div>
                                                    <p className="text-[10px] leading-relaxed italic">"{tm.reasoning}"</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ))}
                                    {!isActive && (
                                        <div className="text-[10px] font-medium text-slate-400 uppercase tracking-widest opacity-30">No Active Mappings</div>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Bottom Insight Bar */}
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span>High Confidence ({'>'}85%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                        <span>Semantic Match</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-slate-400" />
                        <span>Low Precision</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Database className="h-3 w-3" />
                    Target Version: OMOP 5.4 Standard
                </div>
            </div>
        </Card>
    );
};
