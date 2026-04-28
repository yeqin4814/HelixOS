"use client"

import React from 'react';
import { motion } from "framer-motion";
import { 
    Users, 
    Pill, 
    GitCompare, 
    Activity,
    ArrowRight,
    Search,
    Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NodeProps {
    id: string;
    title: string;
    icon: any;
    description: string;
    status: 'pending' | 'completed' | 'alert';
    onClick: () => void;
    active: boolean;
}

function LogicNode({ id, title, icon: Icon, description, status, onClick, active }: NodeProps) {
    const statusColors = {
        pending: "bg-amber-500",
        completed: "bg-emerald-500",
        alert: "bg-rose-500"
    };

    return (
        <motion.button
            layoutId={`node-${id}`}
            onClick={onClick}
            className={cn(
                "relative group flex flex-col p-5 bg-white border rounded-2xl transition-all text-left w-64 shadow-sm",
                active 
                    ? "border-primary ring-4 ring-primary/5 shadow-lg" 
                    : "border-slate-200 hover:border-slate-300 hover:shadow-md"
            )}
        >
            <div className="flex items-center justify-between mb-4">
                <div className={cn(
                    "p-2 rounded-xl transition-colors",
                    active ? "bg-primary/10 text-primary" : "bg-slate-50 text-slate-400 group-hover:text-slate-600"
                )}>
                    <Icon className="w-5 h-5" />
                </div>
                <div className={cn("w-2 h-2 rounded-full", statusColors[status])} />
            </div>
            
            <div className="space-y-1">
                <h4 className={cn(
                    "text-[10px] font-bold uppercase tracking-widest",
                    active ? "text-primary" : "text-slate-400"
                )}>
                    {title}
                </h4>
                <p className="text-xs font-bold text-slate-900 line-clamp-2 leading-relaxed">
                    {description || `Configure ${title}...`}
                </p>
            </div>
            
            {active && (
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-primary text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                    <Zap className="w-2.5 h-2.5" />
                </div>
            )}
        </motion.button>
    );
}

export function VisualLogicCanvas({ pico, activeElement, onElementSelect }: any) {
    const nodes = [
        { id: 'population', title: 'Population', icon: Users, description: pico.population },
        { id: 'intervention', title: 'Intervention', icon: Pill, description: pico.intervention },
        { id: 'comparator', title: 'Comparator', icon: GitCompare, description: pico.comparator },
        { id: 'outcome', title: 'Outcome', icon: Activity, description: pico.outcome },
    ];

    return (
        <div className="relative h-full w-full flex items-center justify-center p-12 overflow-hidden bg-slate-50/50">
            {/* Logic Flow SVG Lines (Conceptual) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                <defs>
                    <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
                    </marker>
                </defs>
                <path d="M 320 450 L 520 450" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" markerEnd="url(#arrow)" />
                <path d="M 640 450 L 840 450" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" markerEnd="url(#arrow)" />
                <path d="M 960 450 L 1160 450" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" markerEnd="url(#arrow)" />
            </svg>

            <div className="flex items-center gap-16 z-10">
                {nodes.map((node, i) => (
                    <React.Fragment key={node.id}>
                        <LogicNode 
                            {...node} 
                            status={node.description ? 'completed' : 'pending'}
                            active={activeElement === node.id}
                            onClick={() => onElementSelect(node.id)}
                        />
                    </React.Fragment>
                ))}
            </div>

            {/* Strategic Overlay - Bottom */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-3 bg-white/80 backdrop-blur-md border border-slate-200 rounded-full shadow-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Canvas Integrity:</span>
                <div className="flex gap-1">
                    {[1,2,3,4].map(i => (
                        <div key={i} className={cn("w-4 h-1 rounded-full", i <= (nodes.filter(n => n.description).length) ? "bg-primary" : "bg-slate-100")} />
                    ))}
                </div>
                <div className="h-4 w-px bg-slate-200" />
                <button className="text-[10px] font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-widest flex items-center gap-2">
                    <Search className="w-3 h-3" />
                    Preview Simulation
                </button>
            </div>
        </div>
    );
}
