"use client"

import React, { useState } from 'react';
import { 
    FlaskConical, 
    ShieldCheck, 
    X,
    ChevronRight,
    Search,
    BrainCircuit,
    Lock,
    ArrowRight,
    ArrowLeft,
    Sparkles,
    Stethoscope,
    Scale,
    Users,
    Library,
    Target
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/atomic/badge";

interface DesignWizardProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTrack: (track: 'exploratory' | 'regulatory', context?: any) => void;
}

type WizardStep = 'objective' | 'gaps' | 'refinement';
type ObjectiveId = 'general' | 'regulatory' | 'payer' | 'hcp' | 'guideline';

const OBJECTIVES: { id: ObjectiveId; title: string; description: string; icon: any; color: string }[] = [
    { 
        id: 'general', 
        title: 'General Research', 
        description: 'Exploratory hypothesis generation and rapid literature scouting.', 
        icon: FlaskConical,
        color: 'emerald'
    },
    { 
        id: 'regulatory', 
        title: 'Regulatory Evidence', 
        description: 'Submission-grade studies for safety, efficacy, and labeling.', 
        icon: Scale,
        color: 'primary'
    },
    { 
        id: 'payer', 
        title: 'Payer & Access', 
        description: 'Value-based evidence for HTA and market access negotiation.', 
        icon: Users,
        color: 'blue'
    },
    { 
        id: 'hcp', 
        title: 'Clinical Practice', 
        description: 'Real-world clinical outcomes and treatment pattern analysis.', 
        icon: Stethoscope,
        color: 'violet'
    },
    { 
        id: 'guideline', 
        title: 'Medical Guidelines', 
        description: 'Evidence to support SoC updates and guideline development.', 
        icon: Library,
        color: 'amber'
    }
];

const MOCK_GAPS = [
    { id: 'G1', text: "Long-term safety profile in patients with chronic renal insufficiency." },
    { id: 'G2', text: "Comparative effectiveness vs. emerging biosimilar therapies." },
    { id: 'G3', text: "Treatment adherence disparities in rural vs. urban community settings." }
];

