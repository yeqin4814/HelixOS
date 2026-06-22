"use client"

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/atomic/button";
import { Stencil } from "@/lib/data/insights-data";
import { Sparkles, Send, Trash2 } from "lucide-react";
import { ChatHistory, ParameterEditor, ConciergeFooter } from "./panel-components";
import { cn } from "@/lib/utils";
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions";
import { useFeedback } from "@/lib/hooks/use-feedback";
import { InlineStatus } from "@/components/atomic/inline-status";

interface Message {
    role: 'user' | 'assistant';
    content: string;
    workflow?: { id: string; status: 'completed' | 'in-progress' | 'pending'; label: string; description: string }[];
}

interface InsightsAgentPanelProps {
    selectedStencil: Stencil | null;
    onReset: () => void;
}

export function InsightsAgentPanel({ selectedStencil, onReset }: InsightsAgentPanelProps) {
    const feedback = useFeedback();
    const [input, setInput] = useState('');
    const [history, setHistory] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Hello! I'm the Insights Concierge. Select a stencil from the Decision Board, or describe what you're looking for, and I'll help you map it to the right reusable analytic."
        }
    ]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isDone, setIsDone] = useState(false);
    const [parameters, setParameters] = useState<Record<string, any>>({});

    useEffect(() => {
        if (selectedStencil) {
            setHistory(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: `Great choice! I've loaded the **${selectedStencil.title}** stencil. I've pre-configured the parameters based on your role, but feel free to adjust them below or ask me to refine the cohort.`
                }
            ]);
            
            const defaults: Record<string, any> = {};
            selectedStencil.parameters.forEach(p => {
                defaults[p.id] = p.defaultValue;
            });
            setParameters(defaults);
            setIsDone(false);
        }
    }, [selectedStencil]);

    const handleParameterChange = (id: string, value: any) => {
        setParameters(prev => ({ ...prev, [id]: value }));
    };

    const handleSend = async () => {
        if (!input.trim() || isProcessing) return;

        const userMsg = input;
        setInput('');
        setHistory(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsProcessing(true);

        try {
            const res = await fetch('/api/insights/orchestrate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    request: userMsg,
                    context: { 
                        stencilId: selectedStencil?.id,
                        parameters 
                    }
                })
            });
            const data = await res.json();
            
            setHistory(prev => [...prev, {
                role: 'assistant',
                content: data.finalResponse || "I've processed your request."
            }]);
        } catch (error) {
            console.error("Orchestration failed", error);
            setHistory(prev => [...prev, {
                role: 'assistant',
                content: "I'm sorry, I encountered an error while processing your request."
            }]);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRun = async () => {
        setIsProcessing(true);
        try {
            let actionType: any = 'ExecuteAnalyticalStencil';
            const payload: any = { 
                stencilId: selectedStencil?.id,
                parameters 
            };

            if (selectedStencil?.id === 'kol-pathway-mapper') {
                actionType = 'ClusterHCPBehavior';
            } else if (selectedStencil?.id === 'unmet-need-analyzer') {
                actionType = 'IdentifyEvidenceGap';
            } else if (selectedStencil?.id === 'synthetic-control-arm') {
                actionType = 'SyntheticControlArm';
            } else if (selectedStencil?.id === 'budget-impact') {
                actionType = 'BudgetImpactSimulation';
            } else if (selectedStencil?.id === 'patient-journey-dropoff') {
                actionType = 'AnalyzePatientJourney';
            } else if (selectedStencil?.id === 'commercial-launch-trajectory') {
                actionType = 'AnalyzeCommercialLaunch';
            } else if (selectedStencil?.id === 'kol-patient-sentiment') {
                actionType = 'AnalyzePatientSentiment';
            } else if (selectedStencil?.id === 'trial-feasibility-design') {
                actionType = 'AnalyzeTrialFeasibility';
            } else if (selectedStencil?.id === 'ptrs-predictor') {
                actionType = 'AnalyzePTRS';
            } else if (selectedStencil?.id === 'dynamic-enrollment-forecaster') {
                actionType = 'AnalyzeEnrollment';
            } else if (selectedStencil?.id === 'protocol-site-burden') {
                actionType = 'AnalyzeSiteBurden';
            } else if (selectedStencil?.id === 'kol-impact-matrix') {
                actionType = 'AnalyzeKOLImpact';
            } else if (selectedStencil?.id === 'protocol-auto-generator') {
                actionType = 'AnalyzeProtocolDraft';
            } else if (selectedStencil?.id === 'ae-signal-prediction') {
                actionType = 'PredictAESignals';
            } else if (selectedStencil?.id === 'ad-board-clustering') {
                actionType = 'ClusterAdBoard';
            } else if (selectedStencil?.id === 'congress-summarizer') {
                actionType = 'SummarizeCongress';
            } else if (selectedStencil?.id === 'medtech-r&d-usability') {
                actionType = 'AnalyzeDeviceUsability';
            } else if (selectedStencil?.id === 'hospital-value-analysis') {
                actionType = 'SimulateHospitalValue';
            } else if (selectedStencil?.id === 'predictive-maintenance') {
                actionType = 'PredictDeviceMaintenance';
            }

            const result = await dispatchSemanticAction(actionType, payload);

            setHistory(prev => [...prev, {
                role: 'assistant',
                content: `**Execution Successful.** I've functionalized the **${selectedStencil?.title}** using the ${actionType} module. \n\n Analysis completed and registered in the Helix OS audit trail.`,
                workflow: (result as any)?.steps || (result as any)?.workflow
            }]);

            setIsDone(true);
            feedback.setSuccess(`Successfully physicalized ${selectedStencil?.title} via ${actionType}.`);
        } catch (error: any) {
            console.error("[UI] Action Error:", error);
            setHistory(prev => [...prev, {
                role: 'assistant',
                content: `I encountered an error while physicalizing this action: ${error.message}.`
            }]);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="h-full flex flex-col bg-card">
            {/* Header */}
            <div className="p-6 border-b border-border bg-card">
                <div className="flex items-center gap-4 relative z-10">
                    <div className="h-10 w-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-foreground tracking-tight flex items-center gap-2">
                            Insight Concierge
                        </h3>
                        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Strategic AI Orchestrator</p>
                    </div>
                    {selectedStencil && (
                        <Button variant="ghost" size="icon" className="ml-auto h-8 w-8 text-muted-foreground hover:text-destructive transition-colors" onClick={onReset}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto flex flex-col no-scrollbar">
                <ChatHistory history={history} />
                {selectedStencil && !isDone && (
                    <div className="animate-in fade-in slide-in-from-top-4 duration-700">
                        <ParameterEditor 
                            stencil={selectedStencil} 
                            parameters={parameters}
                            onParameterChange={handleParameterChange}
                        />
                    </div>
                )}
            </div>

            {/* Chat Input */}
            <div className="p-6 border-t border-border bg-muted/20 relative">
                <div className="relative group/input">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Refine strategic results..."
                        className="w-full h-11 pl-4 pr-12 rounded-lg border border-border bg-background text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/30 transition-all placeholder:text-muted-foreground/50 shadow-sm"
                    />
                    <Button
                        size="icon"
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="absolute right-1 top-1 h-9 w-9 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground transition-all shadow-sm"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
                <div className="flex items-center justify-center gap-2 mt-4">
                    <div className="h-1 w-1 rounded-full bg-border" />
                    <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">
                        Governed Intelligence • Real-Time RWD
                    </p>
                    <div className="h-1 w-1 rounded-full bg-border" />
                </div>
            </div>

            {/* Footer Actions */}
            <InlineStatus feedback={feedback.feedback} />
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
