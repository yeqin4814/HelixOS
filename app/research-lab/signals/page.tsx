"use client"

import { useState } from "react"
import { Activity, ShieldCheck, Zap, AlertCircle, ArrowUpRight, History, Loader2, Database, Link as IconsLink, Sparkles } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/components/atomic/toast"
import { useProgram } from "@/context/program-context"
import { Badge } from "@/components/atomic/badge"

export default function SignalWatchtowerPage() {
    const { showToast } = useToast()
    const { activeProgram } = useProgram()
    const [isSweeping, setIsSweeping] = useState(false)
    const [sweepProgress, setSweepProgress] = useState(0)
    const [signals, setSignals] = useState([
        { id: 1, title: "Gastrointestinal Cluster", drug: "Helix-B", status: "Low", events: 12, time: "4m ago", sentiment: "Neutral", impact: "Minimal" },
        { id: 2, title: "Hepatic Enzyme Deviation", drug: "Helix-Alpha", status: "Medium", events: 3, time: "18m ago", sentiment: "Cautious", impact: "Moderate" },
        { id: 3, title: "Cardiac Monitoring Ref", drug: "Control-G", status: "Low", events: 45, time: "1h ago", sentiment: "Stable", impact: "N/A" },
    ])

    const handleExecuteSweep = () => {
        setIsSweeping(true)
        setSweepProgress(0)
        showToast({
            title: "Safety Sweep Initiated",
            description: "Agents are scanning global repositories for AE clusters.",
            type: "info"
        })

        const interval = setInterval(() => {
            setSweepProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    setIsSweeping(false)
                    showToast({
                        title: "Sweep Complete",
                        description: "No high-criticality signals detected in last 24h.",
                        type: "success"
                    })
                    return 100
                }
                return prev + 2
            })
        }, 50)
    }

    return (
        <div className="p-8 space-y-12 max-w-7xl mx-auto min-h-screen">
            {/* Watchtower Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-200 dark:border-white/10 text-left">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-rose-500/10 text-destructive shadow-sm">
                            <Activity className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase tracking-tighter">Signal <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-600">Watchtower</span></h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic">Continuous pharmacovigilance and real-time safety signal hunting across global datasets.</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => showToast({ title: "Signal History", description: "Fetching previous safety alerts...", type: "info" })}
                        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-black uppercase tracking-widest transition-all hover:bg-slate-200 dark:hover:bg-white/10 text-slate-900 dark:text-white"
                    >
                        <History className="w-4 h-4" />
                        History
                    </button>
                    <button 
                        onClick={handleExecuteSweep}
                        disabled={isSweeping}
                        className={cn(
                            "flex items-center gap-3 px-8 py-3 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl transition-all ring-4 ring-rose-500/10 active:scale-95",
                            isSweeping ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-rose-500 text-white shadow-rose-500/20 hover:scale-[1.03] hover:bg-rose-600"
                        )}
                    >
                        {isSweeping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 fill-current" />}
                        EXECUTE SWEEP
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Real-time Feed */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Live Safety Stream</h2>
                        <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1.5 text-[10px] font-black text-success uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Monitoring
                            </span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {[
                            { title: "Gastrointestinal Cluster", drug: "Helix-B", status: "Low", events: 12, time: "4m ago" },
                            { title: "Hepatic Enzyme Deviation", drug: "Helix-Alpha", status: "Medium", events: 3, time: "18m ago" },
                            { title: "Cardiac Monitoring Ref", drug: "Control-G", status: "Low", events: 45, time: "1h ago" },
                        ].map((signal, idx) => (
                            <motion.div
                                key={signal.title}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="group p-6 rounded-[32px] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 transition-all hover:border-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/5 cursor-pointer text-left"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex items-center gap-6">
                                        <div className={`p-4 rounded-2xl ${signal.status === "Medium" ? "bg-orange-500/10 text-orange-500" : "bg-slate-100 dark:bg-white/5 text-slate-400"}`}>
                                            <AlertCircle className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-destructive transition-colors leading-none">{signal.title}</h3>
                                            <div className="flex items-center gap-4">
                                                <span className="text-[10px] font-black text-destructive uppercase tracking-widest bg-rose-500/10 px-2 py-0.5 rounded leading-none">{signal.drug}</span>
                                                <span className="text-[10px] font-bold text-slate-400 leading-none">{signal.events} Events detected</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6 self-end md:self-center">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{signal.time}</span>
                                        <button className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-400 group-hover:text-destructive group-hover:border-rose-500/30 transition-all">
                                            <ArrowUpRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Safety KPIs */}
                <div className="space-y-8">
                    <div className="p-10 rounded-[50px] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-8 shadow-sm text-left">
                        <div className="space-y-2">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-3">
                                <ShieldCheck className="w-4 h-4 text-success" />
                                Safety Agent Status
                            </h3>
                            <div className="pt-4 space-y-6">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Global Scanning</span>
                                    <span className="text-xs font-black text-success uppercase tracking-widest">{isSweeping ? `${sweepProgress}%` : "In Sync"}</span>
                                </div>
                                <div className="h-3 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden ring-1 ring-slate-200 dark:ring-white/5">
                                    <motion.div 
                                        className="h-full bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]"
                                        initial={{ width: "100%" }}
                                        animate={{ width: isSweeping ? `${sweepProgress}%` : "100%" }}
                                        transition={isSweeping ? { duration: 0.1 } : { duration: 1 }}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <div className="text-2xl font-black italic text-slate-900 dark:text-white leading-none">42K</div>
                                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Events Processed</div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-2xl font-black italic text-slate-900 dark:text-white leading-none">0.8s</div>
                                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Avg Latency</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-10 rounded-[50px] bg-rose-500 text-white shadow-2xl shadow-rose-500/20 space-y-6 relative overflow-hidden text-left">
                        <div className="relative z-10 space-y-4">
                            <h3 className="text-xl font-black uppercase tracking-tighter leading-none italic">Need Expert <span className="text-white/40 not-italic font-medium">Review?</span></h3>
                            <p className="text-xs text-white/80 font-medium italic leading-relaxed">Escalate suspicious clusters to the Chief Medical Office with one click.</p>
                            <button className="w-full py-4 rounded-[32px] bg-white text-destructive font-black text-xs uppercase tracking-[0.2em] hover:scale-[1.05] active:scale-95 transition-all shadow-xl shadow-rose-900/20">
                                ESCALATE SIGNAL
                            </button>
                        </div>
                        <ShieldCheck className="absolute -bottom-8 -right-8 w-40 h-40 text-white/5 group-hover:scale-110 transition-transform duration-700" />
                    </div>

                    <div className="p-10 rounded-[50px] bg-slate-900 text-white space-y-8 shadow-2xl shadow-black/20 relative overflow-hidden group border border-white/5">
                        <div className="relative z-10 space-y-4 text-left">
                            <h3 className="text-xl font-black tracking-tight leading-none italic uppercase tracking-tighter italic text-destructive font-black">Signal <span className="text-white">Intelligence</span></h3>
                            <p className="text-[10px] text-white/60 font-medium leading-relaxed italic uppercase tracking-widest">Cross-referencing global telemetry with active program objectives.</p>
                            
                            <div className="pt-4 space-y-6">
                               <div className="p-4 rounded-3xl bg-white/5 border border-white/10 space-y-3">
                                  <div className="flex items-center justify-between">
                                     <span className="text-[9px] font-black text-white uppercase tracking-widest leading-none">Program Context</span>
                                     <Badge variant="outline" className="bg-emerald-500/10 text-success border-emerald-500/50 text-[8px] px-1.5 h-4">IN SYNC</Badge>
                                  </div>
                                  <div className="text-xs font-black text-rose-400 italic">
                                     {activeProgram?.targetProfile?.symbol || "HER2"} Correlation
                                  </div>
                                  <p className="text-[9px] text-white/40 leading-relaxed font-medium">
                                     Scanning for {activeProgram?.targetProfile?.tumorType || "Breast Cancer"} adverse event clusters across shared MOA pathways.
                                  </p>
                               </div>

                               <div className="space-y-3">
                                  <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Agent Recommendation</h4>
                                  <div className="flex gap-4 p-4 rounded-3xl bg-rose-500/10 border border-rose-500/20">
                                     <Sparkles className="w-5 h-5 text-destructive shrink-0" />
                                     <div className="space-y-1">
                                        <p className="text-[11px] font-black text-white italic uppercase tracking-tighter">Proactive Mitigation</p>
                                        <p className="text-[9px] text-white/60 font-medium leading-relaxed">
                                           Observed drift in LVEF signals for similar {activeProgram?.targetProfile?.symbol || "HER2"} leads. Recommend adding <span className="text-white font-bold underline">Cardiac Echo</span> to simulation blueprint.
                                        </p>
                                     </div>
                                  </div>
                               </div>

                               <button 
                                  onClick={() => showToast({ title: "Intelligence Deep-Dive", description: "Generating cross-indication toxicity correlation report...", type: "info" })}
                                  className="w-full py-4 rounded-[32px] bg-white text-slate-900 font-black text-xs uppercase tracking-[0.2em] hover:scale-[1.05] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95 transition-all"
                               >
                                  CORRELATE MOA DRIFT
                               </button>
                            </div>
                        </div>
                        <Activity className="absolute -bottom-12 -right-12 w-48 h-48 text-white/5 opacity-50 group-hover:scale-110 transition-transform duration-1000" />
                    </div>
                </div>
            </div>
        </div>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
