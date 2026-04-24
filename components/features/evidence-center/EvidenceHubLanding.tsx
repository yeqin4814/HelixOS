"use client"

import React, { useState } from 'react';
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Plus, 
    Layers, 
    ArrowRight, 
    Target, 
    Sparkles, 
    Stethoscope, 
    Scale, 
    Users, 
    Library,
    ChevronDown,
    Activity,
    FolderKanban,
    Binary,
    BookOpen,
    Clock,
    CheckCircle2,
    AlertCircle,
    ShieldCheck,
    FileText,
    ExternalLink
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";
import { MOCK_STRATEGY, TA_OPTIONS, PRODUCT_OPTIONS } from "@/lib/data/evidence-strategy-mock";
import { MOCK_STUDIES, EvidenceStudy } from "@/lib/data/evidence-studies-mock";
import { Badge } from "@/components/atomic/badge";

interface EvidenceHubLandingProps {
    onInitiateStudy: () => void;
    onResumeStudy: (studyId: string) => void;
    onNavigate: (tab: string) => void;
    onOpenIEPSynthesis: () => void;
}

export function EvidenceHubLanding({ 
    onInitiateStudy, 
    onResumeStudy, 
    onNavigate,
    onOpenIEPSynthesis 
}: EvidenceHubLandingProps) {
    const [selectedTA, setSelectedTA] = useState("Oncology");
    const [selectedProduct, setSelectedProduct] = useState("Daratumumab");
    
    const filteredStudies = MOCK_STUDIES.filter(s => 
        s.therapeuticArea === selectedTA && s.product === selectedProduct
    );

    return (
        <div className="max-w-[1600px] mx-auto py-8 px-8 space-y-8 h-full flex flex-col">
            
            {/* Top Context Bar */}
            <div className="flex items-center justify-between gap-6 px-4">
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <select 
                            value={selectedTA}
                            name="therapeutic-area"
                            aria-label="Select Therapeutic Area"
                            onChange={(e) => setSelectedTA(e.target.value)}
                            className="appearance-none flex items-center gap-2 pl-4 pr-10 py-2 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:border-primary/40 transition-[border-color,ring] focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                            {TA_OPTIONS.map(ta => (
                                <option key={ta} value={ta}>{ta}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                            <ChevronDown className="w-3 h-3" aria-hidden="true" />
                        </div>
                    </div>
                    <div className="relative group">
                        <select 
                            value={selectedProduct}
                            name="product-asset"
                            aria-label="Select Product Asset"
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            className="appearance-none flex items-center gap-2 pl-4 pr-10 py-2 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:border-primary/40 transition-[border-color,ring] focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                            {PRODUCT_OPTIONS.map(product => (
                                <option key={product} value={product}>{product}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                            <ChevronDown className="w-3 h-3" aria-hidden="true" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex flex-col items-end">
                        <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Study Strategy</div>
                        <div className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-bold">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            84% Alignment with IEP
                        </div>
                    </div>
                    <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
                    <div className="flex flex-col items-end">
                        <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Active Agents</div>
                        <button 
                            onClick={() => {
                                const btn = document.querySelector('[data-agent-trigger="true"]') as HTMLButtonElement;
                                if (btn) btn.click();
                            }}
                            aria-label="Open Evidence Agent"
                            className="flex items-center gap-1.5 text-primary text-[10px] font-bold hover:bg-primary/5 px-2 py-1 rounded-lg transition-[background-color,transform] active:scale-95 group"
                        >
                            <Sparkles className="w-3.5 h-3.5 group-hover:animate-spin-slow" aria-hidden="true" />
                            Nexus Core Syncing
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8 flex-1 overflow-hidden">
                
                {/* Left Panel: Active Portfolio (8 columns) */}
                <div className="col-span-8 flex flex-col space-y-6 overflow-hidden">
                    <div className="flex items-center justify-between px-2">
                        <div className="space-y-1">
                            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Active Studies</h2>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Ongoing Evidence Generation Projects</p>
                        </div>
                        <Button 
                            onClick={onInitiateStudy}
                            className="bg-primary hover:bg-primary/90 text-white rounded-2xl px-6 h-11 flex items-center gap-2 shadow-lg shadow-primary/20 group transition-[background-color,shadow,transform] active:scale-95"
                        >
                            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" aria-hidden="true" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Start New Study</span>
                        </Button>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-4 space-y-4 no-scrollbar">
                        <AnimatePresence mode="popLayout">
                            {filteredStudies.map((study, idx) => (
                                <StudyCard 
                                    key={study.id} 
                                    study={study} 
                                    index={idx}
                                    onClick={() => onResumeStudy(study.id)} 
                                />
                            ))}
                        </AnimatePresence>
                        
                        {filteredStudies.length === 0 && (
                            <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] opacity-40">
                                <FolderKanban className="w-12 h-12 mb-4 text-muted-foreground" />
                                <p className="text-[10px] font-black uppercase tracking-widest">No active studies for this asset</p>
                                <Button variant="link" onClick={onInitiateStudy} className="mt-2 text-primary font-black uppercase tracking-widest text-[9px]">Launch first mission</Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: IEP Context (4 columns) */}
                <div className="col-span-4 flex flex-col space-y-6">
                    <div className="p-8 rounded-[2.5rem] bg-indigo-600 text-white shadow-2xl shadow-indigo-500/20 relative overflow-hidden group">
                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center justify-between">
                                <Badge className="bg-white/20 hover:bg-white/30 text-white border-transparent text-[8px] font-black uppercase tracking-widest backdrop-blur-md px-3 py-1">
                                    Integrated Evidence Plan
                                </Badge>
                                <FileText className="w-5 h-5 text-white/40" aria-hidden="true" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-2xl font-black tracking-tight leading-none uppercase">{selectedProduct} Strategy</h3>
                                <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">v4.2 • Last Synced 2m ago</p>
                            </div>
                            <Button 
                                onClick={onOpenIEPSynthesis}
                                className="w-full bg-white text-indigo-600 hover:bg-white/90 rounded-2xl h-10 text-[9px] font-black uppercase tracking-widest gap-2"
                            >
                                Open IEP Synthesis <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </Button>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/10 blur-[60px] rounded-full group-hover:scale-150 transition-transform duration-1000" />
                    </div>

                    <div className="flex-1 rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 border border-slate-200/50 dark:border-white/5 backdrop-blur-3xl p-8 flex flex-col overflow-hidden">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-6 flex items-center gap-2">
                            <Target className="w-4 h-4" aria-hidden="true" /> Critical Strategy Gaps
                        </h4>
                        
                        <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
                            {MOCK_STRATEGY.pillars.flatMap(p => p.gaps).map((gap) => (
                                <div 
                                    key={gap.id} 
                                    onClick={() => onNavigate("gaps")}
                                    className="p-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-slate-200/50 dark:border-white/5 hover:border-primary/40 transition-[border-color,background-color] cursor-pointer group"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <span className={cn(
                                            "text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full",
                                            gap.severity === 'High' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                                        )}>
                                            {gap.severity} Priority
                                        </span>
                                        <div className="flex -space-x-1">
                                            {gap.stakeholderFocus.map(s => (
                                                <div key={s} className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center" title={s}>
                                                    {s === 'hcp' && <Stethoscope className="w-2.5 h-2.5 text-emerald-500" aria-hidden="true" />}
                                                    {s === 'regulator' && <Scale className="w-2.5 h-2.5 text-indigo-500" aria-hidden="true" />}
                                                    {s === 'payer' && <Users className="w-2.5 h-2.5 text-blue-500" aria-hidden="true" />}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <h5 className="text-[11px] font-black text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors">{gap.title}</h5>
                                    <div className="mt-3 flex items-center justify-between text-[8px] font-bold text-muted-foreground uppercase tracking-widest">
                                        <span>{gap.category}</span>
                                        <div className="flex items-center gap-1 text-primary">
                                            Address Gap <ArrowRight className="w-2.5 h-2.5" aria-hidden="true" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Navigation Footer */}
            <div className="grid grid-cols-4 gap-6 pt-4 border-t border-slate-200/50 dark:border-white/5">
                <Link href="/notebook">
                    <QuickAccessCard 
                        icon={BookOpen} 
                        title="Research Notebook" 
                        description="Synthesized Intel"
                        onClick={() => {}} // Link will handle navigation
                        color="violet"
                    />
                </Link>
                <QuickAccessCard 
                    icon={Library} 
                    title="Cohort Library" 
                    description="124 Definitions"
                    onClick={() => onNavigate("cohorts")}
                    color="indigo"
                />
                <QuickAccessCard 
                    icon={Binary} 
                    title="Variable Library" 
                    description="842 Mappings"
                    onClick={() => onNavigate("variables")}
                    color="emerald"
                />
                <QuickAccessCard 
                    icon={Activity} 
                    title="Global Monitoring" 
                    description="Portfolio Health"
                    onClick={() => onNavigate("governance")}
                    color="primary"
                />
            </div>
        </div>
    );
}

function StudyCard({ study, index, onClick }: { study: EvidenceStudy, index: number, onClick: () => void }) {
    const statusColors = {
        'Active': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
        'Draft': 'text-slate-400 bg-slate-400/10 border-slate-400/20',
        'Completed': 'text-blue-500 bg-blue-500/10 border-blue-500/20',
        'Alert': 'text-red-500 bg-red-500/10 border-red-500/20'
    };

    const StatusIcon = {
        'Active': Activity,
        'Draft': Clock,
        'Completed': CheckCircle2,
        'Alert': AlertCircle
    }[study.status];

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.01, x: 5 }}
            onClick={onClick}
            className="group relative flex items-center gap-8 p-6 rounded-[2rem] bg-white/40 dark:bg-slate-900/40 border border-slate-200/50 dark:border-white/5 hover:border-primary/40 transition-[border-color,background-color,transform] cursor-pointer overflow-hidden backdrop-blur-xl"
        >
            <div className={cn(
                "w-16 h-16 rounded-2xl flex flex-col items-center justify-center border transition-all shrink-0",
                statusColors[study.status]
            )}>
                <StatusIcon className="w-6 h-6 mb-1" aria-hidden="true" />
                <span className="text-[7px] font-black uppercase tracking-widest">{study.status}</span>
            </div>

            <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                    <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-primary transition-colors">{study.title}</h4>
                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-slate-200 dark:border-white/10 text-muted-foreground">{study.type}</Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium line-clamp-1">{study.description}</p>
                <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" aria-hidden="true" /> Updated {study.lastModified}</span>
                    <span className="flex items-center gap-1.5"><FolderKanban className="w-3 h-3" aria-hidden="true" /> {study.id}</span>
                </div>
            </div>

            <div className="flex flex-col items-end gap-4 shrink-0 pr-4">
                <div className="flex flex-col items-end gap-1">
                    <div className="text-[9px] font-black text-primary uppercase tracking-widest">{study.progress}% COMPLETE</div>
                    <div className="w-32 h-1.5 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${study.progress}%` }}
                            className="h-full bg-primary"
                        />
                    </div>
                </div>
                <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                    Resume Study <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
            </div>

            <div className="absolute top-0 right-0 w-1 h-full bg-primary transform translate-x-1 group-hover:translate-x-0 transition-transform" />
        </motion.div>
    );
}

function QuickAccessCard({ icon: Icon, title, description, onClick, color }: { 
    icon: any, 
    title: string, 
    description: string, 
    onClick: () => void,
    color: string 
}) {
    return (
        <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className="p-5 rounded-[2rem] bg-white/40 dark:bg-slate-900/40 border border-slate-200/50 dark:border-white/5 backdrop-blur-xl flex items-center gap-4 group hover:border-primary/20 transition-[border-color,background-color,transform] text-left"
        >
            <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center transition-all shadow-lg group-hover:scale-110 shrink-0",
                color === 'primary' ? "bg-primary/10 text-primary" :
                color === 'indigo' ? "bg-indigo-500/10 text-indigo-500" :
                color === 'emerald' ? "bg-emerald-500/10 text-emerald-500" :
                "bg-amber-500/10 text-amber-500"
            )}>
                <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
                <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest leading-tight">{title}</h4>
                <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tight">{description}</p>
            </div>
        </motion.button>
    )
}
