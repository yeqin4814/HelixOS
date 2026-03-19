"use client"

import React, { useState, useTransition } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Shield, Activity, Database, Lock, ArrowRight, Zap, Target, Gauge, 
    Share2, Network, GitBranch, ShieldCheck, Users, MessageSquare, 
    Box, Puzzle, FlaskConical, LayoutGrid, X, Check 
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { RadiantPromptInput } from "@/components/ui/radiant-prompt-input"
import { LockScreen } from "@/components/auth/lock-screen"
import { cn } from "@/lib/utils"
import { submitPublicAccessRequestAction } from "@/lib/actions/public-access-actions"
import { ModeToggle } from "@/components/mode-toggle"
import { useTheme } from "next-themes"

export function LandingPage({ onUnlock }: { onUnlock: () => void }) {
    const [showLock, setShowLock] = useState(false)
    const [showAccessRequest, setShowAccessRequest] = useState(false)
    
    // Request Access States
    const [requestName, setRequestName] = useState("")
    const [requestEmail, setRequestEmail] = useState("")
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const { theme } = useTheme()

    const handleAccessRequest = (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        startTransition(async () => {
            const result = await submitPublicAccessRequestAction({
                name: requestName,
                email: requestEmail
            })

            if (result.success) {
                setSuccess(true)
                setTimeout(() => {
                    setShowAccessRequest(false)
                    setSuccess(false)
                    setRequestName("")
                    setRequestEmail("")
                }, 3000)
            } else {
                setError(result.error || "An error occurred.")
            }
        })
    }

    return (
        <div className="relative min-h-screen w-full bg-background overflow-hidden selection:bg-primary/30">
            {/* Grid Background */}
            <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] dark:opacity-100 opacity-50" />

            {/* Radiant Glow Orb */}
            <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] dark:opacity-50 opacity-30 z-0" />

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
                    <ModeToggle />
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
                        {/* Card 1: Intelligence Layer */}
                        <motion.div 
                            whileHover={{ y: -8 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-card/40 p-10 hover:bg-card/60 transition-all border-border/50 dark:border-white/5 h-full"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <Target className="h-40 w-40 -mr-12 -mt-12" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                    <Target className="h-7 w-7 text-primary" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Agentic Intelligence Layer</h3>
                                    <p className="text-muted-foreground leading-relaxed text-lg italic">"Autonomous data synthesis."</p>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Helix OS orchestrates distributed agents to build deep contextual awareness across heterogeneous data silos.
                                    </p>
                                </div>
                            </div>
                            <div className="pt-8 flex items-center text-primary font-medium group-hover:gap-2 transition-all cursor-pointer" onClick={() => setShowAccessRequest(true)}>
                                Explore Intelligence <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </motion.div>

                        {/* Card 2: Partnership Hub */}
                        <motion.div 
                            whileHover={{ y: -8 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-card/40 p-10 hover:bg-card/60 transition-all border-border/50 dark:border-white/5 h-full"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <Box className="h-40 w-40 -mr-12 -mt-12" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <Box className="h-7 w-7 text-blue-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Data Partnership Hub</h3>
                                    <p className="text-muted-foreground leading-relaxed text-lg italic">"Strategic ecosystem alignment."</p>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Manage vendor health, monitor multi-contract SLAs, and automate partnership readiness scores at scale.
                                    </p>
                                </div>
                            </div>
                            <div className="pt-8 flex items-center text-blue-500 font-medium group-hover:gap-2 transition-all cursor-pointer" onClick={() => setShowAccessRequest(true)}>
                                View Ecosystem <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </motion.div>

                        {/* Card 3: Evidence Center */}
                        <motion.div 
                            whileHover={{ y: -8 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-card/40 p-10 hover:bg-card/60 transition-all border-border/50 dark:border-white/5 h-full"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <FlaskConical className="h-40 w-40 -mr-12 -mt-12" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <FlaskConical className="h-7 w-7 text-emerald-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Medical Evidence Center</h3>
                                    <p className="text-muted-foreground leading-relaxed text-lg italic">"GxP-compliant insights."</p>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Generate high-fidelity clinical evidence for label expansion and post-market clinical follow-up (PMCF).
                                    </p>
                                </div>
                            </div>
                            <div className="pt-8 flex items-center text-emerald-500 font-medium group-hover:gap-2 transition-all cursor-pointer" onClick={() => setShowAccessRequest(true)}>
                                Audit Platform <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </motion.div>
                    </div>
                </section>
                <section className="space-y-16 mb-40">
                    <div className="space-y-4">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground/90">Modular by Design. Accelerated by our <span className="text-primary italic">Vertical Foundations.</span></h2>
                        <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
                            Built to adapt, scale, and deliver immediate value for highly complex industries.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Modular Foundations Card */}
                        <motion.div 
                            whileHover={{ y: -5 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-accent/10 p-10 hover:bg-accent/20 transition-all border-border/50 dark:border-white/5"
                        >
                            <div className="space-y-6">
                                <div className="h-14 w-14 rounded-2xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                                    <Box className="h-7 w-7 text-orange-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Flexible Modularity, No Lock-In</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        HelixOS adapts to your IT strategy. Use it as a set of best-of-breed modules that complement existing investments, or deploy it as a full-stack platform to simplify, harmonize, and accelerate your entire data lifecycle.
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Extensibility Card */}
                        <motion.div 
                            whileHover={{ y: -5 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-[2.5rem] border bg-accent/10 p-10 hover:bg-accent/20 transition-all border-border/50 dark:border-white/5"
                        >
                            <div className="space-y-6">
                                <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <Puzzle className="h-7 w-7 text-blue-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold tracking-tight">Unlimited Extensibility and Customization</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Think of HelixOS as a toolbox: a rich library of components, connectors, and APIs that lets you extend the platform endlessly. Build new workflows, integrate bespoke systems, and tailor the environment to your mission without constraints.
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
                                    <h3 className="text-4xl font-bold tracking-tight">Vertical Foundations to Accelerate Time to Value</h3>
                                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
                                        Life Sciences industry is known for innovation from complexity. Helix OS provides domain-specific ontologies, models, and accelerators co-created with our clients, from compliance and quality to evidence generation and lifecycle insights. These foundations cut months of setup and deliver faster, context-rich results.
                                    </p>
                                    <div className="pt-4">
                                        <Button size="lg" className="rounded-full px-8 gap-2 bg-primary hover:bg-primary/90 transition-all" onClick={() => setShowAccessRequest(true)}>
                                            Request Partnership Review <Activity className="h-4 w-4" />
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
                        <span>Helix OS v1.0.1</span>
                        <span>Multicloud Native</span>
                        <span>GxP Compliant</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono opacity-50">
                        <Lock className="h-3 w-3" /> SYSTEM_PROTECTED_BY_HELIX_FIREWALL
                    </div>
                </div>
            </footer>

            {/* Overlays */}
            <AnimatePresence>
                {/* Unlock Screen */}
                {showLock && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 text"
                    >
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setShowLock(false)} />
                        <div className="relative z-10 w-full max-w-md">
                            <LockScreen onUnlock={onUnlock} />
                        </div>
                    </motion.div>
                )}

                {/* Request Access Modal */}
                {showAccessRequest && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto"
                    >
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => !isPending && setShowAccessRequest(false)} />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-md overflow-hidden bg-card border border-border dark:border-zinc-900 rounded-[2.5rem] shadow-2xl p-10"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-20" />

                            <div className="flex justify-between items-start mb-8">
                                <div className="space-y-1">
                                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Request Access</h2>
                                    <p className="text-muted-foreground text-sm">Join the waitlist for Helix OS Enterprise.</p>
                                </div>
                                <button
                                    onClick={() => setShowAccessRequest(false)}
                                    className="text-zinc-500 hover:text-white transition-colors"
                                    disabled={isPending}
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {success ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="py-10 text-center space-y-4"
                                >
                                    <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                        <Check className="w-8 h-8 text-primary" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-zinc-100">Request Received</h3>
                                    <p className="text-zinc-400">Our team will verify your work email and reach out to you shortly.</p>
                                </motion.div>
                            ) : (
                                <form className="space-y-6" onSubmit={handleAccessRequest}>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Full Name</label>
                                            <input
                                                type="text"
                                                required
                                                min={2}
                                                value={requestName}
                                                onChange={(e) => setRequestName(e.target.value)}
                                                placeholder="e.g. Jean Dupont"
                                                className="w-full bg-muted border border-border rounded-2xl px-6 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Work Email Address</label>
                                            <input
                                                type="email"
                                                required
                                                value={requestEmail}
                                                onChange={(e) => setRequestEmail(e.target.value)}
                                                placeholder="e.g. name@company.com"
                                                className="w-full bg-muted border border-border rounded-2xl px-6 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/50"
                                            />
                                            <p className="text-[10px] text-muted-foreground ml-1">Professional emails only. Systems using public domains are filtered.</p>
                                        </div>
                                    </div>

                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs"
                                        >
                                            {error}
                                        </motion.div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={isPending}
                                        className="w-full bg-primary text-white font-bold py-5 rounded-2xl hover:bg-primary/90 transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isPending ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Verifying...
                                            </>
                                        ) : (
                                            <>
                                                Submit Request
                                                <ArrowRight className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
