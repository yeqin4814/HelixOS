"use client"

import React from 'react';
import { Sparkles } from "lucide-react";
import { Button } from "@/components/atomic/button";

interface IntelligencePanelProps {
    statsResult: any;
}

export function IntelligencePanel({ statsResult }: IntelligencePanelProps) {
    return (
        <div className="rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-md shadow-premium p-8 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                <Sparkles className="h-20 w-20 text-amber-500" />
            </div>
            <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                    <Sparkles className="h-5 w-5 text-amber-500" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Intelligence Link</h3>
            </div>
            
            <div className="p-6 rounded-[2rem] bg-amber-500/5 border border-amber-500/10 space-y-4">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-amber-600">
                    <span>Signal Confidence</span>
                    <span>{(statsResult?.statistic ?? 0).toFixed(2)} σ</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.5)]" style={{ width: '78%' }} />
                </div>
                <p className="text-[11px] font-bold text-amber-900/60 dark:text-amber-500/60 leading-tight italic">
                    &quot;Significant cohort separation detected in the Taiwan demographics between SOC and experimental arms.&quot;
                </p>
            </div>
            
            <Button 
                variant="outline" 
                className="w-full rounded-2xl py-6 h-auto text-[10px] font-black uppercase tracking-widest gap-3 border-amber-500/20 text-amber-600 hover:bg-amber-500/10 transition-all"
            >
                <Sparkles className="h-4 w-4" />
                Bridge to Inference
            </Button>
        </div>
    );
}
