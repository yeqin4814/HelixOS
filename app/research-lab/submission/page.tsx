"use client"

import { useState } from "react"
import { FileText, Plus, ShieldCheck, Check, Sparkles, AlertCircle, History, Loader2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/components/ui/toast"
import { useProgram } from "@/context/program-context"
import { Badge } from "@/components/ui/badge"

export default function SubmissionPage() {
    const { showToast } = useToast()
    const { activeProgram } = useProgram()
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isAutopilotActive, setIsAutopilotActive] = useState(false)

    const handleNewSubmission = () => {
        showToast({
            title: "New eCTD Submission",
            description: "Initializing automated module generation for New Drug Application (NDA).",
            type: "info"
        })
    }

    const handleRefreshRuleset = () => {
        setIsRefreshing(true)
        showToast({
            title: "Ruleset Refresh",
            description: "Checking latest FDA and EMA guidance updates...",
            type: "info"
        })

        setTimeout(() => {
            setIsRefreshing(false)
            showToast({
                title: "Ruleset Synchronized",
                description: "All 42 global regulatory frameworks are up to date.",
                type: "success"
            })
        }, 2000)
    }

    return (
        <div className="p-8 space-y-12 max-w-7xl mx-auto min-h-screen">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-200 dark:border-white/10 text-left">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500 shadow-sm transition-transform hover:scale-110">
                            <FileText className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase tracking-tighter">eCTD <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-indigo-600">Workspace</span></h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic leading-relaxed">Regulatory autopilot for automated Module 2.5 and 2.7 generation.</p>
                        </div>
                    </div>
                </div>
                <button 
                    onClick={handleNewSubmission}
                    className="flex items-center gap-3 px-8 py-3 rounded-3xl bg-purple-600 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-purple-500/20 hover:scale-[1.03] transition-all hover:bg-purple-700 ring-4 ring-purple-500/10 active:scale-95"
                >
                    <Plus className="w-4 h-4" />
                    NEW SUBMISSION
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                {/* Module Checklist */}
                <div className="lg:col-span-3 space-y-10">
                    <div className="p-10 rounded-[50px] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/50 space-y-10 shadow-sm backdrop-blur-sm">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black tracking-tight flex items-center gap-3 uppercase tracking-tighter italic">
                                <ShieldCheck className="w-6 h-6 text-emerald-500" />
                                Submission Integrity
                            </h2>
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Status</span>
                                <span className="px-4 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest shadow-sm ring-1 ring-emerald-500/20">Validated</span>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {[
                                { module: "Module 2.3", title: "Quality Overall Summary", status: "Complete", agent: "Quality-V2" },
                                { module: "Module 2.4", title: "Nonclinical Overview", status: "Complete", agent: "Evidence-X" },
                                { module: "Module 2.5", title: "Clinical Overview", status: "Drafting", agent: "Clinical.Nexus-7" },
                                { module: "Module 2.7", title: "Clinical Summary", status: "Queued", agent: "Clinical.Nexus-7" },
                            ].map((item, idx) => (
                                <motion.div
                                    key={item.module}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="p-8 rounded-[32px] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 flex items-center justify-between group hover:border-purple-500/30 transition-all hover:-translate-y-1 shadow-sm"
                                >
                                    <div className="flex items-center gap-8">
                                        <div className={`p-4 rounded-2xl ${item.status === "Complete" ? "bg-emerald-500/10 text-emerald-500" : item.status === "Drafting" ? "bg-purple-500/10 text-purple-500 animate-pulse" : "bg-slate-100 dark:bg-white/5 text-slate-400"}`}>
                                            {item.status === "Complete" ? <Check className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                                        </div>
                                        <div className="space-y-2 text-left">
                                            <div className="text-[10px] font-black text-purple-500 uppercase tracking-[0.2em] leading-none">{item.module}</div>
                                            <h3 className="text-xl font-black text-slate-900 dark:text-white leading-none tracking-tight">{item.title}</h3>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-12">
                                        <div className="text-right space-y-1 hidden md:block">
                                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Assigned Agent</div>
                                            <div className="text-sm font-black text-slate-700 dark:text-white/70 italic underline decoration-purple-500/30 leading-none">{item.agent}</div>
                                        </div>
                                        <button className="px-6 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 hover:bg-purple-500 hover:text-white transition-all active:scale-95 shadow-sm">
                                            Manage
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Regulatory Feed */}
                <div className="space-y-6">
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                           <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Regulatory Autopilot</h3>
                           <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/50 text-[8px] px-1.5 h-4">AGENT ACTIVE</Badge>
                        </div>
                        
                        <div className="p-10 rounded-[50px] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-8 text-left shadow-sm group relative overflow-hidden">
                           <div className="space-y-6 relative z-10">
                              <div className="space-y-2">
                                 <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Dossier <span className="text-purple-500 italic uppercase">Synthesis</span></h4>
                                 <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-medium italic leading-relaxed uppercase tracking-widest leading-none">Aligning artifacts with {activeProgram?.name || "Global"} Program objectives.</p>
                              </div>

                              <div className="space-y-4">
                                 {[
                                    { label: "Module 2.5 Logic", score: "94% Alignment", status: "Pass" },
                                    { label: "ICH Compliance", score: "100% Valid", status: "Pass" },
                                    { label: "Evidence Integrity", score: "Verification Pending", status: "Warning" }
                                 ].map((check, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-black/40 border border-slate-100 dark:border-white/5">
                                       <div className="space-y-0.5">
                                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{check.label}</p>
                                          <p className="text-xs font-black text-slate-800 dark:text-white italic">{check.score}</p>
                                       </div>
                                       <div className={cn(
                                          "w-2 h-2 rounded-full",
                                          check.status === "Pass" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-amber-500 animate-pulse"
                                       )} />
                                    </div>
                                 ))}
                              </div>

                              <button 
                                 onClick={() => {
                                    setIsAutopilotActive(true)
                                    setTimeout(() => {
                                       setIsAutopilotActive(false)
                                       showToast({ title: "Pilot Complete", description: "Submission integrity verified for 12 regions.", type: "success" })
                                    }, 2000)
                                 }}
                                 className="w-full py-5 rounded-[32px] bg-purple-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-purple-500/20 hover:scale-[1.05] active:scale-95 transition-all flex items-center justify-center gap-3"
                              >
                                 {isAutopilotActive ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Sparkles className="w-4 h-4 text-white" />}
                                 LAUNCH INTEGRITY SCAN
                              </button>
                           </div>
                           <FileText className="absolute -bottom-10 -right-10 w-40 h-40 text-purple-500/5 group-hover:scale-125 transition-transform duration-1000" />
                        </div>
                    </div>

                    <div className="p-10 rounded-[50px] bg-slate-900 text-white shadow-2xl shadow-purple-500/20 space-y-8 relative overflow-hidden group text-left">
                        <div className="relative z-10 space-y-8">
                            <div className="space-y-3">
                                <h3 className="text-2xl font-black leading-tight tracking-tighter italic uppercase underline decoration-purple-500/50 underline-offset-8">Policy <span className="opacity-40 italic not-italic">Sync</span></h3>
                                <p className="text-xs text-white/60 font-medium leading-relaxed italic">Cross-referenced with 42 global regulatory frameworks via Policy Agent.</p>
                            </div>
                            <button 
                                onClick={handleRefreshRuleset}
                                disabled={isRefreshing}
                                className={cn(
                                    "w-full py-5 rounded-[32px] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-black/40 transition-all active:scale-95 flex items-center justify-center gap-3",
                                    isRefreshing ? "bg-slate-800 text-slate-500 cursor-not-allowed" : "bg-white text-purple-900 hover:scale-[1.05]"
                                )}
                            >
                                {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <History className="w-4 h-4" />}
                                REFRESH RULESET
                            </button>
                        </div>
                        <History className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 group-hover:scale-110 transition-transform duration-1000 group-hover:rotate-12" />
                    </div>
                </div>
            </div>
        </div>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
