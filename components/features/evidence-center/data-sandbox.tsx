"use client"

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/atomic/page-header";
import { Button } from "@/components/atomic/button";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Database, 
    Play, 
    Download, 
    RefreshCw, 
    Table,
    ChevronRight,
    Lock,
    Activity,
    Code,
    Sparkles,
    AlertCircle
} from "lucide-react";

interface DataSandboxProps {
    selectedDataset: string | null;
    setSelectedDataset: (id: string | null) => void;
    runSyntheaQuery: (id: string) => Promise<void>;
    isExecuting: boolean;
    queryResult: any;
    queryError: any;
    statsResult: any;
    onReconcile: () => void;
    stakeholderMode: string;
    config: any;
    pico: any;
    generatedSql?: string | null;
    setQuery: (sql: string) => void;
    onTranslate: () => void;

    // Governance
    studyGrade?: 'exploratory' | 'regulatory' | null;
    feasibilityStatus?: 'pending' | 'passed' | 'failed';
    isProtocolLocked?: boolean;
    onLockProtocol?: () => void;
    onRunFeasibility?: () => void;
}

export function DataSandbox({
    selectedDataset,
    setSelectedDataset,
    runSyntheaQuery,
    isExecuting: isExecutingProp,
    queryResult,
    queryError,
    statsResult,
    onReconcile,
    stakeholderMode,
    config,
    pico,
    generatedSql,
    setQuery: setPageQuery,
    onTranslate,
    studyGrade,
    feasibilityStatus,
    isProtocolLocked,
    onLockProtocol,
    onRunFeasibility
}: DataSandboxProps) {
    const [query, setLocalQuery] = useState("SELECT * FROM patient_cohort\nWHERE site_id = 'S001'\nAND p_value < 0.05\nLIMIT 100;");
    const [localIsExecuting, setLocalIsExecuting] = useState(false);

    // Sync generated SQL from hook
    React.useEffect(() => {
        if (generatedSql) {
            setLocalQuery(generatedSql);
        }
    }, [generatedSql]);
    
    const isExecuting = isExecutingProp || localIsExecuting;

    const handleExecute = () => {
        setLocalIsExecuting(true);
        setTimeout(() => setLocalIsExecuting(false), 1500);
    };

    const handleDesignEmulation = () => {
        onTranslate();
    };

    return (
        <div className="h-full flex flex-col gap-8 bg-slate-50/50 dark:bg-slate-950/50 p-8 lg:p-12 rounded-3xl border border-border shadow-premium overflow-hidden transition-all">
            <PageHeader
                title="Source"
                secondaryTitle="Sandbox"
                description={stakeholderMode === 'regulator'
                    ? "Verify data integrity and mapping lineage through standardized HL7 FHIR and OMOP CDM specifications."
                    : stakeholderMode === 'payer'
                        ? "Execute feasibility analysis on claims and pharmacy data to estimate population impact and cost-effectiveness."
                        : "Analyze real-world clinical datasets for investigator-initiated research and publication-grade evidence generation."
                }
                badge={config.objectiveTitle}
                badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
                icon={Database}
                className="pb-0"
                size="compact"
            >
                <div className="flex gap-3">
                    <Button
                        size="sm"
                        className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-md font-bold px-5"
                        onClick={handleDesignEmulation}
                        disabled={isExecuting}
                    >
                        {isExecuting ? <RefreshCw className="h-3.5 w-3.5 mr-2 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-2" />}
                        Emulate Design
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        className="border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 rounded-xl shadow-sm font-bold px-5"
                        onClick={handleExecute}
                        disabled={isExecuting}
                    >
                        {isExecuting ? <RefreshCw className="h-3.5 w-3.5 mr-2 animate-spin" /> : <Play className="h-3.5 w-3.5 mr-2" />}
                        Execute Workspace
                    </Button>
                    <Button variant="outline" size="sm" onClick={onReconcile} className="border-border rounded-xl shadow-sm hover:bg-muted font-bold px-4">
                        <RefreshCw className="h-3.5 w-3.5 mr-2" />
                        Sync Registry
                    </Button>
                    <Button variant="outline" size="sm" className="shadow-sm border-border hover:bg-muted rounded-xl px-4">
                        <Download className="h-3.5 w-3.5 mr-2 opacity-60" />
                        Export
                    </Button>
                </div>
            </PageHeader>

            <div className="flex-1 grid grid-cols-12 gap-8 overflow-hidden relative">
                {/* GATING OVERLAY for Regulatory Track */}
                {studyGrade === 'regulatory' && (
                    <div className="absolute inset-0 z-[60] flex items-center justify-center pointer-events-none">
                        {feasibilityStatus !== 'passed' ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="w-full h-full bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center pointer-events-auto"
                            >
                                <div className="w-20 h-20 rounded-[2rem] bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-8">
                                    <Activity className="w-10 h-10 animate-pulse" />
                                </div>
                                <h3 className="text-2xl font-black text-foreground mb-3">Promotion Required</h3>
                                <p className="text-sm text-muted-foreground/60 max-w-md mb-8">
                                    This is a regulatory-grade study. Pass feasibility check to unlock production data access in the Evidence Studio.
                                </p>
                                <Button 
                                    onClick={onRunFeasibility}
                                    disabled={feasibilityStatus === 'pending'}
                                    className="h-12 px-8 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black uppercase tracking-widest gap-2"
                                >
                                    {feasibilityStatus === 'pending' ? <RefreshCw className="h-4 w-4 animate-spin" /> : null}
                                    {feasibilityStatus === 'pending' ? 'Verifying Feasibility...' : 'Execute Feasibility Gate'}
                                </Button>
                            </motion.div>
                        ) : !isProtocolLocked ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="w-full h-full bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center pointer-events-auto"
                            >
                                <div className="w-20 h-20 rounded-[2rem] bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-8">
                                    <Lock className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-black text-foreground mb-3">Protocol Lock Required</h3>
                                <p className="text-sm text-muted-foreground/60 max-w-md mb-8">
                                    Feasibility passed. You must lock the study protocol to unblind production RWD and proceed with regulatory-grade analysis.
                                </p>
                                <Button 
                                    onClick={onLockProtocol}
                                    className="h-12 px-10 rounded-xl bg-primary text-white text-[11px] font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/30"
                                >
                                    Lock Protocol & Unblind Data
                                </Button>
                            </motion.div>
                        ) : (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[70] px-6 py-2 rounded-full bg-success/10 border border-success/20 backdrop-blur-md shadow-xl flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                                <span className="text-[10px] font-black text-success uppercase tracking-[0.2em]">Production RWD Unblinded</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Side Panel: Datasets */}
                <div className="col-span-3 flex flex-col gap-6 overflow-y-auto">
                    <div className="rounded-2xl border border-border bg-card shadow-sm p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h4 className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em]">Active Assets</h4>
                            <div className="h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        </div>
                        <div className="space-y-1">
                            {['patient_master', 'omop_concepts', 'site_metrics', 'trial_events'].map((t) => (
                                <div key={t} className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 cursor-pointer transition-all group">
                                    <div className="flex items-center gap-3">
                                        <Table className="h-4 w-4 text-primary opacity-40 group-hover:opacity-100 transition-opacity" />
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors">{t}</span>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-primary/10 bg-primary/[0.02] p-5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 h-20 w-20 bg-primary/5 blur-3xl -translate-y-1/2 translate-x-1/2" />
                        <div className="flex items-center gap-2 mb-2 relative">
                            <Lock className="h-4 w-4 text-primary opacity-60" />
                            <h4 className="text-[10px] font-black text-primary/60 uppercase tracking-[0.2em]">Compliance Protocol</h4>
                        </div>
                        <p className="text-xs text-slate-500/80 leading-relaxed font-medium relative">
                            This workspace is fully audited. All queries are monitored for HIPAA and GDPR compliance via autonomous overseer agents.
                        </p>
                    </div>
                </div>

                {/* Main Panel: Editor and Results */}
                <div className="col-span-9 flex flex-col gap-6 overflow-hidden">
                    {/* Query Editor */}
                    <div className="flex-1 rounded-2xl border border-border bg-card shadow-premium overflow-hidden flex flex-col group focus-within:border-primary/30 transition-all">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20">
                            <div className="flex items-center gap-2">
                                <Code className="h-4 w-4 text-primary opacity-60" />
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Query Editor</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-mono text-muted-foreground/60">SQL • PostreSQL</span>
                                <div className="h-3 w-[1px] bg-border mx-1" />
                                <span className="text-[10px] font-black text-success uppercase tracking-tighter">Live Connection</span>
                            </div>
                        </div>
                        <textarea 
                            value={query}
                            onChange={(e) => setLocalQuery(e.target.value)}
                            className="flex-1 w-full p-6 bg-transparent font-mono text-[13px] leading-relaxed focus:outline-none resize-none selection:bg-primary/20 text-slate-800 dark:text-slate-200"
                            spellCheck={false}
                        />
                    </div>

                    {/* Results */}
                    <div className="h-[40%] rounded-2xl border border-border bg-card shadow-premium p-6 overflow-hidden flex flex-col group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-success/10 flex items-center justify-center">
                                    <Activity className="h-4 w-4 text-success" />
                                </div>
                                <div>
                                    <span className="text-sm font-bold block leading-none">Execution Results</span>
                                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1 inline-block">0.14ms • 2.4k rowsHydrated</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" className="rounded-lg font-bold text-xs">Visualize</Button>
                                <Button variant="ghost" size="sm" className="rounded-lg font-bold text-xs text-primary">Advanced Profiler</Button>
                            </div>
                        </div>
                        
                        <div className="flex-1 rounded-xl border border-border overflow-hidden bg-slate-50/50 dark:bg-slate-900/50 flex flex-col">
                            <div className="grid grid-cols-4 border-b border-border bg-card shadow-sm">
                                {['patient_id', 'birth_date', 'gender', 'race'].map(h => (
                                    <div key={h} className="px-4 py-3 text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest border-r border-border last:border-0">{h}</div>
                                ))}
                            </div>
                            <div className="flex-1 flex items-center justify-center">
                                {queryError ? (
                                    <div className="text-center space-y-3 p-6">
                                        <AlertCircle className="h-8 w-8 mx-auto text-destructive animate-pulse" />
                                        <div className="space-y-1">
                                            <p className="text-xs font-black text-destructive uppercase tracking-widest">Query Execution Failed</p>
                                            <p className="text-[10px] font-mono text-muted-foreground/80 bg-destructive/5 p-2 rounded-lg border border-destructive/10">
                                                {queryError.message || "Unknown SQL engine error"}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center space-y-2 opacity-40">
                                        <Database className="h-8 w-8 mx-auto text-muted-foreground animate-pulse" />
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">No active data hydrated</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
