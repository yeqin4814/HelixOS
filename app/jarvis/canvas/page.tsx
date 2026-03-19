"use client"

import { SpatialCanvasWrapper } from "@/components/domain/jarvis/spatial-canvas"
import { JarvisThreads } from "@/components/domain/jarvis/jarvis-threads"
import { TimeDial } from "@/components/domain/jarvis/time-dial"
import { AgentSwarmOverlay } from "@/components/domain/jarvis/agent-swarm-overlay"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Sparkles, Activity, Clock, Database, Radio, Cpu, Sun, Moon } from "lucide-react"
import { useTheme } from "@/components/theme-provider"

export default function JarvisCanvasPage() {
    const { theme, setTheme } = useTheme();
    const [persona, setPersona] = useState<'CDO' | 'GOV' | 'QUAL'>('CDO')

    return (
        <div className={cn(
            "flex h-screen w-screen overflow-hidden font-sans selection:bg-indigo-500/30 transition-colors duration-500",
            "bg-background text-foreground"
        )}>
            {/* Background Gradient / Atmosphere */}
            <div className={cn(
                "absolute inset-0 z-0 transition-opacity duration-1000",
                theme === 'dark'
                    ? "bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,1)_0%,rgba(5,11,21,1)_100%)] opacity-100"
                    : "bg-[radial-gradient(circle_at_50%_50%,rgba(241,245,249,1)_0%,rgba(248,250,252,1)_100%)] opacity-100"
            )} />
            <div className={cn(
                "absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none z-0 transition-opacity duration-1000",
                theme === 'dark' ? "opacity-20 brightness-150 contrast-150" : "opacity-5 mix-blend-multiply"
            )} />

            {/* Corner Telemetry Overlay - Left Bottom */}
            <div className="fixed bottom-12 left-12 z-50 pointer-events-none hidden lg:block">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Data Velocity</span>
                        <div className="flex items-center gap-2">
                            <Radio className="h-3 w-3 text-indigo-500" />
                            <span className="text-sm font-black text-foreground italic">1.28 <span className="text-[10px] text-muted-foreground not-italic">PB/s</span></span>
                        </div>
                    </div>
                    <div className="h-0.5 w-12 bg-white/5" />
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Agent Latency</span>
                        <div className="flex items-center gap-2">
                            <Cpu className="h-3 w-3 text-emerald-500" />
                            <span className="text-sm font-black text-foreground italic">14 <span className="text-[10px] text-muted-foreground not-italic">MS</span></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Corner Telemetry Overlay - Right Bottom */}
            <div className="fixed bottom-12 right-12 z-50 pointer-events-none hidden lg:block text-right">
                <div className="flex flex-col gap-4 items-end">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Memory Tier</span>
                        <div className="flex items-center gap-2 justify-end">
                            <span className="text-sm font-black text-foreground italic">HTAP <span className="text-[10px] text-muted-foreground not-italic uppercase">Engine</span></span>
                            <Database className="h-3 w-3 text-indigo-500" />
                        </div>
                    </div>
                    <div className="h-0.5 w-12 bg-white/5" />
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Session Duration</span>
                        <div className="flex items-center gap-2 justify-end">
                            <span className="text-sm font-black text-foreground italic">04:12:08</span>
                            <Clock className="h-3 w-3 text-muted-foreground" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Spatial Area */}
            <main className="relative flex-1 h-full z-10">
                {/* HUD Header */}
                <header className="absolute top-0 left-0 right-0 h-28 px-8 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-3xl z-50">
                    <div className="flex items-center gap-10">
                        <div className="flex flex-col">
                            <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase italic leading-none">Helix OS <span className="text-indigo-500">v.JARVIS</span></h1>
                            <p className="text-[10px] font-bold text-muted-foreground tracking-[0.4em] uppercase leading-none mt-2">Mission Control v1.0</p>
                        </div>

                        <div className="h-12 w-px bg-white/10" />

                        <div className="flex items-center gap-8">
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Active Persona</span>
                                <div className="flex bg-accent/10 p-1 rounded-2xl border border-border/40">
                                    {(['CDO', 'GOV', 'QUAL'] as const).map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => setPersona(p)}
                                            className={cn(
                                                "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tight transition-all",
                                                persona === p
                                                    ? "bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]"
                                                    : "text-muted-foreground hover:text-foreground"
                                            )}
                                        >
                                            {p === 'CDO' ? 'Chief Data Officer' : p === 'GOV' ? 'Head of Governance' : 'Head of Quality'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Enterprise Health</span>
                                <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-xs font-black text-emerald-500 uppercase tracking-tight italic">98.4% Optimal</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className={cn(
                                "p-3 rounded-2xl border transition-all group flex items-center justify-center h-12 w-12",
                                "bg-accent/10 border-accent/20 hover:bg-accent/20 text-foreground"
                            )}
                        >
                            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>
                        <div className="h-10 w-px bg-border/40" />
                        <AgentSwarmOverlay />
                        <div className="h-10 w-px bg-border/40" />
                        <button className={cn(
                            "p-3 rounded-2xl border transition-all group flex items-center gap-4",
                            "bg-accent/10 border-border/40 hover:bg-accent/20"
                        )}>
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-foreground uppercase leading-none">Command Terminal</span>
                                <span className="text-[8px] font-bold text-muted-foreground uppercase leading-none mt-1 tracking-widest italic">ACTIVE SESSION</span>
                            </div>
                            <div className="h-8 w-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-500 border border-indigo-500/30">
                                <Sparkles className="h-4 w-4" />
                            </div>
                        </button>
                    </div>
                </header>

                {/* Spatial Canvas */}
                <div className="w-full h-full">
                    <SpatialCanvasWrapper persona={persona} />
                </div>

                {/* Bottom Time Dial Overlay */}
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-full max-w-5xl px-8 z-50">
                    <TimeDial />
                </div>
            </main>
        </div>
    )
}
