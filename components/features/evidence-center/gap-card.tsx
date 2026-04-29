import React from 'react';
import { cn } from "@/lib/utils";
import { Gap } from '@/lib/evidence-center/use-evidence-gaps';
import { ShieldAlert, AlertTriangle, ArrowRight } from "lucide-react";

interface GapCardProps {
    gap: Gap;
    gapNumber: number;
    remediated: boolean;
    index: number;
}

export function GapCard({ gap, gapNumber, remediated, index }: GapCardProps) {
    const isHigh = gap.severity === "High";
    
    return (
        <div 
            className="p-8 rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-md hover:border-amber-500/50 transition-all cursor-pointer group shadow-premium-subtle hover:shadow-premium relative overflow-hidden" 
            data-testid={`gap-card-${index}`}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "h-8 w-8 rounded-xl flex items-center justify-center border",
                        isHigh ? "bg-red-500/10 border-red-500/20" : "bg-amber-500/10 border-amber-500/20"
                    )}>
                        {isHigh ? <ShieldAlert className="h-4 w-4 text-red-500" /> : <AlertTriangle className="h-4 w-4 text-amber-500" />}
                    </div>
                    <div className="flex flex-col">
                        <div className={cn(
                            "text-[10px] font-black uppercase tracking-[0.2em]",
                            isHigh ? "text-red-500" : "text-amber-600"
                        )}>
                            {gap.severity} Severity
                        </div>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{gap.domain}</span>
                    </div>
                </div>
                <span className="text-[9px] font-black font-mono text-slate-400/30 uppercase tracking-tighter">#GAP-{gapNumber}</span>
            </div>

            <div className="relative z-10">
                <h3 className="text-lg font-black text-foreground mb-3 group-hover:text-amber-600 transition-colors tracking-tight leading-tight uppercase">
                    {gap.title}
                </h3>
                <p className="text-xs text-muted-foreground/80 font-bold leading-relaxed uppercase tracking-tight">
                    {gap.impact}
                </p>
            </div>

            <div className="mt-6 pt-6 border-t border-border/50 flex justify-between items-center relative z-10">
                <div className="flex gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">CKG Cross-Reference Active</span>
                </div>
                <ArrowRight className="h-4 w-4 text-amber-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </div>
        </div>
    );
}
