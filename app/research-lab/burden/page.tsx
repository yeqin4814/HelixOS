"use client"

import { useState } from "react"
import { Network, Map, Globe, Filter, Compass, Plus, Sparkles, MapPin, Gauge, HeartPulse, History, ArrowRight, Loader2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/components/ui/toast"
import { useProgram } from "@/context/program-context"
import { Badge } from "@/components/ui/badge"

export default function BurdenMapPage() {
    const { showToast } = useToast()
    const { activeProgram } = useProgram()
    const [isOptimizing, setIsOptimizing] = useState(false)
    const [showProjected, setShowProjected] = useState(false)
    const [isInclusionScanning, setIsInclusionScanning] = useState(false)

    const handleOptimizationSweep = () => {
        setIsOptimizing(true)
        showToast({
            title: "Optimization Sweep",
            description: "Recalculating geospatial friction across 1.2M nodes...",
            type: "info"
        })

        setTimeout(() => {
            setIsOptimizing(false)
            setShowProjected(true)
            showToast({
                title: "Optimization Complete",
                description: "New site configurations projected for 42% attrition reduction.",
                type: "success"
            })
        }, 3000)
    }

    const kpis = [
        { kpi: "Enrollment Speed", current: "+15.2%", projected: "+28.4%", status: "Good" },
        { kpi: "Diversity Index", current: "+0.8", projected: "+1.4", status: "Target" },
        { kpi: "Screen Fail Rate", current: "-4.5%", projected: "-12.1%", status: "Good" },
    ]

    return (
        <div className="p-8 space-y-12 max-w-7xl mx-auto min-h-screen">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-200 dark:border-white/10 text-left">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-500 shadow-sm transition-transform hover:scale-110">
                            <Network className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase tracking-tighter">Burden <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-emerald-600">Map</span></h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic leading-relaxed">Patient-centric trial design and geospatial friction optimization.</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-slate-200 dark:border-white/10 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-teal-500 transition-all">
                        <Map className="w-4 h-4" /> Global View
                    </button>
                    <button 
                        onClick={handleOptimizationSweep}
                        disabled={isOptimizing}
                        className={cn(
                            "flex items-center gap-3 px-8 py-3 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl transition-all ring-4 ring-teal-500/10 active:scale-95",
                            isOptimizing ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-teal-600 text-white shadow-teal-500/20 hover:scale-[1.03] hover:bg-teal-700"
                        )}
                    >
                        {isOptimizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                        Optimization Sweep
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                {/* Friction Analysis */}
                <div className="lg:col-span-3 space-y-12">
                    <div className="bg-slate-100 dark:bg-slate-900 rounded-[50px] border border-slate-200 dark:border-white/10 p-12 relative overflow-hidden group min-h-[450px] flex items-center justify-center shadow-inner">
                         <div className="absolute inset-0 z-0 opacity-20 pointer-events-none group-hover:opacity-30 transition-opacity">
                            <Globe className="w-full h-full text-teal-500/20" />
                         </div>
                         <div className="relative z-10 text-center space-y-8">
                            <div className="flex justify-center flex-wrap gap-4 max-w-lg mx-auto">
                                {[
                                    { name: "Distance to Site", score: showProjected ? "OPTIMAL" : "H-FRICTION", color: showProjected ? "text-emerald-500" : "text-rose-500" },
                                    { name: "Visit Frequency", score: showProjected ? "LOW-FRICTION" : "MED-FRICTION", color: showProjected ? "text-teal-500" : "text-amber-500" },
                                    { name: "Diversity Cap", score: "OPTIMAL", color: "text-emerald-500" },
                                ].map((stat) => (
                                    <motion.div 
                                        key={stat.name} 
                                        layout
                                        className="px-8 py-6 rounded-[32px] bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 flex flex-col items-center gap-1 shadow-sm backdrop-blur-md"
                                    >
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.name}</span>
                                        <AnimatePresence mode="wait">
                                            <motion.div 
                                                key={stat.score}
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`text-sm font-black ${stat.color} uppercase tracking-tight`}
                                            >
                                                {stat.score}
                                            </motion.div>
                                        </AnimatePresence>
                                    </motion.div>
                                ))}
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none italic">
                                    Geospatial Patient <span className="text-teal-500 underline decoration-teal-500/20 underline-offset-8">Density</span>
                                </h3>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 italic">Synthetic matching on 1.2M census data points.</p>
                            </div>
                         </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-2">Recommended Site Adjustments</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                             {[
                                { site: "Mount Sinai Hospital", action: "Scale Enrollment", burden: "24%", change: "+12%" },
                                { site: "SF Medical Center", action: "Switch to Remote", burden: "82%", change: "Pilot" },
                             ].map((choice) => (
                                <div key={choice.site} className="p-8 rounded-[40px] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between group hover:border-teal-500/30 transition-all hover:-translate-y-1">
                                    <div className="space-y-2 text-left">
                                        <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none">{choice.site}</h4>
                                        <div className="text-[10px] font-black text-teal-500 uppercase tracking-widest leading-none">{choice.action}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-black text-slate-900 dark:text-white leading-none tracking-tighter">{choice.burden}</div>
                                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{choice.change}</div>
                                    </div>
                                </div>
                             ))}
                        </div>
                    </div>
                </div>

                {/* Patient Empathy Stats */}
                <div className="space-y-8">
                    <div className="p-10 rounded-[50px] bg-slate-900 text-white shadow-2xl shadow-teal-500/20 space-y-8 relative overflow-hidden group text-left">
                        <div className="relative z-10 space-y-8">
                            <div className="space-y-3">
                                <h3 className="text-2xl font-black tracking-tighter leading-none italic uppercase">Empathy <span className="opacity-40 font-medium italic not-italic">Engine</span></h3>
                                <p className="text-xs text-white/60 font-medium leading-relaxed italic uppercase">Patient attrition prediction based on historical friction patterns.</p>
                            </div>
                            
                            <div className="space-y-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-white/40 leading-none">
                                        <span>Attrit. Redux</span>
                                        <span className="text-teal-400">{showProjected ? "-68%" : "-42%"}</span>
                                    </div>
                                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden ring-1 ring-white/10">
                                        <motion.div 
                                            className="h-full bg-teal-400 rounded-full"
                                            animate={{ width: showProjected ? "68%" : "42%" }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                        />
                                    </div>
                                </div>
                                <button className="w-full py-5 rounded-[32px] bg-white text-teal-900 font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-black/40 hover:scale-[1.05] active:scale-95 transition-all">
                                    OPTIMIZE PROTOCOL
                                </button>
                            </div>
                        </div>
                        <HeartPulse className="absolute -bottom-8 -right-8 w-48 h-48 text-white/5 transition-transform duration-1000 group-hover:rotate-12 group-hover:scale-110" />
                    </div>

                    <div className="p-10 rounded-[50px] bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-8 shadow-sm text-left group overflow-hidden relative">
                        <div className="relative z-10 space-y-6">
                           <div className="flex items-center justify-between">
                              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Inclusion Intelligence</h3>
                              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/50 text-[8px]">ACTIVE AUDIT</Badge>
                           </div>

                           <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                 <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Demographic Parity</span>
                                 <span className="text-xs font-black text-emerald-500 italic">0.82 Stable</span>
                              </div>
                              <div className="flex gap-1 h-3">
                                 {[1,1,1,1,1,1,1,1,0.5,0.2].map((v, i) => (
                                    <div key={i} className={cn(
                                       "flex-1 rounded-sm",
                                       v === 1 ? "bg-teal-500" : v > 0.4 ? "bg-teal-500/30" : "bg-slate-200 dark:bg-white/10"
                                    )} />
                                 ))}
                              </div>
                           </div>

                           <div className="p-5 rounded-3xl bg-teal-500/5 border border-teal-500/20 space-y-3">
                              <div className="flex items-center gap-3">
                                 <Sparkles className="w-4 h-4 text-teal-500 shrink-0" />
                                 <span className="text-[11px] font-black text-teal-600 dark:text-teal-400 italic uppercase">Access Recommendation</span>
                              </div>
                              <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium leading-relaxed italic">
                                 Detected accessibility barrier in {activeProgram?.targetProfile?.tumorType || "Oncology"} cohorts within rural zip codes. Recommend integrating <span className="text-teal-500 font-bold underline">Mobile Nursing</span> for visits 3 and 7.
                              </p>
                           </div>

                           <button 
                              onClick={() => {
                                 setIsInclusionScanning(true)
                                 setTimeout(() => {
                                    setIsInclusionScanning(false)
                                    showToast({ title: "Audit Complete", description: "Protocol adjusted for 94% diversity reach.", type: "success" })
                                 }, 2000)
                              }}
                              className="w-full py-4 rounded-[32px] bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-xs uppercase tracking-[0.2em] hover:scale-[1.05] active:scale-95 transition-all shadow-xl shadow-black/10 flex items-center justify-center gap-2"
                           >
                              {isInclusionScanning ? <Loader2 className="w-4 h-4 animate-spin text-teal-500" /> : <Gauge className="w-4 h-4 text-teal-500" />}
                              RECALIBRATE ACCESS
                           </button>
                        </div>
                        <Globe className="absolute -bottom-10 -right-10 w-40 h-40 text-teal-500/5 group-hover:scale-125 transition-transform duration-1000" />
                    </div>
                </div>
            </div>
        </div>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
