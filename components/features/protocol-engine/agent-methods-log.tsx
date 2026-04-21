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
    CheckCircle2,
    Lock,
    Terminal,
    Eye
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/atomic/scroll-area"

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
        <div className="flex flex-col h-full bg-[#0A0B10] border-l border-white/5 shadow-2xl relative overflow-hidden">
            {/* Header / Institutional Branding */}
            <div className="p-6 border-b border-white/5 bg-[#0D0E15]/80 backdrop-blur-xl flex flex-col gap-1 relative z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-glow shadow-primary/10">
                            <Terminal className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Institutional Trace</h3>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-success/10 px-2 py-0.5 rounded-lg border border-success/20">
                        <div className="h-1 w-1 rounded-full bg-success animate-pulse" />
                        <span className="text-[9px] font-black text-success uppercase tracking-widest">Live Kernel</span>
                    </div>
                </div>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-2">Audit trail of autonomous agent handshakes and tool executions.</p>
            </div>

            <ScrollArea className="flex-1 px-2">
                <div className="p-4 space-y-8 relative py-8">
                    {/* Continuous Timeline Line */}
                    <div className="absolute left-[33px] top-6 bottom-6 w-[2px] bg-slate-800/50 rounded-full" />
                    
                    {steps.map((step, idx) => (
                        <div key={step.id} className="relative pl-10 group">
                            {/* Icon Visual */}
                            <div className={cn(
                                "absolute left-[22px] top-0 h-6 w-6 rounded-lg flex items-center justify-center border border-white/5 transition-all duration-300 z-10 shadow-lg group-hover:scale-110",
                                step.type === 'tool' && "bg-blue-600/20 text-blue-400 border-blue-500/30",
                                step.type === 'thought' && "bg-amber-600/20 text-amber-400 border-warning/30",
                                step.type === 'governance' && "bg-emerald-600/20 text-emerald-400 border-success/30",
                                step.type === 'error' && "bg-rose-600/20 text-rose-400 border-rose-500/30",
                                step.type === 'result' && "bg-slate-700/40 text-slate-300 border-slate-500/30"
                            )}>
                                {step.type === 'tool' && <Wrench className="h-3 w-3" />}
                                {step.type === 'thought' && <BrainCircuit className="h-3 w-3" />}
                                {step.type === 'governance' && <ShieldCheck className="h-3 w-3" />}
                                {step.type === 'error' && <AlertCircle className="h-3 w-3" />}
                                {step.type === 'result' && <CheckCircle2 className="h-3 w-3" />}
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-black text-primary uppercase tracking-widest underline decoration-primary/20 bg-primary/5 px-2 py-0.5 rounded-md">
                                            {step.agent.split(' ')[0]}
                                        </span>
                                        <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">{step.timestamp}</span>
                                    </div>
                                    {step.source && (
                                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{step.source}</span>
                                            <Eye className="h-2.5 w-2.5 text-slate-500" />
                                        </div>
                                    )}
                                </div>
                                
                                <div className="space-y-1">
                                    <h4 className="text-[11px] font-black text-slate-200 uppercase tracking-tight group-hover:text-primary transition-colors">{step.action}</h4>
                                    <div className="relative group/expanded">
                                        <p className="text-[10px] text-slate-400/80 leading-relaxed font-bold uppercase tracking-tight line-clamp-2 group-hover:line-clamp-none transition-all duration-500">
                                            {step.detail}
                                        </p>
                                    </div>
                                </div>
                                
                                {step.type === 'governance' && (
                                    <div className="flex items-center gap-2 mt-2 bg-success/5 p-1.5 rounded-lg border border-success/10">
                                        <Lock className="h-3 w-3 text-success" />
                                        <span className="text-[8px] font-black text-success uppercase tracking-widest">Policy Anchored</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    )
}
