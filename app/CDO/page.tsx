"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Cpu,
    Bell,
    Search,
    Settings,
    Shield,
    Zap,
    Maximize2,
    Command,
    ExternalLink,
    Activity,
    Clock,
    LayoutDashboard,
    Database,
    Binary,
    HandCoins
} from "lucide-react"
import { HelixCore } from "@/components/domain/jarvis/helix-core"
import { ThemeToggle } from "@/components/domain/jarvis/theme-toggle"
import { HUDMetrics } from "@/components/domain/jarvis/hud-metrics"
import { PersonaSwitcher } from "@/components/shell/persona-switcher"
import { CDOTheaterProvider, useCDOTheater } from "@/components/voice-agent/voice-agent-context"
import { ModalTheater } from "@/components/voice-agent/modal-theater"
import { cn } from "@/lib/utils"
import { PersonaGuard } from "@/components/shell/persona-guard"
import { HUDLeftSidebar, HUDRightSidebar, HUDFooter } from "@/components/domain/jarvis/modes/hud-view"
import { GovernanceLeftSidebar, GovernanceRightSidebar, GovernanceFooter } from "@/components/domain/jarvis/modes/governance-view"
import { QualityLeftSidebar, QualityRightSidebar, QualityFooter } from "@/components/domain/jarvis/modes/quality-view"
import { PartnershipLeftSidebar, PartnershipRightSidebar, PartnershipFooter } from "@/components/domain/jarvis/modes/partnership-view"

type CDOTab = "HUD" | "GOVERNANCE" | "QUALITY" | "PARTNERSHIP"

