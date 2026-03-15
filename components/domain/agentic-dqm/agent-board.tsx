import { Sparkles, MessageSquare, Send, Bot, Zap, Filter, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AgentPersonaType, AGENT_CONFIGS } from "./agent-badge";

export interface AgentMessage {
    agent: AgentPersonaType | 'user';
    role: 'assistant' | 'user';
    content: string;
    suggestion?: string;
}

interface AgentBoardProps {
    messages: AgentMessage[];
    onApplySuggestion: (m: string) => void;
}

/**
 * Agent Board Sidebar for Proactive Roundtable (Extreme Premium)
 */
export const AgentBoard = ({ messages, onApplySuggestion }: AgentBoardProps) => {
    return (
        <div className="w-[340px] border-l border-slate-200/60 dark:border-slate-800/60 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl flex flex-col shrink-0 relative overflow-hidden group/sidebar">
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
            
            <div className="px-6 py-5 border-b border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between relative z-10">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">Node Cluster: Alpha</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <h3 className="font-bold text-sm text-foreground">OMOP Roundtable</h3>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/50">
                        <Filter className="h-3.5 w-3.5 text-slate-500" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/50">
                        <MoreHorizontal className="h-3.5 w-3.5 text-slate-500" />
                    </Button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar relative z-10">
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-20 grayscale">
                        <Bot className="h-8 w-8 mb-4 text-muted-foreground" />
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Waiting for Agent Synthesis...</p>
                    </div>
                )}
                {messages.map((m, i) => {
                    const isAgent = m.role === 'assistant';
                    const config = isAgent && m.agent !== 'user' ? AGENT_CONFIGS[m.agent as AgentPersonaType] : null;
                    const Icon = config?.icon || Bot;

                    return (
                        <div key={i} className={`flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${!isAgent ? 'items-end' : 'items-start'}`}>
                            {isAgent && config && (
                                <div className="flex items-center gap-2 px-1">
                                    <div className={`h-6 w-6 rounded-lg ${config.bg} flex items-center justify-center`}>
                                        <Icon className={`h-3 w-3 ${config.color}`} />
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${config.color}`}>{config.label}</span>
                                    <span className="text-[9px] text-muted-foreground font-mono">• {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                            )}
                            <div className={`relative px-4 py-3.5 text-xs transition-all duration-300 group shadow-sm ${!isAgent ? 'bg-primary text-primary-foreground rounded-xl rounded-tr-none' : 'bg-card border border-border rounded-xl rounded-tl-none text-foreground'}`}>
                                <p className="leading-relaxed font-medium">{m.content}</p>
                                {m.suggestion && (
                                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50">
                                        <Button
                                            size="sm"
                                            className="w-full text-[10px] h-8 bg-primary/5 text-primary border border-primary/10 hover:bg-primary/10 font-bold uppercase tracking-wider rounded-lg shadow-none"
                                            onClick={() => onApplySuggestion(m.suggestion!)}
                                        >
                                            <Zap className="h-3 w-3 mr-2" />
                                            Inject Suggestion
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="p-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border-t border-slate-200/40 dark:border-slate-800/40 relative z-20">
                <div className="relative group/input">
                    <div className="relative flex items-center bg-muted/30 rounded-xl p-1 border border-border group-focus-within/input:border-primary/30 transition-all">
                        <input
                            className="flex-1 text-xs bg-transparent border-none py-2 px-3 focus:ring-0 placeholder:text-muted-foreground/40 font-medium text-foreground"
                            placeholder="Message the roundtable..."
                        />
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button size="icon" className="h-8 w-8 bg-primary text-primary-foreground rounded-lg transition-all shadow-sm">
                                        <Send className="h-3.5 w-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-[10px] font-bold uppercase tracking-wider">Transmit</TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                </div>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-1000" />
        </div>
    );
};
