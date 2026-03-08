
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
import { Button } from "@/components/ui/button"

const EVAL_METRICS = [
    { name: "Faithfulness", score: 0.98, status: "EXCELLENT", trend: "+2%", desc: "How accurately the response is grounded in provided context." },
    { name: "Hallucination Rate", score: 0.02, status: "LOW", trend: "-1%", desc: "Probability of generated facts not present in source metadata." },
    { name: "Context Relevancy", score: 0.85, status: "OPTIMAL", trend: "0%", desc: "Signal-to-noise ratio in retrieved augmentation data." },
    { name: "Answer Relevancy", score: 0.92, status: "GOOD", trend: "+5%", desc: "Semantic alignment between user intent and agent output." }
]

export function EvaluationEngine() {
    return (
        <div className="p-8 h-full overflow-y-auto no-scrollbar bg-slate-50/50">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100/50 text-emerald-600 rounded-lg">
                        <ShieldCheck className="h-5 w-5" />
                    </div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase tracking-tighter">LLM-as-a-Judge Matrix</h2>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="bg-white border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2">
                        <Filter className="h-3.5 w-3.5" />
                        Configure Judges
                    </Button>
                    <Button size="sm" className="bg-slate-900 border-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-slate-900/20 gap-2">
                        <Download className="h-3.5 w-3.5" />
                        Export Audit
                    </Button>
                </div>
            </div>

            {/* Metric Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {EVAL_METRICS.map((metric) => (
                    <div key={metric.name} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{metric.name}</span>
                            <div className={cn(
                                "h-2 w-2 rounded-full",
                                metric.status === "EXCELLENT" || metric.status === "LOW" ? "bg-emerald-500" : "bg-amber-500"
                            )} />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <div className="text-4xl font-black text-slate-900 font-mono tracking-tighter">{(metric.score * 100).toFixed(0)}%</div>
                            <div className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                                <TrendingUp className="h-3 w-3" />
                                {metric.trend}
                            </div>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium mt-4 leading-relaxed line-clamp-2">{metric.desc}</p>

                        <div className="absolute -bottom-2 -right-2 opacity-[0.03] group-hover:scale-110 transition-transform">
                            <Gauge className="h-24 w-24 text-slate-900" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Detailed Evaluation Feed */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Automated Evaluation Feed</h3>
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-start gap-6 p-6 rounded-2xl border border-slate-100 hover:border-violet-100 hover:bg-violet-50/10 transition-all">
                            <div className="p-3 bg-slate-100 rounded-2xl text-slate-600">
                                <FileSearch className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="text-sm font-black text-slate-900">Consistency Audit: Patient_Segmentation_v2</h4>
                                    <span className="text-[10px] font-bold text-slate-400">14:04 PM • Judge: Opik-Sonnet-1.2</span>
                                </div>
                                <p className="text-xs text-slate-500 font-medium mb-4 leading-relaxed italic">
                                    "The agent correctly identified the risk profile but assigned a slightly divergent severity score compared to the verified golden dataset."
                                </p>
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-2">
                                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        <span className="text-[10px] font-bold text-slate-700">Faithfulness: 0.99</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                        <span className="text-[10px] font-bold text-slate-700">Hallucination: 0.04</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                        <span className="text-[10px] font-bold text-slate-700">Critique: Low Precision</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <Button variant="outline" size="sm" className="bg-emerald-50 text-emerald-700 rounded-xl text-[9px] font-black border-emerald-100 hover:bg-emerald-100 h-8 px-4">APPROVE</Button>
                                <Button variant="outline" size="sm" className="bg-rose-50 text-rose-700 rounded-xl text-[9px] font-black border-rose-100 hover:bg-rose-100 h-8 px-4">FLAG</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
