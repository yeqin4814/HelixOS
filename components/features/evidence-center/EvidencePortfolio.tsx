"use client"

import React from 'react';
import { 
    FlaskConical, 
    ShieldCheck, 
    ArrowRight, 
    Clock, 
    User, 
    BarChart3,
    Activity,
    Lock,
    Zap,
    Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/atomic/badge";
import { Button } from "@/components/atomic/button";
import { motion } from "framer-motion";

interface StudyCardProps {
    id: string;
    title: string;
    type: 'exploratory' | 'regulatory';
    status: 'draft' | 'active' | 'locked' | 'completed';
    owner: string;
    updatedAt: string;
    progress: number;
    metrics?: {
        n?: number;
        pVal?: number;
    };
}

export function EvidencePortfolio({ onSelect }: { onSelect?: (track: 'exploratory' | 'regulatory') => void }) {
    const studies: StudyCardProps[] = [
        {
            id: 'EXP-042',
            title: 'Daratumumab vs. Soc in R/R Multiple Myeloma',
            type: 'exploratory',
            status: 'active',
            owner: 'Dr. Sarah Chen',
            updatedAt: '2h ago',
            progress: 65,
            metrics: { n: 1250, pVal: 0.04 }
        },
        {
            id: 'REG-001',
            title: 'Nivolumab Effectiveness in NSCLC (FDA Submission)',
            type: 'regulatory',
            status: 'locked',
            owner: 'Regulatory Lead',
            updatedAt: '1d ago',
            progress: 88,
            metrics: { n: 5400, pVal: 0.001 }
        },
        {
            id: 'EXP-045',
            title: 'CAR-T Signal Detection in Lymphoma',
            type: 'exploratory',
            status: 'draft',
            owner: 'In-Silico Team',
            updatedAt: '1h ago',
            progress: 15
        }
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-primary/60" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-900">
                        Active Research Portfolio
                    </h3>
                </div>
                <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Exploratory</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.4)]" />
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Regulatory</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 px-2">
                {studies.map((study, idx) => (
                    <motion.div 
                        key={study.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className={cn(
                            "group relative overflow-hidden rounded-[2.5rem] border p-10 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1",
                            study.type === 'regulatory' 
                                ? "bg-white dark:bg-slate-950 border-primary/20 shadow-premium" 
                                : "bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border-border shadow-premium-subtle"
                        )}
                    >
                        <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.06] transition-all duration-700 pointer-events-none">
                            {study.type === 'regulatory' ? <ShieldCheck className="w-40 h-40 rotate-12" /> : <FlaskConical className="w-40 h-40 -rotate-12" />}
                        </div>

                        {study.status === 'locked' && (
                            <div className="absolute top-10 right-10 z-10">
                                <div className="flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 rounded-full py-1.5 px-4 shadow-sm">
                                    <Lock className="w-3 h-3" />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Protocol Locked</span>
                                </div>
                            </div>
                        )}

                        <div className="space-y-10 relative z-10">
                            <div className="flex items-start gap-6">
                                <div className={cn(
                                    "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-500 shadow-inner group-hover:scale-105 group-hover:rotate-3",
                                    study.type === 'regulatory' 
                                        ? "bg-primary/10 border-primary/20 text-primary" 
                                        : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                )}>
                                    {study.type === 'regulatory' ? <ShieldCheck className="w-8 h-8" /> : <FlaskConical className="w-8 h-8" />}
                                </div>
                                <div className="space-y-2 pr-24">
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-400">{study.id}</span>
                                        <div className="w-1 h-1 rounded-full bg-slate-300" />
                                        <span className={cn(
                                            "text-[10px] font-black tracking-[0.2em] uppercase",
                                            study.type === 'regulatory' ? "text-primary" : "text-emerald-500"
                                        )}>{study.type}</span>
                                    </div>
                                    <h4 className="text-xl font-black text-foreground tracking-tighter uppercase group-hover:text-primary transition-colors leading-tight">
                                        {study.title}
                                    </h4>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-border/40">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                        <User className="w-3 h-3 opacity-60" />
                                        PI / Lead
                                    </div>
                                    <p className="text-xs font-black text-foreground uppercase tracking-tight">{study.owner}</p>
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                        <Clock className="w-3 h-3 opacity-60" />
                                        Activity
                                    </div>
                                    <p className="text-xs font-black text-foreground uppercase tracking-tight">{study.updatedAt}</p>
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                        <Activity className="w-3 h-3 opacity-60" />
                                        Status
                                    </div>
                                    <p className={cn(
                                        "text-xs font-black uppercase tracking-tight",
                                        study.status === 'active' ? "text-emerald-500" : 
                                        study.status === 'locked' ? "text-primary" : "text-slate-400"
                                    )}>{study.status}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em]">
                                    <span className="text-slate-400">Execution Progress</span>
                                    <span className="text-foreground">{study.progress}%</span>
                                </div>
                                <div className="h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden shadow-inner">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${study.progress}%` }}
                                        className={cn(
                                            "h-full rounded-full transition-all duration-1000",
                                            study.type === 'regulatory' ? "bg-primary shadow-[0_0_12px_rgba(var(--primary),0.3)]" : "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                                        )} 
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4">
                                <div className="flex gap-6">
                                    {study.metrics?.n && (
                                        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-border">
                                            <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
                                            <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">
                                                N = {study.metrics.n.toLocaleString()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    onClick={() => onSelect?.(study.type)}
                                    className="h-12 px-8 rounded-2xl text-[10px] font-black uppercase tracking-widest gap-3 hover:bg-primary hover:text-white transition-all duration-300 shadow-sm border border-transparent hover:border-primary active:scale-95 group/btn"
                                >
                                    Resume Session
                                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
