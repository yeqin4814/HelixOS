"use client"

import { 
    Microscope, 
    Binary, 
    FileText, 
    Activity, 
    Network, 
    ArrowRight, 
    Sparkles, 
    Target, 
    FlaskConical, 
    Stethoscope, 
    ShieldAlert, 
    TrendingUp, 
    BookOpen, 
    Gamepad2,
    Map,
    Zap,
    Dna,
    ActivitySquare
} from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

const sections = [
    {
        title: "R&D Hub",
        subtitle: "Target validation and molecular exploration",
        modules: [
            {
                title: "Programs",
                description: "Centralized R&D program management and state monitoring.",
                href: "/research-lab/programs",
                icon: Activity,
                color: "text-blue-500",
                bg: "bg-blue-500/10",
                border: "border-blue-500/20"
            },
            {
                title: "Molecule Lab",
                description: "AI-driven molecular generation and 3D structural analysis.",
                href: "/research-lab/molecule-lab",
                icon: FlaskConical,
                color: "text-cyan-500",
                bg: "bg-cyan-500/10",
                border: "border-cyan-500/20"
            },
            {
                title: "Biomarker Explorer",
                description: "Target landscape and differentiation profiles.",
                href: "/research-lab/biomarkers",
                icon: Dna,
                color: "text-indigo-500",
                bg: "bg-indigo-500/10",
                border: "border-indigo-500/20"
            }
        ]
    },
    {
        title: "Execution Engine",
        subtitle: "Trial design and submission automation",
        modules: [
            {
                title: "Cohort Simulator",
                description: "Synthetic digital twin cohorts for counterfactual trial arms.",
                href: "/research-lab/simulator",
                icon: Binary,
                color: "text-purple-500",
                bg: "bg-purple-500/10",
                border: "border-purple-500/20"
            },
            {
                title: "eCTD Workspace",
                description: "Automated submission authoring with regulatory autopilot.",
                href: "/research-lab/submission",
                icon: FileText,
                color: "text-fuchsia-500",
                bg: "bg-fuchsia-500/10",
                border: "border-fuchsia-500/20"
            },
            {
                title: "Safety Oracle",
                description: "Regulatory precedent and program risk monitoring.",
                href: "/research-lab/oracle",
                icon: ShieldAlert,
                color: "text-rose-500",
                bg: "bg-rose-500/10",
                border: "border-rose-500/20"
            }
        ]
    },
    {
        title: "Market Dynamics",
        subtitle: "Patient journey and launch orchestration",
        modules: [
            {
                title: "Competitive Hub",
                description: "Landscape mapping and launch strategy orchestration.",
                href: "/research-lab/campaigns",
                icon: TrendingUp,
                color: "text-orange-500",
                bg: "bg-orange-500/10",
                border: "border-orange-500/20"
            },
            {
                title: "Insight Book",
                description: "Nexus intelligence synthesis and scientific rationale.",
                href: "/research-lab/insight-book",
                icon: BookOpen,
                color: "text-amber-500",
                bg: "bg-amber-500/10",
                border: "border-amber-500/20"
            }
        ]
    },
    {
        title: "Strategic Intel",
        subtitle: "Global monitoring and meta-synthesis",
        modules: [
            {
                title: "Red Team Lab",
                description: "Stress-testing protocols and program failure analysis.",
                href: "/research-lab/red-team",
                icon: Target,
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
                border: "border-emerald-500/20"
            },
            {
                title: "Burden Map",
                description: "Patient journey mapping and friction analysis.",
                href: "/research-lab/burden",
                icon: Network,
                color: "text-teal-500",
                bg: "bg-teal-500/10",
                border: "border-teal-500/20"
            },
            {
                title: "Signal Watchtower",
                description: "Real-time pharmacovigilance and safety signal hunting.",
                href: "/research-lab/signals",
                icon: ActivitySquare,
                color: "text-cyan-500",
                bg: "bg-cyan-500/10",
                border: "border-cyan-500/20"
            }
        ]
    }
]

export default function ResearchLabPage() {
    return (
        <div className="p-8 space-y-16 max-w-7xl mx-auto pb-24">
            <header className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-xs font-bold uppercase tracking-widest">
                    <Microscope className="w-3 h-3" />
                    Helix OS Intelligence Lifecycle
                </div>
                <h1 className="text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                    Research <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600">Lab Nexus</span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-3xl text-xl font-medium leading-relaxed">
                    A unified ecosystem for data synthesis, clinical strategy, and market foresight. 
                    From target discovery to post-market surveillance.
                </p>
            </header>

            <div className="space-y-20">
                {sections.map((section, sectionIdx) => (
                    <div key={section.title} className="space-y-8">
                        <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                            <div className="space-y-1">
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                    {section.title}
                                </h2>
                                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                                    {section.subtitle}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {section.modules.map((module, idx) => (
                                <motion.div
                                    key={module.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: (sectionIdx * 0.2) + (idx * 0.1) }}
                                >
                                    <Link href={module.href} className="group block h-full">
                                        <div className={`p-8 rounded-[2rem] border ${module.border} ${module.bg} backdrop-blur-md transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-indigo-500/10 flex flex-col items-start gap-6 h-full relative overflow-hidden group-hover:border-white/40 dark:group-hover:border-white/20`}>
                                            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 shadow-xl shadow-black/5 group-hover:scale-110 transition-transform duration-500">
                                                <module.icon className={`w-8 h-8 ${module.color}`} />
                                            </div>
                                            
                                            <div className="space-y-2 relative z-10">
                                                <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:bg-clip-text group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-indigo-500 group-hover:to-purple-500 transition-colors uppercase tracking-tighter">
                                                    {module.title}
                                                </h3>
                                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-semibold pr-8 opacity-80 group-hover:opacity-100 transition-opacity">
                                                    {module.description}
                                                </p>
                                            </div>

                                            <div className="mt-auto flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-900/40 dark:text-white/40 group-hover:text-indigo-500 group-hover:gap-3 transition-all duration-300">
                                                Launch Module <ArrowRight className="w-3 h-3" />
                                            </div>

                                            {/* Glow effect */}
                                            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity ${module.bg}`} />
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Global Stats Footer */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-[2.5rem] p-12 text-white overflow-hidden relative border border-white/5">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] rounded-full" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 blur-[80px] rounded-full" />
                
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
                    <div className="space-y-2">
                        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300/60">Molecular Entities</div>
                        <div className="text-4xl font-black tracking-tighter italic">42,891</div>
                    </div>
                    <div className="space-y-2 md:border-l md:border-white/10 md:pl-12">
                        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300/60">Live Simulations</div>
                        <div className="text-4xl font-black tracking-tighter italic">1,204</div>
                    </div>
                    <div className="space-y-2 md:border-l md:border-white/10 md:pl-12">
                        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300/60">Regulatory Dossiers</div>
                        <div className="text-4xl font-black tracking-tighter italic">156</div>
                    </div>
                    <div className="space-y-2 md:border-l md:border-white/10 md:pl-12">
                        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300/60">Safety Watchdog</div>
                        <div className="text-4xl font-black tracking-tighter italic text-emerald-400">ACTIVE</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
