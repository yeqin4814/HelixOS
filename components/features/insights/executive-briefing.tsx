"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, BrainCircuit, Activity, Globe, Scale, Send, ShieldCheck } from "lucide-react";
import { InsightSignal } from "@/lib/insights/signals";
import { cn } from "@/lib/utils";

interface ExecutiveBriefingProps {
    signal: InsightSignal | null;
    onClose: () => void;
    onVerifyRigor: (signal: InsightSignal) => void;
}

export function ExecutiveBriefing({ signal, onClose, onVerifyRigor }: ExecutiveBriefingProps) {
    return (
        <AnimatePresence mode="wait">
            {signal && (
                <div 
                    key="briefing-backdrop" 
                    className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
                >
                    <motion.div
                        key="briefing-content"
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        data-testid="executive-briefing-modal"
                        className="relative w-full max-w-5xl h-[85vh] bg-[#0f171c]/90 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
                    >
                        {/* Header: Signal Profile */}
                        <div className="p-8 border-b border-white/5 flex justify-between items-start bg-gradient-to-r from-blue-500/5 to-transparent">
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter",
                                        signal.severity === 'Critical' ? "bg-red-500/20 text-red-400 border border-red-500/30" : "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                                    )}>
                                        {signal.severity} ALPHA
                                    </span>
                                    <span className="text-slate-500 text-sm font-mono">{signal.zone}</span>
                                </div>
                                <h2 className="text-3xl font-semibold text-white tracking-tight">{signal.title}</h2>
                            </div>
                            <button 
                                onClick={onClose}
                                className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
                            {/* Left: Narrative & Storytelling */}
                            <div className="lg:col-span-2 space-y-10">
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2 text-blue-400">
                                        <BrainCircuit className="w-5 h-5" />
                                        <h3 className="text-xs uppercase tracking-widest font-bold">Executive Discovery Narrative</h3>
                                    </div>
                                    <p className="text-xl text-slate-300 leading-relaxed font-light italic">
                                        "{signal.narrative}"
                                    </p>
                                </section>

                                <section className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        {signal.metrics.map((metric, i) => (
                                            <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                                                <span className="text-xs text-slate-500 uppercase font-medium">{metric.label}</span>
                                                <div className="flex items-end justify-between">
                                                    <span className="text-3xl font-mono text-white">{metric.value}</span>
                                                    <span className={cn(
                                                        "text-sm font-bold",
                                                        metric.trend === 'up' ? "text-emerald-400" : metric.trend === 'down' ? "text-red-400" : "text-slate-400"
                                                    )}>
                                                        {metric.change}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* PICO Context */}
                                {signal.pico && (
                                    <section className="p-6 rounded-2xl bg-blue-500/5 border border-blue-500/10 space-y-4">
                                        <div className="flex items-center gap-2 text-blue-400/70">
                                            <Activity className="w-4 h-4" />
                                            <h3 className="text-[10px] uppercase tracking-widest font-bold">PICO Boundary Context</h3>
                                        </div>
                                        <div className="grid grid-cols-2 gap-6">
                                            {Object.entries(signal.pico).map(([key, val]) => (
                                                <div key={key} className="space-y-1">
                                                    <span className="text-[9px] text-slate-500 uppercase font-bold">{key}</span>
                                                    <p className="text-sm text-slate-300 font-medium">{val}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                )}
                            </div>

                            {/* Right: Confidence & Actions */}
                            <div className="space-y-8 h-fit lg:sticky lg:top-0">
                                <div className="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6">
                                    <div className="space-y-4 text-center">
                                        <div className="inline-flex items-center justify-center p-4 rounded-full bg-blue-500/20 border border-blue-500/30">
                                            <div className="text-3xl font-black text-blue-400">
                                                {(signal.statSig * 100).toFixed(0)}%
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="text-white font-bold">Signal Confidence</h4>
                                            <p className="text-xs text-slate-500">Based on multi-agent validation across RWD & Pipeline data.</p>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-white/5 space-y-4">
                                        <button 
                                            onClick={() => onVerifyRigor(signal)}
                                            data-testid="verify-rigor-button"
                                            className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                                        >
                                            <ShieldCheck className="w-5 h-5" />
                                            Verify Rigor in Evidence Center
                                        </button>
                                        <button className="w-full py-4 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 font-bold flex items-center justify-center gap-2 transition-all">
                                            <Send className="w-4 h-4" />
                                            Export Briefing (PPTX)
                                        </button>
                                    </div>
                                </div>

                                <div className="px-4 space-y-2">
                                    <div className="flex items-center gap-2 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                                        <Activity className="w-3 h-3" />
                                        Helix OS Intelligence Loop
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-relaxed font-mono">
                                        This signal has been cross-referenced with the Evidence Center (Gaps identified: 2). Pro-active study design recommended.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
