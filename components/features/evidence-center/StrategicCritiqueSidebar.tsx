"use client"

import React from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { 
    Zap, 
    AlertCircle, 
    ShieldCheck, 
    Info, 
    ArrowRight,
    Target
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atomic/button";

interface StrategicCritiqueSidebarProps {
    alignment: number;
    critiques: any[];
    onAction: (action: string) => void;
}

export function StrategicCritiqueSidebar({ alignment, critiques, onAction }: StrategicCritiqueSidebarProps) {
    return (
        <aside className="w-80 h-full border-l border-slate-200 bg-white flex flex-col overflow-hidden">
            {/* Header / Alignment Meter */}
            <div className="p-6 border-b border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Strategy Pulse</h3>
                    <Target className="w-4 h-4 text-primary" />
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16">
                        <svg className="w-full h-full" viewBox="0 0 36 36">
                            <path className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path className={cn(
                                "transition-all duration-1000",
                                alignment > 80 ? "text-emerald-500" : "text-primary"
                            )} strokeWidth="3" strokeDasharray={`${alignment}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-sm font-bold text-slate-900">{alignment}%</span>
                        </div>
                    </div>
                    <div className="space-y-0.5">
                        <p className="text-[10px] font-bold text-slate-900 uppercase tracking-tight">Alignment Status</p>
                        <p className="text-[10px] text-slate-500">Address high-priority critiques to reach 100%.</p>
                    </div>
                </div>
            </div>

            {/* Critique Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                <div className="flex items-center justify-between">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Critiques & Gaps</h3>
                    <span className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded-full text-slate-500 font-bold">{critiques.length}</span>
                </div>

                <div className="space-y-3">
                    <AnimatePresence>
                        {critiques.map((critique, i) => (
                            <CritiqueCard 
                                key={i} 
                                {...critique} 
                                onClick={() => onAction(critique.action)}
                            />
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-6 bg-slate-50/50 border-t border-slate-100 space-y-3">
                <Button className="w-full h-10 rounded-xl text-xs font-bold gap-2 shadow-sm" variant="default">
                    <ShieldCheck className="w-4 h-4" />
                    Verify Integrity
                </Button>
                <p className="text-[9px] text-center text-slate-400 uppercase tracking-widest font-medium">
                    Strategy Version 4.2 • Daratumumab
                </p>
            </div>
        </aside>
    );
}

function CritiqueCard({ type, message, action, onClick }: any) {
    const configs = {
        alert: { icon: AlertCircle, color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-100" },
        insight: { icon: Zap, color: "text-primary", bg: "bg-primary/5", border: "border-primary/10" },
        info: { icon: Info, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-100" }
    };

    const config = configs[type as keyof typeof configs] || configs.info;
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
                "p-4 rounded-2xl border flex flex-col gap-3 group transition-all hover:shadow-md",
                config.bg,
                config.border
            )}
        >
            <div className="flex items-start gap-3">
                <div className={cn("p-1.5 rounded-lg bg-white shadow-sm", config.color)}>
                    <Icon className="w-3.5 h-3.5" />
                </div>
                <p className="text-[11px] font-medium text-slate-800 leading-relaxed">
                    {message}
                </p>
            </div>
            
            {action && (
                <button 
                    onClick={onClick}
                    className="flex items-center justify-between px-3 py-2 bg-white/50 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-200"
                >
                    <span className="text-[10px] font-bold text-slate-600">{action}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
            )}
        </motion.div>
    );
}
