"use client"

import { 
    Microscope, 
    MessageSquare, 
    ExternalLink, 
    FileText,
    ShieldCheck,
    AlertCircle,
    ChevronDown,
    BrainCircuit,
    Wrench,
    CheckCircle2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"

export interface MethodStep {
    id: string;
    agent: string;
    action: string;
    detail: string;
    timestamp: string;
    type: 'tool' | 'thought' | 'result' | 'error' | 'governance';
    source?: string;
}

interface AgentMethodsLogProps {
    steps: MethodStep[];
}

export default function AgentMethodsLog({ steps }: AgentMethodsLogProps) {
    return (
        <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/20 border-l border-slate-200 dark:border-slate-800">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <BrainCircuit className="h-4 w-4 text-indigo-500" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">Agent Methods Log</h3>
                </div>
                <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-medium text-slate-500 uppercase">Live Trace</span>
                </div>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                    {steps.map((step, idx) => (
                        <div key={step.id} className="relative pl-6 pb-4 group">
                            {/* Vertical Line */}
                            {idx !== steps.length - 1 && (
                                <div className="absolute left-[11px] top-6 bottom-0 w-[1px] bg-slate-200 dark:bg-slate-800" />
                            )}
                            
                            {/* Icon Circle */}
                            <div className={cn(
                                "absolute left-0 top-1 h-6 w-6 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-950 z-10",
                                step.type === 'tool' && "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400",
                                step.type === 'thought' && "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400",
                                step.type === 'governance' && "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400",
                                step.type === 'error' && "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400",
                                step.type === 'result' && "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            )}>
                                {step.type === 'tool' && <Wrench className="h-3 w-3" />}
                                {step.type === 'thought' && <BrainCircuit className="h-3 w-3" />}
                                {step.type === 'governance' && <ShieldCheck className="h-3 w-3" />}
                                {step.type === 'error' && <AlertCircle className="h-3 w-3" />}
                                {step.type === 'result' && <CheckCircle2 className="h-3 w-3" />}
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                                        {step.agent} • {step.timestamp}
                                    </span>
                                    {step.source && (
                                        <a href="#" className="text-[10px] text-indigo-500 hover:underline flex items-center gap-0.5 font-bold">
                                            Source <ExternalLink className="h-2 w-2" />
                                        </a>
                                    )}
                                </div>
                                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{step.action}</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-mono bg-white/40 dark:bg-white/5 p-2 rounded-lg border border-slate-100 dark:border-white/5">
                                    {step.detail}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    )
}
