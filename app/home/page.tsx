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
    ChevronRight,
    Activity
} from "lucide-react"
import { JarvisOrb } from "@/components/domain/jarvis/orb"
import { JarvisMetrics } from "@/components/domain/jarvis/metrics-sidebar"
import { JarvisChat } from "@/components/domain/jarvis/chat-panel"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth-context"

export default function BusinessHomePage() {
    const { user } = useAuth()
    const [isListening, setIsListening] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [mounted, setMounted] = useState(false)
    const [showDetails, setShowDetails] = useState(false)

    useEffect(() => {
        setMounted(true)
        // Subtle boot-up sequence simulation
        const timer = setTimeout(() => {
            setIsSpeaking(true)
            setTimeout(() => setIsSpeaking(false), 2000)
        }, 1000)
        return () => clearTimeout(timer)
    }, [])

    if (!mounted) return null

    return (
        <div className="fixed inset-0 bg-[#020617] text-slate-200 overflow-hidden flex font-sans">
            {/* Background Grid & Atmosphere */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

            {/* Left Sidebar: Tactical Metrics */}
            <JarvisMetrics />

            {/* Center: Agent Hub */}
            <main className="flex-1 relative flex flex-col items-center justify-center p-8">
                {/* HUD Header Overlay */}
                <div className="absolute top-8 left-8 right-8 flex items-center justify-between pointer-events-none">
                    <div className="flex flex-col gap-1 pointer-events-auto">
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary bg-primary/10 px-3 py-1 rounded-md border border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.2)]">
                                Command Center
                            </span>
                        </div>
                        <div className="flex items-center gap-2 px-1">
                            <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">
                                User: {user?.name || "Global Product Lead"} | Level 4 Auth
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 pointer-events-auto">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/50 border border-slate-800 shadow-xl backdrop-blur-md">
                            <Command className="h-3.5 w-3.5 text-slate-500" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest tabular-nums">CTRL + K</span>
                        </div>
                        <div className="flex gap-1">
                            {[Bell, Search, Settings].map((Icon, i) => (
                                <button key={i} className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-900/50 border border-slate-800 hover:border-primary/50 text-slate-400 hover:text-primary transition-all shadow-xl backdrop-blur-md group">
                                    <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* The Orb */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                >
                    <JarvisOrb
                        isListening={isListening}
                        isProcessing={isProcessing}
                        isSpeaking={isSpeaking}
                        onClick={() => {
                            setIsListening(!isListening)
                            if (!isListening) {
                                // Simulate processing after listening
                                setTimeout(() => {
                                    setIsListening(false)
                                    setIsProcessing(true)
                                    setTimeout(() => {
                                        setIsProcessing(false)
                                        setIsSpeaking(true)
                                        setTimeout(() => setIsSpeaking(false), 2000)
                                    }, 1500)
                                }, 3000)
                            }
                        }}
                    />
                </motion.div>

                {/* Active Analysis Ticker */}
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[500px] flex flex-col items-center gap-4">
                    <div className="flex items-center gap-6 text-slate-500">
                        <div className="flex items-center gap-2">
                            <Shield className="h-3 w-3 text-emerald-500" />
                            <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Auth: Persistent</span>
                        </div>
                        <div className="w-px h-3 bg-slate-800" />
                        <div className="flex items-center gap-2">
                            <Zap className="h-3 w-3 text-primary" />
                            <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Sync: 12ms</span>
                        </div>
                        <div className="w-px h-3 bg-slate-800" />
                        <div className="flex items-center gap-2">
                            <Activity className="h-3 w-3 text-indigo-500" />
                            <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Fleet: 42 Active</span>
                        </div>
                    </div>

                    {/* Perspective Toggle (Details on Demand) */}
                    <button
                        onClick={() => setShowDetails(!showDetails)}
                        className="group flex items-center gap-3 px-6 py-2.5 rounded-full bg-slate-900 border border-slate-800 hover:border-primary/50 transition-all shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <Maximize2 className="h-3 w-3 text-slate-500 group-hover:text-primary transition-colors" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-white transition-colors">
                            Surrender Contextual Detail
                        </span>
                    </button>
                </div>

                {/* Contextual Overlay (Appears on command) */}
                <AnimatePresence>
                    {showDetails && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 40 }}
                            className="absolute bottom-24 p-8 w-full max-w-4xl bg-slate-900/60 backdrop-blur-2xl rounded-3xl border border-slate-700/50 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col gap-6"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white flex items-center gap-2">
                                    <Cpu className="h-4 w-4 text-primary" />
                                    Active Context: Clinical Trial Lineage
                                </h3>
                                <button className="text-[10px] font-bold uppercase tracking-widest text-[#006A9E] hover:underline flex items-center gap-1">
                                    Open Substrate <ExternalLink className="h-3 w-3" />
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-6">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800 hover:border-slate-700 transition-colors">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                                            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Node {i}</span>
                                        </div>
                                        <div className="h-2 w-full bg-slate-900 rounded-full mb-3 overflow-hidden">
                                            <div className="h-full w-2/3 bg-emerald-500" />
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-300">PD-L1 Biomarker Cluster</p>
                                        <p className="text-[9px] text-slate-500 mt-1 uppercase font-medium">92% Confidence Score</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* Right Sidebar: Chat */}
            <JarvisChat />
        </div>
    )
}
