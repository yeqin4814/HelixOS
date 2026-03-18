"use client"

import { Microscope, Binary, FileText, Activity, Network, ArrowRight, Sparkles, FlaskConical, Target, ShieldAlert, BookOpen } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

const modules = [
    {
        title: "Molecule Lab",
        description: "Quantum lead discovery and SAR optimization sandbox.",
        href: "/research-lab/molecule-lab",
        icon: FlaskConical,
        color: "text-blue-500",
        bg: "bg-blue-500/10",
        border: "border-blue-500/20"
    },
    {
        title: "Biomarker Sentinel",
        description: "Genomic differentiation and target alignment monitor.",
        href: "/research-lab/biomarkers",
        icon: Target,
        color: "text-cyan-500",
        bg: "bg-cyan-500/10",
        border: "border-cyan-500/20"
    },
    {
        title: "Cohort Simulator",
        description: "Generate synthetic digital twin cohorts for counterfactual trial arms.",
        href: "/research-lab/simulator",
        icon: Binary,
        color: "text-indigo-500",
        bg: "bg-indigo-500/10",
        border: "border-indigo-500/20"
    },
    {
        title: "Regulatory Red Team",
        description: "Adversarial simulation of FDA/Sponsor submission debates.",
        href: "/research-lab/red-team",
        icon: ShieldAlert,
        color: "text-rose-500",
        bg: "bg-rose-500/10",
        border: "border-rose-500/20"
    },
    {
        title: "Insight Book",
        description: "Autonomous synthesis of research evidence into a living dossier.",
        href: "/research-lab/insight-book",
        icon: BookOpen,
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20"
    },
    {
        title: "eCTD Workspace",
        description: "Automated submission authoring with regulatory autopilot.",
        href: "/research-lab/submission",
        icon: FileText,
        color: "text-purple-500",
        bg: "bg-purple-500/10",
        border: "border-purple-500/20"
    },
    {
        title: "Signal Watchtower",
        description: "Real-time pharmacovigilance and safety signal hunting.",
        href: "/research-lab/signals",
        icon: Activity,
        color: "text-orange-500",
        bg: "bg-orange-500/10",
        border: "border-orange-500/20"
    },
    {
        title: "Burden Map",
        description: "Patient-centric trial site optimization and friction analysis.",
        href: "/research-lab/burden",
        icon: Network,
        color: "text-teal-500",
        bg: "bg-teal-500/10",
        border: "border-teal-500/20"
    }
]

export default function ResearchLabPage() {
    return (
        <div className="p-8 space-y-12 max-w-7xl mx-auto">
            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-xs font-bold uppercase tracking-widest">
                    <Microscope className="w-3 h-3" />
                    Scientific Research Center
                </div>
                <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                    Research <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">Lab</span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg font-medium">
                    Integrated environment for generative evidence, regulatory automation, and patient-centric trial design.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {modules.map((module, idx) => (
                    <motion.div
                        key={module.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                    >
                        <Link href={module.href} className="group block h-full">
                            <div className={`p-8 rounded-3xl border ${module.border} ${module.bg} backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-500/5 flex flex-col items-start gap-6 h-full relative overflow-hidden`}>
                                <div className={`p-4 rounded-2xl bg-white dark:bg-slate-900 shadow-sm ${module.color}`}>
                                    <module.icon className="w-8 h-8" />
                                </div>
                                <div className="space-y-2 relative z-10">
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors uppercase tracking-tight">
                                        {module.title}
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                                        {module.description}
                                    </p>
                                </div>
                                <div className="mt-auto flex items-center gap-2 text-xs font-black uppercase tracking-widest text-indigo-500 group-hover:gap-3 transition-all">
                                    Launch Module <ArrowRight className="w-3 h-3" />
                                </div>
                                
                                {/* Decorative elements */}
                                <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                                    <Sparkles className={`w-24 h-24 ${module.color}`} />
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>

            {/* Platform Stats / Activity */}
            <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Total Simulations</span>
                    <div className="text-3xl font-black text-slate-900 dark:text-white">1,248</div>
                </div>
                <div className="space-y-1 border-l border-slate-200 dark:border-white/10 pl-8">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">FDA Submissions</span>
                    <div className="text-3xl font-black text-slate-900 dark:text-white">12 <span className="text-xs text-emerald-500 font-bold ml-2">Active</span></div>
                </div>
                <div className="space-y-1 border-l border-slate-200 dark:border-white/10 pl-8">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Global Safety Events</span>
                    <div className="text-3xl font-black text-slate-900 dark:text-white">42K <span className="text-xs text-rose-500 font-bold ml-2">Monitoring</span></div>
                </div>
            </div>
        </div>
    )
}
