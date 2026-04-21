
import React from 'react';
import { Send, ListFilter, CheckCircle2, FileDown } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { useFeedback } from "@/lib/hooks/use-feedback";
import { InlineStatus } from "@/components/atomic/inline-status";
import { Label } from "@/components/atomic/label";
import { Input } from "@/components/atomic/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/atomic/select";
import { type Stencil } from "@/lib/data/insights-data";
import { cn } from "@/lib/utils";

interface WorkflowStep {
    id: string;
    status: 'completed' | 'in-progress' | 'pending';
    label: string;
    description: string;
}

interface ChatHistoryProps {
    history: { 
        role: 'user' | 'assistant'; 
        content: string;
        workflow?: WorkflowStep[];
    }[];
}

export function WorkflowSteps({ steps }: { steps: WorkflowStep[] }) {
    return (
        <div className="mt-4 border-l-2 border-primary/20 ml-2 pl-4 space-y-4 py-1">
            {steps.map((step) => (
                <div key={step.id} className="relative group/step">
                    <div className={cn(
                        "absolute -left-[21px] top-1.5 h-4 w-4 rounded-full border-2 bg-background flex items-center justify-center transition-all",
                        step.status === 'completed' ? "border-success scale-110 shadow-sm" : 
                        step.status === 'in-progress' ? "border-primary animate-pulse" : "border-muted"
                    )}>
                        {step.status === 'completed' && <div className="h-1.5 w-1.5 bg-success rounded-full" />}
                    </div>
                    <div className="space-y-0.5">
                        <span className={cn(
                            "text-[10px] font-bold uppercase tracking-wider",
                            step.status === 'completed' ? "text-emerald-600" : 
                            step.status === 'in-progress' ? "text-primary" : "text-muted-foreground"
                        )}>
                            {step.label}
                        </span>
                        <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">
                            {step.description}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ChatHistory({ history }: ChatHistoryProps) {
    return (
        <div className="p-6 space-y-6 flex-shrink-0">
            {history.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                    <div className={cn(
                        "max-w-[85%] rounded-lg px-3 py-2 text-[13px] leading-relaxed shadow-sm",
                        msg.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground border border-border"
                    )}>
                        <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                        {msg.workflow && <WorkflowSteps steps={msg.workflow} />}
                    </div>
                </div>
            ))}
        </div>
    );
}

interface ParameterEditorProps {
    stencil: Stencil;
    parameters: Record<string, string | number | boolean>;
    onParameterChange: (id: string, value: string | number | boolean) => void;
}

export function ParameterEditor({ stencil, parameters, onParameterChange }: ParameterEditorProps) {
    return (
        <div className="mt-4 px-6 pb-10 space-y-6">
            <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-wider px-1">
                <ListFilter className="h-3 w-3" />
                Strategic Configuration
            </div>

            <div className="space-y-4 p-5 rounded-xl bg-muted/30 border border-border">
                {stencil.parameters.map((param: Stencil['parameters'][number]) => (
                    <div key={param.id} className="space-y-2 transition-all">
                        <Label htmlFor={param.id} className="text-[10px] font-bold text-foreground uppercase tracking-tight ml-1 flex items-center justify-between">
                            {param.label}
                            {param.type === 'range' && (
                                <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full font-bold">{parameters[param.id] ?? param.defaultValue}%</span>
                            )}
                        </Label>
                        {param.type === 'select' ? (
                            <Select
                                value={(parameters[param.id] ?? param.defaultValue) as string}
                                onValueChange={(val) => onParameterChange(param.id, val)}
                            >
                                <SelectTrigger id={param.id} className="h-9 bg-background border-border text-xs font-semibold shadow-sm rounded-lg focus:ring-2 focus:ring-primary/10 transition-all">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-lg border-border">
                                    {param.options?.map((opt: { label: string; value: string }) => (
                                        <SelectItem key={opt.value} value={opt.value} className="text-xs font-medium">
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ) : param.type === 'range' ? (
                            <div className="px-2 pt-2">
                                <input
                                    type="range"
                                    id={param.id}
                                    className="w-full h-2 bg-black/10 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                                    value={parameters[param.id] as number ?? param.defaultValue as number}
                                    onChange={(e) => onParameterChange(param.id, parseInt(e.target.value))}
                                    min={0}
                                    max={100}
                                />
                            </div>
                        ) : (
                            <Input
                                id={param.id}
                                value={(parameters[param.id] ?? param.defaultValue) as string | number}
                                onChange={(e) => onParameterChange(param.id, e.target.value)}
                                className="h-9 bg-background border-border text-xs font-semibold shadow-sm rounded-lg focus:ring-2 focus:ring-primary/10 transition-all"
                            />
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
    const feedback = useFeedback()
    return (
        <div className="p-5 border-t border-border bg-background mt-auto">
            <InlineStatus feedback={feedback.feedback} />
            {isDone ? (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider border border-emerald-100">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Analysis physicalized
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="h-10 border-border text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-muted transition-all" onClick={() => feedback.setSuccess("Downloading executive summary PDF...")}>
                            <FileDown className="h-4 w-4 mr-2" />
                            Briefing
                        </Button>
                        <Button size="sm" className="h-10 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm hover:opacity-90 transition-all" onClick={onReset}>
                            Reset
                        </Button>
                    </div>
                </div>
            ) : (
                <Button
                    className={cn(
                        "w-full h-11 text-[11px] font-bold uppercase tracking-wider transition-all shadow-sm rounded-lg",
                        isProcessing ? "bg-muted text-muted-foreground" : "bg-primary hover:bg-primary/90 text-primary-foreground"
                    )}
                    onClick={onRun}
                    disabled={isProcessing}
                >
                    {isProcessing ? (
                        <>
                            <div className="h-3.5 w-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin mr-2" />
                            Synthesizing...
                        </>
                    ) : (
                        "Execute Strategic Analysis"
                    )}
                </Button>
            )}
        </div>
    );
}
