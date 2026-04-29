"use client"

import React from 'react';
import { Layers, ShieldCheck, Activity, Zap, Sparkles } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { StakeholderType } from "@/lib/evidence-center/types";
import { useEvidenceGaps } from '@/lib/evidence-center/use-evidence-gaps';
import { GapCard } from './gap-card';

interface GapHubProps {
    stakeholderMode?: StakeholderType
    config?: any
}

export function GapHub({
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: GapHubProps) {
    const { gaps, isRemediating, remediated, remediate } = useEvidenceGaps();

    return (
        <div className="px-8 py-6 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700 pb-12">
            {/* Action Toolbar Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                        <Layers className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Gap Hub</h2>

                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex bg-muted/30 p-1 rounded-xl border border-border mr-4">
                        <button className="px-4 py-2 rounded-lg bg-white dark:bg-slate-950 shadow-sm border border-border text-[10px] font-black uppercase tracking-widest transition-all">Evidence Gaps</button>
                        <button className="px-4 py-2 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-foreground transition-colors">Population Bias</button>
                        <button className="px-4 py-2 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-foreground transition-colors">Coverage</button>
                    </div>
                    <Button
                        onClick={remediate}
                        disabled={isRemediating || remediated}
                        className={cn(
                            "rounded-xl shadow-lg font-black h-10 px-6 text-[10px] uppercase tracking-widest transition-all active:scale-95",
                            remediated 
                                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20" 
                                : "bg-primary hover:bg-primary/90 text-white shadow-primary/20"
                        )}
                    >
                        {isRemediating ? <Zap className="h-4 w-4 mr-2 animate-spin" /> : remediated ? <ShieldCheck className="h-4 w-4 mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                        {isRemediating ? "Initializing..." : remediated ? "Loop Active" : "Invoke Remediation"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                <div className="xl:col-span-3 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {gaps.map((gap, index) => (
                            <GapCard key={gap.title} gap={gap} gapNumber={102 + index} remediated={remediated} index={index} />
                        ))}
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Gap Intensity Map */}
                    <div className="p-8 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border space-y-8 shadow-premium relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Activity className="h-16 w-16 text-amber-500" />
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                                <Layers className="h-4 w-4 text-amber-500" />
                            </div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">Intensity Metrics</h3>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                                    <span>Data Reliability</span>
                                    <span className="text-amber-600 tabular-nums">{remediated ? 95 : 82}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: "82%" }}
                                        animate={{ width: remediated ? "95%" : "82%" }}
                                        className="h-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                                    />
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                                    <span>Representation</span>
                                    <span className="text-amber-600 tabular-nums">{remediated ? 88 : 68}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: "68%" }}
                                        animate={{ width: remediated ? "88%" : "68%" }}
                                        className="h-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-border/50">
                            <p className="text-[10px] text-slate-400 font-black uppercase leading-relaxed tracking-tight">
                                {remediated 
                                    ? "Remediation active. Standardizing regional covariates into the Knowledge Graph." 
                                    : "EASL identifies a 15% increase in population bias for the target cohort."}
                            </p>
                        </div>
                    </div>

                    {/* Remediation Info */}
                    <div className="p-8 rounded-[2.5rem] bg-indigo-600 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                            <ShieldCheck className="h-16 w-16" />
                        </div>
                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center gap-3">
                                <ShieldCheck className="h-5 w-5 opacity-60" />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Policy Anchor</span>
                            </div>
                            <h4 className="text-lg font-black leading-tight uppercase tracking-tight">
                                {remediated ? "Remediation cycle in progress" : "Invoke EASL Remediation Loop?"}
                            </h4>
                            <p className="text-[11px] font-bold opacity-80 leading-relaxed uppercase tracking-tight">
                                Apply Part 11 automated remediation to address demographic imbalances in the evidence generation pipeline.
                            </p>
                            {!remediated && (
                                <Button
                                    onClick={remediate}
                                    disabled={isRemediating}
                                    className="w-full bg-white text-indigo-600 hover:bg-white/90 font-black text-[10px] uppercase tracking-widest h-12 rounded-2xl shadow-lg mt-2"
                                >
                                    Start Analysis cycle
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