export function DesignWizard({ isOpen, onClose, onSelectTrack }: DesignWizardProps) {
    const [step, setStep] = useState<WizardStep>('objective');
    const [selectedObjective, setSelectedObjective] = useState<ObjectiveId | null>(null);
    const [selectedGap, setSelectedGap] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleSelectObjective = (id: ObjectiveId) => {
        setSelectedObjective(id);
        if (id === 'general') {
            onSelectTrack('exploratory');
        } else {
            setStep('gaps');
            simulateGeneration();
        }
    };

    const simulateGeneration = () => {
        setIsGenerating(true);
        setTimeout(() => setIsGenerating(false), 1500);
    };

    const handleBack = () => {
        if (step === 'gaps') setStep('objective');
        if (step === 'refinement') setStep('gaps');
    };

    const handleLaunchMission = () => {
        onSelectTrack('regulatory', {
            objective: selectedObjective,
            gap: selectedGap,
            hypothesis: "The target therapy demonstrates non-inferior clinical outcomes while reducing resource utilization in the selected subgroup."
        });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/80 backdrop-blur-md"
                    />
                    
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-4xl bg-card border border-border shadow-2xl rounded-[3rem] overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-8 border-b border-border/40">
                            <div className="flex items-center gap-4">
                                {step !== 'objective' && (
                                    <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-xl hover:bg-muted">
                                        <ArrowLeft className="w-5 h-5" />
                                    </Button>
                                )}
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-black text-foreground tracking-tight">
                                        {step === 'objective' && "Define Research Objective"}
                                        {step === 'gaps' && "Evidence Gap Analysis"}
                                        {step === 'refinement' && "Refine Research Question"}
                                    </h2>
                                    <p className="text-sm text-muted-foreground/60 font-medium">
                                        {step === 'objective' && "Select the primary intent for your study."}
                                        {step === 'gaps' && "The Evidence Agent has identified critical gaps for your selection."}
                                        {step === 'refinement' && "Refining the hypothesis before launching the Study Canvas."}
                                    </p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-2xl hover:bg-muted">
                                <X className="w-5 h-5" />
                            </Button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8">
                            <AnimatePresence mode="wait">
                                {step === 'objective' && (
                                    <motion.div 
                                        key="step-objective"
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                                    >
                                        {OBJECTIVES.map((obj) => (
                                            <button
                                                key={obj.id}
                                                onClick={() => handleSelectObjective(obj.id)}
                                                className={cn(
                                                    "group relative flex flex-col items-start p-6 rounded-[2rem] border transition-all text-left overflow-hidden",
                                                    "bg-muted/5 border-border hover:bg-muted/20",
                                                    obj.id === 'general' ? "hover:border-emerald-500/30" : "hover:border-primary/30"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform",
                                                    `bg-${obj.color}-500/10 text-${obj.color}-500 border border-${obj.color}-500/20`,
                                                    obj.color === 'primary' && "bg-primary/10 text-primary border-primary/20"
                                                )}>
                                                    <obj.icon className="w-6 h-6" />
                                                </div>
                                                <h3 className="text-lg font-black text-foreground tracking-tight mb-2 group-hover:text-primary transition-colors">{obj.title}</h3>
                                                <p className="text-[11px] text-muted-foreground/70 leading-relaxed font-medium">
                                                    {obj.description}
                                                </p>
                                            </button>
                                        ))}
                                    </motion.div>
                                )}

                                {step === 'gaps' && (
                                    <motion.div 
                                        key="step-gaps"
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="space-y-6"
                                    >
                                        <div className="flex items-center justify-between px-2">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Potential Gaps Found</h4>
                                            <Badge variant="outline" className="text-[9px] font-black border-primary/20 text-primary">
                                                {isGenerating ? "Agent Analyzing..." : "3 Strategic Options"}
                                            </Badge>
                                        </div>

                                        {isGenerating ? (
                                            <div className="space-y-4 py-12">
                                                {[1, 2, 3].map(i => (
                                                    <div key={i} className="h-20 rounded-3xl bg-muted/20 animate-pulse" />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {MOCK_GAPS.map((gap) => (
                                                    <button
                                                        key={gap.id}
                                                        onClick={() => {
                                                            setSelectedGap(gap.text);
                                                            setStep('refinement');
                                                        }}
                                                        className="w-full flex items-center gap-6 p-6 rounded-[2rem] border border-border bg-muted/5 hover:border-primary/30 hover:bg-primary/[0.02] transition-all text-left group"
                                                    >
                                                        <div className="w-10 h-10 rounded-xl bg-background border border-border/40 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors">
                                                            <Target className="w-5 h-5 text-primary/40 group-hover:text-primary transition-colors" />
                                                        </div>
                                                        <div className="flex-1 space-y-1">
                                                            <p className="text-sm font-bold text-foreground leading-tight">{gap.text}</p>
                                                            <p className="text-[10px] text-muted-foreground/60 font-medium">High Impact • Data Available</p>
                                                        </div>
                                                        <ChevronRight className="w-5 h-5 text-muted-foreground/20 group-hover:text-primary transition-colors" />
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {step === 'refinement' && (
                                    <motion.div 
                                        key="step-refinement"
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="space-y-8"
                                    >
                                        <div className="p-8 rounded-[2.5rem] bg-primary/[0.03] border border-primary/10 space-y-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                                    <BrainCircuit className="w-6 h-6" />
                                                </div>
                                                <h3 className="text-lg font-black text-primary">Refined Research Question</h3>
                                            </div>
                                            
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-2">Objective Context</label>
                                                    <div className="p-4 rounded-2xl bg-background border border-border text-sm font-medium italic">
                                                        "{selectedGap}"
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-2">Proposed Hypothesis</label>
                                                    <div className="p-6 rounded-[2rem] bg-background border-2 border-primary/20 text-md font-bold text-slate-800 dark:text-slate-100 shadow-xl shadow-primary/5">
                                                        "The target therapy demonstrates non-inferior clinical outcomes while reducing resource utilization in the selected patient subgroup compared to current standard of care."
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 p-6 rounded-[2rem] border border-amber-500/20 bg-amber-500/5">
                                            <Sparkles className="w-6 h-6 text-amber-500 shrink-0" />
                                            <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
                                                This hypothesis is aligned with current <strong>Regulatory</strong> requirements and is powered by available real-world oncology datasets.
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Footer */}
                        {step === 'refinement' && (
                            <div className="p-8 border-t border-border/40 bg-muted/20 flex justify-end gap-4">
                                <Button variant="ghost" onClick={handleBack} className="rounded-xl h-12 px-8 text-[11px] font-black uppercase tracking-widest">Back</Button>
                                <Button 
                                    onClick={handleLaunchMission}
                                    className="rounded-xl h-12 px-10 bg-primary text-white text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/30 gap-2"
                                >
                                    Launch Study Canvas <ArrowRight className="w-4 h-4" />
                                </Button>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
