"use client"

import React, { useState } from 'react';
import {
    Layers,
    ShieldCheck,
    Target,
    CloudDownload,
    Plus,
    ChevronRight,
    Search,
    Filter,
    Users,
    Stethoscope,
    Scale,
    Library,
    ArrowRight,
    Sparkles,
    Zap
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { PageHeader } from "@/components/atomic/page-header";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { StakeholderType } from "@/lib/evidence-center/types";
import { IntegratedEvidencePlan, EvidencePillar, EvidenceGap } from '@/lib/evidence-center/iep-types';
import { IEPImportModal } from './IEPImportModal';
import { Badge } from "@/components/atomic/badge";
import { EvidencePortfolio } from './EvidencePortfolio';

interface EvidenceStrategyHubProps {
    stakeholderMode?: StakeholderType
    config?: any
    onSelectTrack?: (track: 'exploratory' | 'regulatory', context?: any) => void
    onStartStudy?: () => void
}

export function EvidenceStrategyHub({
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' },
    onSelectTrack,
    onStartStudy
}: EvidenceStrategyHubProps) {
    const [iep, setIep] = useState<IntegratedEvidencePlan | null>(null);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [activePillarId, setActivePillarId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'portfolio' | 'strategy'>('portfolio');

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-700 pb-20">
            {/* Action Toolbar Landing */}
            <div className="flex items-center justify-between pb-6 border-b border-border">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-premium-subtle">
                        {viewMode === 'portfolio' ? <Layers className="h-6 w-6 text-primary" /> : <Target className="h-6 w-6 text-primary" />}
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest">Evidence Center</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                {viewMode === 'portfolio' ? "Active Portfolio • Research Labs" : "Evidence Strategy • Priority Gaps"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex bg-muted/30 p-1.5 rounded-2xl border border-border">
                        <button 
                            onClick={() => setViewMode('portfolio')}
                            className={cn(
                                "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                viewMode === 'portfolio' ? "bg-white dark:bg-slate-900 shadow-sm border border-border text-primary" : "text-slate-400 hover:text-foreground"
                            )}
                        >
                            Portfolio
                        </button>
                        <button 
                            onClick={() => setViewMode('strategy')}
                            className={cn(
                                "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                viewMode === 'strategy' ? "bg-white dark:bg-slate-900 shadow-sm border border-border text-primary" : "text-slate-400 hover:text-foreground"
                            )}
                        >
                            Strategy
                        </button>
                    </div>
                    
                    <Button
                        variant="outline"
                        onClick={() => setIsImportModalOpen(true)}
                        className="rounded-xl h-12 px-6 border-border bg-white dark:bg-slate-950 text-[10px] font-black uppercase tracking-widest gap-2 active:scale-95 transition-all shadow-sm"
                    >
                        <CloudDownload className="w-4 h-4 text-primary" />
                        Sync IEP
                    </Button>
                    
                    <Button 
                        onClick={onStartStudy}
                        className="rounded-xl h-12 px-8 bg-primary text-white text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 gap-2 active:scale-95 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        New Study
                    </Button>
                </div>
            </div>

            {viewMode === 'portfolio' ? (
                <div className="space-y-8">
                    <EvidencePortfolio onSelect={onSelectTrack} />
                </div>
            ) : (
                !iep ? (
                    <div className="h-[500px] rounded-[3rem] border-2 border-dashed border-border/60 bg-white/40 backdrop-blur-sm flex flex-col items-center justify-center text-center p-12 group hover:border-primary/20 transition-all shadow-premium-subtle">
                        <div className="w-24 h-24 rounded-[2rem] bg-primary/5 flex items-center justify-center border border-primary/10 mb-8 group-hover:scale-110 transition-all duration-500 shadow-inner">
                            <Library className="w-10 h-10 text-primary/30" />
                        </div>
                        <h3 className="text-2xl font-black text-foreground mb-3 uppercase tracking-tighter">No Active Strategy Map</h3>
                        <p className="text-sm text-muted-foreground font-bold max-w-md mb-10 uppercase tracking-tight opacity-60">
                            Pull in an Integrated Evidence Plan (IEP) or create a manual strategy to begin your research journey.
                        </p>
                        <Button
                            onClick={() => setIsImportModalOpen(true)}
                            className="rounded-2xl h-14 px-12 bg-primary text-white text-[11px] font-black uppercase tracking-widest shadow-2xl shadow-primary/30 active:scale-95 transition-all"
                        >
                            <Sparkles className="w-4 h-4 mr-3" />
                            Sync Integrated Evidence Plan
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* Strategy Gaps UI */}
                        <div className="lg:col-span-4 space-y-8">
                            <div className="p-8 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border shadow-premium space-y-8">
                                <div className="flex items-center gap-3 px-2">
                                    <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                        <Layers className="h-4 w-4 text-primary" />
                                    </div>
                                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">Evidence Pillars</h3>
                                </div>
                                
                                <div className="space-y-3">
                                    {iep.pillars.map(pillar => (
                                        <button
                                            key={pillar.id}
                                            onClick={() => setActivePillarId(pillar.id)}
                                            className={cn(
                                                "w-full flex flex-col items-start p-5 rounded-2xl border transition-all text-left group",
                                                activePillarId === pillar.id
                                                    ? "bg-white dark:bg-slate-900 border-primary/20 shadow-md"
                                                    : "bg-transparent border-transparent hover:bg-white/50"
                                            )}
                                        >
                                            <div className="flex items-center justify-between w-full mb-2">
                                                <span className={cn(
                                                    "text-[10px] font-black uppercase tracking-widest transition-colors",
                                                    activePillarId === pillar.id ? "text-primary" : "text-slate-500"
                                                )}>{pillar.name}</span>
                                                <ChevronRight className={cn(
                                                    "w-4 h-4 transition-all",
                                                    activePillarId === pillar.id ? "text-primary opacity-100" : "text-slate-400 opacity-0 group-hover:opacity-100"
                                                )} />
                                            </div>
                                            <p className="text-[10px] text-muted-foreground/80 font-bold leading-relaxed uppercase tracking-tight line-clamp-1">
                                                {pillar.description}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-8 space-y-8">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activePillarId || 'all'}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="space-y-8"
                                >
                                    {iep.pillars
                                        .filter(p => !activePillarId || p.id === activePillarId)
                                        .map(pillar => (
                                            <div key={pillar.id} className="space-y-6">
                                                <div className="flex items-center justify-between px-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                                                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-900">{pillar.name} Gaps</h4>
                                                    </div>
                                                    <Badge className="bg-primary/10 text-primary border-none text-[9px] font-black uppercase tracking-widest px-3">{pillar.gaps.length} Gaps Found</Badge>
                                                </div>
                                                <div className="grid grid-cols-1 gap-6">
                                                    {pillar.gaps.map(gap => (
                                                        <StrategicGapCard key={gap.id} gap={gap} onInitiate={onStartStudy} />
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                )
            )}

            <IEPImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={(iep) => {
                    setIep(iep);
                    setActivePillarId(iep.pillars[0]?.id || null);
                    setViewMode('strategy');
                }}
            />
        </div>
    );
}

function StrategicGapCard({ gap, onInitiate }: { gap: EvidenceGap, onInitiate?: () => void }) {
    return (
        <div className="p-10 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border hover:border-primary/40 transition-all duration-500 group relative overflow-hidden shadow-premium-subtle hover:shadow-premium">
            <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.06] transition-all duration-700 pointer-events-none">
                <Target className="w-40 h-40 rotate-12 group-hover:rotate-0" />
            </div>

            <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                        <span className={cn(
                            "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border-none",
                            gap.severity === 'High' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                        )}>{gap.severity} Priority</span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{gap.category}</span>
                    </div>
                    <h3 className="text-2xl font-black text-foreground tracking-tighter uppercase group-hover:text-primary transition-colors leading-tight">{gap.title}</h3>
                    <p className="text-sm font-bold text-muted-foreground/80 leading-relaxed max-w-2xl uppercase tracking-tight">
                        {gap.description}
                    </p>
                </div>
            </div>

            <div className="space-y-6 mt-8 pt-8 border-t border-border/50 relative z-10">
                <div className="flex items-center gap-3">
                    <Sparkles className="h-4 w-4 text-primary/60" />
                    <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Research Questions</h5>
                </div>
                <div className="grid grid-cols-1 gap-4">
                    {gap.questions.map(q => (
                        <div key={q.id} className="flex items-start gap-6 p-6 rounded-3xl bg-white/40 dark:bg-slate-900/40 border border-border/50 hover:bg-white dark:hover:bg-slate-900 transition-all shadow-sm group/q">
                            <div className="w-10 h-10 rounded-xl bg-background border border-border/60 flex items-center justify-center shrink-0 shadow-inner">
                                <span className="text-[11px] font-black text-primary">{q.id}</span>
                            </div>
                            <div className="flex-1 space-y-4">
                                <p className="text-base font-bold text-slate-800 dark:text-slate-200 leading-tight uppercase tracking-tight">{q.text}</p>
                                <div className="flex items-center gap-6">
                                    <div className="flex gap-2">
                                        {q.stakeholders.map(s => (
                                            <div key={s} className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-border" title={s}>
                                                {s === 'HCP' && <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />}
                                                {s === 'Payer' && <Users className="w-3.5 h-3.5 text-blue-600" />}
                                                {s === 'Regulator' && <Scale className="w-3.5 h-3.5 text-indigo-600" />}
                                                {s === 'Guideline' && <Library className="w-3.5 h-3.5 text-amber-600" />}
                                                <span className="text-[9px] font-black uppercase tracking-tighter text-slate-500">{s}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="h-4 w-px bg-border" />
                                    <span className={cn(
                                        "text-[10px] font-black uppercase tracking-widest",
                                        q.status === 'Open' ? "text-amber-500" : "text-emerald-500"
                                    )}>{q.status}</span>
                                </div>
                            </div>
                            <Button 
                                size="sm" 
                                variant="ghost" 
                                onClick={onInitiate}
                                className="h-10 text-[10px] font-black uppercase tracking-widest gap-3 text-primary hover:bg-primary/5 rounded-xl group/btn px-6 border border-transparent hover:border-primary/10"
                            >
                                Start Study <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
