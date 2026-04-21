
"use client"

import { useState } from "react"
import {
    Search,
    ChevronRight,
    ChevronDown,
    Timer,
    Coins,
    Cpu,
    CheckCircle2,
    AlertCircle,
    Copy,
    ExternalLink
} from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/atomic/button"

const MOCK_TRACES = [
    {
        id: "TR-8921",
        name: "Agentic_Marketplace_Intent_Synthesis",
        model: "gpt-4o",
        status: "COMPLETED",
        duration: "1.2s",
        totalTokens: 452,
        cost: "$0.005",
        timestamp: "2 mins ago",
        spans: [
            { name: "Intent_Decomposition", type: "TOOL", duration: "1s" },
            { name: "Vector_Search_Retrieval", type: "DB", duration: "100ms" },
            { name: "Final_Synthesis_Prompt", type: "LLM", duration: "100ms" },
        ]
    },
    {
        id: "TR-8922",
        name: "Quality_Fit_Assessment_Batch",
        model: "gpt-4o-mini",
        status: "FAILED",
        duration: "4.5s",
        totalTokens: 1240,
        cost: "$0.002",
        timestamp: "5 mins ago",
        spans: [
            { name: "Schema_Context_Load", type: "DB", duration: "200ms" },
            { name: "Hallucination_Check", type: "LLM", duration: "4.1s" },
            { name: "Guardrail_Kill_Signal", type: "GUARDRAIL", duration: "20ms" },
        ]
    },
    {
        id: "TR-8923",
        name: "Policy_Drift_Detection_Loop",
        model: "claude-3-5-sonnet",
        status: "COMPLETED",
        duration: "0.8s",
        totalTokens: 890,
        cost: "$0.012",
        timestamp: "12 mins ago",
        spans: [
            { name: "Policy_Tree_Traversal", type: "LOGIC", duration: "50ms" },
            { name: "Contract_Verification", type: "LLM", duration: "750ms" },
        ]
    }
]

