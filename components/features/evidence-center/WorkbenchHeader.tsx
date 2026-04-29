"use client"

import React from 'react';
import { motion } from "framer-motion";
import { 
    LayoutGrid, 
    Binary, 
    Database,
    Layers,
    FileText,
    ArrowLeft,
    ShieldCheck,
    Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkbenchHeaderProps {
    activeTab: string;
    onTabChange: (tab: any) => void;
    onBack: () => void;
    strategyAlignment: number;
}

export function WorkbenchHeader({ 
    activeTab, 
    onTabChange, 
    onBack,
    strategyAlignment 
}: WorkbenchHeaderProps) {
    const tabs = [
        { id: 'canvas', label: 'Study Canvas', icon: LayoutGrid },
        { id: 'sandbox', label: 'Data Sandbox', icon: Database },
        { id: 'causal', label: 'Inference Engine', icon: Binary },
        { id: 'gaps', label: 'Gap Hub', icon: Layers },
        { id: 'governance', label: 'Governance', icon: ShieldCheck },
        { id: 'reporting', label: 'Reporting', icon: FileText },
    ];

    return (
        <header className="h-14 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-40">
            <div className="flex items-center gap-6">
                <button 
                    onClick={onBack}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-900 transition-all group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                </button>

                <div className="h-4 w-px bg-slate-200" />

                <nav className="flex items-center gap-1">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        
                        return (
                            <button
                                key={tab.id}
                                onClick={() => onTabChange(tab.id)}
                                className={cn(
                                    "relative px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all flex items-center gap-2",
                                    isActive 
                                        ? "text-primary bg-primary/5" 
                                        : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                                )}
                            >
                                <Icon className={cn("w-3.5 h-3.5", isActive ? "text-primary" : "text-slate-400")} />
                                {tab.label}
                                {isActive && (
                                    <motion.div 
                                        layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                                        initial={false}
                                    />
                                )}
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">
                        {strategyAlignment}% Alignment
                    </span>
                </div>
                
                <div className="h-4 w-px bg-slate-200" />
                
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                        <Zap className="w-3.5 h-3.5 text-primary" />
                    </div>
                </div>
            </div>
        </header>
    );
}
