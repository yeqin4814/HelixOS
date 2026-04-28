"use client"

import React, { useState } from 'react';
import { Zap, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function IntelligenceConsole() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className={cn(
            "border-t border-slate-200 bg-white transition-all duration-300 ease-in-out z-30",
            isOpen ? "h-64" : "h-10"
        )}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="h-10 flex items-center px-6 justify-between cursor-pointer hover:bg-slate-50 group border-b border-slate-50"
            >
                <div className="flex items-center gap-3">
                    <Zap className="w-3.5 h-3.5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Literature Intelligence</span>
                </div>
                <div className="flex items-center gap-4">
                    {!isOpen && (
                        <div className="flex items-center gap-3">
                            <span className="text-[9px] text-slate-400 italic">"IEP Objective 2.1 aligns with 4 studies"</span>
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        </div>
                    )}
                    <ChevronDown className={cn("w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-transform", isOpen && "rotate-180")} />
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
        strategy: "text-emerald-600 bg-emerald-50",
        alert: "text-rose-600 bg-rose-50",
        insight: "text-primary bg-primary/5"
    };

    return (
        <div className="flex items-start gap-3 p-3 bg-slate-50/50 rounded-lg border border-slate-100">
            <div className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-tighter mt-0.5", styles[type])}>
                {type}
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">{message}</p>
        </div>
    );
}
