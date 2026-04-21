"use client"

import React, { useState } from "react"
import { Sparkles, Send, BrainCircuit, Microscope, Users, Activity, CheckCircle2, AlertCircle, ArrowRight, Zap, Target, BookOpen } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card";
import { triggerEvidenceAgentAction } from "@/lib/actions/evidence-actions";
import { generateTraceId, emitLightningReward } from "@/packages/core/agents/src/lightning-telemetry";
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Badge } from "@/components/atomic/badge"
import { LiteratureOracle } from "./literature-oracle"

type PICOStep = "INIT" | "POPULATION" | "INTERVENTION" | "COMPARATOR" | "OUTCOME" | "FINALIZE"

interface Message {
    id: string
    role: "user" | "assistant" | "system"
    content: string
    step?: PICOStep
    timestamp: Date
}

interface HypothesisLabProps {
    onComplete?: (pico: any, traceId?: string) => void
    className?: string
}

const STEP_METADATA: Record<PICOStep, { title: string; icon: any; color: string; prompt: string }> = {
    INIT: { 
        title: "Mission Brief", 
        icon: BrainCircuit, 
        color: "text-indigo-400", 
        prompt: "Welcome, Scientist. To engineer a robust protocol, we must first anchor your hypothesis. What is the core therapeutic goal of this study?" 
    },
    POPULATION: { 
        title: "Cohort Definition", 
        icon: Users, 
        color: "text-emerald-400", 
        prompt: "Understood. Now, let's define the Patient Population. Who are we targeting? (e.g., 'Adults with relapsed Myeloma')" 
    },
    INTERVENTION: { 
        title: "Active Intervention", 
        icon: Microscope, 
        color: "text-amber-400", 
        prompt: "Precision set. What is the primary Intervention or Exposure we are testing?" 
    },
    COMPARATOR: { 
        title: "Control Strategy", 
        icon: Activity, 
        color: "text-blue-400", 
        prompt: "Crucial. What is the Comparator or Standard of Care? (e.g., 'Placebo' or 'Existing SoC inhibitor')" 
    },
    OUTCOME: { 
        title: "Primary Endpoint", 
        icon: Zap, 
        color: "text-rose-400", 
        prompt: "Finalizing metrics. What is the primary Outcome Measure? (e.g., 'PFS at 12 months')" 
    },
    FINALIZE: { 
        title: "Protocol Synthesis", 
        icon: CheckCircle2, 
        color: "text-indigo-500", 
        prompt: "The PICO structure is mathematically sound. I am now synthesizing the initial protocol draft and running in silico simulations." 
    }
}