export function TraceList() {
    const [selectedTrace, setSelectedTrace] = useState<string | null>(MOCK_TRACES[0].id)

    return (
        <div className="flex h-full bg-transparent">
            {/* Left side: List */}
            <div className="w-full md:w-[450px] border-r border-border flex flex-col h-full overflow-auto bg-background/20">
                <div className="p-6 border-b border-border bg-muted/30 backdrop-blur-md flex items-center gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <input
                            type="search"
                            aria-label="Search telemetry traces"
                            placeholder="Search telemetry..."
                            className="w-full bg-background/50 border border-border rounded-xl pl-9 pr-4 py-2.5 text-[11px] font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50 transition-all font-mono"
                        />
                    </div>
                    <select className="bg-background/50 border border-border rounded-xl px-3 py-2.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground focus:outline-none hover:border-primary/50 transition-colors">
                        <option>1H</option>
                        <option>6H</option>
                        <option>24H</option>
                    </select>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {MOCK_TRACES.map((trace) => (
                        <div
                            key={trace.id}
                            role="button"
                            tabIndex={0}
                            aria-label={`${trace.id} ${trace.name.replace(/_/g, " ")} ${trace.status}`}
                            onClick={() => setSelectedTrace(trace.id)}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedTrace(trace.id) } }}
                            className={cn(
                                "p-6 border-b border-border/50 cursor-pointer transition-all hover:bg-muted/50 relative group",
                                selectedTrace === trace.id ? "bg-primary/5 shadow-inner" : ""
                            )}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-black text-primary/60 font-mono tracking-tighter bg-primary/10 px-1.5 py-0.5 rounded uppercase">
                                        {trace.id}
                                    </span>
                                    <h4 className="text-[11px] font-black text-foreground truncate max-w-[180px] uppercase tracking-tight">
                                        {trace.name.replace(/_/g, " ")}
                                    </h4>
                                </div>
                                <div className={cn(
                                    "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-[0.2em] border",
                                    trace.status === "COMPLETED"
                                        ? "bg-success/10 text-success border-success/20"
                                        : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                )}>
                                    {trace.status}
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1.5 text-[9px] font-black uppercase text-muted-foreground tracking-widest">
                                    <Timer className="h-3 w-3 text-primary/60" />
                                    {trace.duration}
                                </span>
                                <span className="flex items-center gap-1.5 text-[9px] font-black uppercase text-muted-foreground tracking-widest">
                                    <Coins className="h-3 w-3 text-warning/60" />
                                    {trace.totalTokens} tkn
                                </span>
                                <span className="flex items-center gap-1.5 text-[9px] font-black uppercase text-muted-foreground tracking-widest font-mono">
                                    <Cpu className="h-3 w-3 text-indigo-500/60" />
                                    {trace.model}
                                </span>
                                <div className="ml-auto text-[8px] font-black uppercase tracking-widest text-muted-foreground/30 italic">
                                    {trace.timestamp}
                                </div>
                            </div>

                            {selectedTrace === trace.id && (
                                <motion.div
                                    layoutId="traceActiveBar"
                                    className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[2px_0_10px_rgba(99,102,241,0.5)]"
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right side: Expand View / Hierarchy */}
            <div className="flex-1 bg-muted/10 overflow-y-auto p-12 h-full custom-scrollbar relative">
                {selectedTrace ? (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col h-full max-w-4xl mx-auto"
                    >
                        <div className="flex items-center justify-between mb-12">
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-2xl font-black text-foreground tracking-tighter uppercase">
                                        Trace <span className="text-primary opacity-50">#</span>{selectedTrace.split("-")[1]}
                                    </h3>
                                    <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" aria-label="Status: active"><span className="sr-only">Active</span></div>
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">Root Analysis Terminal • Protocol V.2026.04</p>
                            </div>
                            <div className="flex gap-3">
                                <Button variant="outline" size="sm" className="bg-card border-border rounded-xl font-black text-[9px] uppercase tracking-widest h-10 px-4 gap-2">
                                    <Copy className="h-3.5 w-3.5" /> Copy ID
                                </Button>
                                <Button variant="outline" size="sm" className="bg-card border-border rounded-xl font-black text-[9px] uppercase tracking-widest h-10 px-4 gap-2">
                                    <ExternalLink className="h-3.5 w-3.5" /> Inspect
                                </Button>
                            </div>
                        </div>

                        {/* Visualization of Spans */}
                        <div className="space-y-6">
                            <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-primary mb-4 flex items-center gap-3">
                                <div className="h-[1px] flex-1 bg-primary/10" />
                                Sub-Agent Reasoning Loop
                                <div className="h-[1px] flex-1 bg-primary/10" />
                            </h4>
                            <div className="grid gap-3">
                                {MOCK_TRACES.find(t => t.id === selectedTrace)?.spans.map((span, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className="bg-card/60 glass border border-border/50 rounded-2xl p-5 shadow-sm flex items-center justify-between group hover:border-primary/30 transition-all hover:bg-card/80"
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className={cn(
                                                "h-12 w-1.5 rounded-full shadow-lg",
                                                span.type === "LLM" ? "bg-violet-500 shadow-violet-500/20" :
                                                    span.type === "TOOL" ? "bg-blue-500 shadow-blue-500/20" :
                                                        span.type === "DB" ? "bg-success shadow-emerald-500/20" :
                                                            "bg-warning shadow-amber-500/20"
                                            )} />
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-black text-foreground uppercase tracking-tight">{span.name.replace(/_/g, " ")}</span>
                                                    <span className={cn(
                                                        "text-[8px] font-black uppercase px-2 py-0.5 rounded-md border",
                                                        span.type === "LLM" ? "bg-violet-500/5 text-violet-500 border-violet-500/20" :
                                                            span.type === "TOOL" ? "bg-blue-500/5 text-blue-500 border-blue-500/20" :
                                                                "bg-muted text-muted-foreground border-border"
                                                    )}>{span.type}</span>
                                                </div>
                                                <div className="text-[9px] font-bold text-muted-foreground/60 mt-2 uppercase tracking-widest italic flex items-center gap-2">
                                                    <span>Status: Success</span>
                                                    <span className="opacity-20">•</span>
                                                    <span>Lat: {span.duration}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Raw I/O Preview */}
                        <div className="mt-12 group">
                            <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-primary mb-4 flex items-center gap-3">
                                <div className="h-[1px] flex-1 bg-primary/10" />
                                Deterministic Payload
                                <div className="h-[1px] flex-1 bg-primary/10" />
                            </h4>
                            <div className="bg-[#020617] rounded-[2rem] p-8 border border-white/5 shadow-2xl overflow-hidden font-mono text-xs relative">
                                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex gap-1.5">
                                        <div className="h-2.5 w-2.5 rounded-full bg-rose-500/40" />
                                        <div className="h-2.5 w-2.5 rounded-full bg-warning/40" />
                                        <div className="h-2.5 w-2.5 rounded-full bg-success/40" />
                                    </div>
                                    <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em]">System Manifest</span>
                                </div>
                                <div className="text-indigo-400 leading-relaxed max-h-[300px] overflow-y-auto custom-scrollbar pr-4">
                                    <pre className="whitespace-pre-wrap">
                                        {`{
    "directive": "INTENT_SYNTHESIS",
    "payload": {
        "domain": "oncology.market_access",
        "segmentation": "eu-headquarter-nodes",
        "causal_threshold": 0.95
    },
    "reasoning_mode": "COE_ORCHESTRATION",
    "security": {
        "encryption": "AES-256-GCM",
        "guardrail_set": "PHARMA_COMPLIANCE_V4"
    },
    "provenance": {
        "timestamp": "2026-03-12T10:00:00.000Z",
        "session_hash": "0xABCDEF12"
    }
}`}
                                    </pre>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-20">
                        <div className="relative mb-8">
                            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
                            <div className="relative p-10 bg-card glass border border-border shadow-2xl rounded-[2.5rem] flex items-center justify-center">
                                <ActivitySquare className="h-16 w-16 text-primary/40" />
                            </div>
                        </div>
                        <h3 className="text-xl font-black text-foreground uppercase tracking-tight mb-2">Initialize Investigation</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/50 max-w-xs leading-loose">
                            Select an active telemetry stream from the reasoning fleet to begin deep-packet inspection.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}

function ActivitySquare({ className }: { className: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M17 12h-2l-2 5-2-10-2 5H7" />
        </svg>
    )
}
