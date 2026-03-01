
import React from 'react';
import { Send, ListFilter, CheckCircle2, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Stencil } from "@/lib/insights-data";
import { cn } from "@/lib/utils";

interface ChatHistoryProps {
    history: { role: 'user' | 'assistant'; content: string }[];
}

export function ChatHistory({ history }: ChatHistoryProps) {
    return (
        <div className="p-4 space-y-4 flex-shrink-0">
            {history.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={cn(
                        "max-w-[90%] rounded-2xl px-3 py-2 text-xs leading-relaxed shadow-sm",
                        msg.role === "user"
                            ? "bg-emerald-600 text-white rounded-tr-sm"
                            : "bg-slate-100 text-slate-700 border border-slate-200 rounded-tl-sm"
                    )}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}

interface ParameterEditorProps {
    stencil: Stencil;
}

export function ParameterEditor({ stencil }: ParameterEditorProps) {
    return (
        <div className="mt-2 px-4 pb-6 space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">
                <ListFilter className="h-3 w-3" />
                Configuration
            </div>

            <div className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                {stencil.parameters.map((param) => (
                    <div key={param.id} className="space-y-1.5">
                        <Label htmlFor={param.id} className="text-[11px] font-bold text-slate-600 ml-1">{param.label}</Label>
                        {param.type === 'select' ? (
                            <Select defaultValue={param.defaultValue as string}>
                                <SelectTrigger id={param.id} className="h-8 bg-white border-slate-200 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {param.options?.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value} className="text-xs">
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ) : (
                            <Input id={param.id} defaultValue={param.defaultValue as string} className="h-8 bg-white text-xs" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

interface ConciergeFooterProps {
    isDone: boolean;
    isProcessing: boolean;
    onRun: () => void;
    onReset: () => void;
}

export function ConciergeFooter({ isDone, isProcessing, onRun, onReset }: ConciergeFooterProps) {
    const { showToast } = useToast()
    return (
        <div className="p-4 border-t border-slate-100 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            {isDone ? (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-100">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Actionable Insights Ready
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="h-9 border-slate-200 text-xs font-bold text-slate-700" onClick={() => showToast({ title: "Briefing Generated", description: "Downloading executive summary PDF...", type: "info" })}>
                            <FileDown className="h-3.5 w-3.5 mr-1.5" />
                            Briefing
                        </Button>
                        <Button size="sm" className="h-9 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold" onClick={onReset}>
                            New Analytics
                        </Button>
                    </div>
                </div>
            ) : (
                <Button
                    className={cn(
                        "w-full h-10 text-xs font-bold transition-all shadow-md",
                        isProcessing ? "bg-slate-200 text-slate-400" : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    )}
                    onClick={onRun}
                    disabled={isProcessing}
                >
                    {isProcessing ? (
                        <>
                            <div className="h-3 w-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin mr-2" />
                            Running Stencil...
                        </>
                    ) : (
                        <div className="flex items-center justify-center">
                            {/* Assuming Play icon is needed here, using a simpler representation for now or import it */}
                            Execute Analytics
                        </div>
                    )}
                </Button>
            )}
        </div>
    );
}
