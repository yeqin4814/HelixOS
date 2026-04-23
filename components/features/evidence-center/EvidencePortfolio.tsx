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
    Lock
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
        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                    Active Research Portfolio
                </h3>
                <div className="flex gap-4">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Exploratory</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Regulatory</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {studies.map((study, idx) => (
                    <motion.div 
                        key={study.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className={cn(
                            "group relative overflow-hidden rounded-[2.5rem] border p-8 transition-all hover:shadow-2xl hover:shadow-primary/5",
                            study.type === 'regulatory' ? "bg-card border-primary/20 shadow-premium" : "bg-card/50 border-border"
                        )}
                    >
                        {study.status === 'locked' && (
                            <div className="absolute top-8 right-8">
                                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 gap-1.5 py-1 px-3">
                                    <Lock className="w-3 h-3" />
                                    Protocol Locked
                                </Badge>
                            </div>
                        )}

                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className={cn(
                                    "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-110",
                                    study.type === 'regulatory' 
                                        ? "bg-primary/10 border-primary/20 text-primary" 
                                        : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                )}>
                                    {study.type === 'regulatory' ? <ShieldCheck className="w-7 h-7" /> : <FlaskConical className="w-7 h-7" />}
                                </div>
                                <div className="space-y-1 pr-24">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground/40">{study.id}</span>
                                        <span className={cn(
                                            "text-[10px] font-black tracking-widest uppercase",
                                            study.type === 'regulatory' ? "text-primary" : "text-emerald-500"
                                        )}>{study.type}</span>
                                    </div>
                                    <h4 className="text-lg font-black text-foreground tracking-tight group-hover:text-primary transition-colors">
                                        {study.title}
                                    </h4>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/40">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                                        <User className="w-3 h-3" />
                                        Owner
                                    </div>
                                    <p className="text-xs font-bold text-foreground">{study.owner}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                                        <Clock className="w-3 h-3" />
                                        Last Updated
                                    </div>
                                    <p className="text-xs font-bold text-foreground">{study.updatedAt}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                                        <Activity className="w-3 h-3" />
                                        Status
                                    </div>
                                    <p className={cn(
                                        "text-xs font-bold capitalize",
                                        study.status === 'active' ? "text-emerald-500" : 
                                        study.status === 'locked' ? "text-primary" : "text-muted-foreground"
                                    )}>{study.status}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                                    <span className="text-muted-foreground">Study Progress</span>
                                    <span className="text-foreground">{study.progress}%</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${study.progress}%` }}
                                        className={cn(
                                            "h-full rounded-full",
                                            study.type === 'regulatory' ? "bg-primary" : "bg-emerald-500"
                                        )} 
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                                <div className="flex gap-4">
                                    {study.metrics?.n && (
                                        <div className="flex items-center gap-1.5">
                                            <BarChart3 className="w-3 h-3 text-muted-foreground" />
                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                N = {study.metrics.n.toLocaleString()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    onClick={() => onSelect?.(study.type)}
                                    className="h-9 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 hover:bg-primary/5 hover:text-primary transition-all"
                                >
                                    Resume Session
                                    <ArrowRight className="w-3 h-3" />
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
