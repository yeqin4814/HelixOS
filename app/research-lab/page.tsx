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
import { useState } from "react"
import { ScoutSidepanel } from "@/components/features/research-notebook/ScoutSidepanel"
import { Button } from "@/components/atomic/button"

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
                color: "text-destructive",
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
                color: "text-warning",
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
                color: "text-success",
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
    const [isScoutOpen, setIsScoutOpen] = useState(false)

    return (
        <div className="p-8 space-y-16 max-w-7xl mx-auto pb-24">
            <header className="space-y-6 relative z-10">
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em] shadow-sm">
                    <Microscope className="w-3.5 h-3.5" />
                    Helix OS Intelligence Lifecycle
                </div>
                <div className="flex items-center justify-between gap-8">
                    <div className="space-y-6">
                        <h1 className="text-6xl font-black tracking-tighter text-foreground leading-[1.1]">
                            Research <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-rose-500 animate-gradient">Lab Nexus</span>
                        </h1>
                        <p className="text-muted-foreground max-w-3xl text-xl font-medium leading-relaxed opacity-80">
                            A unified ecosystem for data synthesis, clinical strategy, and market foresight. 
                            From target discovery to post-market surveillance.
                        </p>
                    </div>
                    <Button 
                        onClick={() => setIsScoutOpen(true)}
                        className="group h-20 px-10 rounded-[2.5rem] bg-foreground text-background font-black uppercase tracking-[0.3em] text-[10px] hover:scale-105 active:scale-95 transition-all shadow-premium"
                    >
                        <Sparkles className="w-4 h-4 mr-3 text-primary animate-pulse" />
                        Initiate Scout
                    </Button>
                </div>
            </header>

            <ScoutSidepanel isOpen={isScoutOpen} onClose={() => setIsScoutOpen(false)} />

            <div className="space-y-20">
                {sections.map((section, sectionIdx) => (
                    <div key={section.title} className="space-y-8">
                        <div className="flex items-end justify-between border-b border-border pb-6">
                            <div className="space-y-2">
                                <h2 className="text-3xl font-black text-foreground uppercase tracking-tighter italic">
                                    {section.title}
                                </h2>
                                <p className="text-muted-foreground/60 text-[10px] font-black uppercase tracking-[0.2em]">
                                    {section.subtitle}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {section.modules.map((module, idx) => (
                                <motion.div
                                    key={module.title}
                                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    transition={{ 
                                        duration: 0.8, 
                                        delay: (sectionIdx * 0.15) + (idx * 0.1),
                                        ease: [0.23, 1, 0.32, 1]
                                    }}
                                >
                                    <Link href={module.href} className="group block h-full">
                                        <div className={`p-8 rounded-[2.5rem] glass-premium border-white/50 dark:border-white/10 transition-all duration-500 hover:scale-[1.03] hover:shadow-premium flex flex-col items-start gap-8 h-full relative overflow-hidden group-active:scale-95`}>
                                            <div className="p-5 rounded-2xl bg-background shadow-premium group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 border border-border/50">
                                                <module.icon className={`w-8 h-8 ${module.color}`} />
                                            </div>
                                            
                                            <div className="space-y-3 relative z-10">
                                                <h3 className="text-2xl font-black text-foreground group-hover:text-primary transition-colors uppercase tracking-tight leading-none">
                                                    {module.title}
                                                </h3>
                                                <p className="text-sm text-muted-foreground leading-relaxed font-medium pr-6 opacity-70 group-hover:opacity-100 transition-opacity">
                                                    {module.description}
                                                </p>
                                            </div>

                                            <div className="mt-auto flex items-center gap-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-primary/40 group-hover:text-primary group-hover:gap-4 transition-all duration-500">
                                                Launch Module <ArrowRight className="w-3.5 h-3.5" />
                                            </div>

                                            {/* Advanced Glow effect */}
                                            <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full blur-[60px] opacity-0 group-hover:opacity-30 transition-opacity duration-700 ${module.bg}`} />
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
