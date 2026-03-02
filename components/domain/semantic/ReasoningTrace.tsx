"use client"

import React from 'react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Database, Search, ShieldCheck } from "lucide-react";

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
        args: { task: result.output.slice(0, 100) + '...' }
    }));

    const getIcon = (name: string) => {
        if (name.includes('Query')) return <Database className="w-4 h-4 text-blue-400" />;
        if (name.includes('Execute')) return <Activity className="w-4 h-4 text-green-400" />;
        if (name.includes('Provision') || name.includes('Certify')) return <ShieldCheck className="w-4 h-4 text-purple-400" />;
        return <Search className="w-4 h-4 text-amber-400" />;
    };

    return (
        <div className="mt-3 mb-2 space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold px-1">
                Semantic Reasoning Trace
            </p>
            <div className="flex flex-wrap gap-2">
                {items.map((call, idx) => (
                    <Card key={idx} className="bg-muted/30 border-dashed border-muted-foreground/30 px-3 py-1.5 flex items-center gap-2 hover:bg-muted/50 transition-colors">
                        {getIcon(call.toolName)}
                        <div className="flex flex-col">
                            <span className="text-[11px] font-medium leading-tight">
                                {call.toolName}
                            </span>
                            {call.args && Object.keys(call.args).length > 0 && (
                                <span className="text-[10px] text-muted-foreground truncate max-w-[150px]">
                                    {JSON.stringify(call.args)}
                                </span>
                            )}
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};
