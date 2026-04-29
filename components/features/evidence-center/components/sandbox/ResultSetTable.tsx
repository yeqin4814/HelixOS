"use client"

import React from 'react';
import { Activity, AlertCircle, Database } from "lucide-react";
import { Button } from "@/components/atomic/button";

interface ResultSetTableProps {
    queryError: any;
}

export function ResultSetTable({ queryError }: ResultSetTableProps) {
    return (
        <div className="flex-1 rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-md shadow-premium p-8 overflow-hidden flex flex-col group">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center border border-success/20">
                        <Activity className="h-5 w-5 text-success" />
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-foreground uppercase tracking-tight">Active Result Set</h4>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">Hydrated from synthetic ledger</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="rounded-xl font-black text-[10px] uppercase tracking-widest h-9 px-4">Visualize</Button>
                    <Button size="sm" className="rounded-xl font-black text-[10px] uppercase tracking-widest bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 h-9 px-4">Advanced Profile</Button>
                </div>
            </div>
            
            <div className="flex-1 rounded-2xl border border-border overflow-hidden bg-slate-50/30 dark:bg-slate-900/30 flex flex-col">
                <div className="grid grid-cols-4 border-b border-border bg-white/50 dark:bg-black/20 backdrop-blur-md">
                    {['cohort_id', 'population', 'hazards', 'p_value'].map(h => (
                        <div key={h} className="px-6 py-3.5 text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] border-r border-border last:border-0">{h}</div>
                    ))}
                </div>
                <div className="flex-1 flex items-center justify-center p-12">
                    {queryError ? (
                        <div className="text-center space-y-4 max-w-sm">
                            <div className="h-16 w-16 rounded-[1.5rem] bg-destructive/10 flex items-center justify-center mx-auto border border-destructive/20">
                                <AlertCircle className="h-8 w-8 text-destructive animate-pulse" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-[11px] font-black text-destructive uppercase tracking-widest">Logic Execution Error</p>
                                <p className="text-[10px] font-mono text-muted-foreground leading-relaxed bg-destructive/5 p-4 rounded-xl border border-destructive/10">
                                    {queryError.message || "Unknown engine fault detected during hydration."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center space-y-4 opacity-40">
                            <div className="h-16 w-16 rounded-[1.5rem] bg-slate-200 dark:bg-white/5 flex items-center justify-center mx-auto border border-border">
                                <Database className="h-8 w-8 text-muted-foreground animate-pulse" />
                            </div>
                            <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">Terminal Idle • Awaiting Execution</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
