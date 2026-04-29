"use client"

import React from 'react';
import { Code } from "lucide-react";

interface LogicTerminalProps {
    query: string;
    setQuery: (sql: string) => void;
}

export function LogicTerminal({ query, setQuery }: LogicTerminalProps) {
    return (
        <div className="rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-md shadow-premium overflow-hidden flex flex-col group focus-within:border-primary/30 transition-all">
            <div className="flex items-center justify-between px-8 py-5 border-b border-border bg-muted/20">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Code className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Logic Terminal</span>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Synthea v4.1</span>
                    </div>
                    <div className="h-4 w-px bg-border" />
                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Protocol-Locked Environment</span>
                </div>
            </div>
            <textarea 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 w-full p-8 bg-transparent font-mono text-[13px] leading-relaxed focus:outline-none resize-none selection:bg-primary/20 text-slate-800 dark:text-slate-200 min-h-[250px]"
                spellCheck={false}
            />
        </div>
    );
}
