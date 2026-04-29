"use client"

import React, { useState } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { 
    Plus, 
    ShieldCheck, 
    History,
    Search,
    Target
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { cn } from "@/lib/utils";
import { TA_OPTIONS, PRODUCT_OPTIONS } from "@/lib/data/evidence-strategy-mock";
import { useEvidencePortfolio } from "./hooks/use-evidence-portfolio";
import { IntelligenceConsole } from "./components/IntelligenceConsole";

// Sub-components
import { MinimalStudyRow } from "./components/landing/MinimalStudyRow";
import { GapRow } from "./components/landing/GapRow";

interface EvidenceHubLandingV3Props {
    onInitiateStudy: () => void;
    onResumeStudy: (studyId: string) => void;
    onOpenIEPSynthesis: () => void;
}

export function EvidenceHubLandingV3({ 
    onInitiateStudy, 
    onResumeStudy, 
    onOpenIEPSynthesis 
}: EvidenceHubLandingV3Props) {
    const {
        selectedTA,
        setSelectedTA,
        selectedProduct,
        setSelectedProduct,
        filteredStudies,
        currentStrategy
    } = useEvidencePortfolio();

    return (
        <div className="max-w-full h-full flex flex-col bg-transparent overflow-hidden relative">
            
            {/* Contextual Toolbar */}
            <header className="h-20 border-b border-border/30 bg-background/40 backdrop-blur-md flex items-center justify-between px-12 shrink-0 z-40 transition-all">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3 px-5 py-2.5 glass-quartz rounded-2xl border border-border/30 shadow-premium-subtle">
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">Focus Domain</span>
                            <div className="flex items-center gap-3">
                                <select 
                                    value={selectedTA}
                                    onChange={(e) => setSelectedTA(e.target.value)}
                                    className="bg-transparent text-xs font-black text-foreground focus:outline-none cursor-pointer hover:text-primary transition-colors uppercase tracking-widest"
                                >
                                    {TA_OPTIONS.map(ta => <option key={ta} value={ta}>{ta}</option>)}
                                </select>
                                <span className="text-slate-300">/</span>
                                <select 
                                    value={selectedProduct}
                                    onChange={(e) => setSelectedProduct(e.target.value)}
                                    className="bg-transparent text-xs font-black text-primary focus:outline-none cursor-pointer hover:opacity-80 transition-colors uppercase tracking-widest"
                                >
                                    {PRODUCT_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="h-8 w-px bg-border/60" />
                    
                    <div className="group relative flex items-center gap-3 px-6 py-2.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 cursor-help transition-all hover:bg-emerald-500/10">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em]">Strategy Aligned</span>
                        
                        <div className="absolute top-full left-0 mt-3 w-64 p-5 bg-card border border-border/30 rounded-[2rem] shadow-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-30 scale-95 group-hover:scale-100 origin-top-left">
                            <p className="text-[11px] text-muted-foreground leading-relaxed font-bold uppercase tracking-tight">
                                <span className="font-black text-emerald-600">Status: Optimal.</span> Current studies address 85% of critical IEP gaps for Oncology.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative mr-4">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                        <input 
                            type="text" 
                            placeholder="Search Portfolio..." 
                            className="h-12 w-64 pl-12 pr-6 rounded-xl bg-background/50 border border-border/30 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs font-bold transition-all"
                        />
                    </div>
                    <Button 
                        onClick={onInitiateStudy}
                        className="bg-primary text-white rounded-xl px-8 h-12 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        Initiate Study
                    </Button>
                </div>
            </header>

            {/* Main Split Layout */}
            <div className="flex-1 flex overflow-hidden">
                
                {/* Left: Active Portfolio */}
                <main className="flex-[8] overflow-y-auto p-12 no-scrollbar space-y-10">
                    <div className="flex items-center justify-between pb-6 border-b border-border">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-xl bg-muted/30 flex items-center justify-center border border-border/20">
                                <History className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <div>
                                <h2 className="text-sm font-black text-foreground uppercase tracking-[0.2em]">Active Portfolio</h2>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Managed Evidence Streams</p>
                            </div>
                        </div>
                        <Badge className="bg-muted/50 text-muted-foreground border-border/30 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
                            {filteredStudies.length} Studies
                        </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {filteredStudies.map((study) => (
                            <MinimalStudyRow 
                                key={study.id} 
                                study={study} 
                                onClick={() => onResumeStudy(study.id)}
                            />
                        ))}
                    </div>
                </main>

                {/* Right: Strategy Intelligence Sidebar */}
                <aside className="flex-[4] border-l border-border/30 bg-background/20 backdrop-blur-sm p-12 overflow-y-auto space-y-12 no-scrollbar">
                    
                    {/* IEP Synthesis Card */}
                    <div className="glass-quartz border border-border/30 rounded-[2.5rem] p-10 shadow-premium space-y-10 group">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-black text-foreground uppercase tracking-[0.2em]">IEP Synthesis</h3>
                            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-8">
                            <div className="relative w-28 h-28 group-hover:scale-105 transition-transform duration-500">
                                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                    <circle cx="18" cy="18" r="16" fill="none" className="stroke-muted/10" strokeWidth="4" />
                                    <circle cx="18" cy="18" r="16" fill="none" className="stroke-emerald-500" strokeWidth="4" strokeDasharray="68, 100" strokeLinecap="round" />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-2xl font-black text-foreground">68%</span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-black text-foreground uppercase tracking-widest">Alignment Score</p>
                                <p className="text-[10px] text-muted-foreground leading-relaxed font-bold uppercase tracking-tight opacity-80">
                                    Current studies address Objective 2.1 (Overall Survival) with high fidelity.
                                </p>
                            </div>
                        </div>
                        
                        <Button 
                            variant="outline" 
                            size="lg" 
                            className="w-full text-[10px] font-black uppercase tracking-widest px-12 h-14 rounded-2xl border-border/30 bg-background/20 hover:bg-muted/50 hover:border-primary/20 transition-all active:scale-95 shadow-sm"
                            onClick={onOpenIEPSynthesis}
                        >
                            View Full Synthesis
                        </Button>
                    </div>

                    {/* Evidence Gaps Feed */}
                    <div className="space-y-8">
                        <div className="flex items-center justify-between px-4">
                            <div className="flex items-center gap-3">
                                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                <h3 className="text-xs font-black text-foreground uppercase tracking-[0.2em]">Evidence Gaps</h3>
                            </div>
                            <Target className="w-4 h-4 text-primary opacity-40" />
                        </div>
                        
                        <div className="space-y-4">
                            {currentStrategy?.pillars?.flatMap(p => p.gaps || [])?.slice(0, 5).map((gap) => (
                                <GapRow 
                                    key={gap.id}
                                    title={gap.title || "Untitled Gap"} 
                                    stakeholder={gap.stakeholderFocus?.[0] || "General"} 
                                    priority={gap.severity || "Low"} 
                                />
                            ))}
                        </div>
                    </div>
                </aside>
            </div>

            {/* Bottom Intelligence Console */}
            <IntelligenceConsole />

        </div>
    );
}
