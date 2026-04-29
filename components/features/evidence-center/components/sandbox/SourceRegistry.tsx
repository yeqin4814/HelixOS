"use client"

import React from 'react';
import { Database, CheckCircle2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface SourceRegistryProps {
    selectedDataset: string | null;
    setSelectedDataset: (id: string | null) => void;
}

export function SourceRegistry({ selectedDataset, setSelectedDataset }: SourceRegistryProps) {
    return (
        <div className="rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-md shadow-premium p-8 space-y-8 relative group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
            
            <div className="flex items-center gap-4 relative z-10">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                    <Database className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Analytic Source</h3>
            </div>
            
            <div className="space-y-4 relative z-10">
                <DatasetCard 
                    id="DS-SYN-01"
                    title="Taiwan EHR Cluster"
                    subtitle="2.4M Patients • 2018-2024"
                    type="SYNTHETIC"
                    status="VERIFIED"
                    selected={selectedDataset === 'DS-SYN-01'}
                    onSelect={() => setSelectedDataset('DS-SYN-01')}
                />
                <DatasetCard 
                    id="DS-Claims-02"
                    title="Global Claims Ledger"
                    subtitle="45M Patients • Longitudinal"
                    type="SECURE"
                    status="LOCKED"
                    selected={selectedDataset === 'DS-Claims-02'}
                    onSelect={() => setSelectedDataset('DS-Claims-02')}
                />
            </div>
        </div>
    );
}

function DatasetCard({ id, title, subtitle, type, status, selected, onSelect }: any) {
    return (
        <button 
            onClick={onSelect}
            className={cn(
                "w-full p-6 rounded-3xl border transition-all text-left relative group/card overflow-hidden",
                selected 
                    ? "bg-primary/5 border-primary shadow-premium-subtle" 
                    : "bg-white/50 dark:bg-white/5 border-border hover:border-primary/30 hover:bg-white dark:hover:bg-white/10"
            )}
        >
            <div className="flex justify-between items-start mb-4">
                <div className={cn(
                    "px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-[0.2em] border",
                    type === 'SYNTHETIC' ? "bg-indigo-500/10 text-indigo-500 border-indigo-500/20" : "bg-primary/10 text-primary border-primary/20"
                )}>
                    {type}
                </div>
                {status === 'VERIFIED' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                    <Lock className="h-4 w-4 text-slate-300" />
                )}
            </div>
            <div>
                <h4 className="text-sm font-black text-foreground uppercase tracking-tight group-hover/card:text-primary transition-colors">{title}</h4>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">{subtitle}</p>
            </div>
            {selected && (
                <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
            )}
        </button>
    );
}
