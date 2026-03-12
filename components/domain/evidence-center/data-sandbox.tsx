"use client"

import React from "react"
import { Database, Search, Sparkles, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StudyCard } from "@/components/domain/evidence-center"
import { SYNTHETIC_DATASETS } from "@/lib/evidence-center/synthetic-data"
import { cn } from "@/lib/utils"
import { StakeholderType } from "@/lib/evidence-center/types"

interface DataSandboxProps {
    selectedDataset: string | null
    setSelectedDataset: (id: string | null) => void
    runSyntheaQuery: () => void
    isExecuting: boolean
    queryResult: any
    queryError: any
    statsResult: any
    onReconcile: () => void
    stakeholderMode?: StakeholderType
    config?: any
}

export function DataSandbox({
    selectedDataset,
    setSelectedDataset,
    runSyntheaQuery,
    isExecuting,
    queryResult,
    queryError,
    statsResult,
    onReconcile,
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: DataSandboxProps) {
    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="space-y-3">
                <div className="flex items-center gap-2">
                    <div className={cn("px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                        stakeholderMode === 'regulator' ? "bg-indigo-100 text-indigo-700 border border-indigo-200" :
                            stakeholderMode === 'payer' ? "bg-emerald-100 text-emerald-700 border border-emerald-200" :
                                stakeholderMode === 'hcp' ? "bg-violet-100 text-violet-700 border border-violet-200" :
                                    "bg-muted text-muted-foreground border border-border"
                    )}>
                        {config.objectiveTitle}
                    </div>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                    Data <span className="text-muted-foreground/40 font-medium">Sandbox</span>
                </h2>
                <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">Directly query synthetic patient data pools with automated statistical validation.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Filter datasets by therapeutic area..."
                            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[calc(100vh-380px)] pr-2 custom-scrollbar">
                        {SYNTHETIC_DATASETS.map((ds) => (
                            <StudyCard
                                key={ds.id}
                                title={ds.name}
                                status="active"
                                phase={ds.category}
                                updated={ds.lastGenerated}
                                standards={ds.standards}
                                active={selectedDataset === ds.id}
                                onClick={() => setSelectedDataset(ds.id)}
                            />
                        ))}
                    </div>
                </div>

                <div className="rounded-[2rem] glass border border-white/40 p-1 shadow-2xl relative overflow-hidden group/exec">
                    <div className="p-6 flex flex-col gap-6">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-indigo-500/10 rounded-lg">
                                <Database className="h-4 w-4 text-indigo-600" />
                            </div>
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-foreground">Query Execution</h3>
                        </div>

                        <div className="flex-1 space-y-4">
                            {queryError && (
                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex gap-2 text-red-600">
                                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                    <div className="text-[10px] font-bold leading-relaxed">{queryError}</div>
                                </div>
                            )}

                            {queryResult ? (
                                <div className="p-5 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <div className="text-[10px] font-black uppercase text-indigo-600/60 tracking-wider">Cohort N-Size</div>
                                            <div className="text-3xl font-black text-indigo-700 tracking-tighter">{queryResult.count.toLocaleString()}</div>
                                        </div>
                                        <div className="px-2 py-1 rounded bg-indigo-600 text-[8px] font-black text-white uppercase tracking-widest">Live</div>
                                    </div>
                                    <div className="space-y-3 pt-3 border-t border-indigo-500/10">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-muted-foreground font-medium">Mean Encounters</span>
                                            <span className="font-bold text-foreground">{queryResult.avg.toFixed(1)}</span>
                                        </div>
                                        <Button
                                            onClick={onReconcile}
                                            className="w-full bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest py-5 h-auto rounded-xl shadow-lg shadow-indigo-500/20"
                                        >
                                            Reconcile with Python Engine
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="p-8 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center text-center gap-3">
                                        <div className="p-3 rounded-full bg-muted">
                                            <Database className="h-6 w-6 text-muted-foreground/40" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-foreground">No Active Query</p>
                                            <p className="text-[10px] text-muted-foreground italic tracking-tight leading-relaxed max-w-[150px]">
                                                Select a synthetic pool and run analytics to see real-time statistics.
                                            </p>
                                        </div>
                                    </div>

                                    {selectedDataset && (
                                        <Button
                                            onClick={runSyntheaQuery}
                                            disabled={isExecuting}
                                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[11px] uppercase tracking-wider py-6"
                                        >
                                            {isExecuting ? (
                                                <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Executing EASL Model…</>
                                            ) : (
                                                "Run Certified Query"
                                            )}
                                        </Button>
                                    )}

                                    <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                                        Execution utilizes the <span className="font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1 rounded">model-synthea-prediabetes</span> logic codified in the Governance layer.
                                    </p>
                                </div>
                            )}

                            <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-4 text-foreground">
                                <div className="space-y-1">
                                    <div className="text-[10px] font-bold uppercase text-emerald-600/60 tracking-wider font-mono">
                                        {statsResult.testName}
                                    </div>
                                    <div className="text-2xl font-bold text-emerald-700">
                                        P={statsResult.pValue.toFixed(4)}
                                    </div>
                                </div>
                                <p className="text-xs leading-relaxed text-emerald-800/80 italic">
                                    "{statsResult.interpretation}"
                                </p>
                                <div className="pt-2 border-t border-emerald-500/10">
                                    <div className="flex justify-between text-[10px] font-mono text-emerald-600">
                                        <span>STAT: {statsResult.statistic.toFixed(2)}</span>
                                        <span>DF: {statsResult.df}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
