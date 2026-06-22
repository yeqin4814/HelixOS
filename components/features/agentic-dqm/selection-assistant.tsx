"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card";
import { Avatar, AvatarFallback } from "@/components/atomic/avatar";
import { ScrollArea } from "@/components/atomic/scroll-area";
import { Input } from "@/components/atomic/input";
import { Button } from "@/components/atomic/button";
import { Send, Bot, Cpu, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { runAgenticDQMAction as runAgenticDQM } from "@/packages/core/agents/src/agentic-dqm/actions";
import { AssessmentResult, toScore, toDatasetId, AgenticDQMResponse } from "@/packages/core/agents/src/agentic-dqm/types";

interface Message {
    role: 'user' | 'assistant';
    content: string;
    suggestedActions?: string[];
    intent?: string;
}

interface SelectionAssistantProps {
    onAssessmentUpdate?: (assessment: AssessmentResult) => void;
    className?: string;
}

/**
 * SelectionAssistant - Hardened Version
 * Implements US-012: Typed responses, dynamic suggested actions, and sticky input.
 */
export function SelectionAssistant({ onAssessmentUpdate, className }: SelectionAssistantProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Hello! I am the Quality Broker. I can help you evaluate dataset fitness for your analytical use case.",
            suggestedActions: ["Assess Standard of Care Fit", "Check Diagnosis Coverage", "Analyze Geographic Bias"]
        }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        if (scrollRef.current) {
            const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        }
    }, [messages, isLoading]);

    async function handleSendMessage(text: string) {
        if (!text.trim() || isLoading) return;

        const userMsg: Message = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            const response: AgenticDQMResponse = await runAgenticDQM({
                type: 'CHAT',
                payload: {
                    message: text,
                    context: {
                        userRole: 'Commercial Analyst',
                        currentProject: 'Standard of Care Analysis'
                    }
                }
            });

            if (response.agent === 'Broker') {
                const brokerData = response.result;
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: brokerData.message,
                    suggestedActions: brokerData.suggestedActions,
                    intent: brokerData.intent
                }]);

                // Update scorecard if visualization data is present
                if (brokerData.visualization?.type === 'scorecard' && onAssessmentUpdate) {
                    const fitResult = brokerData.visualization.data;
                    onAssessmentUpdate({
                        datasetId: toDatasetId(fitResult.datasetId || "ds-current"),
                        datasetName: fitResult.datasetName || "Current Dataset",
                        fitScore: toScore(fitResult.fitScore),
                        verdict: fitResult.verdict,
                        dimensionScores: {
                            timeliness: toScore(fitResult.dimensionScores?.timeliness || 85),
                            completeness: toScore(fitResult.dimensionScores?.completeness || 90),
                        },
                        fitProfile: {
                            cdeCoverage: toScore(fitResult.fitProfile?.cdeCoverage ?? 80),
                            longitudinalCoverage: toScore(fitResult.fitProfile?.longitudinalCoverage ?? 70),
                            granularityMatch: toScore(fitResult.dimensionScores?.granularity ?? fitResult.fitProfile?.granularityMatch ?? 100),
                            bias: toScore(fitResult.dimensionScores?.bias ?? fitResult.fitProfile?.bias ?? 45),
                            regulatory: {
                                frameId: 'internal-sop',
                                minimumIntrinsicIndex: toScore(70),
                                mandatoryRequirements: [],
                            },
                        },
                        reasoning: fitResult.reasoning || [],
                        risks: fitResult.risks || []
                    });
                }
            }
        } catch (error) {
            console.error("Selection Assistant Error:", error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "My knowledge engine is momentarily offline. Please retry your request."
            }]);
        } finally {
            setIsLoading(false);
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(input);
    };

    return (
        <Card className={cn("flex flex-col h-[700px] border-border bg-background/30 relative shadow-none overflow-hidden", className)}>
            {/* STICKY HEADER */}
            <CardHeader className="p-4 border-b border-border bg-muted/20 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center ring-4 ring-blue-50/10">
                        <Cpu className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <CardTitle className="text-[11px] font-black uppercase tracking-widest text-foreground">Quality Agent</CardTitle>
                        <CardDescription className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">Helix Intelligence Core</CardDescription>
                    </div>
                </div>
            </CardHeader>

            {/* MESSAGE AREA */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                <div className="space-y-4 pb-2">
                    {messages.map((m, i) => (
                        <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start gap-3")}>
                            {m.role === 'assistant' && (
                                <Avatar className="h-8 w-8 mt-1 border border-border shrink-0">
                                    <AvatarFallback className="bg-blue-600 text-white font-black"><Bot className="h-4 w-4" /></AvatarFallback>
                                </Avatar>
                            )}
                            <div className={cn(
                                "max-w-[85%] p-3 rounded-lg text-[11px] leading-relaxed font-medium transition-all animate-in fade-in slide-in-from-bottom-2",
                                m.role === 'user'
                                    ? "bg-blue-600 text-white rounded-tr-none"
                                    : "bg-muted/50 text-foreground/80 border border-border rounded-tl-none"
                            )}>
                                {m.content}
                                {m.suggestedActions && m.suggestedActions.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-3">
                                        {m.suggestedActions.map((action, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleSendMessage(action)}
                                                disabled={isLoading}
                                                className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-background border border-border rounded-full hover:bg-blue-50 hover:text-blue-600 hover:border-blue-400/50 transition-all active:scale-95 text-foreground/60 flex items-center gap-1.5"
                                            >
                                                <Sparkles className="h-2.5 w-2.5" />
                                                {action}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex gap-3">
                            <Avatar className="h-8 w-8 mt-1 border border-border">
                                <AvatarFallback className="bg-blue-600 text-white animate-pulse"><Bot className="h-4 w-4" /></AvatarFallback>
                            </Avatar>
                            <div className="p-3 bg-muted/50 rounded-lg rounded-tl-none border border-border flex gap-1 items-center">
                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground ml-2">Reasoning…</span>
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* STICKY INPUT AT BOTTOM */}
            <div className="p-4 border-t border-border bg-background/50 shrink-0">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Define your analysis intent…"
                        className="bg-background/80 border-border text-foreground placeholder:text-muted-foreground/50 text-[11px] h-10 focus-visible:ring-blue-600 rounded-lg"
                        aria-label="Chat input"
                    />
                    <Button type="submit" size="icon" disabled={isLoading || !input.trim()} className="h-10 w-10 shrink-0 bg-blue-600 hover:bg-blue-700 shadow-none rounded-lg" aria-label="Send message">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>
        </Card>
    );
}
