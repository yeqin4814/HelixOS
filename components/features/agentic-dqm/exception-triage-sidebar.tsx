"use client";

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    AlertCircle, 
    CheckCircle2, 
    ChevronRight, 
    ShieldAlert, 
    History, 
    Zap, 
    Info, 
    ArrowRight,
    Search,
    Filter,
    Table,
    Database,
    Sparkles,
    Check
} from 'lucide-react';
import { Button } from '@/components/atomic/button';
import { Badge } from '@/components/atomic/badge';
import { Card } from '@/components/atomic/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/atomic/tooltip';
import { cn } from '@/lib/utils';
import { MappingLink } from '@/lib/etl/types';

interface ExceptionTriageSidebarProps {
    exceptions: MappingLink[];
    onResolve: (source: string, resolution: Partial<MappingLink>) => void;
    onIgnore: (source: string) => void;
    selectedSource?: string;
    onSelectSource: (source: string) => void;
}

export const ExceptionTriageSidebar = ({
    exceptions,
    onResolve,
    onIgnore,
    selectedSource,
    onSelectSource
}: ExceptionTriageSidebarProps) => {
    const selectedException = exceptions.find(e => e.sourceColumn === selectedSource) || exceptions[0];

    return (
        <div className="h-full flex flex-col bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200/50 dark:border-slate-800/50 rounded-xl overflow-hidden backdrop-blur-xl">
            {/* Header */}
            <div className="p-6 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none">
                            <ShieldAlert className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Triple-Lock Triage</h3>
                            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">{exceptions.length} Anomalies Requiring Intervention</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
                {/* Exception List */}
                <div className="p-4 space-y-2 overflow-y-auto max-h-[300px] border-b border-slate-200/50 dark:border-slate-800/50">
                    {exceptions.map((ex) => (
                        <button
                            key={ex.sourceColumn}
                            onClick={() => onSelectSource(ex.sourceColumn)}
                            className={cn(
                                "w-full text-left p-3 rounded-xl transition-all duration-300 border flex items-center justify-between group",
                                selectedSource === ex.sourceColumn 
                                    ? "bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-800 shadow-md ring-1 ring-indigo-500/10" 
                                    : "bg-transparent border-transparent hover:bg-white/50 dark:hover:bg-slate-900/50 hover:border-slate-200 dark:hover:border-slate-800"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "h-8 w-8 rounded-lg flex items-center justify-center",
                                    ex.status === 'violation' ? "bg-rose-100 dark:bg-rose-900/30 text-rose-600" :
                                    ex.status === 'conflict' ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600" :
                                    "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600"
                                )}>
                                    {ex.status === 'violation' ? <AlertCircle className="h-4 w-4" /> : 
                                     ex.status === 'conflict' ? <History className="h-4 w-4" /> : 
                                     <Zap className="h-4 w-4" />}
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-slate-900 dark:text-white truncate max-w-[150px] font-mono">{ex.sourceColumn}</p>
                                    <p className="text-[9px] text-slate-500 font-medium uppercase tracking-tight">
                                        {ex.status === 'violation' ? 'Constraint Violation' : 
                                         ex.status === 'conflict' ? 'Agent Conflict' : 
                                         'Suggestion Analysis'}
                                    </p>
                                </div>
                            </div>
                            <ChevronRight className={cn(
                                "h-4 w-4 transition-transform",
                                selectedSource === ex.sourceColumn ? "text-indigo-600 translate-x-1" : "text-slate-300 group-hover:text-slate-400"
                            )} />
                        </button>
                    ))}
                </div>

                {/* Resolution Workspace */}
                <AnimatePresence mode="wait">
                    {selectedException && (
                        <motion.div
                            key={selectedException.sourceColumn}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex-1 p-6 flex flex-col gap-6"
                        >
                            <div className="space-y-4">
                                <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Badge variant="outline" className="text-[9px] uppercase tracking-tighter rounded-full border-indigo-200 text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20">Source Data</Badge>
                                    </div>
                                    <h4 className="text-lg font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tighter">{selectedException.sourceColumn}</h4>
                                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                        <Table className="h-3 w-3" />
                                        <span>Numerical • 12% Missing</span>
                                    </div>
                                </div>

                                {/* Exception Details */}
                                <div className={cn(
                                    "p-4 rounded-3xl border shadow-sm",
                                    selectedException.status === 'violation' ? "bg-rose-50/50 dark:bg-rose-950/10 border-rose-100 dark:border-rose-900/30" :
                                    selectedException.status === 'conflict' ? "bg-amber-50/50 dark:bg-amber-950/10 border-amber-100 dark:border-amber-900/30" :
                                    "bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-100 dark:border-indigo-900/30"
                                )}>
                                    <div className="flex items-center gap-2 mb-2 font-bold text-[10px] uppercase tracking-widest">
                                        <Info className="h-3.5 w-3.5" />
                                        <span>Triple-Lock Analysis</span>
                                    </div>
                                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                        {selectedException.exception?.message || "Heuristic conflict detected in target domain logic."}
                                    </p>
                                    
                                    {selectedException.exception?.evidence && (
                                        <div className="mt-3 pt-3 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-wrap gap-2">
                                            {selectedException.exception.evidence.map((ev: string, i: number) => (
                                                <Badge key={i} variant="secondary" className="text-[9px] bg-white/80 dark:bg-slate-900/50 text-slate-600 font-black tracking-tight">{ev}</Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1" />

                            {/* Actions */}
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        onClick={() => onIgnore(selectedException.sourceColumn)}
                                        variant="outline"
                                        className="h-12 rounded-2xl border-slate-200/50 dark:border-slate-800/50 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 dark:hover:text-white"
                                    >
                                        Skip Analysis
                                    </Button>
                                    <Button
                                        onClick={() => onResolve(selectedException.sourceColumn, { status: 'verified' })}
                                        className="h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 dark:shadow-none text-[10px] font-black uppercase tracking-widest gap-2"
                                    >
                                        <CheckCircle2 className="h-4 w-4" />
                                        Accept Link
                                    </Button>
                                </div>
                                
                                <Button
                                    variant="ghost"
                                    className="w-full h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 gap-2 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                                >
                                    <Search className="h-4 w-4" />
                                    Explore Alternatives
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
