"use client"

import React from 'react';
import { ShieldCheck, CheckCircle2, RefreshCw, Lock } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";

interface RegistryStatusProps {
    isProtocolLocked: boolean;
    onLockProtocol?: () => void;
}

export function RegistryStatus({ isProtocolLocked, onLockProtocol }: RegistryStatusProps) {
    return (
        <div className="rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-md shadow-premium p-8 space-y-6 relative overflow-hidden flex-1">
            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-primary/20" />
            <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                    <ShieldCheck className="h-5 w-5 text-emerald-500" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Registry Status</h3>
            </div>
            
            <div className="space-y-5">
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div>
                        <h4 className="text-[11px] font-black text-foreground uppercase tracking-tight">EASL Protocol Sync</h4>
                        <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">Demographics Verified</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <RefreshCw className="h-4 w-4 text-primary animate-spin-slow" />
                    </div>
                    <div>
                        <h4 className="text-[11px] font-black text-foreground uppercase tracking-tight">Cloud Ledger</h4>
                        <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">Last Sync: 2m ago</p>
                    </div>
                </div>
            </div>

            <Button 
                onClick={onLockProtocol}
                disabled={isProtocolLocked}
                className={cn(
                    "w-full rounded-2xl py-6 h-auto text-[10px] font-black uppercase tracking-widest gap-3 mt-auto transition-all",
                    isProtocolLocked ? "bg-emerald-600 text-white" : "bg-primary text-white shadow-xl shadow-primary/20"
                )}
            >
                <Lock className="h-4 w-4" />
                {isProtocolLocked ? "Registry Locked" : "Lock Research Ledger"}
            </Button>
        </div>
    );
}
