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
import { MOCK_STUDIES, EvidenceStudy } from "@/lib/data/evidence-studies-mock";
import { TA_OPTIONS, PRODUCT_OPTIONS } from "@/lib/data/evidence-strategy-mock";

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
    const [selectedTA, setSelectedTA] = useState("Oncology");
    const [selectedProduct, setSelectedProduct] = useState("Daratumumab");
    
    const filteredStudies = MOCK_STUDIES.filter(s => 
        s.therapeuticArea === selectedTA && s.product === selectedProduct
    );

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
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Strategy Aligned</span>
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

                {/* Right: Intelligence Panel (4/12) */}
                <aside className="flex-[4] border-l border-slate-200 bg-white/50 p-8 overflow-y-auto space-y-8">
                    {/* Placeholder for Task 3 */}
                    <div className="space-y-4">
                        <div className="h-32 rounded-2xl bg-slate-100 border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-xs font-medium">
                            IEP Synthesis Card (Task 3)
                        </div>
                        <div className="h-64 rounded-2xl bg-slate-100 border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-xs font-medium">
                            Strategy Gaps Feed (Task 3)
                        </div>
                    </div>

                    {/* Navigation Tiles */}
                    <div className="grid grid-cols-2 gap-4">
                        <NavTile 
                            icon={Library} 
                            title="Cohorts" 
                            onClick={() => onNavigate("cohorts")} 
                        />
                        <NavTile 
                            icon={Binary} 
                            title="Variables" 
                            onClick={() => onNavigate("variables")} 
                        />
                    </div>
                </aside>
            </div>

            {/* 3. Intelligence Console (Bottom Drawer Placeholder) */}
            <div className="h-10 border-t border-slate-200 bg-white flex items-center px-6 justify-between shrink-0 hover:bg-slate-50 cursor-pointer group transition-colors">
                <div className="flex items-center gap-3">
                    <Zap className="w-3.5 h-3.5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Intelligence Console</span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
            </div>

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
                    study.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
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

function NavTile({ icon: Icon, title, onClick }: { icon: any, title: string, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className="p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-md transition-all flex flex-col items-center gap-2 group w-full"
        >
            <div className="p-2 rounded-lg bg-slate-50 text-slate-400 group-hover:text-primary group-hover:bg-primary/5 transition-all">
                <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{title}</span>
        </button>
    );
}
