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
    ArrowRight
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
import { DesignWizard } from './DesignWizard';

interface EvidenceStrategyHubProps {
    stakeholderMode?: StakeholderType
    config?: any
    onSelectTrack?: (track: 'exploratory' | 'regulatory') => void
}

export function EvidenceStrategyHub({
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' },
    onSelectTrack
}: EvidenceStrategyHubProps) {
    const [iep, setIep] = useState<IntegratedEvidencePlan | null>(null);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isDesignWizardOpen, setIsDesignWizardOpen] = useState(false);
    const [activePillarId, setActivePillarId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'portfolio' | 'strategy'>('portfolio');

    const handleInitiateStudy = (track: 'exploratory' | 'regulatory') => {
        console.log(`🚀 Initiating ${track} study...`);
        setIsDesignWizardOpen(false);
        if (onSelectTrack) onSelectTrack(track);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <div className="flex items-center justify-between">
                <PageHeader
                    title={viewMode === 'portfolio' ? "Research Portfolio" : "Evidence Strategy"}
                    description={viewMode === 'portfolio' 
                        ? "Manage and track your exploratory discovery labs and regulatory evidence studies."
                        : (iep ? `Strategic evidence map for ${iep.product} derived from the Integrated Evidence Plan.` : "Strategic evidence map and priority gap analysis.")
                    }
                    badge={iep ? `${iep.product} ${iep.version}` : config.objectiveTitle}
                    badgeVariant={viewMode === 'portfolio' ? "violet" : "amber"}
                    icon={viewMode === 'portfolio' ? Layers : Target}
                    size="compact"
                    className="pb-0 flex-1"
                />

                <div className="flex gap-3">
                    <div className="flex bg-muted/40 p-1 rounded-xl mr-4 border border-border/40">
                        <Button 
                            variant={viewMode === 'portfolio' ? 'secondary' : 'ghost'} 
                            size="sm" 
                            onClick={() => setViewMode('portfolio')}
                            className="rounded-lg h-9 text-[9px] font-black uppercase tracking-wider"
                        >
                            My Portfolio
                        </Button>
                        <Button 
                            variant={viewMode === 'strategy' ? 'secondary' : 'ghost'} 
                            size="sm" 
                            onClick={() => setViewMode('strategy')}
                            className="rounded-lg h-9 text-[9px] font-black uppercase tracking-wider"
                        >
                            Strategy Map
                        </Button>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => setIsImportModalOpen(true)}
                        className="rounded-xl h-11 px-6 border-border/60 bg-background/50 hover:bg-muted/50 text-[10px] font-black uppercase tracking-widest gap-2"
                    >
                        <CloudDownload className="w-4 h-4 text-primary" />
                        Sync IEP
                    </Button>
                    <Button 
                        onClick={() => setIsDesignWizardOpen(true)}
                        className="rounded-xl h-11 px-8 bg-primary text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        New Study
                    </Button>
                </div>
            </div>

            {viewMode === 'portfolio' ? (
                <EvidencePortfolio />
            ) : (
                !iep ? (
                    <div className="h-[500px] rounded-[2.5rem] border border-dashed border-border/60 bg-muted/5 flex flex-col items-center justify-center text-center p-12 group hover:border-primary/20 transition-all">
                        <div className="w-20 h-20 rounded-3xl bg-primary/5 flex items-center justify-center border border-primary/10 mb-6 group-hover:scale-110 transition-transform">
                            <Library className="w-10 h-10 text-primary/40" />
                        </div>
                        <h3 className="text-xl font-black text-foreground mb-2">No Active Evidence Strategy</h3>
                        <p className="text-sm text-muted-foreground/60 max-w-md mb-8">
                            Pull in an Integrated Evidence Plan (IEP) from ZS Evidence Pro or create a manual strategy to begin your research journey.
                        </p>
                        <Button
                            onClick={() => setIsImportModalOpen(true)}
                            className="rounded-xl h-12 px-10 bg-primary text-white text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/30"
                        >
                            Sync Integrated Evidence Plan
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Strategy Gaps UI */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="p-6 rounded-[2rem] bg-card border border-border shadow-premium-subtle space-y-4">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 px-2">Evidence Pillars</h3>
                                <div className="space-y-2">
                                    {iep.pillars.map(pillar => (
                                        <button
                                            key={pillar.id}
                                            onClick={() => setActivePillarId(pillar.id)}
                                            className={cn(
                                                "w-full flex flex-col items-start p-4 rounded-2xl border transition-all text-left group",
                                                activePillarId === pillar.id
                                                    ? "bg-primary/5 border-primary/20"
                                                    : "bg-transparent border-transparent hover:bg-muted/50"
                                            )}
                                        >
                                            <div className="flex items-center justify-between w-full mb-1">
                                                <span className={cn(
                                                    "text-xs font-black uppercase tracking-widest transition-colors",
                                                    activePillarId === pillar.id ? "text-primary" : "text-muted-foreground"
                                                )}>{pillar.name}</span>
                                                <ChevronRight className={cn(
                                                    "w-4 h-4 transition-all",
                                                    activePillarId === pillar.id ? "text-primary opacity-100" : "text-muted-foreground/20 opacity-0 group-hover:opacity-100"
                                                )} />
                                            </div>
                                            <p className="text-[10px] text-muted-foreground/60 font-medium leading-relaxed line-clamp-1">
                                                {pillar.description}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-8 space-y-6">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activePillarId || 'all'}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="space-y-6"
                                >
                                    {iep.pillars
                                        .filter(p => !activePillarId || p.id === activePillarId)
                                        .map(pillar => (
                                            <div key={pillar.id} className="space-y-4">
                                                <div className="flex items-center justify-between px-4">
                                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{pillar.name} Gaps</h4>
                                                    <Badge variant="outline" className="text-[9px] font-black border-primary/20 text-primary">{pillar.gaps.length} Gaps Found</Badge>
                                                </div>
                                                <div className="grid grid-cols-1 gap-4">
                                                    {pillar.gaps.map(gap => (
                                                        <StrategicGapCard key={gap.id} gap={gap} onInitiate={() => setIsDesignWizardOpen(true)} />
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

            <DesignWizard 
                isOpen={isDesignWizardOpen} 
                onClose={() => setIsDesignWizardOpen(false)} 
                onSelectTrack={handleInitiateStudy}
            />
        </div>
    );
}

function StrategicGapCard({ gap, onInitiate }: { gap: EvidenceGap, onInitiate: () => void }) {
    return (
        <div className="p-6 rounded-[2rem] bg-card border border-border hover:border-primary/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-all">
                <Target className="w-32 h-32 rotate-12" />
            </div>

            <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <span className={cn(
                            "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-[0.15em] border",
                            gap.severity === 'High' ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                        )}>{gap.severity} Priority</span>
                        <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest">{gap.category}</span>
                    </div>
                    <h3 className="text-lg font-black text-foreground tracking-tight group-hover:text-primary transition-colors">{gap.title}</h3>
                    <p className="text-xs text-muted-foreground/60 leading-relaxed max-w-xl font-medium">
                        {gap.description}
                    </p>
                </div>
            </div>

            <div className="space-y-3 mt-6 pt-6 border-t border-border dark:border-white/5">
                <h5 className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60">Open Research Questions</h5>
                <div className="grid grid-cols-1 gap-3">
                    {gap.questions.map(q => (
                        <div key={q.id} className="flex items-start gap-4 p-4 rounded-2xl bg-muted/20 border border-border/40 hover:bg-muted/40 transition-all">
                            <div className="w-8 h-8 rounded-lg bg-background border border-border/40 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="text-[10px] font-black text-primary">{q.id}</span>
                            </div>
                            <div className="flex-1 space-y-3">
                                <p className="text-[13px] font-bold text-slate-700 dark:text-slate-200 leading-tight">{q.text}</p>
                                <div className="flex items-center gap-4">
                                    <div className="flex gap-1.5">
                                        {q.stakeholders.map(s => (
                                            <div key={s} className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 border border-border dark:border-white/5" title={s}>
                                                {s === 'HCP' && <Stethoscope className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                                                {s === 'Payer' && <Users className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                                                {s === 'Regulator' && <Scale className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />}
                                                {s === 'Guideline' && <Library className="w-3 h-3 text-amber-600 dark:text-amber-400" />}
                                                <span className="text-[8px] font-black uppercase text-muted-foreground/80">{s}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="h-4 w-px bg-border dark:bg-white/5" />
                                    <span className={cn(
                                        "text-[9px] font-bold uppercase tracking-widest",
                                        q.status === 'Open' ? "text-amber-500" : "text-emerald-500"
                                    )}>{q.status}</span>
                                </div>
                            </div>
                            <Button 
                                size="sm" 
                                variant="ghost" 
                                onClick={onInitiate}
                                className="h-8 text-[9px] font-black uppercase tracking-widest gap-2 text-primary hover:bg-primary/5 rounded-lg group/btn"
                            >
                                Initiate Study <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
