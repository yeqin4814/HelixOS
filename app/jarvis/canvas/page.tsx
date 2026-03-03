"use client"

import { SpatialCanvas } from "@/components/domain/jarvis/spatial-canvas"
import { JarvisThreads } from "@/components/domain/jarvis/jarvis-threads"
import { TimeDial } from "@/components/domain/jarvis/time-dial"
import { AgentSwarmOverlay } from "@/components/domain/jarvis/agent-swarm-overlay"
import { useState } from "react"
import { cn } from "@/lib/utils"

export default function JarvisCanvasPage() {
    const [isThreadsOpen, setIsThreadsOpen] = useState(true)

    return (
        <div className="flex h-screen w-screen bg-[#050B15] text-slate-100 overflow-hidden font-sans selection:bg-indigo-500/30">
            {/* Background Gradient / Atmosphere */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,1)_0%,rgba(5,11,21,1)_100%)] z-0" />
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-150 contrast-150 pointer-events-none z-0" />

            {/* Main Spatial Area */}
            <main className="relative flex-1 h-full z-10 transition-all duration-500 ease-in-out">
                {/* HUD Header */}
                <header className="absolute top-0 left-0 right-0 h-20 px-8 flex items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur-xl z-50">
                    <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">Helix OS <span className="text-indigo-500">v.JARVIS</span></h1>
                            <p className="text-[10px] font-bold text-slate-500 tracking-[0.2em] uppercase leading-none">Spatial Context Canvas</p>
                        </div>
                        <div className="h-8 w-px bg-white/10" />
                        <div className="flex gap-4">
                            <div className="flex flex-col px-3 py-1 bg-white/5 rounded-lg border border-white/5">
                                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">EASL Node</span>
                                <span className="text-xs font-black text-indigo-400 leading-none">CONNECTED</span>
                            </div>
                            <div className="flex flex-col px-3 py-1 bg-white/5 rounded-lg border border-white/5">
                                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Memory Tier</span>
                                <span className="text-xs font-black text-emerald-400 leading-none">HTAP READY</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <AgentSwarmOverlay />
                        <button
                            onClick={() => setIsThreadsOpen(!isThreadsOpen)}
                            className={cn(
                                "px-6 py-2 rounded-full text-xs font-black transition-all duration-300 border",
                                isThreadsOpen
                                    ? "bg-indigo-600 border-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]"
                                    : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                            )}
                        >
                            {isThreadsOpen ? "CLOSE THREADS" : "OPEN THREADS"}
                        </button>
                    </div>
                </header>

                {/* Spatial Canvas */}
                <div className="w-full h-full pt-20">
                    <SpatialCanvas />
                </div>

                {/* Bottom Time Dial Overlay */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-4xl px-8 z-50">
                    <TimeDial />
                </div>
            </main>

            {/* Sidebar Threads Panel */}
            <aside
                className={cn(
                    "relative h-full bg-black/40 backdrop-blur-3xl border-l border-white/10 transition-all duration-500 ease-in-out z-20 overflow-hidden",
                    isThreadsOpen ? "w-[450px] translate-x-0" : "w-0 translate-x-full"
                )}
            >
                <div className="w-[450px] h-full flex flex-col">
                    <JarvisThreads />
                </div>
            </aside>
        </div>
    )
}
