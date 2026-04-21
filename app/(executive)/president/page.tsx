"use client"

import { useEffect, useState } from "react"
import {
    Bell,
    Settings,
    Shield,
    Activity,
    Clock,
    LayoutDashboard,
    Binary,
    Swords,
    Globe,
    Zap,
    TrendingUp
} from "lucide-react"
import { HelixCore } from "@/components/features/jarvis/helix-core"
import { ThemeToggle } from "@/components/features/jarvis/theme-toggle"
import { HUDMetrics } from "@/components/features/jarvis/hud-metrics"
import { PersonaSwitcher } from "@/components/layout/persona-switcher"
import { CDOTheaterProvider, useCDOTheater } from "@/components/features/voice-agent/voice-agent-context"
import { ModalTheater } from "@/components/features/voice-agent/modal-theater"
import { cn } from "@/lib/utils"
import { PersonaGuard } from "@/components/layout/persona-guard"
import { 
    ExecutiveLeftSidebar, 
    ExecutiveRightSidebar, 
    ExecutiveFooter 
} from "@/components/features/jarvis/modes/executive-view"

type ExecutiveTab = "STRATEGY" | "MARKET" | "GEOPOLITICAL" | "WAR_GAME"

function ExecutiveWarRoomInner() {
    const { isOpen, openTheater, closeTheater, loading } = useCDOTheater()
    const [currentTime, setCurrentTime] = useState(() => new Date())
    const [activeTab, setActiveTab] = useState<ExecutiveTab>("STRATEGY")

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    // Keyboard shortcut for JARVIS (⌘J)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "j") {
                e.preventDefault()
                if (isOpen) {
                    closeTheater()
                } else {
                    openTheater("briefing")
                }
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, openTheater, closeTheater])

    const NAV_ITEMS = [
        { id: "STRATEGY", icon: Zap, label: "Strategy" },
        { id: "MARKET", icon: TrendingUp, label: "Market" },
        { id: "GEOPOLITICAL", icon: Globe, label: "Geopolitical" },
        { id: "WAR_GAME", icon: Swords, label: "War Game" }
    ]

    return (
        <div className="fixed inset-0 bg-[#020408] text-slate-200 overflow-hidden flex font-sans selection:bg-amber-500/30 transition-colors duration-700">
            {/* Obsidian Depth Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(15,18,22,1)_0%,_rgba(2,4,8,1)_100%)] pointer-events-none" />

            {/* Tactical Grid Overlay */}
            <div
                className="absolute inset-0 opacity-[0.05] pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 40L40 0' fill='none' stroke='%23amber' stroke-width='0.5' opacity='0.2'/%3E%3Crect width='40' height='40' fill='none' stroke='%23white' stroke-width='0.5'/%3E%3C/svg%3E")`,
                    backgroundSize: '40px 40px'
                }}
            />

            {/* Amber Tactical Glows */}
            <div className="absolute top-0 right-1/4 w-1/2 h-1/2 bg-amber-500/[0.04] blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-1/4 w-1/3 h-1/3 bg-blue-500/[0.03] blur-[120px] rounded-full pointer-events-none" />

            {/* Left Sidebar: Global Intelligence */}
            <aside className="w-[480px] flex flex-col border-r border-white/10 bg-black/40 backdrop-blur-3xl z-20 overflow-y-auto no-scrollbar shadow-[30px_0_60px_rgba(0,0,0,0.5)]">
                <PersonaGuard requiredRole="president">
                    <div className="flex flex-col h-full">
                        <div className="p-10 flex flex-col gap-1 border-b border-white/5 bg-amber-500/[0.02]">
                            <div className="flex items-center gap-3">
                                <Zap className="h-6 w-6 text-amber-500 fill-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
                                <h1 className="text-[17px] font-black uppercase tracking-[0.8em] text-white">President HUD</h1>
                            </div>
                            <div className="flex items-center gap-2 px-1 mb-4 mt-2">
                                <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                                <span className="text-[10px] font-bold text-amber-500/60 uppercase tracking-widest leading-none">
                                    Strategic Overlay: Session Active
                                </span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            <ExecutiveLeftSidebar />
                        </div>
                    </div>
                </PersonaGuard>
            </aside>

            {/* Center: The Global Core */}
            <main className="flex-1 relative flex flex-col z-10">
                {/* Executive Header */}
                <header className="h-28 flex items-center justify-between px-16 border-b border-white/10 bg-black/20 backdrop-blur-md z-50">
                    <div className="flex items-center gap-12">
                        <div className="flex flex-col gap-1.5">
                            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Security Clearance: PRESIDENTIAL</div>
                            <div
                                suppressHydrationWarning
                                className="text-base font-black text-white tabular-nums flex items-center gap-3"
                            >
                                <Clock className="h-4 w-4 text-amber-500" />
                                {currentTime.toLocaleTimeString()}
                            </div>
                        </div>
                        <div className="h-10 w-px bg-white/10" />
                        <div className="flex items-center gap-6">
                            <div className="flex flex-col items-start px-6 py-2.5 rounded-2xl bg-amber-500/5 border border-amber-500/10 shadow-inner">
                                <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest">Sentiment Core</span>
                                <span className="text-sm font-black text-white uppercase tabular-nums">Engagement: 92%</span>
                            </div>
                            <HUDMetrics />
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <ThemeToggle />
                        <PersonaSwitcher />
                        <div className="flex gap-3">
                             <button className="h-12 w-12 flex items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 hover:bg-amber-500/20 transition-all shadow-lg hover:shadow-amber-500/10">
                                <Bell className="h-5 w-5" />
                            </button>
                            <button className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all">
                                <Settings className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </header>

                <div className="flex-1 relative overflow-hidden">
                    <PersonaGuard requiredRole="president">
                        <div className="absolute inset-0 flex flex-col">
                            <div className="flex-1 relative flex items-center justify-center">
                                <div className="absolute top-12 left-1/2 -translate-x-1/2 z-0">
                                    <div className="w-[700px] h-[700px] bg-amber-500/5 blur-[150px] rounded-full animate-pulse" />
                                </div>
                                <HelixCore
                                    isProcessing={loading}
                                    isTheaterOpen={isOpen}
                                    onActivate={() => isOpen ? closeTheater() : openTheater("briefing")}
                                />
                            </div>

                            {/* Bottom Dock: Dynamic Footer */}
                            <div className="transition-all duration-500">
                                <ExecutiveFooter />
                            </div>
                        </div>
                    </PersonaGuard>
                </div>
            </main>

            {/* Right Sidebar: Competitive War Gaming */}
            <aside className="w-[520px] z-20">
                <PersonaGuard requiredRole="president">
                    <ExecutiveRightSidebar />
                </PersonaGuard>
            </aside>

            {/* Presidential Strategic Dock */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 rounded-2xl bg-black/60 backdrop-blur-3xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-50 transition-all border-amber-500/20">
                <PersonaGuard requiredRole="president">
                    <div className="flex items-center gap-2">
                        {NAV_ITEMS.map((item, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveTab(item.id as ExecutiveTab)}
                                className={cn(
                                    "flex items-center gap-3 px-6 py-3 rounded-xl transition-all group outline-none border border-transparent",
                                    activeTab === item.id
                                        ? "bg-amber-500 text-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.4)] border-amber-400"
                                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                                )}
                            >
                                <item.icon className={cn("h-4 w-4", activeTab === item.id ? "text-slate-950" : "text-slate-500 group-hover:text-amber-500")} />
                                <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </PersonaGuard>
            </div>
            <ModalTheater />
        </div>
    )
}

export default function ExecutiveWarRoom() {
    return (
        <CDOTheaterProvider>
            <ExecutiveWarRoomInner />
        </CDOTheaterProvider>
    )
}
