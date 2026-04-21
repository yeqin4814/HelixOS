import { Sparkles, MessageSquare, Send, Bot, Zap, Filter, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/atomic/badge";
import { motion } from "framer-motion";

import { Button } from "@/components/atomic/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/atomic/tooltip";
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
    const agents = Array.from(new Set(messages.filter(m => m.agent !== 'user').map(m => m.agent)));

    return (
        <div className="w-[340px] border-l border-slate-200/60 dark:border-slate-800/60 bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl flex flex-col shrink-0 relative overflow-hidden group/sidebar">
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
            
            <header className="p-6 border-b border-white/5 bg-white/5 backdrop-blur-3xl relative overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-emerald-500/5 pointer-events-none" />
                <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="h-10 w-10 rounded-2xl bg-indigo-600/20 flex items-center justify-center border border-indigo-500/30">
                                <Bot className="h-5 w-5 text-indigo-400" />
                            </div>
                            <motion.div 
                                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -top-1 -right-1 h-3 w-3 bg-success rounded-full blur-[2px] border-2 border-slate-950 px-0" 
                            />
                        </div>
                        <div>
                            <h2 className="text-sm font-black uppercase tracking-tighter text-white">Agent Roundtable</h2>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="h-1 w-1 rounded-full bg-success shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                                <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Sentient Sync Active</span>
                            </div>
                        </div>
                    </div>
                    <Badge variant="outline" className="bg-white/5 border-white/10 text-[10px] font-bold text-slate-400 px-2 py-0 h-6">
                        0{agents.length} Nodes
                    </Badge>
                </div>
            </header>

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
