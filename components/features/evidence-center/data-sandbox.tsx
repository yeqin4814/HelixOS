"use client"

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/atomic/button";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Database, 
    Play, 
    Download, 
    RefreshCw, 
    Lock,
    Activity,
    Sparkles,
    ShieldCheck
} from "lucide-react";


// Sub-components
import { LogicTerminal } from "./components/sandbox/LogicTerminal";
import { ResultSetTable } from "./components/sandbox/ResultSetTable";
import { SourceRegistry } from "./components/sandbox/SourceRegistry";
import { IntelligencePanel } from "./components/sandbox/IntelligencePanel";
import { RegistryStatus } from "./components/sandbox/RegistryStatus";

interface DataSandboxProps {
    selectedDataset: string | null;
    setSelectedDataset: (id: string | null) => void;
    runSyntheaQuery: (id: string) => Promise<void>;
    isExecuting: boolean;
    statsResult: any;
    onReconcile: () => void;
    generatedSql?: string | null;
    onTranslate: () => void;

    // Governance
    studyGrade?: 'exploratory' | 'regulatory' | null;
    feasibilityStatus?: 'pending' | 'passed' | 'failed';
    isProtocolLocked: boolean;
    onLockProtocol?: () => void;
    onRunFeasibility?: () => void;
}

export function DataSandbox({
    selectedDataset,
    setSelectedDataset,
    runSyntheaQuery,
    isExecuting: isExecutingProp,
    statsResult,
    onReconcile,
    generatedSql,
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
        <div className="h-full flex flex-col px-12 py-10 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700 pb-12">
            {/* 1. Header Suite - Standardized */}
            <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                        <Database className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Data Sandbox</h2>

                    </div>
                </div>

                <div className="flex gap-3">
                    <Button
                        size="sm"
                        className="h-10 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-md font-bold px-6 text-[10px] uppercase tracking-widest"
                        onClick={handleDesignEmulation}
                        disabled={isExecuting}
                    >
                        {isExecuting ? <RefreshCw className="h-3.5 w-3.5 mr-2 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-2" />}
                        Emulate Design
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        className="h-10 border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 rounded-xl shadow-sm font-bold px-6 text-[10px] uppercase tracking-widest"
                        onClick={handleExecute}
                        disabled={isExecuting}
                    >
                        {isExecuting ? <RefreshCw className="h-3.5 w-3.5 mr-2 animate-spin" /> : <Play className="h-3.5 w-3.5 mr-2" />}
                        Execute Workspace
                    </Button>
                    <Button variant="outline" size="sm" onClick={onReconcile} className="h-10 border-border rounded-xl shadow-sm hover:bg-muted font-bold px-5 text-[10px] uppercase tracking-widest">
                        <RefreshCw className="h-3.5 w-3.5 mr-2" />
                        Sync
                    </Button>
                    <Button variant="outline" size="sm" className="h-10 shadow-sm border-border hover:bg-muted rounded-xl px-5 text-[10px] uppercase tracking-widest">
                        <Download className="h-3.5 w-3.5 mr-2 opacity-60" />
                        Export
                    </Button>
                </div>
            </div>

            {/* 2. Main Workbench Content */}
            <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-8 min-h-0 relative">
                {/* GATING OVERLAY for Regulatory Track */}
                {studyGrade === 'regulatory' && (
                    <div className="absolute inset-0 z-[60] flex items-center justify-center pointer-events-none">
                        {feasibilityStatus !== 'passed' ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="w-full h-full bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center pointer-events-auto rounded-[2.5rem]"
                            >
                                <div className="w-20 h-20 rounded-[2rem] bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-8">
                                    <Activity className="w-10 h-10 animate-pulse" />
                                </div>
                                <h3 className="text-2xl font-black text-foreground mb-3 uppercase tracking-tighter">Promotion Required</h3>
                                <p className="text-sm text-muted-foreground/60 max-w-md mb-8 font-medium">
                                    This is a regulatory-grade study. Pass feasibility check to unlock production data access in the Evidence Studio.
                                </p>
                                <Button 
                                    onClick={onRunFeasibility}
                                    disabled={feasibilityStatus === 'pending'}
                                    className="h-14 px-10 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black uppercase tracking-widest gap-3 shadow-xl shadow-amber-500/20"
                                >
                                    {feasibilityStatus === 'pending' ? <RefreshCw className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                                    {feasibilityStatus === 'pending' ? 'Verifying Feasibility...' : 'Execute Feasibility Gate'}
                                </Button>
                            </motion.div>
                        ) : !isProtocolLocked ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="w-full h-full bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center pointer-events-auto rounded-[2.5rem]"
                            >
                                <div className="w-20 h-20 rounded-[2rem] bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-8">
                                    <Lock className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-black text-foreground mb-3 uppercase tracking-tighter">Protocol Lock Required</h3>
                                <p className="text-sm text-muted-foreground/60 max-w-md mb-8 font-medium">
                                    Feasibility passed. You must lock the study protocol to unblind production RWD and proceed with regulatory-grade analysis.
                                </p>
                                <Button 
                                    onClick={onLockProtocol}
                                    className="h-14 px-12 rounded-2xl bg-primary text-white text-[11px] font-black uppercase tracking-widest gap-3 shadow-xl shadow-primary/30"
                                >
                                    <Lock className="h-4 w-4" />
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

                {/* Left Column: Editor and Results - Study Canvas Aesthetics */}
                <div className="flex flex-col space-y-6 min-h-0">
                    <LogicTerminal query={query} setQuery={setLocalQuery} />
                    <ResultSetTable queryError={null} />
                </div>

                {/* Right Column: Registry & Intelligence */}
                <div className="flex flex-col space-y-6 min-h-0">
                    <SourceRegistry selectedDataset={selectedDataset} setSelectedDataset={setSelectedDataset} />
                    <IntelligencePanel statsResult={statsResult} />
                    <RegistryStatus isProtocolLocked={isProtocolLocked} onLockProtocol={onLockProtocol} />
                </div>
            </div>
        </div>
    );
}
