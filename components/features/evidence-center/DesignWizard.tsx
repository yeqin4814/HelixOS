"use client"

import React from 'react';
import { 
    FlaskConical, 
    ShieldCheck, 
    X,
    ChevronRight,
    Search,
    BrainCircuit,
    Lock,
    ArrowRight
} from "lucide-react";
import { Button } from "@/components/atomic/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface DesignWizardProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTrack: (track: 'exploratory' | 'regulatory') => void;
}

export function DesignWizard({ isOpen, onClose, onSelectTrack }: DesignWizardProps) {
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
                        className="relative w-full max-w-4xl bg-card border border-border shadow-2xl rounded-[3rem] overflow-hidden"
                    >
                        <div className="flex items-center justify-between p-8 border-b border-border/40">
                            <div className="space-y-1">
                                <h2 className="text-2xl font-black text-foreground tracking-tight">Design New Study</h2>
                                <p className="text-sm text-muted-foreground/60 font-medium">Select your research track and grade.</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-2xl hover:bg-muted">
                                <X className="w-5 h-5" />
                            </Button>
                        </div>

                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Exploratory Track */}
                            <div 
                                role="button"
                                tabIndex={0}
                                onClick={() => onSelectTrack('exploratory')}
                                onKeyDown={(e) => e.key === 'Enter' && onSelectTrack('exploratory')}
                                className="group relative flex flex-col items-start p-8 rounded-[2rem] border border-border bg-muted/5 hover:border-emerald-500/30 hover:bg-emerald-500/[0.02] transition-all text-left overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-all">
                                    <FlaskConical className="w-40 h-40 rotate-12" />
                                </div>

                                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 mb-6 group-hover:scale-110 transition-transform">
                                    <FlaskConical className="w-8 h-8" />
                                </div>
                                
                                <div className="space-y-2 mb-8">
                                    <h3 className="text-xl font-black text-foreground tracking-tight group-hover:text-emerald-500 transition-colors">Discovery Lab</h3>
                                    <p className="text-sm text-muted-foreground/60 leading-relaxed font-medium">
                                        Agile, non-regulatory sandbox for hypothesis generation and in-silico simulation. Optimized for speed and iteration.
                                    </p>
                                </div>

                                <div className="space-y-4 w-full">
                                    <div className="flex items-center gap-3 text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Agentic-First Track
                                    </div>
                                    <ul className="space-y-2">
                                        {['Dynamic Literature Scout', 'Hypothesis Iteration', 'Fast Proxy Execution'].map(item => (
                                            <li key={item} className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground">
                                                <ChevronRight className="w-3 h-3 text-emerald-500" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                
                                <div className="mt-12 w-full">
                                    <Button className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black uppercase tracking-[0.15em] gap-2 pointer-events-none">
                                        Enter Discovery Lab <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Regulatory Track */}
                            <div 
                                role="button"
                                tabIndex={0}
                                onClick={() => onSelectTrack('regulatory')}
                                onKeyDown={(e) => e.key === 'Enter' && onSelectTrack('regulatory')}
                                className="group relative flex flex-col items-start p-8 rounded-[2rem] border border-border bg-muted/5 hover:border-primary/30 hover:bg-primary/[0.02] transition-all text-left overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-all">
                                    <ShieldCheck className="w-40 h-40 rotate-12" />
                                </div>

                                <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                                    <ShieldCheck className="w-8 h-8" />
                                </div>
                                
                                <div className="space-y-2 mb-8">
                                    <h3 className="text-xl font-black text-foreground tracking-tight group-hover:text-primary transition-colors">Evidence Studio</h3>
                                    <p className="text-sm text-muted-foreground/60 leading-relaxed font-medium">
                                        High-rigor, submission-grade environment. Optimized for validity, pre-specification, and regulatory integrity.
                                    </p>
                                </div>

                                <div className="space-y-4 w-full">
                                    <div className="flex items-center gap-3 text-[10px] font-bold text-primary uppercase tracking-widest">
                                        <Lock className="w-1.5 h-1.5 text-primary" />
                                        Gated Regulatory Track
                                    </div>
                                    <ul className="space-y-2">
                                        {['Protocol Locking', 'Feasibility Verification', 'Causal Inference Engine'].map(item => (
                                            <li key={item} className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground">
                                                <ChevronRight className="w-3 h-3 text-primary" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mt-12 w-full">
                                    <Button className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white text-[11px] font-black uppercase tracking-[0.15em] gap-2 pointer-events-none">
                                        Launch Evidence Studio <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
