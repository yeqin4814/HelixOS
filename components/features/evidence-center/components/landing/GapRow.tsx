"use client"

import React from 'react';
import { cn } from "@/lib/utils";

interface GapRowProps {
    title: string;
    stakeholder: string;
    priority: string;
}

export function GapRow({ title, stakeholder, priority }: GapRowProps) {
    return (
        <div className="flex items-center justify-between p-5 glass-quartz border border-border/30 rounded-2xl group hover:border-primary/30 transition-all shadow-sm hover:shadow-md">
            <div className="flex items-center gap-4">
                <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    priority === 'High' ? 'bg-red-500' : 'bg-amber-500'
                )} />
                <span className="text-[11px] font-black text-foreground uppercase tracking-tight line-clamp-1">{title}</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="px-3 py-1 rounded-lg bg-background/50 border border-border/30 text-[9px] font-black text-muted-foreground/80 uppercase tracking-widest group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20 transition-all">
                    {stakeholder}
                </div>
            </div>
        </div>
    );
}