function HelixCommandHUDInner() {
    const { isOpen, openTheater, closeTheater, loading } = useCDOTheater()
    const [mounted, setMounted] = useState(false)
    const [currentTime, setCurrentTime] = useState<Date | null>(null)
    const [activeTab, setActiveTab] = useState<CDOTab>("HUD")

    useEffect(() => {
        setMounted(true)
        setCurrentTime(new Date())
        const timer = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    // Keyboard shortcut for JARVIS (⌘J)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "j") {
                e.preventDefault()
                isOpen ? closeTheater() : openTheater("briefing")
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, openTheater, closeTheater])

    if (!mounted) return null

    const renderLeftSidebar = () => {
        switch (activeTab) {
            case "HUD": return <HUDLeftSidebar />
            case "GOVERNANCE": return <GovernanceLeftSidebar />
            case "QUALITY": return <QualityLeftSidebar />
            case "PARTNERSHIP": return <PartnershipLeftSidebar />
            default: return <HUDLeftSidebar />
        }
    }

    const renderRightSidebar = () => {
        switch (activeTab) {
            case "HUD": return <HUDRightSidebar />
            case "GOVERNANCE": return <GovernanceRightSidebar />
            case "QUALITY": return <QualityRightSidebar />
            case "PARTNERSHIP": return <PartnershipRightSidebar />
            default: return <HUDRightSidebar />
        }
    }

    const renderFooter = () => {
        switch (activeTab) {
            case "HUD": return <HUDFooter />
            case "GOVERNANCE": return <GovernanceFooter />
            case "QUALITY": return <QualityFooter />
            case "PARTNERSHIP": return <PartnershipFooter />
            default: return <HUDFooter />
        }
    }

    const NAV_ITEMS = [
        { id: "HUD", icon: LayoutDashboard, label: "HUD" },
        { id: "GOVERNANCE", icon: Shield, label: "Governance" },
        { id: "QUALITY", icon: Activity, label: "Quality" },
        { id: "PARTNERSHIP", icon: HandCoins, label: "Partnership" }
    ]

    return (
        <div className="fixed inset-0 bg-slate-50 dark:bg-[#050A14] text-slate-900 dark:text-slate-200 overflow-hidden flex font-sans selection:bg-teal-500/30 transition-colors duration-700">
            {/* Ambient Background Surface (Premium Light Mode) */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white via-slate-50 to-blue-50/30 dark:bg-none pointer-events-none" />

            {/* Hexagonal Mesh Overlay - Subtler in Light Mode */}
            <div
                className="absolute inset-0 opacity-[0.02] dark:opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='104' viewBox='0 0 60 104' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 17.32V51.96L30 69.28L0 51.96V17.32L30 0Z' fill='none' stroke='currentColor' stroke-width='1'/%3E%3C/svg%3E")`,
                    backgroundSize: '60px 104px'
                }}
            />

            {/* Atmospheric Glows - Refined for both modes */}
            <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-teal-500/[0.03] dark:bg-teal-500/[0.05] blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-1/3 h-1/3 bg-blue-500/[0.03] dark:bg-indigo-500/[0.05] blur-[100px] rounded-full pointer-events-none" />

            {/* Left Sidebar: Tactical Modules */}
            <aside className="w-[420px] flex flex-col border-r border-slate-200 dark:border-white/5 bg-white/60 dark:bg-slate-950/20 backdrop-blur-3xl z-20 overflow-y-auto no-scrollbar transition-colors duration-700 shadow-[20px_0_40px_rgba(0,0,0,0.01)] dark:shadow-none">
                <PersonaGuard requiredRole="cdo">
                    <div className="flex flex-col h-full">
                        <div className="p-8 flex flex-col gap-1">
                            <div className="flex items-center gap-3">
                                <Binary className="h-5 w-5 text-teal-600 dark:text-teal-500" />
                                <h1 className="text-[14px] font-black uppercase tracking-[0.5em] text-slate-900 dark:text-white">Helix Command</h1>
                            </div>
                            <div className="flex items-center gap-2 px-1 mb-4">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[9px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest leading-none">
                                    User: Miruna_S | {activeTab} Intelligence
                                </span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            {renderLeftSidebar()}
                        </div>
                    </div>
                </PersonaGuard>
            </aside>

            {/* Center: The Core */}
            <main className="flex-1 relative flex flex-col z-10">
                {/* HUD Header */}
                <header className="h-24 flex items-center justify-between px-12 border-b border-slate-200 dark:border-white/5 backdrop-blur-md transition-colors duration-700 z-50">
                    <div className="flex items-center gap-8">
                        <div className="flex flex-col gap-1">
                            <div className="text-[9px] font-black uppercase tracking-widest text-slate-500">System Time</div>
                            <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums flex items-center gap-2">
                                <Clock className="h-3.5 w-3.5 text-teal-600 dark:text-teal-500" />
                                {currentTime ? currentTime.toLocaleTimeString() : "--:--:--"}
                            </div>
                        </div>
                        <div className="h-8 w-px bg-slate-200 dark:bg-white/5" />
                        <HUDMetrics />
                    </div>

                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <PersonaSwitcher />
                        <div className="flex gap-2">
                            {[Bell, Settings].map((Icon, i) => (
                                <button key={i} className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-teal-500/40 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-all">
                                    <Icon className="h-4 w-4" />
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                <div className="flex-1 relative overflow-hidden">
                    <PersonaGuard requiredRole="cdo">
                        <div className="absolute inset-0 flex flex-col">
                            <div className="flex-1 relative flex items-center justify-center">
                                <HelixCore
                                    isProcessing={loading}
                                    isTheaterOpen={isOpen}
                                    onActivate={() => isOpen ? closeTheater() : openTheater("voice")}
                                />
                            </div>

                            {/* Bottom Dock: Dynamic Footer */}
                            <div className="transition-all duration-500">
                                {renderFooter()}
                            </div>
                        </div>
                    </PersonaGuard>
                </div>
            </main>

            {/* Right Sidebar: Dynamic Content */}
            <aside className="w-[450px] z-20 transition-colors duration-700">
                <PersonaGuard requiredRole="cdo">
                    {renderRightSidebar()}
                </PersonaGuard>
            </aside>

            {/* Floating Navigation Dock */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 rounded-2xl bg-white/60 dark:bg-slate-900/40 backdrop-blur-2xl border border-slate-200 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 transition-all">
                <PersonaGuard requiredRole="any">
                    <div className="flex items-center gap-2">
                        {NAV_ITEMS.map((item, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveTab(item.id as CDOTab)}
                                className={cn(
                                    "flex items-center gap-3 px-5 py-2.5 rounded-xl transition-all group outline-none",
                                    activeTab === item.id
                                        ? "bg-teal-600 dark:bg-teal-500 text-white dark:text-slate-950 shadow-[0_0_20px_rgba(45,212,191,0.3)]"
                                        : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                                )}
                            >
                                <item.icon className={cn("h-4 w-4", activeTab === item.id ? "text-white dark:text-slate-950" : "text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white")} />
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

export default function HelixCommandHUD() {
    return (
        <CDOTheaterProvider>
            <HelixCommandHUDInner />
        </CDOTheaterProvider>
    )
}
