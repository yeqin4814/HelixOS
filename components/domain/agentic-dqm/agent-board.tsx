import { Sparkles, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AgentPersonaType } from "./agent-badge";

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
 * Agent Board Sidebar for Proactive Roundtable (Phase 2)
 */
export const AgentBoard = ({ messages, onApplySuggestion }: AgentBoardProps) => {
    return (
        <div className="w-80 border-l border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col shrink-0">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-500" />
                    <span className="font-bold text-xs uppercase tracking-widest">Agent Roundtable</span>
                </div>
                <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200">Session: Active</Badge>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                {messages.map((m, i) => (
                    <div key={i} className={`flex flex-col gap-2 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2">
                            {m.agent === 'lex' && <Badge variant="secondary" className="text-[9px] bg-blue-100 text-blue-700">Lexicographer</Badge>}
                            {m.agent === 'provost' && <Badge variant="secondary" className="text-[9px] bg-emerald-100 text-emerald-700">Provost</Badge>}
                            {m.agent === 'scrivener' && <Badge variant="secondary" className="text-[9px] bg-indigo-100 text-indigo-700">Scrivener</Badge>}
                            {m.agent === 'mediator' && <Badge variant="secondary" className="text-[9px] bg-amber-100 text-amber-700">Mediator</Badge>}
                        </div>
                        <div className={`p-3 rounded-2xl text-xs shadow-sm max-w-[90%] ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-tl-none'}`}>
                            {m.content}
                            {m.suggestion && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="mt-2 w-full text-[10px] h-7 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20"
                                    onClick={() => onApplySuggestion(m.suggestion!)}
                                >
                                    Apply Logic Correction
                                </Button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <div className="relative">
                    <input
                        className="w-full text-xs bg-slate-100 dark:bg-slate-800 border-none rounded-xl py-2 px-4 focus:ring-1 focus:ring-indigo-500 pr-10"
                        placeholder="Ask the team..."
                    />
                    <MessageSquare className="absolute right-3 top-2 h-4 w-4 text-slate-400" />
                </div>
            </div>
        </div>
    );
};
