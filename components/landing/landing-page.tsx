"use client"

import React from "react"
import { motion } from "framer-motion"
import { Shield, Activity, Database, Lock, ArrowRight, Zap, Target, Gauge, Share2, Network, GitBranch, ShieldCheck, Users, MessageSquare, Box, Puzzle, FlaskConical, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RadiantPromptInput } from "@/components/ui/radiant-prompt-input"
import { LockScreen } from "@/components/auth/lock-screen"
import { cn } from "@/lib/utils"

export function LandingPage({ onUnlock }: { onUnlock: () => void }) {
    const [showLock, setShowLock] = React.useState(false)
    const [showAccessRequest, setShowAccessRequest] = React.useState(false)

    return (
        <div className="relative min-h-screen w-full bg-background overflow-hidden selection:bg-primary/30">
            {/* Grid Background */}
            <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

            {/* Radiant Glow Orb */}
            <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] opacity-50 z-0" />

            {/* Navigation */}
            <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-4">
                    <img src="/zs-logo.svg" alt="ZS Logo" className="h-10 w-auto" />
                    <div className="w-px h-10 bg-border mx-1 opacity-50" />
                    <div className="flex flex-col">
                        <span className="font-heading font-black tracking-tighter text-xl leading-none text-foreground uppercase">HELIX OS</span>
                        <span className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground mt-1.5 whitespace-nowrap">Agentic Dataverse</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" className="text-sm font-medium" onClick={() => setShowLock(true)}>
                        Login
                    </Button>
                    <Button className="rounded-full px-6" onClick={() => setShowAccessRequest(true)}>
                        Request Access
                    </Button>
                </div>
            </nav>

            <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32">
                {/* Hero Section */}
                <div className="text-center space-y-8 max-w-4xl mx-auto mb-32">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-wider uppercase mb-4"
                    >
                        <Zap className="h-3 w-3" /> Powered by Helix Infrastructure
                    </motion.div>
                    
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50 leading-[1.1]"
                    >
                        The Decision-Intelligence Operating System for Life Sciences
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
                    >
                        Helix OS orchestrates distributed AI agents to unify heterogeneous data assets into contexual intelligence. Precision governance for the future of life sciences.
                    </motion.p>

                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="w-full max-w-3xl mx-auto pt-8"
                    >
                        <RadiantPromptInput variant="hero" onSubmit={() => setShowLock(true)} />
                    </motion.div>
                </div>

                {/* Section 1: Contextual Intelligence & Secure Collaboration */}
                <section className="space-y-16 mb-40">
                    <div className="space-y-4">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Contextual Intelligence & Secure Collaboration</h2>
                        <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
                            Turn complex, fragmented data into shared, actionable intelligence without compromising security.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Card 1: Knowledge Graphs */}
                        <motion.div 
                            whileHover={{ y: -8 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-card/40 p-10 hover:bg-card/60 transition-all border-white/5"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <Network className="h-40 w-40 -mr-12 -mt-12" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                    <GitBranch className="h-7 w-7 text-primary" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Dynamic Knowledge Graphs & Ontologies</h3>
                                    <p className="text-muted-foreground leading-relaxed text-lg italic">"Uncover hidden connections."</p>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Link entities, events, and relationships within a dynamic graph to build deep contextual awareness. 
                                        Powered by advanced semantic models and intuitive navigation.
                                    </p>
                                </div>
                            </div>
                            <div className="pt-8 flex items-center text-primary font-medium group-hover:gap-2 transition-all">
                                Explore Graphs <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </motion.div>

                        {/* Card 2: Governance */}
                        <motion.div 
                            whileHover={{ y: -8 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-card/40 p-10 hover:bg-card/60 transition-all border-white/5"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <ShieldCheck className="h-40 w-40 -mr-12 -mt-12" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <Lock className="h-7 w-7 text-blue-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Fine-Grained Governance & Collaboration</h3>
                                    <p className="text-muted-foreground leading-relaxed text-lg italic">"Break down silos safely."</p>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Enable secure, cross-functional collaboration with granular, differentiated access controls while maintaining absolute traceability and compliance.
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Card 3: Conversational AI */}
                        <motion.div 
                            whileHover={{ y: -8 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-card/40 p-10 hover:bg-card/60 transition-all border-white/5"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <MessageSquare className="h-40 w-40 -mr-12 -mt-12" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <Zap className="h-7 w-7 text-emerald-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Conversational AI & RAG</h3>
                                    <p className="text-muted-foreground leading-relaxed text-lg italic">"Talk directly to your data."</p>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Query complex datasets in natural language, instantly retrieve relevant insights, and generate actionable reports seamlessly.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>
                {/* Section 2: Modular by Design. Accelerated by Vertical Expertise. */}
                <section className="space-y-16 mb-40">
                    <div className="space-y-4">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground/90">Modular by Design. Accelerated by Vertical Expertise.</h2>
                        <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
                            Built to adapt, scale, and deliver immediate value for highly complex industries.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Modular Foundations Card */}
                        <motion.div 
                            whileHover={{ y: -5 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-accent/10 p-10 hover:bg-accent/20 transition-all border-white/5"
                        >
                            <div className="space-y-6">
                                <div className="h-14 w-14 rounded-2xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                                    <Box className="h-7 w-7 text-orange-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Flexible Modularity, Zero Vendor Lock-In</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        HelixOS adapts to your IT strategy, not the other way around. Deploy it as a unified, full-stack platform to harmonize your entire data lifecycle, or integrate our best-of-breed modules to supercharge your existing tech stack.
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Extensibility Card */}
                        <motion.div 
                            whileHover={{ y: -5 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-accent/10 p-10 hover:bg-accent/20 transition-all border-white/5"
                        >
                            <div className="space-y-6">
                                <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <Puzzle className="h-7 w-7 text-blue-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Limitless Extensibility & Customization</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Consider HelixOS your ultimate enterprise toolbox. Leverage a rich library of components, connectors, and open APIs to extend the platform endlessly. Build new workflows and seamlessly integrate legacy systems.
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Feature Pillar: Life Sciences (Full Width) */}
                        <motion.div 
                            whileHover={{ y: -5 }}
                            className="md:col-span-2 group relative overflow-hidden rounded-[2.5rem] border bg-gradient-to-br from-primary/10 to-transparent p-12 hover:from-primary/20 transition-all border-primary/20"
                        >
                            <div className="absolute top-0 right-0 p-12 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity">
                                <FlaskConical className="h-64 w-64 -mr-20 -mt-20" />
                            </div>
                            <div className="grid md:grid-cols-5 gap-12 items-center relative z-10">
                                <div className="md:col-span-3 space-y-6 text-left">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold tracking-wider uppercase">
                                        Vertical Focus
                                    </div>
                                    <h3 className="text-4xl font-bold tracking-tight">Vertical Foundations: Life Sciences</h3>
                                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
                                        In Life Sciences, innovation requires navigating extreme complexity. HelixOS cuts through the noise with domain-specific ontologies, models, and accelerators co-created with industry leaders.
                                    </p>
                                    <div className="pt-4">
                                        <p className="text-muted-foreground text-sm mb-6 leading-relaxed max-w-lg">
                                            From quality and compliance to evidence generation and lifecycle insights, bypass months of setup and achieve context-rich results from day one.
                                        </p>
                                        <Button size="lg" className="rounded-full px-8 gap-2 bg-primary hover:bg-primary/90 transition-all" onClick={() => setShowLock(true)}>
                                            See Lifecycle Insights <Activity className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                                    <div className="rounded-3xl bg-background/40 backdrop-blur-sm p-6 border border-white/5">
                                        <div className="text-2xl font-bold text-primary italic">"Day One"</div>
                                        <div className="text-sm text-muted-foreground">Context-rich results</div>
                                    </div>
                                    <div className="rounded-3xl bg-background/40 backdrop-blur-sm p-6 border border-white/5">
                                        <div className="text-2xl font-bold text-primary">GxP</div>
                                        <div className="text-sm text-muted-foreground">Compliance ready</div>
                                    </div>
                                    <div className="rounded-3xl bg-background/40 backdrop-blur-sm p-6 border border-white/5">
                                        <div className="text-2xl font-bold text-primary">QMS</div>
                                        <div className="text-sm text-muted-foreground">Quality integrated</div>
                                    </div>
                                    <div className="rounded-3xl bg-background/40 backdrop-blur-sm p-6 border border-white/5">
                                        <div className="text-2xl font-bold text-primary">RWE</div>
                                        <div className="text-sm text-muted-foreground">Evidence generation</div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t py-12 px-8">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-sm text-muted-foreground">
                    <div className="flex items-center gap-6">
                        <span>Helix OS v1.0.0</span>
                        <span>Multicloud Native</span>
                        <span>GxP Compliant</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono opacity-50">
                        <Lock className="h-3 w-3" /> SYSTEM_PROTECTED_BY_HELIX_FIREWALL
                    </div>
                </div>
            </footer>

            {/* Access Code Overlay */}
            {showLock && (
                <div className="fixed inset-0 z-[100] animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setShowLock(false)} />
                    <div className="relative z-10 w-full h-full pointer-events-none">
                        <div className="pointer-events-auto h-full w-full flex items-center justify-center p-4">
                            <LockScreen onUnlock={onUnlock} />
                        </div>
                    </div>
                </div>
            )}

            {/* Request Access Modal */}
            {showAccessRequest && (
                <div className="fixed inset-0 z-[110] animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setShowAccessRequest(false)} />
                    <div className="relative z-10 w-full h-full flex items-center justify-center p-4 overflow-y-auto">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="relative w-full max-w-md pointer-events-auto"
                        >
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 to-blue-500/50 rounded-[2.5rem] blur opacity-20" />
                            <div className="relative bg-card/90 border border-white/10 p-10 rounded-[2.5rem] shadow-2xl backdrop-blur-xl space-y-8">
                                <div className="space-y-2 text-center">
                                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 mx-auto mb-6">
                                        <Users className="h-8 w-8 text-primary" />
                                    </div>
                                    <h2 className="text-3xl font-bold tracking-tight">Request Access</h2>
                                    <p className="text-muted-foreground">Join the future of Life Sciences intelligence.</p>
                                </div>

                                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setShowAccessRequest(false); alert("Access request received. Our team will contact you shortly.") }}>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/70 ml-1">Full Name</label>
                                        <input 
                                            required
                                            type="text" 
                                            placeholder="Enter your full name"
                                            className="w-full h-14 px-6 rounded-2xl bg-accent/5 border border-white/5 focus:border-primary/50 focus:bg-accent/10 transition-all outline-none text-foreground placeholder:text-muted-foreground/30"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/70 ml-1">Work Email Address</label>
                                        <input 
                                            required
                                            type="email" 
                                            placeholder="name@company.com"
                                            className="w-full h-14 px-6 rounded-2xl bg-accent/5 border border-white/5 focus:border-primary/50 focus:bg-accent/10 transition-all outline-none text-foreground placeholder:text-muted-foreground/30"
                                        />
                                    </div>
                                    <Button type="submit" className="w-full h-14 rounded-2xl text-lg font-bold bg-primary hover:bg-primary/90 transition-all">
                                        Submit Request
                                    </Button>
                                </form>

                                <p className="text-xs text-center text-muted-foreground/50">
                                    By submitting, you agree to our terms of service and privacy policy.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            )}
        </div>
    )
}
