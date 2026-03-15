"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Bot, User, Sparkles, Activity, AlertTriangle, CheckCircle2, X, BrainCircuit, Mic, ChevronDown, Zap, Database } from "lucide-react"
import { cn } from "@/lib/utils"

// --- Mocked EASL Response for Demo ---
const MOCK_JARVIS_RESPONSE = {
    text: "Analyzing the clinical feasibility of Asset-X in NSCLC (Non-Small Cell Lung Cancer).\n\nBased on current epidemiological data mapping to DOID:3908, I have identified a 12% increase in target population within the EU-5 region. \n\nI have cross-referenced the 'Oncology Gold Standard' schema and found that current enrollment trends are 4% above the original baseline. I recommend activating the 'Predictive Maintenance' agent for the primary feed.",
    reasoning: [
        { agent: "Context Curator", action: "Mapping 'NSCLC' to DOID:3908 via HDO Ontology.", status: "Success" },
        { agent: "Notebook Accelerator", action: "Querying semantic model 'Global Prevalence' for EU-5.", status: "Success" },
        { agent: "DataOps Sentinel", action: "Verifying feed latency for 'Oncology Gold Standard'.", status: "Healthy" }
    ]
}

export function JarvisThreads() {
    const [messages, setMessages] = useState<any[]>([
        { role: "assistant", content: "Welcome back, Lead. Protocol J.A.R.V.I.S. is active. How can I assist with your workspace today?", persona: 'JARVIS' }
    ])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" })
        }
    }, [messages])

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!input.trim() || isLoading) return

        const userMsg = { role: "user", content: input }
        setMessages(prev => [...prev, userMsg])
        setInput("")
        setIsLoading(true)

        // Mock delay for agent response
        setTimeout(() => {
            setMessages(prev => [...prev, {
                role: "assistant",
                content: MOCK_JARVIS_RESPONSE.text,
                reasoning: MOCK_JARVIS_RESPONSE.reasoning,
                persona: 'JARVIS'
            }])
            setIsLoading(false)
        }, 1500)
    }

    return (
        <div className="flex flex-col h-full w-full bg-black/10 border-white/5 shadow-2xl overflow-hidden">
            {/* Header */}
            <header className="p-6 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm tracking-tight text-white">Active Thread</h3>
                        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Protocol J.A.R.V.I.S.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                        <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">SYNCED</span>
                    </div>
                </div>
            </header>

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-6">
                <div className="space-y-8">
                    {messages.map((m, i) => (
                        <div key={i} className={cn("flex gap-5", m.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                            <div className={cn(
                                "h-10 w-10 shrink-0 rounded-xl flex items-center justify-center border",
                                m.role === 'assistant'
                                    ? "bg-primary/10 border-primary/30 text-primary"
                                    : "bg-white/5 border-white/10 text-muted-foreground"
                            )}>
                                {m.role === 'assistant' ? <BrainCircuit className="h-5 w-5" /> : <User className="h-5 w-5" />}
                            </div>

                            <div className={cn("flex flex-col gap-3 max-w-[85%]", m.role === 'user' ? 'items-end' : 'items-start')}>
                                <div className={cn(
                                    "rounded-xl p-4 text-sm leading-relaxed",
                                    m.role === 'user'
                                        ? "bg-white/5 border border-white/10 text-white"
                                        : "bg-primary/5 border border-primary/20 text-indigo-50 shadow-sm"
                                )}>
                                    <div className="whitespace-pre-wrap">{m.content}</div>
                                </div>

                                {/* Reasoning Trace (Floating Cards) */}
                                {m.reasoning && (
                                    <div className="grid grid-cols-1 gap-2 w-full mt-2 animate-in fade-in slide-in-from-top-4 duration-500">
                                        <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1 px-1">Agentic Trace (EASL)</div>
                                        {m.reasoning.map((r: any, idx: number) => (
                                            <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 group hover:border-primary/50 transition-all cursor-default">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-6 w-6 rounded-md bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                                                        <Activity className="h-3.5 w-3.5" />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-[9px] font-bold text-muted-foreground uppercase leading-none mb-1">{r.agent}</span>
                                                        <span className="text-[10px] font-medium text-muted-foreground/60 leading-none">{r.action}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <CheckCircle2 className="h-3 w-3 text-emerald-500/70" />
                                                    <span className="text-[8px] font-bold text-emerald-500/70 uppercase">OK</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex gap-5">
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary animate-pulse">
                                <BrainCircuit className="h-5 w-5" />
                            </div>
                            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-sm flex items-center gap-3 text-indigo-100 shadow-sm">
                                <span className="animate-pulse font-bold tracking-tight uppercase text-xs">Thinking</span>
                                <div className="flex gap-1">
                                    <span className="h-1 w-1 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.3s]" />
                                    <span className="h-1 w-1 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.15s]" />
                                    <span className="h-1 w-1 rounded-full bg-primary/40 animate-bounce" />
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            {/* Input Bar */}
            <footer className="p-6 border-t border-white/10 bg-black/20 backdrop-blur-3xl">
                <form onSubmit={handleSubmit} className="flex gap-4 items-center">
                    <div className="relative flex-1">
                        <Input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            placeholder="Collaborate with the swarm..."
                            className="h-12 bg-white/5 border-white/10 focus:ring-primary focus:border-primary text-white rounded-xl px-4 py-3 placeholder:text-muted-foreground/40 font-medium shadow-sm transition-all"
                            disabled={isLoading}
                        />
                        <button
                            type="button"
                            className="absolute right-4 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 transition-colors"
                        >
                            <Mic className="h-4 w-4" />
                        </button>
                    </div>
                    <Button
                        type="submit"
                        size="icon"
                        disabled={isLoading || !input.trim()}
                        className="h-12 w-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all duration-300 border-none active:scale-95"
                    >
                        <Send className="h-5 w-5" />
                    </Button>
                </form>
                <div className="mt-4 flex items-center justify-center gap-6">
                    <button className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider hover:text-primary transition-colors flex items-center gap-2 group">
                        <Zap className="h-3 w-3 group-hover:animate-pulse" />
                        Force Predict
                    </button>
                    <button className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider hover:text-primary transition-colors flex items-center gap-2 group">
                        <Database className="h-3 w-3 group-hover:rotate-12 transition-transform" />
                        Catalog Map
                    </button>
                    <button className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider hover:text-primary transition-colors flex items-center gap-2 group">
                        <AlertTriangle className="h-3 w-3 group-hover:scale-110 transition-transform" />
                        RCA Loop
                    </button>
                </div>
            </footer>
        </div>
    )
}
