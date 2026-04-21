
"use client"

import {
    Gauge,
    ShieldCheck,
    MessageSquare,
    FileSearch,
    Filter,
    Download,
    TrendingUp,
    AlertTriangle,
    CheckCircle2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"

const EVAL_METRICS = [
    { name: "Faithfulness", score: 0.98, status: "EXCELLENT", trend: "+2%", desc: "How accurately the response is grounded in provided context." },
    { name: "Hallucination Rate", score: 0.02, status: "LOW", trend: "-1%", desc: "Probability of generated facts not present in source metadata." },
    { name: "Context Relevancy", score: 0.85, status: "OPTIMAL", trend: "0%", desc: "Signal-to-noise ratio in retrieved augmentation data." },
    { name: "Answer Relevancy", score: 0.92, status: "GOOD", trend: "+5%", desc: "Semantic alignment between user intent and agent output." }
]

export function EvaluationEngine() {
    return (
        <div className="p-8 h-full overflow-y-auto no-scrollbar bg-transparent">
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-success/10 text-success rounded-xl border border-success/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                        <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-foreground tracking-tighter uppercase">LLM-as-a-Judge Matrix</h2>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60 mt-1">Real-time model reasoning & quality audit pipeline</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" size="sm" className="bg-card/40 border-border/50 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2.5 px-4 h-10 shadow-premium backdrop-blur-md">
                        <Filter className="h-4 w-4" />
                        Configure Judges
                    </Button>
                    <Button size="sm" className="bg-primary hover:bg-primary/90 rounded-xl text-[10px] font-black uppercase tracking-widest text-primary-foreground shadow-lg shadow-primary/20 gap-2.5 px-5 h-10">
                        <Download className="h-4 w-4" />
                        Export Audit
                    </Button>
                </div>
            </div>

            {/* Metric Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {EVAL_METRICS.map((metric) => (
                    <div key={metric.name} className="bg-card/40 border border-border/50 rounded-[32px] p-7 shadow-premium hover:shadow-[0_0_30px_rgba(var(--primary),0.05)] hover:bg-card/60 hover:scale-[1.02] transition-all group overflow-hidden relative backdrop-blur-xl">
                        <div className="flex items-center justify-between mb-5">
                            <span className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">{metric.name}</span>
                            <div className={cn(
                                "h-2 w-2 rounded-full shadow-[0_0_8px_currentColor]",
                                metric.status === "EXCELLENT" || metric.status === "LOW" ? "bg-success text-success" : "bg-warning text-warning"
                            )} aria-label={`Status: ${metric.status}`} />
                        </div>
                        <div className="flex items-baseline gap-2.5" role="progressbar" aria-valuenow={Math.round(metric.score * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`${metric.name}: ${Math.round(metric.score * 100)}%`}>
                            <div className="text-4xl font-black text-foreground font-mono tracking-tighter">{(metric.score * 100).toFixed(0)}%</div>
                            <div className="text-[10px] font-black text-success flex items-center gap-1 bg-success/10 px-2 py-0.5 rounded-md border border-success/20">
                                <TrendingUp className="h-3 w-3" />
                                {metric.trend}
                            </div>
                        </div>
                        <p className="text-[10px] text-muted-foreground/70 font-bold mt-5 leading-relaxed line-clamp-2 uppercase tracking-tight">{metric.desc}</p>

                        <div className="relative -mr-4 -mb-4 opacity-[0.05] group-hover:scale-125 group-hover:opacity-[0.08] transition-all group-hover:rotate-12">
                            <Gauge className="h-32 w-32 text-foreground" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Detailed Evaluation Feed */}
            <div className="bg-card/40 border border-border/50 rounded-[32px] p-8 shadow-premium backdrop-blur-xl">
                <h3 className="text-xs font-black text-muted-foreground/50 uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                    <div className="h-1 w-8 bg-primary/30 rounded-full" />
                    Automated Evaluation Feed
                </h3>
                <div className="space-y-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-start gap-8 p-8 rounded-3xl border border-border/30 bg-muted/20 hover:bg-muted/40 hover:border-primary/20 transition-all group">
                            <div className="p-4 bg-muted/50 rounded-2xl text-muted-foreground border border-border/30 group-hover:text-primary transition-colors">
                                <FileSearch className="h-6 w-6" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-base font-black text-foreground tracking-tight">Consistency Audit: Patient_Segmentation_v2</h4>
                                    <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest bg-muted/50 px-3 py-1 rounded-full border border-border/30">14:04 PM • Judge: Opik-Sonnet-1.2</span>
                                </div>
                                <p className="text-sm text-muted-foreground/80 font-medium mb-6 leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
                                    "The agent correctly identified the risk profile but assigned a slightly divergent severity score compared to the verified golden dataset."
                                </p>
                                    <div className="flex items-center gap-8">
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-2 w-2 rounded-full bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]" aria-label="Faithfulness: good" />
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-mono">Faithfulness: 0.99</span>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-2 w-2 rounded-full bg-warning shadow-[0_0_8px_rgba(245,158,11,0.5)]" aria-label="Hallucination: warning" />
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-mono">Hallucination: 0.04</span>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" aria-label="Critique: Low Precision" />
                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-mono text-rose-500/80">Critique: Low Precision</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3">
                                <Button variant="outline" size="sm" className="bg-success/10 text-success rounded-xl text-[10px] font-black border-success/20 hover:bg-success/20 h-9 px-6 uppercase tracking-widest">APPROVE</Button>
                                <Button variant="outline" size="sm" className="bg-rose-500/10 text-rose-500 rounded-xl text-[10px] font-black border-rose-500/20 hover:bg-rose-500/20 h-9 px-6 uppercase tracking-widest">FLAG</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
