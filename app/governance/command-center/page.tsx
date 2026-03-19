"use client"

import { IntelligenceStream } from "@/components/domain/governance/intelligence-stream"
import { ShieldCheck, Lock, Activity, Search, Sun, Moon, Sparkles, AlertCircle, Database } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import { useState } from "react"

export default function GovernanceCommandCenterPage() {
    const { theme, setTheme } = useTheme()
    const [status, setStatus] = useState('SYNCED')

    return (
        <div className={cn(
            "flex h-screen w-screen overflow-hidden font-sans transition-colors duration-500",
            "bg-background text-foreground"
        )}>
            {/* Minimalist Background Atmosphere */}
            <div className={cn(
                "absolute inset-0 z-0 transition-opacity duration-1000 opacity-50",
                theme === 'dark'
                    ? "bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,1)_0%,rgba(5,11,21,1)_100%)]"
                    : "bg-[radial-gradient(circle_at_50%_30%,rgba(241,245,249,1)_0%,rgba(248,250,252,1)_100%)]"
            )} />

            <main className="relative flex-1 h-full z-10 flex flex-col">
                {/* HUD Header - Progressive Disclosure Logic: Minimalist initially */}
                <header className="h-24 px-12 flex items-center justify-between border-b border-border/20 bg-background/40 backdrop-blur-2xl">
                    <div className="flex items-center gap-12">
                        <div className="flex flex-col">
                            <h1 className="text-xl font-black tracking-tighter text-foreground uppercase italic leading-none flex items-center gap-3">
                                <ShieldCheck className="h-6 w-6 text-indigo-500" />
                                Helix Governance <span className="text-muted-foreground opacity-40">Command Center</span>
                            </h1>
                            <p className="text-[9px] font-bold text-muted-foreground tracking-[0.4em] uppercase leading-none mt-2">Intelligence Stream v2.0</p>
                        </div>

                        <div className="h-10 w-px bg-border/40" />

                        <div className="flex items-center gap-6">
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">Compliance Orbit</span>
                                <div className="flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-[10px] font-black uppercase italic">Healthy</span>
                                </div>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1.5">Active Constraints</span>
                                <div className="flex items-center gap-2">
                                    <Lock className="h-3 w-3 text-indigo-500" />
                                    <span className="text-[10px] font-black uppercase italic">4,290 <span className="opacity-40">Polices</span></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Search Hotspot */}
                        <button className="h-12 w-12 rounded-2xl bg-accent/5 border border-border/40 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all">
                            <Search className="h-5 w-5" />
                        </button>

                        <div className="h-10 w-px bg-border/40" />

                        <button
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="h-12 w-12 rounded-2xl bg-accent/5 border border-border/40 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
                        >
                            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>

                        <button className="h-12 px-6 rounded-2xl bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-3">
                            <Sparkles className="h-4 w-4" />
                            Agent Hand-off
                        </button>
                    </div>
                </header>

                {/* Primary Content: The Intelligence Stream */}
                <div className="flex-1 flex flex-col justify-center">
                    <IntelligenceStream />
                </div>

                {/* Status Bar - Minimal disclosure of telemetry */}
                <footer className="h-16 px-12 border-t border-border/20 flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-2">
                            <Activity className="h-3 w-3 text-emerald-500" />
                            EASL Sync: 14ms
                        </div>
                        <div className="flex items-center gap-2">
                            <Database className="h-3 w-3 text-indigo-500" />
                            Catalog Freshness: 99.9%
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="opacity-40 italic">Helix OS v.Intelligence</span>
                        <div className="h-2 w-2 rounded-full bg-indigo-500/20 border border-indigo-500 animate-pulse" />
                    </div>
                </footer>
            </main>
        </div>
    )
}
