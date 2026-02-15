"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, Send, Bot, User } from "lucide-react";
import { runAgenticDQMAction as runAgenticDQM } from "@/lib/agents/agentic-dqm/actions";
import { AgenticDQMResponse, AssessmentResult } from "@/lib/agents/agentic-dqm/types";

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    suggestedActions?: string[];
}

interface SelectionAssistantProps {
    onAssessmentUpdate?: (assessment: AssessmentResult) => void;
}

export function SelectionAssistant({ onAssessmentUpdate }: SelectionAssistantProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            role: 'assistant',
            content: "Hello! I am the Insight Broker. I can help you select the right RWD for your analysis. What are you looking to do today?",
            suggestedActions: ["Assess for Standard of Care", "Check Diagnosis Code completeness", "Find Switch Patients"]
        }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSendMessage(text: string) {
        if (!text.trim()) return;

        // Add User Message
        const userMsg: ChatMessage = { role: 'user', content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            // Call Agentic DQM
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

            // Handle Broker Result
            if (response.agent === 'Broker') {
                const brokerData = response.result;
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: brokerData.message,
                    suggestedActions: brokerData.suggestedActions
                }]);

                // Update Viz if present
                if (brokerData.visualization?.type === 'scorecard' && onAssessmentUpdate) {
                    const fitResult = brokerData.visualization.data;

                    // Map FitResult to AssessmentResult (Quick implementation)
                    onAssessmentUpdate({
                        datasetId: "ds-claims-2024",
                        datasetName: "Real-World Claims Data (Raw)",
                        fitScore: fitResult.score,
                        verdict: fitResult.verdict,
                        dimensionScores: {
                            timeliness: Math.max(fitResult.score - 5, 60),
                            completeness: Math.min(fitResult.score + 5, 99),
                            bias: 45,
                            granularity: 100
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

    return (
        <div className="flex flex-col h-[550px] border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-3 border-b border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                        <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-800 dark:text-slate-100">Selection Assistant</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Powered by Insight Broker</p>
                    </div>
                </div>
            </div>

            {/* Chat Area */}
            <ScrollArea className="flex-1 p-4">
                <div className="space-y-6">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <Avatar className="h-8 w-8 mt-1">
                                {msg.role === 'assistant' ? (
                                    <AvatarFallback className="bg-indigo-600 text-white"><Bot className="h-4 w-4" /></AvatarFallback>
                                ) : (
                                    <AvatarFallback className="bg-slate-200 text-slate-600"><User className="h-4 w-4" /></AvatarFallback>
                                )}
                            </Avatar>
                            <div className={`space-y-2 max-w-[80%]`}>
                                <div className={`p-3 rounded-lg text-sm leading-relaxed ${msg.role === 'user'
                                    ? 'bg-indigo-600 text-white rounded-tr-none'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none'
                                    }`}>
                                    {msg.content}
                                </div>
                                {msg.suggestedActions && (
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {msg.suggestedActions.map((action, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleSendMessage(action)}
                                                disabled={isLoading}
                                                className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 transition-colors"
                                            >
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
                            <Avatar className="h-8 w-8 mt-1">
                                <AvatarFallback className="bg-indigo-600 text-white"><Bot className="h-4 w-4" /></AvatarFallback>
                            </Avatar>
                            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg rounded-tl-none flex gap-1">
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950">
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }}
                    className="flex gap-2"
                >
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about data quality or suitability..."
                        disabled={isLoading}
                        className="flex-1 focus-visible:ring-indigo-500"
                    />
                    <Button type="submit" aria-label="Submit" disabled={isLoading || !input.trim()} size="icon" className="bg-indigo-600 hover:bg-indigo-700">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
}
