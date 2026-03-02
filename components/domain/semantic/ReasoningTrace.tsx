"use client"

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Search, ShieldCheck, Activity, CheckCircle2 } from "lucide-react";

interface ToolCall {
    toolName: string;
    args?: any;
}

interface ReasoningTraceProps {
    toolCalls?: ToolCall[];
    agentResults?: Record<string, { agent: string; output: string; state?: any }>;
}

export const ReasoningTrace: React.FC<ReasoningTraceProps> = ({ toolCalls, agentResults }) => {
    if ((!toolCalls || toolCalls.length === 0) && (!agentResults || Object.keys(agentResults).length === 0)) return null;

    const items = toolCalls || Object.entries(agentResults || {}).map(([id, result]) => ({
        toolName: result.agent,
        args: { task: result.output }
    }));

    const getIcon = (name: string) => {
        if (name.includes('Query') || name.includes('Data')) return <Database className="w-3.5 h-3.5 text-blue-500" />;
        if (name.includes('Execute') || name.includes('Market')) return <Activity className="w-3.5 h-3.5 text-primary" />;
        if (name.includes('Provision') || name.includes('Policy') || name.includes('Guard')) return <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />;
        return <Search className="w-3.5 h-3.5 text-amber-500" />;
    };

    return (
        <div className="mt-3 space-y-4">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-black px-1 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                Semantic Reasoning Trace
            </p>
            <div className="flex flex-col gap-2 relative">
                <div className="absolute left-[15px] top-2 bottom-2 w-[1px] bg-border/40 z-0 hidden" />
                <AnimatePresence>
                    {items.map((call, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10, y: 5 }}
                            animate={{ opacity: 1, x: 0, y: 0 }}
                            transition={{ delay: idx * 0.15, duration: 0.3 }}
                            className="relative z-10 bg-muted/20 border border-border/50 rounded-xl p-2.5 flex items-center justify-between gap-3 hover:bg-muted/40 transition-colors group"
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                                <div className="p-1.5 rounded-lg bg-background shadow-xs border border-border/60 shrink-0 group-hover:scale-110 transition-transform">
                                    {getIcon(call.toolName)}
                                </div>
                                <div className="flex flex-col overflow-hidden">
                                    <span className="text-[11px] font-bold tracking-tight text-foreground/90 truncate leading-tight">
                                        {call.toolName}
                                    </span>
                                    {call.args && Object.keys(call.args).length > 0 && (
                                        <span className="text-[10px] text-muted-foreground/70 truncate block max-w-[180px]">
                                            {call.args.task || JSON.stringify(call.args)}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <CheckCircle2 className="w-3.5 h-3.5 text-primary/40 shrink-0 mb-auto mt-0.5" />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};
