"use client"

import { useState } from "react"
import { Binary, Play, ArrowRight, Settings, Plus, Sparkles, Database, TestTube2, Workflow, History, Loader2, BookOpen } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/components/ui/toast"
import { useProgram } from "@/context/program-context"
import Link from "next/link"

const INITIAL_SIMULATIONS = [
    { id: 1, name: "Pivotal Trial Simulation", status: "Running", progress: "45%", type: "Synthetic Control", created: "2 hrs ago" },
    { id: 2, name: "Global Protocol Flex", status: "Success", progress: "100%", type: "Trial Design Optimization", created: "Yesterday" },
    { id: 3, name: "Safety Signal Hunt", status: "Success", progress: "100%", type: "AE Clustering", created: "3 days ago" },
]

import { FeasibilityAnalyst } from "./feasibility-analyst"

export default function SimulatorPage() {
    const { showToast } = useToast()
    const { activeProgram, updateProgram } = useProgram()
    const [sims, setSims] = useState(INITIAL_SIMULATIONS)
    const [isScaling, setIsScaling] = useState(false)
    const [isPublishing, setIsPublishing] = useState(false)

    const handlePublishToInsightBook = () => {
        if (!activeProgram) return
        setIsPublishing(true)
        setTimeout(() => {
            updateProgram(activeProgram.id, { stage: "ready" })
            showToast({
                title: "Evidence Synthesized",
                description: "Simulation data published to the Insight Book.",
                type: "success"
            })
            setIsPublishing(false)
        }, 1500)
    }

    const handleNewSimulation = () => {
        const newSim = {
            id: Date.now(),
            name: `New Trial Arm Sweep ${sims.length + 1}`,
            status: "Running",
            progress: "12%",
            type: "Counterfactual Design",
            created: "Just now"
        }
        setSims([newSim, ...sims])
        showToast({
            title: "Simulation Initialized",
            description: "Provisioning L40S cluster for trial arm synthesis.",
            type: "success"
        })
    }

    const handleScale = () => {
        setIsScaling(true)
        showToast({
            title: "Cluster Scaling",
            description: "Adding 4 nodes to the inference pool.",
            type: "info"
        })
        setTimeout(() => setIsScaling(false), 3000)
    }

    return (
        <div className="p-8 space-y-12 max-w-7xl mx-auto min-h-screen">
            {/* Header section with Stats */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-200 dark:border-white/10 text-left">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 shadow-sm">
                            <Binary className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase tracking-tighter">Cohort <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">Simulator</span></h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic">Generate counterfactual digital twin arms for advanced clinical evidence generation.</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <FeasibilityAnalyst simulationName={sims[0]?.name || "Active Simulation"} />
                    <button 
                        onClick={handleNewSimulation}
                        className="flex items-center gap-2 px-8 py-3 rounded-3xl bg-indigo-500 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20 hover:scale-[1.03] transition-all hover:bg-indigo-600 ring-4 ring-indigo-500/10 active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        NEW SIMULATION
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Active Simulations */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Simulation Pipeline</h2>
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 cursor-pointer hover:underline">View All Active</span>
                    </div>

                    <div className="space-y-4">
                        <AnimatePresence mode="popLayout">
                            {sims.map((sim, idx) => (
                                <motion.div
                                    key={sim.id}
                                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                                    animate={{ opacity: 1, x: 0, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.3 }}
                                    className="group flex items-center justify-between p-8 rounded-[40px] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 shadow-sm transition-all hover:shadow-2xl hover:shadow-indigo-500/5 hover:border-indigo-500/30 hover:-translate-y-1"
                                >
                                    <div className="flex items-center gap-6">
                                        <div className={cn(
                                            "p-5 rounded-3xl transition-all",
                                            sim.status === "Running" ? "bg-indigo-500 text-white animate-pulse" : "bg-emerald-500/10 text-emerald-500 shadow-sm shadow-emerald-500/20"
                                        )}>
                                            <TestTube2 className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-2 text-left">
                                            <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors uppercase tracking-tight leading-none">{sim.name}</h3>
                                            <div className="flex items-center gap-4">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{sim.type}</span>
                                                <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">{sim.created}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                        <div className="hidden md:flex flex-col items-end gap-2 min-w-[140px]">
                                            <div className="flex items-center justify-between w-full">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{sim.status}</span>
                                                <span className="text-[10px] font-black text-indigo-500 tracking-tighter">{sim.progress}</span>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden ring-1 ring-slate-200/50 dark:ring-white/5">
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    animate={{ width: sim.progress }}
                                                    transition={{ duration: 1, ease: "easeOut" }}
                                                    className="h-full bg-indigo-500 rounded-full"
                                                />
                                            </div>
                                        </div>
                                        <button className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-400 hover:text-indigo-500 hover:border-indigo-500/30 transition-all hover:scale-110 active:scale-95">
                                            <Settings className="w-5 h-5" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Sidebar Controls/Stats */}
                <div className="space-y-8">
                    <div className="p-10 rounded-[50px] bg-slate-900 text-white shadow-2xl shadow-indigo-500/30 relative overflow-hidden group">
                        <div className="relative z-10 space-y-8 text-left">
                            <div className="space-y-3">
                                <h3 className="text-2xl font-black tracking-tighter leading-none uppercase italic">Compute Node <span className="text-white/40 not-italic font-medium">{isScaling ? "Scaling" : "Ready"}</span></h3>
                                <p className="text-xs text-white/60 font-medium italic leading-relaxed">L40S Cluster active. Available for deep simulation sweeps.</p>
                            </div>
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-6 rounded-[32px] bg-white/5 border border-white/10 space-y-2 backdrop-blur-md">
                                        <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Active Jobs</span>
                                        <div className="text-2xl font-black italic">{sims.filter(s => s.status === "Running").length}</div>
                                    </div>
                                    <div className="p-6 rounded-[32px] bg-white/5 border border-white/10 space-y-2 backdrop-blur-md">
                                        <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Available VRAM</span>
                                        <div className="text-2xl font-black italic">192 GB</div>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleScale}
                                    disabled={isScaling}
                                    className={cn(
                                        "w-full py-5 rounded-[32px] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-black/40 transition-all flex items-center justify-center gap-3",
                                        isScaling ? "bg-slate-800 text-slate-500 cursor-not-allowed" : "bg-white text-indigo-700 hover:scale-[1.05] active:scale-95"
                                    )}
                                >
                                    {isScaling ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" /> PROVISIONING...</>
                                    ) : (
                                        <><Play className="w-4 h-4 fill-current" /> SCALE CLUSTER</>
                                    )}
                                </button>
                            </div>
                        </div>
                        <Sparkles className="absolute -bottom-16 -right-16 w-64 h-64 text-white/5 group-hover:scale-110 group-hover:rotate-12 transition-all duration-1000" />
                    </div>

                    <div className="p-10 rounded-[50px] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-8 shadow-sm">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-3">
                            <Workflow className="w-4 h-4 text-indigo-500" />
                            Active Evidence Agents
                        </h3>
                        <div className="space-y-4">
                            {[
                                { name: "Clinical.Nexus-7", tasks: "Synthesizing AE clusters", health: "Healthy" },
                                { name: "Regulatory-V1", tasks: "Cross-referencing FDA 2.5", health: "Healthy" },
                            ].map((agent) => (
                                <div key={agent.name} className="flex items-start gap-4 p-5 rounded-[32px] bg-slate-50 dark:bg-black/20 border border-slate-100 dark:border-white/5 group">
                                    <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 shadow-sm shadow-emerald-500/20">
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                                    </div>
                                    <div className="space-y-1 text-left">
                                        <div className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{agent.name}</div>
                                        <div className="text-[9px] text-slate-500 dark:text-white/40 leading-tight italic font-medium">{agent.tasks}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="pt-4 border-t border-slate-100 dark:border-white/5 mt-6">
                            <Link href="/research-lab/insight-book" className="block">
                                <button 
                                    onClick={handlePublishToInsightBook}
                                    disabled={isPublishing}
                                    className="w-full py-5 rounded-[32px] bg-emerald-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:scale-[1.05] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    {isPublishing ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <BookOpen className="w-4 h-4" />
                                    )}
                                    PUBLISH TO INSIGHT BOOK
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
