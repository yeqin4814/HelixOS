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
    Search,
    Filter,
    FileText,
    BrainCircuit,
    Library,
    X,
    CheckCircle2
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";
import { Badge } from "@/components/atomic/badge";
import { Sparkles, Zap, Clock, AlertTriangle } from "lucide-react";

interface ProposalActionProps {
    proposal: {
        id: string;
        type: string;
        title: string;
        description: string;
        impact: string;
        effort: string;
    };
    onClick: () => void;
}

function ProposalAction({ proposal: p, onClick }: ProposalActionProps) {
    return (
        <div 
            onClick={onClick}
            className="group/prop relative p-5 rounded-2xl bg-primary/5 border border-primary/10 hover:bg-primary/10 transition-all cursor-pointer"
        >
            <div className="absolute -right-1 -top-1">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow-lg">
                    <Zap className="h-3 w-3 fill-current" />
                </div>
            </div>
            
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-primary/60">{p.type}</span>
                    <Badge variant="outline" className="text-[8px] border-primary/20 text-primary">
                        {p.impact} Impact
                    </Badge>
                </div>
                
                <div className="space-y-1">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover/prop:text-primary transition-colors">
                        {p.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                        {p.description}
                    </p>
                </div>

                <div className="flex items-center gap-4 pt-2">
                    <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{p.effort} Effort</span>
                    </div>
                    <Button variant="link" className="h-auto p-0 text-[9px] font-black uppercase tracking-widest text-primary hover:no-underline">
                        Review Protocol <ChevronRight className="w-2 h-2 ml-1" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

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
    onSelectProposal: (proposal: any) => void;
}

function GapCard({ gap, onSelectProposal }: GapCardProps) {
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

            {gap.proposals && gap.proposals.length > 0 && (
                <div className="space-y-4 pt-4">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-500 flex items-center gap-2">
                        <Sparkles className="w-3 h-3" /> Agent-Proposed Tasks
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {gap.proposals.map((p: any) => (
                            <ProposalAction 
                                key={p.id} 
                                proposal={p} 
                                onClick={() => onSelectProposal(p)}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

interface IEPSynthesisViewProps {
    onBack: () => void;
    strategy?: typeof MOCK_STRATEGY;
}

export function IEPSynthesisView({ onBack, strategy = MOCK_STRATEGY }: IEPSynthesisViewProps) {
    const [selectedProposal, setSelectedProposal] = useState<any>(null);

    return (
        <div className="relative h-full">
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

                    <div className="space-y-4">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary px-2">Agent Intel Feed</h3>
                        <div className="space-y-3">
                            {strategy.agentInsights?.map((insight) => (
                                <div key={insight.id} className="p-5 rounded-[2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3 relative overflow-hidden group">
                                    <div className={cn(
                                        "absolute top-0 left-0 w-1 h-full",
                                        insight.priority === 'Critical' ? "bg-red-500" : "bg-primary"
                                    )} />
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <BrainCircuit className={cn(
                                                "w-4 h-4",
                                                insight.priority === 'Critical' ? "text-red-500" : "text-primary"
                                            )} />
                                            <span className="text-[9px] font-black uppercase tracking-widest">{insight.module}</span>
                                        </div>
                                        {insight.priority === 'Critical' && (
                                            <AlertTriangle className="w-3 h-3 text-red-500" />
                                        )}
                                    </div>
                                    <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                        "{insight.text}"
                                    </p>
                                </div>
                            ))}
                        </div>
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
                                    <GapCard 
                                        key={gap.id} 
                                        gap={gap} 
                                        onSelectProposal={setSelectedProposal}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
            </motion.div>

            {/* Proposal Review Overlay */}
            <AnimatePresence>
                {selectedProposal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-8">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedProposal(null)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-white/10"
                        >
                            <div className="p-10 space-y-8">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                            <Sparkles className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-primary">{selectedProposal.type}</div>
                                            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Review Proposal</h3>
                                        </div>
                                    </div>
                                    <Button 
                                        onClick={() => setSelectedProposal(null)}
                                        variant="ghost" 
                                        className="w-10 h-10 rounded-xl"
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>

                                <div className="space-y-6">
                                    <div className="p-6 rounded-[2rem] bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-4">
                                        <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">{selectedProposal.title}</h4>
                                        <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                                            {selectedProposal.description}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-5 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/10 space-y-1">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Impact Potential</div>
                                            <div className="text-xl font-black text-emerald-700 dark:text-emerald-300 uppercase">{selectedProposal.impact}</div>
                                        </div>
                                        <div className="p-5 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10 space-y-1">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Resource Effort</div>
                                            <div className="text-xl font-black text-indigo-700 dark:text-indigo-300 uppercase">{selectedProposal.effort}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <Button 
                                        onClick={() => setSelectedProposal(null)}
                                        variant="outline" 
                                        className="flex-1 h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest"
                                    >
                                        Save for later
                                    </Button>
                                    <Button 
                                        onClick={() => setSelectedProposal(null)}
                                        className="flex-1 h-14 bg-primary text-white rounded-2xl shadow-lg shadow-primary/20 text-[10px] font-black uppercase tracking-widest gap-2"
                                    >
                                        <CheckCircle2 className="w-4 h-4" /> Initiate Execution
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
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
