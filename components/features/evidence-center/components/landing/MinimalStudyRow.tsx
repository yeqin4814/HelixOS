"use client"

import React from 'react';
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EvidenceStudy } from "@/lib/data/evidence-studies-mock";

interface MinimalStudyRowProps {
    study: EvidenceStudy;
    onClick: () => void;
}

export function MinimalStudyRow({ study, onClick }: MinimalStudyRowProps) {
    return (
        <button 
            onClick={onClick}
            className="group flex items-center justify-between p-8 glass-quartz border border-border/30 rounded-3xl hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 text-left w-full relative overflow-hidden"
        >
            <div className="flex items-center gap-8 relative z-10">
                <div className={cn(
                    "w-3 h-3 rounded-full shadow-[0_0_8px_rgba(var(--color),0.4)]",
                    study.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                )} style={{ "--color": study.status === 'Active' ? '16,185,129' : '245,158,11' } as any} />
                <div className="space-y-1.5">
                    <h4 className="text-base font-black text-foreground uppercase tracking-tight group-hover:text-primary transition-colors leading-none">{study.title}</h4>
                    <div className="flex items-center gap-4 text-[11px] text-muted-foreground font-bold uppercase tracking-widest">
                        <span className="text-primary/60">{study.type}</span>
                        <div className="w-1 h-1 rounded-full bg-border/40" />
                        <span className="opacity-60">Updated {study.lastModified}</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-12 relative z-10">
                <div className="flex flex-col items-end gap-2">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{study.progress}% Complete</span>
                    <div className="w-40 h-1.5 bg-muted/30 rounded-full overflow-hidden shadow-inner">
                        <div className="h-full bg-primary transition-all duration-1000 shadow-[0_0_8px_rgba(var(--primary),0.3)]" style={{ width: `${study.progress}%` }} />
                    </div>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-background/50 border border-border/30 flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-all duration-300 shadow-sm">
                    <ArrowRight className="w-5 h-5 text-muted-foreground/60 group-hover:text-white transition-all group-hover:translate-x-1" />
                </div>
            </div>
        </button>
    );
}
