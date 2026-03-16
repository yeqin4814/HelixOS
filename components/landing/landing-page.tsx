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

export function LandingPage({ onUnlock }: { onUnlock: () => void }) {
    const [showLock, setShowLock] = useState(false)
    const [showAccessRequest, setShowAccessRequest] = useState(false)
    
    // Request Access States
    const [requestName, setRequestName] = useState("")
    const [requestEmail, setRequestEmail] = useState("")
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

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
                <div className="text-center space-y-6 max-w-4xl mx-auto mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase mb-2"
                    >
                        <Zap className="h-3 w-3" /> Powered by Helix Autonomous Infrastructure
                    </motion.div>
                    
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-5xl md:text-7xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50 leading-[1.05]"
                    >
                        The Ultimate <span className="text-primary italic">Command Center</span> for Modern Ops.
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium"
                    >
                        Helix OS orchestrates distributed AI agents to unify heterogeneous data assets into contextual intelligence. Precision governance for the future of life sciences.
                    </motion.p>

                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="w-full max-w-2xl mx-auto pt-4"
                    >
                        <RadiantPromptInput variant="hero" onSubmit={() => setShowLock(true)} />
                    </motion.div>
                </div>

                {/* Section 1: Features */}
                <section className="space-y-8 mb-20">
                    <div className="space-y-4">
                        <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-[1.1]">Contextual Intelligence & <br/><span className="text-primary italic">Strategic Alignment</span></h2>
                        <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed font-medium">
                            Turn complex, fragmented data into shared, actionable intelligence without compromising security or sovereignty.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Card 1: Intelligence Layer */}
                        <motion.div 
                            whileHover={{ y: -4 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border bg-card/40 p-8 hover:bg-card/60 transition-all border-white/5 shadow-sm hover:shadow-xl"
                        >
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <Target className="h-32 w-32 -mr-8 -mt-8" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                    <Target className="h-6 w-6 text-primary" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-xl font-bold tracking-tight">Agentic Intelligence Layer</h3>
                                    <p className="text-muted-foreground leading-relaxed text-sm italic">"Autonomous data synthesis."</p>
                                    <p className="text-muted-foreground leading-relaxed text-sm">
                                        Helix OS orchestrates distributed agents to build deep contextual awareness across heterogeneous data silos.
                                    </p>
                                </div>
                            </div>
                            <div className="pt-6 flex items-center text-[10px] font-bold uppercase tracking-widest text-primary group-hover:gap-2 transition-all cursor-pointer" onClick={() => setShowLock(true)}>
                                Explore Intelligence <ArrowRight className="ml-2 h-3 w-3" />
                            </div>
                        </motion.div>

                        {/* Card 2: Partnership Hub */}
                        <motion.div 
                            whileHover={{ y: -4 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border bg-card/40 p-8 hover:bg-card/60 transition-all border-white/5 shadow-sm hover:shadow-xl"
                        >
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <Box className="h-32 w-32 -mr-8 -mt-8" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <Box className="h-6 w-6 text-blue-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-xl font-bold tracking-tight">Data Partnership Hub</h3>
                                    <p className="text-muted-foreground leading-relaxed text-sm italic">"Strategic ecosystem alignment."</p>
                                    <p className="text-muted-foreground leading-relaxed text-sm">
                                        Manage vendor health, monitor multi-contract SLAs, and automate partnership readiness scores at scale.
                                    </p>
                                </div>
                            </div>
                            <div className="pt-6 flex items-center text-[10px] font-bold uppercase tracking-widest text-blue-500 group-hover:gap-2 transition-all cursor-pointer" onClick={() => setShowLock(true)}>
                                View Ecosystem <ArrowRight className="ml-2 h-3 w-3" />
                            </div>
                        </motion.div>

                        {/* Card 3: Evidence Center */}
                        <motion.div 
                            whileHover={{ y: -4 }}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border bg-card/40 p-8 hover:bg-card/60 transition-all border-white/5 shadow-sm hover:shadow-xl"
                        >
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <FlaskConical className="h-32 w-32 -mr-8 -mt-8" />
                            </div>
                            <div className="space-y-6 relative z-10">
                                <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <FlaskConical className="h-6 w-6 text-emerald-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-xl font-bold tracking-tight">Medical Evidence Center</h3>
                                    <p className="text-muted-foreground leading-relaxed text-sm italic">"GxP-compliant insights."</p>
                                    <p className="text-muted-foreground leading-relaxed text-sm">
                                        Generate high-fidelity clinical evidence for label expansion and post-market clinical follow-up (PMCF).
                                    </p>
                                </div>
                            </div>
                            <div className="pt-6 flex items-center text-[10px] font-bold uppercase tracking-widest text-emerald-500 group-hover:gap-2 transition-all cursor-pointer" onClick={() => setShowLock(true)}>
                                Audit Platform <ArrowRight className="ml-2 h-3 w-3" />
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

            {/* Overlays */}
            <AnimatePresence>
                {/* Unlock Screen */}
                {showLock && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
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
                            className="relative w-full max-w-md overflow-hidden bg-zinc-950 border border-zinc-900 rounded-xl shadow-2xl p-8"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-20" />

                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight mb-1 text-zinc-100">Request Access</h2>
                                    <p className="text-zinc-500 text-sm">Join the waitlist for Helix OS Enterprise.</p>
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
                                    <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Check className="w-8 h-8 text-primary" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-zinc-100">Request Received</h3>
                                    <p className="text-zinc-400">Our team will verify your work email and reach out to you shortly.</p>
                                </motion.div>
                            ) : (
                                <form className="space-y-6" onSubmit={handleAccessRequest}>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Full Name</label>
                                            <input
                                                type="text"
                                                required
                                                min={2}
                                                value={requestName}
                                                onChange={(e) => setRequestName(e.target.value)}
                                                placeholder="e.g. Jean Dupont"
                                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-zinc-600"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Work Email Address</label>
                                            <input
                                                type="email"
                                                required
                                                value={requestEmail}
                                                onChange={(e) => setRequestEmail(e.target.value)}
                                                placeholder="e.g. name@company.com"
                                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-zinc-600"
                                            />
                                            <p className="text-[10px] text-zinc-500">Professional emails only. Systems using public domains are filtered.</p>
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
                                        className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary/90 transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
