"use client"

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Stencil } from "@/lib/insights-data";
import { Sparkles, Send, Trash2 } from "lucide-react";
import { ChatHistory, ParameterEditor, ConciergeFooter } from "./panel-components";
import { cn } from "@/lib/utils";
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions";
import { useToast } from "@/components/ui/toast";

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface InsightsAgentPanelProps {
    selectedStencil: Stencil | null;
    onReset: () => void;
}

export function InsightsAgentPanel({ selectedStencil, onReset }: InsightsAgentPanelProps) {
    const { showToast } = useToast();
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

    const handleRun = async () => {
        setIsProcessing(true);
        try {
            let actionType: any = 'ExecuteAnalyticalStencil';
            let payload: any = { stencilId: selectedStencil?.id };

            // Map UI stencils to functional Modules
            if (selectedStencil?.id === 'kol-pathway-mapper') {
                actionType = 'ClusterHCPBehavior';
            } else if (selectedStencil?.id === 'unmet-need-analyzer') {
                actionType = 'IdentifyEvidenceGap';
            }

            console.log(`[UI] Executing ${actionType} for stencil: ${selectedStencil?.title}`);
            const result = await dispatchSemanticAction(actionType, payload);

            setHistory(prev => [...prev, {
                role: 'assistant',
                content: `**Execution Successful.** I've functionalized the **${selectedStencil?.title}** using the ${actionType} module. 

${result.status === 'Success' ? `Identified ${result.clusters || result.targets || 'relevant'} data points across the population.` : 'The analysis has been registered in the audit trail.'}

You can now view the behavioral clusters or evidence gaps on the main canvas.`
            }]);

            setIsDone(true);
            showToast({
                title: "Action Executed",
                description: `Successfully physicalized ${selectedStencil?.title} via ${actionType}.`,
                type: 'success'
            });
        } catch (error: any) {
            console.error("[UI] Action Error:", error);
            setHistory(prev => [...prev, {
                role: 'assistant',
                content: `I encountered an error while physicalizing this action: ${error.message}. Please check the system logs.`
            }]);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="h-full flex flex-col bg-card">
            {/* Header */}
            <div className="p-6 border-b border-border bg-card/40 backdrop-blur-md relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-10">
                    <Sparkles className="h-20 w-20 text-primary rotate-12" />
                </div>
                <div className="flex items-center gap-4 relative z-10">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500">
                        <Sparkles className="h-6 w-6 animate-pulse" />
                    </div>
                    <div>
                        <h3 className="font-black text-foreground leading-tight uppercase tracking-tight italic">Insight <span className="text-primary not-italic">Concierge</span></h3>
                        <p className="text-[9px] text-muted-foreground uppercase font-black tracking-[0.2em] opacity-70">Strategic Decision Logic</p>
                    </div>
                    {selectedStencil && (
                        <Button variant="ghost" size="icon" className="ml-auto h-8 w-8 text-muted-foreground" onClick={onReset}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Chat Input */}
            <div className="p-6 border-b border-border bg-muted/20 relative">
                <div className="relative group/input">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Refine strategic parameters…"
                        className="w-full h-12 pl-5 pr-14 rounded-2xl border border-border bg-background/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all shadow-inner placeholder:italic"
                    />
                    <Button
                        size="icon"
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="absolute right-1.5 top-1.5 h-9 w-9 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                    >
                        <Send className="h-4 w-4" />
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
