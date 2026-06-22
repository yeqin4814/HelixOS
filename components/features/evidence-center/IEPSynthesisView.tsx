"use client"

import React, { useState } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { 
    ArrowLeft, 
    Download, 
    Share2, 
    Target, 
    ShieldCheck, 
    Activity, 
    Users, 
    Stethoscope, 
    Scale, 
    ChevronRight,
    BrainCircuit,
    Library,
    X,
    CheckCircle2,
    Clock,
    Zap,
    ChevronDown,
    FileText
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";
import { Badge } from "@/components/atomic/badge";
import { useIEPSynthesis } from "./hooks/use-iep-synthesis";
import { StakeholderIcon } from "./components/StakeholderIcon";

export function IEPSynthesisView({ onBack, strategy: initialStrategy = MOCK_STRATEGY, therapeuticArea, product }: { onBack: () => void, strategy?: typeof MOCK_STRATEGY, therapeuticArea?: string, product?: string }) {
    const {
        activePillar,
        setActivePillar,
        strategy
    } = useIEPSynthesis(initialStrategy, { therapeuticArea, product });

    return (
        <div className="flex h-full bg-background dark:bg-[#0B0E14] rounded-lg overflow-hidden border border-border shadow-xl">
            {/* Left Sidebar: Navigation (Filebase Style) */}
            <aside className="w-64 border-r border-border/50 flex flex-col bg-muted/20">
                <div className="p-6 border-b border-border/50 flex items-center gap-4">
                    <Button 
                        onClick={onBack}
                        variant="ghost" 
                        size="icon"
                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Synthesis</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-8">
                    <div className="space-y-1">
                        <h3 className="px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">Strategic Pillars</h3>
                        {strategy?.pillars?.map((pillar) => (
                            <button
                                key={pillar.id}
                                onClick={() => setActivePillar(pillar.id)}
                                className={cn(
                                    "w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all",
                                    activePillar === pillar.id 
                                        ? "bg-primary/10 text-primary shadow-sm border border-primary/20" 
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                )}
                            >
                                {pillar.name}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-4 pt-8 border-t border-border/50">
                        <h3 className="px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">Quick Links</h3>
                        <button className="w-full text-left px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-2 group">
                            <Download className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
                            Export Strategy PDF
                        </button>
                        <button className="w-full text-left px-3 py-1.5 text-[11px] text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 flex items-center gap-2 group">
                            <Share2 className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
                            Share with Stakeholders
                        </button>
                    </div>
                </div>

                <div className="p-6 bg-background/50 border-t border-border/50">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                            <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-[10px] font-bold text-foreground uppercase">Strategy Aligned</p>
                            <p className="text-[9px] text-muted-foreground font-medium">Verified 2m ago</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 bg-background">
                <div className="flex-1 overflow-y-auto no-scrollbar">
                    <div className="max-w-4xl mx-auto px-12 py-16 space-y-12">
                        {/* Header Section */}
                        <header className="space-y-6">
                            <div className="flex items-center gap-3">
                                <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest border-primary/20 text-primary bg-primary/5">
                                    {strategy.version}
                                </Badge>
                                <span className="text-border">/</span>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{strategy.therapeuticArea} Division</span>
                            </div>
                            <h1 className="text-4xl font-black text-foreground uppercase tracking-tight leading-none">
                                IEP Synthesis: {strategy.product}
                            </h1>
                            <p className="text-lg text-muted-foreground font-medium leading-relaxed max-w-2xl">
                                Detailed analysis of evidence gaps and agent-proposed research tasks aligned with current market access requirements.
                            </p>
                        </header>

                        {/* Metrics Bar (Subtle) */}
                        {(() => {
                            const currentPillarData = strategy?.pillars?.find(p => p.id === activePillar);
                            const currentCoverage = currentPillarData?.coverage || 0;
                            
                            return (
                                <div className="flex items-center gap-12 py-8 border-y border-border/50">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Scope Covered</p>
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl font-black text-foreground">{currentCoverage}%</span>
                                            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-primary transition-all duration-500 ease-out" 
                                                    style={{ width: `${currentCoverage}%` }} 
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-8 w-px bg-border/50" />
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Gaps</p>
                                        <p className="text-2xl font-black text-foreground">{currentPillarData?.gaps?.length || 0}</p>
                                    </div>
                                    <div className="h-8 w-px bg-border/50" />
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Primary Focus</p>
                                        <p className="text-2xl font-black text-foreground">{currentPillarData?.name.split(' ')[0]}</p>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Pillars Rendering (Single Column, Clean) */}
                        <div className="space-y-16">
                            {strategy?.pillars?.filter(p => p.id === activePillar).map((pillar) => (
                                <div key={pillar.id} className="space-y-10">
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">{pillar.name}</h2>
                                        <p className="text-muted-foreground font-medium leading-relaxed">{pillar.description}</p>
                                    </div>

                                    <div className="space-y-8">
                                        {pillar?.gaps?.map((gap: any) => (
                                            <div key={gap.id} className="group space-y-6">
                                                <div className="flex items-start justify-between border-t border-slate-100 dark:border-white/10 pt-8">
                                                    <div className="space-y-3 max-w-2xl">
                                                        <div className="flex items-center gap-3">
                                                            <div className={cn(
                                                                "w-1.5 h-1.5 rounded-full",
                                                                gap.severity === 'High' ? "bg-rose-500" : "bg-amber-500"
                                                            )} />
                                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{gap.category}</span>
                                                        </div>
                                                        <h3 className="text-xl font-black text-foreground group-hover:text-primary transition-colors uppercase tracking-tight">{gap.title}</h3>
                                                        <p className="text-sm text-muted-foreground font-medium leading-relaxed">{gap.description}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        {gap?.stakeholderFocus?.map((s: string) => (
                                                            <StakeholderIcon key={s} type={s} />
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Gap Details (Nested List) */}
                                                <div className="pl-6 space-y-6">
                                                    <div className="space-y-3">
                                                        <p className="text-[9px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-[0.2em] flex items-center gap-2">
                                                            <Target className="w-3 h-3" /> Core Research Questions
                                                        </p>
                                                        <ul className="space-y-3">
                                                            {gap?.questions?.map((q: any) => (
                                                                <li key={q.id} className="flex items-start gap-3 group/item">
                                                                    <div className="mt-1.5 w-1 h-1 rounded-full bg-muted-foreground/30" />
                                                                    <p className="text-[13px] text-muted-foreground font-medium group-hover/item:text-foreground transition-colors">
                                                                        {q.text}
                                                                    </p>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>

                                                    <div className="space-y-3">
                                                        <p className="text-[9px] font-bold text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                                                            <Zap className="w-3 h-3" /> Proposed Tasks
                                                        </p>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            {gap?.proposals?.map((p: any) => (
                                                                <button 
                                                                    key={p.id}
                                                                    className="text-left p-4 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/10 hover:border-primary/20 hover:bg-white dark:hover:bg-white/[0.06] hover:shadow-md transition-all"
                                                                >
                                                                    <div className="flex items-center justify-between mb-2">
                                                                        <span className="text-[8px] font-bold text-primary uppercase">{p.type}</span>
                                                                        <span className="text-[8px] font-bold text-muted-foreground uppercase">{p.effort}</span>
                                                                    </div>
                                                                    <h4 className="text-xs font-bold text-foreground mb-1">{p.title}</h4>
                                                                    <p className="text-[11px] text-muted-foreground line-clamp-2">{p.description}</p>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

