"use client"

import React, { useState } from 'react';
import { Zap, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function IntelligenceConsole() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className={cn(
            "border-t border-border/30 bg-background/60 backdrop-blur-xl transition-all duration-300 ease-in-out z-30",
            isOpen ? "h-64" : "h-10"
        )}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="h-10 flex items-center px-6 justify-between cursor-pointer hover:bg-muted/30 group border-b border-border/10"
            >
                <div className="flex items-center gap-3">
                    <Zap className="w-3.5 h-3.5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Literature Intelligence</span>
                </div>
                <div className="flex items-center gap-4">
                    {!isOpen && (
                        <div className="flex items-center gap-3">
                            <span className="text-[9px] text-muted-foreground/60 italic font-medium">"IEP Objective 2.1 aligns with 4 studies"</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                        </div>
                    )}
                    <ChevronDown className={cn("w-4 h-4 text-muted-foreground/40 group-hover:text-foreground transition-transform", isOpen && "rotate-180")} />
                </div>
            </div>

            {isOpen && (
                <div className="p-6 space-y-4 overflow-y-auto h-[216px] no-scrollbar">
                    <div className="space-y-4">
                        <AgenticLogItem 
                            type="strategy" 
                            message="Daratumumab portfolio aligns 85% with the current Integrated Evidence Plan." 
                        />
                        <AgenticLogItem 
                            type="alert" 
                            message="Critical Gap identified: Long-term safety data for UK Payer is missing in current studies." 
                        />
                        <AgenticLogItem 
                            type="insight" 
                            message="Nexus suggests initiating an exploratory study for Daratumumab subgroups to address Regulatory feedback." 
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

function AgenticLogItem({ type, message }: { type: 'strategy' | 'alert' | 'insight', message: string }) {
    const styles = {
        strategy: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
        alert: "text-rose-500 bg-rose-500/10 border-rose-500/20",
        insight: "text-primary bg-primary/10 border-primary/20"
    };

    return (
        <div className="flex items-start gap-3 p-3 bg-muted/20 rounded-lg border border-border/30">
            <div className={cn("px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-tighter mt-0.5 border", styles[type])}>
                {type}
            </div>
            <p className="text-[11px] text-foreground/80 leading-relaxed font-medium">{message}</p>
        </div>
    );
}
