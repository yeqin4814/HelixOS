"use client"

import React from 'react';
import { ShieldCheck, Database, FileText, ChevronRight, Lock, History, Search } from 'lucide-react';
import { motion } from 'framer-motion';

interface ProvenanceStep {
    step: string;
    source?: string;
    provider?: string;
    contract?: string;
    hash: string;
}

interface ProvenanceProps {
    assetId: string;
    assetName: string;
    origin: string;
    lastAudit: string;
    integrityScore: number;
    chain: ProvenanceStep[];
}

export function ProvenanceView({ assetId, assetName, origin, lastAudit, integrityScore, chain }: ProvenanceProps) {
    return (
        <div className="space-y-6 p-6 rounded-3xl border border-border bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header Info */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Database className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold truncate leading-none mb-1">{assetName}</h3>
                        <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">{assetId}</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-[10px] font-bold uppercase tracking-widest">
                        <ShieldCheck className="h-3 w-3" />
                        Integrity: {(integrityScore * 100).toFixed(0)}%
                    </div>
                    <p className="text-[9px] text-muted-foreground mt-1 uppercase tracking-tighter">Last Verified: {lastAudit}</p>
                </div>
            </div>

            <div className="h-px bg-border/50" />

            {/* Origin Card */}
            <div className="p-4 rounded-2xl bg-muted/30 border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-background shadow-sm border border-border">
                        <Search className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Source Origin</p>
                        <p className="text-xs font-bold">{origin}</p>
                    </div>
                </div>
                <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline transition-all">Verify Source</button>
            </div>

            {/* Provenance Chain */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                    <History className="h-4 w-4 text-primary" />
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-foreground leading-none">Supply Chain Provenance</h4>
                </div>

                <div className="relative pl-6 space-y-6">
                    <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-primary via-primary/30 to-transparent" />

                    {chain.map((step, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="relative"
                        >
                            <div className="absolute -left-[23px] top-1.5 h-2 w-2 rounded-full bg-primary ring-4 ring-background shadow-sm" />

                            <div className="group p-4 rounded-2xl border border-border bg-background hover:border-primary/50 transition-all cursor-default">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-[11px] font-bold uppercase tracking-tight">{step.step}</span>
                                    <span className="text-[9px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded group-hover:text-primary transition-colors">{step.hash.slice(0, 12)}...</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground truncate italic">
                                    {step.source && `Source: ${step.source}`}
                                    {step.provider && `Provider: ${step.provider}`}
                                    {step.contract && `License: ${step.contract}`}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Contract Binding */}
            <div className="pt-2">
                <div className="p-4 rounded-2xl border border-primary/20 bg-primary/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Lock className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                            <p className="text-xs font-bold leading-none mb-1">Contractually Guarded</p>
                            <p className="text-[10px] text-muted-foreground uppercase">Tokenized Licensing Active</p>
                        </div>
                    </div>
                    <button className="h-8 px-4 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all flex items-center gap-2">
                        <FileText className="h-3 w-3" />
                        View Deed
                    </button>
                </div>
            </div>
        </div>
    );
}
