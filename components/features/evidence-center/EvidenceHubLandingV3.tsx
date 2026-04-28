"use client"

import React, { useState } from 'react';
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Plus, 
    ArrowRight, 
    ChevronDown,
    Clock,
    Library,
    Binary,
    ShieldCheck,
    LayoutGrid,
    Target,
    Zap,
    History
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";
import { EvidenceStudy } from "@/lib/data/evidence-studies-mock";
import { TA_OPTIONS, PRODUCT_OPTIONS } from "@/lib/data/evidence-strategy-mock";
import { useEvidencePortfolio } from "./hooks/use-evidence-portfolio";
import { IntelligenceConsole } from "./components/IntelligenceConsole";

interface EvidenceHubLandingV3Props {
    onInitiateStudy: () => void;
    onResumeStudy: (studyId: string) => void;
    onNavigate: (tab: string) => void;
    onOpenIEPSynthesis: () => void;
}

export function EvidenceHubLandingV3({ 
    onInitiateStudy, 
    onResumeStudy, 
    onNavigate,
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
        <div className="max-w-full h-full flex flex-col bg-slate-50/30 overflow-hidden relative">
            
            {/* 1. Focus Header (Contextual Utility) */}
            <header className="h-14 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-lg border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Focus</span>
                        <div className="flex items-center gap-2">
                            <select 
                                value={selectedTA}
                                onChange={(e) => setSelectedTA(e.target.value)}
                                className="bg-transparent text-[11px] font-bold text-slate-600 focus:outline-none cursor-pointer hover:text-slate-900 transition-colors"
                            >
                                {TA_OPTIONS.map(ta => <option key={ta} value={ta}>{ta}</option>)}
                            </select>
                            <span className="text-slate-300">/</span>
                            <select 
                                value={selectedProduct}
                                onChange={(e) => setSelectedProduct(e.target.value)}
                                className="bg-transparent text-[11px] font-bold text-slate-900 focus:outline-none cursor-pointer hover:text-primary transition-colors"
                            >
                                {PRODUCT_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="h-4 w-px bg-slate-200" />
                    
                    {/* Strategy Alignment Signal */}
                    <div className="group relative flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 cursor-help transition-all hover:bg-emerald-100/50">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Strategy Aligned</span>
                        
                        {/* Subtle Tooltip */}
                        <div className="absolute top-full left-0 mt-2 w-48 p-3 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                            <p className="text-[10px] text-slate-600 leading-relaxed">
                                <span className="font-bold text-emerald-600 uppercase">Status: Optimal.</span> Current studies address 85% of critical IEP gaps for Oncology.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button 
                        size="sm"
                        onClick={onInitiateStudy}
                        className="bg-slate-900 hover:bg-slate-800 text-white rounded-lg px-4 h-8 flex items-center gap-2 text-xs"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Initiate Study
                    </Button>
                </div>
            </header>

            {/* 2. Main Dashboard Split (8:4) */}
            <div className="flex-1 flex overflow-hidden">
                
                {/* Left: Active Portfolio (8/12) */}
                <main className="flex-[8] overflow-y-auto p-8 no-scrollbar space-y-8">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                        <div className="flex items-center gap-3">
                            <History className="w-5 h-5 text-slate-400" />
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Active Portfolio</h2>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                            {filteredStudies.length} Studies
                        </span>
                    </div>

                    <div className="space-y-3">
                        {filteredStudies.map((study) => (
                            <MinimalStudyRow 
                                key={study.id} 
                                study={study} 
                                onClick={() => onResumeStudy(study.id)}
                            />
                        ))}
                    </div>
                </main>

                {/* Right: Literature Intelligence (4/12) */}
                <aside className="flex-[4] border-l border-slate-200 bg-white/50 p-8 overflow-y-auto space-y-8 no-scrollbar">
                    
                    {/* IEP Synthesis Card */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">IEP Synthesis</h3>
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        </div>
                        
                        <div className="flex items-center gap-6">
                            <div className="relative w-20 h-20">
                                <svg className="w-full h-full" viewBox="0 0 36 36">
                                    <path className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                    <path className="text-emerald-500" strokeWidth="3" strokeDasharray="68, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-lg font-bold text-slate-900">68%</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-slate-900">Strategy Alignment</p>
                                <p className="text-[10px] text-slate-500 leading-relaxed">Integrated Evidence Plan shows strong alignment on Objective 2.1 (Overall Survival).</p>
                            </div>
                        </div>
                        
                        <Button variant="outline" size="sm" className="w-full text-[10px] font-bold h-8" onClick={onOpenIEPSynthesis}>
                            View Synthesis Details
                        </Button>
                    </div>

                    {/* Evidence Gaps Feed */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Evidence Gaps</h3>
                            <Target className="w-4 h-4 text-primary" />
                        </div>
                        
                        <div className="space-y-3">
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

            {/* 3. Intelligence Console (Bottom Drawer) */}
            <IntelligenceConsole />

        </div>
    );
}

function MinimalStudyRow({ study, onClick }: { study: EvidenceStudy, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className="group flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-primary/30 hover:shadow-lg hover:shadow-slate-200/50 transition-all text-left w-full"
        >
            <div className="flex items-center gap-6">
                <div className={cn(
                    "w-2 h-2 rounded-full",
                    study.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                )} />
                <div className="space-y-0.5">
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{study.title}</h4>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="font-medium text-slate-400 uppercase">{study.type}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span>Updated {study.lastModified}</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-8">
                <div className="flex flex-col items-end gap-1.5">
                    <div className="w-32 h-1 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${study.progress}%` }} />
                    </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </div>
        </button>
    );
}

function GapRow({ title, stakeholder, priority }: { title: string, stakeholder: string, priority: string }) {
    return (
        <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg group hover:border-primary/20 transition-all">
            <div className="flex items-center gap-3">
                <div className={cn(
                    "w-1 h-1 rounded-full",
                    priority === 'High' ? 'bg-rose-500' : 'bg-amber-500'
                )} />
                <span className="text-[11px] font-medium text-slate-700">{title}</span>
            </div>
            <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[9px] font-bold text-slate-500 uppercase tracking-tighter">
                    {stakeholder}
                </span>
            </div>
        </div>
    );
}
