"use client"

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Stencil } from "@/lib/insights-data";
import { Sparkles, Send, Trash2 } from "lucide-react";
import { ChatHistory, ParameterEditor, ConciergeFooter } from "./panel-components";
import { cn } from "@/lib/utils";

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface InsightsAgentPanelProps {
    selectedStencil: Stencil | null;
    onReset: () => void;
}

export function InsightsAgentPanel({ selectedStencil, onReset }: InsightsAgentPanelProps) {
    const [input, setInput] = useState('');
    const [history, setHistory] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Hello! I'm the Insights Concierge. Select a stencil from the Decision Board, or describe what you're looking for, and I'll help you map it to the right reusable analytic."
        }
    ]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isDone, setIsDone] = useState(false);

    useEffect(() => {
        if (selectedStencil) {
            // Hardening: Guardrail - Ensure stencil matches the session zone (Simulated)
            console.log(`[GUARDRAIL] Routing intent for ${selectedStencil.title} in ${selectedStencil.functionalZone}`);

            setHistory(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: `Great choice! I've loaded the **${selectedStencil.title}** stencil. I've pre-configured the parameters based on your role, but feel free to adjust them below or ask me to refine the cohort.`
                }
            ]);
            setIsDone(false);
        }
    }, [selectedStencil]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMsg = input;
        setInput('');
        setHistory(prev => [...prev, { role: 'user', content: userMsg }]);

        // Simulate agent response
        setTimeout(() => {
            setHistory(prev => [...prev, {
                role: 'assistant',
                content: `I've updated the analysis parameters to include "${userMsg}". Should we proceed with the execution on the Oncology EMR dataset?`
            }]);
        }, 1000);
    };

    const handleRun = () => {
        setIsProcessing(true);
        setTimeout(() => {
            setIsProcessing(false);
            setIsDone(true);
            setHistory(prev => [...prev, {
                role: 'assistant',
                content: "Analysis complete! I've generated the decision-grade visuals and summarized the key switch patterns. You can view the results on the canvas or export them to a executive briefing."
            }]);
        }, 2500);
    };

    return (
        <div className="h-full flex flex-col bg-card">
            {/* Header */}
            <div className="p-4 border-b border-border bg-card">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                        <Sparkles className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-foreground leading-tight">Insight Concierge</h3>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Decision Support Agent</p>
                    </div>
                    {selectedStencil && (
                        <Button variant="ghost" size="icon" className="ml-auto h-8 w-8 text-muted-foreground" onClick={onReset}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Chat Input */}
            <div className="p-4 border-b border-border bg-muted/30">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Refine your question or parameters…"
                        className="w-full h-10 pl-4 pr-12 rounded-full border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
                    />
                    <Button
                        size="icon"
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="absolute right-1 top-1 h-8 w-8 rounded-full bg-emerald-600 hover:bg-emerald-700"
                    >
                        <Send className="h-3.5 w-3.5 text-white" />
                    </Button>
                </div>
                <p className="text-[9px] text-muted-foreground text-center mt-2 font-medium tracking-tight">
                    Stencil-Guided • Human-Verified • Governed Insights
                </p>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto flex flex-col">
                <ChatHistory history={history} />
                {selectedStencil && !isDone && (
                    <ParameterEditor stencil={selectedStencil} />
                )}
            </div>

            {/* Footer Actions */}
            {selectedStencil && (
                <ConciergeFooter
                    isDone={isDone}
                    isProcessing={isProcessing}
                    onRun={handleRun}
                    onReset={onReset}
                />
            )}
        </div>
    );
}