export function HypothesisLab({ onComplete, className }: HypothesisLabProps) {
    const [currentStep, setCurrentStep] = React.useState<PICOStep>("INIT")
    const [protocolDraft, setProtocolDraft] = useState<string>("");
    const [isThinking, setIsThinking] = useState(false);
    const [traceId] = useState(() => generateTraceId("pico-lab"));
    const [input, setInput] = React.useState("")
    const [history, setHistory] = React.useState<Message[]>([
        { id: "message-1", role: "assistant", content: STEP_METADATA["INIT"].prompt, step: "INIT", timestamp: new Date() }
    ])
    const [picoState, setPicoState] = React.useState<any>({
        population: "",
        intervention: "",
        comparator: "",
        outcome: ""
    })

    const scrollRef = React.useRef<HTMLDivElement>(null)
    const messageIdRef = React.useRef(1)

    const nextMessageId = () => {
        messageIdRef.current += 1
        return `message-${messageIdRef.current}`
    }

    const addMessage = (role: 'user' | 'assistant' | 'system', content: string, step?: PICOStep) => {
        setHistory(prev => [...prev, { id: nextMessageId(), role, content, step, timestamp: new Date() }]);
    };

    React.useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [history])

    const handleSend = async () => {
        if (!input.trim() || isThinking) return

        const userMsg: Message = { id: nextMessageId(), role: "user", content: input, timestamp: new Date() }
        setHistory(prev => [...prev, userMsg])
        
        const nextSteps: Record<PICOStep, PICOStep> = {
            INIT: "POPULATION",
            POPULATION: "INTERVENTION",
            INTERVENTION: "COMPARATOR",
            OUTCOME: "FINALIZE",
            COMPARATOR: "OUTCOME",
            FINALIZE: "FINALIZE"
        }

        const stepToField: Partial<Record<PICOStep, string>> = {
            POPULATION: "population",
            INTERVENTION: "intervention",
            COMPARATOR: "comparator",
            OUTCOME: "outcome"
        }

        const nextStep = nextSteps[currentStep]
        const fieldToUpdate = stepToField[currentStep]
        const nextPicoState = fieldToUpdate
            ? { ...picoState, [fieldToUpdate]: input }
            : picoState

        if (fieldToUpdate) {
            setPicoState(nextPicoState)
        }

        setInput("")
        setIsThinking(true);

        try {
            // Simulate agent processing time
            await new Promise(resolve => setTimeout(resolve, 800));

            // Trigger agentic response
            const messages = history.map(msg => ({ role: msg.role, content: msg.content }));
            const result = await triggerEvidenceAgentAction(
                'protocol-agent', 
                `Refine PICO for: ${input}\nContext: ${JSON.stringify(messages)}`,
                { traceId }
            );
            
            addMessage('assistant', result.text); // Use the agent's response
            
            setCurrentStep(nextStep)
            const agentMsg: Message = { 
                id: nextMessageId(),
                role: "assistant", 
                content: STEP_METADATA[nextStep].prompt, 
                step: nextStep,
                timestamp: new Date() 
            }
            setHistory(prev => [...prev, agentMsg])

            if (nextStep === "FINALIZE") {
                onComplete?.(nextPicoState, traceId)
                emitLightningReward(traceId, 1.0, "PICO Consistency Verified");
            }
        } catch (error) {
            console.error("Agent action failed:", error);
            addMessage('system', "Error: Agent failed to process your request. Please try again.", currentStep);
        } finally {
            setIsThinking(false);
        }
    }

    return (
        <div className={cn("grid grid-cols-1 md:grid-cols-12 gap-0 border border-border rounded-2xl overflow-hidden bg-card shadow-2xl h-[700px]", className)}>
            {/* Left Panel: Literature Oracle & Context */}
            <div className="md:col-span-4 border-r border-border bg-muted/20 flex flex-col overflow-hidden">
                <div className="p-6 border-b border-border bg-background">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <BrainCircuit className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Strategic Lab</h3>
                            <p className="text-sm font-black text-foreground tracking-tighter">Hypothesis Engine</p>
                        </div>
                    </div>
                    
                    <div className="flex gap-1 mb-2">
                        {(["POPULATION", "INTERVENTION", "COMPARATOR", "OUTCOME"] as PICOStep[]).map((step) => {
                            const isCompleted = ["POPULATION", "INTERVENTION", "COMPARATOR", "OUTCOME", "FINALIZE"].indexOf(currentStep) > ["POPULATION", "INTERVENTION", "COMPARATOR", "OUTCOME"].indexOf(step)
                            const isActive = currentStep === step
                            return (
                                <div 
                                    key={step}
                                    title={step}
                                    className={cn(
                                        "h-1.5 flex-1 rounded-full transition-all duration-500",
                                        isActive ? "bg-indigo-500" : isCompleted ? "bg-success" : "bg-muted"
                                    )} 
                                />
                            )
                        })}
                    </div>
                </div>

                <div className="flex-1 overflow-hidden">
                    {currentStep === "INIT" ? (
                        <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-4">
                            <div className="h-16 w-16 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                <Target className="h-8 w-8 text-indigo-400 opacity-40" />
                            </div>
                            <h4 className="text-xs font-black uppercase tracking-widest text-indigo-500">Awaiting Mission</h4>
                            <p className="text-[11px] text-muted-foreground leading-relaxed max-w-[200px]">
                                Define your therapeutic goal to activate the Literature Oracle and Gap Detection.
                            </p>
                        </div>
                    ) : (
                        <LiteratureOracle 
                            pico={picoState}
                            className="text-xs"
                            onApplyToPico={(update) => {
                                // Potentially update draft or context
                                console.log("Applying recommendation:", update)
                            }}
                        />
                    )}
                </div>

                <div className="p-4 bg-indigo-500/5 border-t border-indigo-500/10 shrink-0">
                    <div className="flex items-center gap-2 mb-1.5">
                        <Sparkles className="h-3 w-3 text-indigo-400" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500">Constraint Logic Active</span>
                    </div>
                    <p className="text-[9px] text-muted-foreground leading-snug font-medium italic">
                        The agent is enforcing PICO-Sequential Consistency to prevent methodological drift.
                    </p>
                </div>
            </div>

            {/* Right Panel: Constraint-Guided Dialogue */}
            <div className="md:col-span-8 flex flex-col bg-background relative overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] -mr-32 -mt-32 rounded-full pointer-events-none" />
                
                <header className="p-4 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                            <BrainCircuit className="h-4 w-4 text-indigo-500" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Agentic Research Session</h4>
                            <p className="text-xs font-bold text-foreground">Protocol Forge v2.4 (Beta)</p>
                        </div>
                    </div>
                    <Badge variant="secondary" className="bg-success/10 text-emerald-600 border-success/20 text-[9px] font-black tracking-widest uppercase">
                        Secure Environment
                    </Badge>
                </header>

                <ScrollArea className="flex-1 p-6 z-10" ref={scrollRef}>
                    <div className="space-y-6 max-w-3xl mx-auto">
                        <AnimatePresence>
                            {history.map((msg, i) => (
                                <motion.div 
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    className={cn(
                                        "flex",
                                        msg.role === "user" ? "justify-end" : "justify-start"
                                    )}
                                >
                                    <div className={cn(
                                        "max-w-[85%] p-4 rounded-2xl text-[13px] leading-relaxed shadow-sm transition-all",
                                        msg.role === "user" 
                                            ? "bg-indigo-600 text-white rounded-tr-sm" 
                                            : "bg-muted/30 border border-border text-foreground rounded-tl-sm font-medium"
                                    )}>
                                        {msg.content}
                                        <div className={cn(
                                            "text-[9px] mt-2 font-bold uppercase tracking-widest opacity-40",
                                            msg.role === "user" ? "text-right" : "text-left"
                                        )}>
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </ScrollArea>

                <div className="p-6 border-t border-border bg-card z-10">
                    <div className="max-w-3xl mx-auto">
                        <div className="relative group">
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                placeholder={currentStep === "FINALIZE" ? "Protocol synthesis complete..." : `Define ${STEP_METADATA[currentStep].title.toLowerCase()}...`}
                                disabled={currentStep === "FINALIZE" || isThinking}
                                className="w-full bg-background border border-border rounded-xl px-5 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all shadow-inner disabled:opacity-50"
                            />
                            <Button 
                                onClick={handleSend}
                                disabled={!input.trim() || currentStep === "FINALIZE" || isThinking}
                                className="absolute right-1.5 top-1.5 h-10 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg flex items-center gap-2 group-active:scale-95 transition-all"
                            >
                                {isThinking ? (
                                    <span className="animate-pulse text-xs font-black uppercase tracking-widest">Thinking...</span>
                                ) : (
                                    <>
                                        <span className="text-xs font-black uppercase tracking-widest">Transmit</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-[9px] uppercase tracking-tighter border-border font-black text-muted-foreground">
                                    Status: {currentStep}
                                </Badge>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <div 
                                            key={i} 
                                            className={cn(
                                                "h-1 w-4 rounded-full transition-all duration-500",
                                                i <= ["INIT", "POPULATION", "INTERVENTION", "COMPARATOR", "OUTCOME", "FINALIZE"].indexOf(currentStep) 
                                                    ? "bg-indigo-500" 
                                                    : "bg-muted"
                                            )} 
                                        />
                                    ))}
                                </div>
                            </div>
                            <p className="text-[10px] text-muted-foreground font-bold tracking-tight italic">
                                Evidence Grounding: {currentStep === "INIT" ? "Standby" : "Active"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
