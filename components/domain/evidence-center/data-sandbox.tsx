"use client"

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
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
    Sparkles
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
    onTranslate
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
        <div className="h-full flex flex-col gap-6 bg-muted/20 p-6 rounded-xl border border-border">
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
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        className="bg-indigo-600 text-white hover:bg-indigo-700 border-none shadow-md"
                        onClick={handleDesignEmulation}
                        disabled={isExecuting}
                    >
                        {isExecuting ? <RefreshCw className="h-3 w-3 mr-2 animate-spin" /> : <Sparkles className="h-3 w-3 mr-2" />}
                        Emulate Design
                    </Button>
                    <Button
                        size="sm"
                        className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 shadow-sm"
                        onClick={handleExecute}
                        disabled={isExecuting}
                    >
                        {isExecuting ? <RefreshCw className="h-3 w-3 mr-2 animate-spin" /> : <Play className="h-3 w-3 mr-2" />}
                        Execute Workspace
                    </Button>
                    <Button variant="outline" size="sm" onClick={onReconcile} className="border-indigo-100 dark:border-indigo-900 shadow-sm">
                        <RefreshCw className="h-3 w-3 mr-2" />
                        Sync Registry
                    </Button>
                    <Button variant="outline" size="sm" className="shadow-sm border-muted-foreground/20 hover:bg-muted/50">
                        <Download className="h-3.5 w-3.5 mr-2" />
                        Export
                    </Button>
                </div>
            </PageHeader>

            <div className="flex-1 grid grid-cols-12 gap-4 overflow-hidden">
                {/* Side Panel: Datasets */}
                <div className="col-span-3 flex flex-col gap-4 overflow-y-auto">
                    <div className="rounded-lg border border-border bg-card p-4">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Active Assets</h4>
                        <div className="space-y-2">
                            {['patient_master', 'omop_concepts', 'site_metrics', 'trial_events'].map((t) => (
                                <div key={t} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted cursor-pointer transition-colors">
                                    <div className="flex items-center gap-2">
                                        <Table className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{t}</span>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/30 p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Lock className="h-4 w-4 text-muted-foreground" />
                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Protocol</h4>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            This workspace is monitored. All queries are audited for HIPAA compliance.
                        </p>
                    </div>
                </div>

                {/* Main Panel: Editor and Results */}
                <div className="col-span-9 flex flex-col gap-4 overflow-hidden">
                    {/* Query Editor */}
                    <div className="flex-1 rounded-lg border border-border bg-card overflow-hidden">
                        <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/30">
                            <Code className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Query Editor</span>
                        </div>
                        <textarea 
                            value={query}
                            onChange={(e) => setLocalQuery(e.target.value)}
                            className="w-full h-full p-4 bg-transparent font-mono text-sm focus:outline-none resize-none"
                            spellCheck={false}
                        />
                    </div>

                    {/* Results */}
                    <div className="h-[40%] rounded-lg border border-border bg-card p-4 overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Activity className="h-4 w-4 text-emerald-500" />
                                <span className="text-sm font-medium">Results</span>
                                <span className="text-xs text-muted-foreground ml-2">0.14ms • 2.4k rows</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm">Visualize</Button>
                                <Button variant="ghost" size="sm">Profile</Button>
                            </div>
                        </div>
                        
                        <div className="flex-1 rounded border border-border overflow-hidden">
                            <div className="grid grid-cols-4 border-b border-border bg-muted/30">
                                {['patient_id', 'birth_date', 'gender', 'race'].map(h => (
                                    <div key={h} className="px-3 py-2 text-xs font-medium uppercase text-muted-foreground border-r border-border last:border-0">{h}</div>
                                ))}
                            </div>
                            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                                No active data hydrated
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
