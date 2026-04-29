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
    Zap,
    ChevronLeft
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface WorkbenchTab {
    id: string;
    label: string;
    icon: React.ElementType;
}

interface WorkbenchHeaderProps {
    activeTab: string;
    onTabChange: (tab: any) => void;
    onBack: () => void;
    strategyAlignment: number;
    tabs: WorkbenchTab[];
}

export function WorkbenchHeader({ 
    activeTab, 
    onTabChange, 
    onBack,
    strategyAlignment,
    tabs
}: WorkbenchHeaderProps) {

    return (
        <header className="h-20 border-b border-border/30 bg-background/40 backdrop-blur-md flex items-center justify-between px-12 shrink-0 z-40 transition-all">
            <div className="flex items-center gap-8">
                <button 
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/40 hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-all group border border-border/30 shadow-sm active:scale-95"
                >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Exit Workbench</span>
                </button>

                <div className="h-6 w-px bg-border" />

                <nav className="flex items-center gap-2 p-1.5 bg-muted/30 rounded-2xl border border-border/50">
                    {tabs.map((tab) => {
                        const Icon = tab.icon as any;
                        const isActive = activeTab === tab.id;
                        
                        return (
                            <button
                                key={tab.id}
                                onClick={() => onTabChange(tab.id)}
                                className={cn(
                                    "relative px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2.5",
                                    isActive 
                                        ? "text-primary bg-background shadow-sm border border-primary/10" 
                                        : "text-muted-foreground hover:text-foreground hover:bg-background/20"
                                )}
                            >
                                <Icon className={cn("w-3.5 h-3.5 transition-transform", isActive ? "text-primary scale-110" : "text-muted-foreground/60")} />
                                {tab.label}
                                {isActive && (
                                    <motion.div 
                                        layoutId="activeTabGlow"
                                        className="absolute -bottom-1 left-4 right-4 h-0.5 bg-primary rounded-full blur-[2px] opacity-40"
                                        initial={false}
                                    />
                                )}
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 px-5 py-2 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 shadow-inner group">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">
                            {strategyAlignment}% Alignment
                        </span>
                        <span className="text-[8px] font-black text-emerald-500/60 uppercase tracking-tighter mt-0.5">Strategy Match</span>
                    </div>
                </div>
                
                <div className="h-6 w-px bg-border" />
                
                <button className="h-10 w-10 rounded-xl bg-primary shadow-lg shadow-primary/20 flex items-center justify-center border border-white/20 hover:scale-105 active:scale-95 transition-all group">
                    <Zap className="w-4 h-4 text-white fill-white transition-transform group-hover:rotate-12" />
                </button>
            </div>
        </header>
    );
}
