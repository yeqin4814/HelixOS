"use client";

import { motion } from "framer-motion";
import { Database, Sparkles, Bot, ShieldAlert, Flame } from "lucide-react";

interface PipelineNavigationProps {
    activeTab: 'load' | 'map' | 'transform' | 'verify' | 'fhir';
    setActiveTab: (tab: 'load' | 'map' | 'transform' | 'verify' | 'fhir') => void;
}

export function PipelineNavigation({ activeTab, setActiveTab }: PipelineNavigationProps) {
    const tabs = [
        { id: 'load', label: 'Load', icon: Database },
        { id: 'map', label: 'Map', icon: Sparkles },
        { id: 'transform', label: 'Transform', icon: Bot },
        { id: 'verify', label: 'Verify', icon: ShieldAlert },
        { id: 'fhir', label: 'FHIR', icon: Flame },
    ] as const;

    return (
        <div className="w-24 border-r border-slate-200/40 dark:border-slate-800/40 bg-white dark:bg-slate-950 flex flex-col items-center py-12 gap-10 shrink-0 z-10 transition-all relative">
            <div className="absolute inset-y-0 left-0 w-[2px] bg-slate-100 dark:bg-slate-900" />
            
            {tabs.map(({ id, label, icon: Icon }) => (
                <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex flex-col items-center gap-2 group transition-all relative z-10 ${
                        activeTab === id 
                            ? 'text-indigo-600' 
                            : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                    }`}
                >
                    {activeTab === id && (
                        <motion.div 
                            layoutId="active-pill"
                            className="absolute -left-6 top-1/2 -translate-y-1/2 h-10 w-1.5 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)] z-20"
                            transition={{ type: "spring", bounce: 0.25, duration: 0.6 }}
                        />
                    )}
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${
                        activeTab === id 
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40' 
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm'
                    }`}>
                        <Icon className={`h-5 w-5 ${activeTab === id ? 'animate-pulse' : ''}`} />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${
                        activeTab === id ? 'opacity-100' : 'opacity-40 group-hover:opacity-60'
                    }`}>
                        {label}
                    </span>
                </button>
            ))}
        </div>
    );
}
