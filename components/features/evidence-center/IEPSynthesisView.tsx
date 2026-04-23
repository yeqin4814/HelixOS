"use client"

import React from 'react';
import { motion } from "framer-motion";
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
    Search,
    Filter,
    FileText,
    BrainCircuit,
    Library
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";
import { Badge } from "@/components/atomic/badge";

interface ResearchQuestionItemProps {
    question: {
        id: string;
        text: string;
        status: string;
        priority: string;
    };
}

function ResearchQuestionItem({ question: q }: ResearchQuestionItemProps) {
    return (
        <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <div className={cn(
                "mt-1 w-2 h-2 rounded-full shrink-0",
                q.status === 'Open' ? "bg-amber-500" : "bg-emerald-500"
            )} />
            <div className="flex-1 space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-relaxed">{q.text}</p>
                <div className="flex items-center gap-3">
                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">{q.status}</span>
                    <span className="text-[8px] font-black text-primary uppercase tracking-widest">{q.priority} Priority</span>
                </div>
            </div>
            <Button variant="ghost" className="h-8 rounded-xl px-4 text-[9px] font-black uppercase tracking-widest text-primary hover:bg-primary/10">
                Design Study <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
        </div>
    );
}

interface GapCardProps {
    gap: any;
}

function GapCard({ gap }: GapCardProps) {
    return (
        <div className="p-8 rounded-[2.5rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 shadow-sm space-y-6 group hover:border-primary/40 transition-all">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Badge className={cn(
                        "text-[8px] font-black uppercase tracking-widest px-3 py-1",
                        gap.severity === 'High' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                    )}>
                        {gap.severity} Priority
                    </Badge>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{gap.category}</span>
                </div>
                <div className="flex gap-2">
                    {gap.stakeholderFocus.map((s: string) => (
                        <div key={s} className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center" title={s}>
                            {s === 'hcp' && <Stethoscope className="w-4 h-4 text-emerald-500" />}
                            {s === 'regulator' && <Scale className="w-4 h-4 text-indigo-500" />}
                            {s === 'payer' && <Users className="w-4 h-4 text-blue-500" />}
                            {s === 'guideline' && <Library className="w-4 h-4 text-amber-500" />}
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors uppercase tracking-tight">{gap.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{gap.description}</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                <div className="text-[9px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                    <Target className="w-3 h-3" /> Core Research Questions
                </div>
                <div className="space-y-3">
                    {gap.questions.map((q: any) => (
                        <ResearchQuestionItem key={q.id} question={q} />
                    ))}
                </div>
            </div>
        </div>
    );
}

interface IEPSynthesisViewProps {
    onBack: () => void;
    strategy?: typeof MOCK_STRATEGY;
}

export function IEPSynthesisView({ onBack, strategy = MOCK_STRATEGY }: IEPSynthesisViewProps) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col h-full bg-slate-50 dark:bg-slate-950/20 rounded-[3rem] overflow-hidden border border-slate-200 dark:border-white/5 shadow-2xl"
        >
            {/* Header Area */}
            <div className="bg-white dark:bg-slate-900/50 border-b border-slate-200 dark:border-white/5 p-8 backdrop-blur-3xl">
                <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <Button 
                            onClick={onBack}
                            variant="ghost" 
                            className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">IEP Synthesis: {strategy.product}</h1>
                                <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-black uppercase tracking-widest px-3 py-1">
                                    {strategy.version}
                                </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-emerald-500" /> 
                                Strategic alignment with {strategy.therapeuticArea} Division Evidence Strategy
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button variant="outline" className="rounded-2xl h-12 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
                            <Download className="w-4 h-4" /> Export PDF
                        </Button>
                        <Button className="bg-primary text-white rounded-2xl h-12 px-8 gap-2 shadow-lg shadow-primary/20 text-[10px] font-black uppercase tracking-widest">
                            <Share2 className="w-4 h-4" /> Share with Team
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-hidden flex">
                {/* Left Panel: Strategic Overview & Metrics */}
                <div className="w-[400px] border-r border-slate-200 dark:border-white/5 p-8 space-y-8 overflow-y-auto no-scrollbar">
                    <div className="space-y-6">
                        <div className="p-6 rounded-[2rem] bg-indigo-600 text-white space-y-4">
                            <div className="text-[10px] font-black uppercase tracking-widest text-white/60">Overall Strategy Health</div>
                            <div className="flex items-end justify-between">
                                <div className="text-4xl font-black italic">84%</div>
                                <Activity className="w-8 h-8 text-white/20" />
                            </div>
                            <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: "84%" }}
                                    className="h-full bg-white"
                                />
                            </div>
                            <p className="text-[10px] font-bold text-white/80 leading-relaxed">
                                Strategy is well-distributed across critical gaps, with highest coverage in Clinical Effectiveness.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <MetricBox label="Active Gaps" value="12" sub="4 High Priority" />
                            <MetricBox label="Questions" value="28" sub="Agent-Synced" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary px-2">Stakeholder Distribution</h3>
                        <div className="space-y-2">
                            <StakeholderBar label="Regulators" percent={92} icon={Scale} />
                            <StakeholderBar label="Payers" percent={85} icon={Users} />
                            <StakeholderBar label="HCPs" percent={78} icon={Stethoscope} />
                            <StakeholderBar label="Guideline Cmte" percent={64} icon={Library} />
                        </div>
                    </div>

                    <div className="p-6 rounded-[2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-4">
                        <div className="flex items-center gap-2 text-primary">
                            <BrainCircuit className="w-5 h-5" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Agent Insights</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed italic">
                            "The 'Optimal Duration' gap is currently the most significant risk to market access in the 2025 cycle. Recommend prioritizing the MRD-negativity meta-analysis."
                        </p>
                    </div>
                </div>

                {/* Right Panel: Pillar Deep Dive */}
                <div className="flex-1 p-8 overflow-y-auto no-scrollbar space-y-10">
                    {strategy.pillars.map((pillar: any, idx: number) => (
                        <motion.div 
                            key={pillar.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="space-y-6"
                        >
                            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Pillar {idx + 1}: {pillar.name}</h2>
                                    <p className="text-sm text-muted-foreground font-medium">{pillar.description}</p>
                                </div>
                                <Target className="w-8 h-8 text-primary/20" />
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                {pillar.gaps.map((gap: any) => (
                                    <GapCard key={gap.id} gap={gap} />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}

function MetricBox({ label, value, sub }: { label: string, value: string, sub: string }) {
    return (
        <div className="p-5 rounded-[2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1 shadow-sm">
            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white italic">{value}</div>
            <div className="text-[8px] font-bold text-primary uppercase tracking-widest">{sub}</div>
        </div>
    )
}

function StakeholderBar({ label, percent, icon: Icon }: { label: string, percent: number, icon: any }) {
    return (
        <div className="space-y-2 px-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">{label}</span>
                </div>
                <span className="text-[10px] font-black text-slate-900 dark:text-white">{percent}%</span>
            </div>
            <div className="w-full h-1 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    className="h-full bg-primary/60"
                />
            </div>
        </div>
    )
}
