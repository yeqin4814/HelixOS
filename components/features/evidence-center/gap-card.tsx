import React from 'react';
import { cn } from "@/lib/utils";
import { Gap } from '@/lib/evidence-center/use-evidence-gaps';

interface GapCardProps {
    gap: Gap;
    gapNumber: number;
    remediated: boolean;
}

export function GapCard({ gap, gapNumber, remediated, index }: GapCardProps & { index: number }) {
    return (
        <div className="p-5 rounded-xl border border-border bg-card hover:border-amber-400 transition-all cursor-pointer group shadow-sm" data-testid={`gap-card-${index}`}>
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <div className={cn("px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border",
                        gap.severity === "High" 
                            ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" 
                            : "bg-warning/10 text-amber-600 dark:text-amber-400 border-warning/20")}>
                        {gap.severity} Severity
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider">{gap.domain}</span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground/20">#GAP-{gapNumber.toString()}</span>
            </div>
            <h3 className="font-bold text-foreground mb-1 group-hover:text-amber-600 transition-colors tracking-tight">{gap.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
                {gap.impact}
            </p>
        </div>
    );
}
