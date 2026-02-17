"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Bot, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import { runAgenticDQMAction as runAgenticDQM } from "@/lib/agents/agentic-dqm/actions";
import { AssessmentResult, toScore, toDatasetId } from "@/lib/agents/agentic-dqm/types";

interface Message {
    role: 'user' | 'assistant';
    content: string;
    suggestedActions?: string[];
}

/**
 * SRP: Component for rendering a single chat message.
 */
function ChatBubble({
    message,
    onActionClick,
    isDisabled
}: {
    message: Message;
    onActionClick: (text: string) => void;
    isDisabled: boolean;
}) {
    return (
        <div className={cn("flex", message.role === 'user' ? "justify-end" : "justify-start gap-3")}>
            {message.role === 'assistant' && (
                <Avatar className="h-8 w-8 mt-1 border border-border shrink-0">
                    <AvatarFallback className="bg-blue-600 text-white font-black"><Bot className="h-4 w-4" /></AvatarFallback>
                </Avatar>
            )}
            <div className={cn(
                "max-w-[85%] p-3 rounded-2xl text-[11px] leading-relaxed font-medium transition-all animate-in fade-in slide-in-from-bottom-2",
                message.role === 'user'
                    ? "bg-blue-600 text-white rounded-tr-none"
                    : "bg-muted/50 text-foreground/80 border border-border rounded-tl-none"
            )}>
                {message.content}
                {message.suggestedActions && (
                    <div className="flex flex-wrap gap-2 pt-3">
                        {message.suggestedActions.map((action, idx) => (
                            <button
                                key={idx}
                                onClick={() => onActionClick(action)}
                                disabled={isDisabled}
                                className="px-3 py-1.5 text-[11px] font-black uppercase tracking-widest bg-background/50 border border-border rounded-full hover:bg-muted/50 hover:text-blue-600 hover:border-blue-400/50 transition-all active:scale-95 text-foreground/60"
                            >
                                {action}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

interface SelectionAssistantProps {
    onAssessmentUpdate?: (assessment: AssessmentResult) => void;
    className?: string;
}

export function SelectionAssistant({ onAssessmentUpdate, className }: SelectionAssistantProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Hello! I am the quality agent. I can help you select the use case for your analysis.",
            suggestedActions: ["Assess for Standard of Care", "Check Diagnosis Code completeness", "Find Switch Patients"]
        }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSendMessage(text: string) {
        if (!text.trim()) return;

        const userMsg: Message = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await runAgenticDQM({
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
                    suggestedActions: brokerData.suggestedActions
                }]);

                if (brokerData.visualization?.type === 'scorecard' && onAssessmentUpdate) {
                    const fitResult = brokerData.visualization.data;

                    onAssessmentUpdate({
                        datasetId: toDatasetId("ds-claims-2024"),
                        datasetName: "Real-World Claims Data (Raw)",
                        fitScore: toScore(fitResult.fitScore),
                        verdict: fitResult.verdict,
                        dimensionScores: {
                            timeliness: toScore(fitResult.dimensionScores?.timeliness || 85),
                            completeness: toScore(fitResult.dimensionScores?.completeness || 90),
                            bias: toScore(fitResult.dimensionScores?.bias || 45),
                            granularity: toScore(fitResult.dimensionScores?.granularity || 100)
                        },
                        reasoning: fitResult.reasoning || [],
                        risks: fitResult.risks || []
                    });
                }
            }
        } catch (error) {
            console.error("Chat Error:", error);
            setMessages(prev => [...prev, { role: 'assistant', content: "I encountered an error connecting to the Knowledge Base. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(input);
    };

    return (
        <Card className={cn("flex flex-col h-[700px] border-border bg-background/30 relative shadow-none", className)}>
            <CardHeader className="p-4 border-b border-border bg-muted/20">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center ring-4 ring-blue-50/10">
                        <Cpu className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <CardTitle className="text-[11px] font-black uppercase tracking-widest text-foreground">Quality Agent</CardTitle>
                        <CardDescription className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">Helix Intelligence Core</CardDescription>
                    </div>
                </div>
            </CardHeader>

            <div className="p-4 border-b border-border bg-muted/10">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Use case in mind..."
                        className="bg-background/50 border-border text-foreground placeholder:text-muted-foreground/50 text-xs h-10 focus-visible:ring-blue-600 rounded-xl"
                    />
                    <Button type="submit" size="icon" className="h-10 w-10 shrink-0 bg-blue-600 hover:bg-blue-700 shadow-none">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>

            <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                    {messages.map((m, i) => (
                        <ChatBubble
                            key={i}
                            message={m}
                            onActionClick={handleSendMessage}
                            isDisabled={isLoading}
                        />
                    ))}
                    {isLoading && (
                        <div className="flex gap-3">
                            <Avatar className="h-8 w-8 mt-1 border border-border">
                                <AvatarFallback className="bg-blue-600 text-white animate-pulse"><Bot className="h-4 w-4" /></AvatarFallback>
                            </Avatar>
                            <div className="p-3 bg-muted/50 rounded-2xl rounded-tl-none border border-border flex gap-1">
                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </Card>
    );
}
