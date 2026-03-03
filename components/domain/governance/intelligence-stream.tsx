"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    ShieldCheck,
    ShieldAlert,
    Activity,
    ChevronRight,
    Zap,
    Settings2,
    Database,
    Lock,
    UserCheck,
    AlertCircle,
    Sliders,
    Microscope,
    History
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/theme-provider"

interface GovernanceEvent {
    id: string
    type: 'POLICY' | 'SECURITY' | 'QUALITY'
    severity: 'LOW' | 'MED' | 'HIGH'
    title: string
    description: string
    agent: string
    status: 'OBSERVING' | 'RESOLVING' | 'NEED_FEEDBACK'
    timestamp: string
}

const MOCK_EVENTS: GovernanceEvent[] = [
    {
        id: '1',
        type: 'POLICY',
        severity: 'HIGH',
        title: 'Sensitivity Mismatch Detected',
        description: 'Oncology claims data (Dataset ID: 4902) contains PII overlaps with researchers in non-EU regions.',
        agent: 'Privacy Sentinel',
        status: 'NEED_FEEDBACK',
        timestamp: 'T-2m'
    },
    {
        id: '2',
        type: 'QUALITY',
        severity: 'LOW',
        title: 'Freshness Drift',
        description: 'Veeva CRM weekly sync is lagging by 4 hours. Automated catch-up sequence initiated.',
        agent: 'Quality Shepherd',
        status: 'RESOLVING',
        timestamp: 'T-15m'
    }
]

export function IntelligenceStream() {
    const { theme } = useTheme()
    const [viewMode, setViewMode] = useState<'CALM' | 'INTERACTIVE' | 'DRILLDOWN'>('CALM')
    const [activeEvent, setActiveEvent] = useState<GovernanceEvent | null>(null)
    const [knobValues, setKnobValues] = useState({
        anonymization: 85,
        latency: 10,
        access: 2
    })

    return (
        <div className="relative w-full h-[700px] flex flex-col items-center justify-center overflow-hidden">
            {/* Background Atmosphere */}
            <div className={cn(
                "absolute inset-0 transition-all duration-1000",
                viewMode === 'CALM' ? "bg-background" : "bg-accent/5"
            )} />

            {/* The Horizon Line (Calm Central Motif) */}
            <div className="relative w-full max-w-4xl flex flex-col items-center z-10">
                <AnimatePresence mode="wait">
                    {viewMode === 'CALM' && (
                        <motion.div
                            key="calm"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="flex flex-col items-center text-center cursor-pointer group"
                            onClick={() => setViewMode('INTERACTIVE')}
                        >
                            <div className="relative mb-8">
                                <motion.div
                                    animate={{
                                        scale: [1, 1.1, 1],
                                        opacity: [0.2, 0.4, 0.2]
                                    }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                    className="absolute inset-0 bg-indigo-500 rounded-full blur-3xl"
                                />
                                <div className="relative h-24 w-24 rounded-full border border-indigo-500/20 flex items-center justify-center bg-card shadow-2xl overflow-hidden">
                                    <Activity className="h-8 w-8 text-indigo-500 animate-[pulse_3s_infinite]" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/5 to-transparent" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-black tracking-tight text-foreground uppercase italic mb-2">Operational Zen</h2>
                            <p className="text-muted-foreground text-sm font-medium tracking-widest uppercase flex items-center gap-3">
                                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                                Governance Swarm is Breathing
                            </p>
                            <span className="mt-8 text-[10px] font-black text-indigo-500/40 uppercase tracking-[0.5em] group-hover:opacity-100 opacity-0 transition-opacity">
                                Tap to disclose reality
                            </span>
                        </motion.div>
                    )}

                    {viewMode === 'INTERACTIVE' && (
                        <motion.div
                            key="interactive"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full flex flex-col items-center"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
                                {MOCK_EVENTS.map((event) => (
                                    <motion.div
                                        key={event.id}
                                        onClick={() => {
                                            setActiveEvent(event)
                                            setViewMode('DRILLDOWN')
                                        }}
                                        whileHover={{ scale: 1.02 }}
                                        className={cn(
                                            "p-6 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group",
                                            event.severity === 'HIGH'
                                                ? "bg-red-500/5 border-red-500/20 dark:border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.05)]"
                                                : "bg-card border-border/40"
                                        )}
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div className={cn(
                                                "p-3 rounded-2xl border",
                                                event.type === 'POLICY' ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-500" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                            )}>
                                                {event.type === 'POLICY' ? <Lock className="h-5 w-5" /> : <Database className="h-5 w-5" />}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={cn(
                                                    "text-[10px] font-bold px-2 py-0.5 rounded-full",
                                                    event.status === 'NEED_FEEDBACK' ? "bg-red-500/20 text-red-500 animate-pulse" : "bg-accent/10 text-muted-foreground"
                                                )}>
                                                    {event.status}
                                                </span>
                                            </div>
                                        </div>
                                        <h3 className="font-black text-foreground uppercase italic tracking-tight">{event.title}</h3>
                                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">{event.description}</p>

                                        <div className="mt-6 flex items-center justify-between">
                                            <div className="flex flex-col">
                                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{event.agent}</span>
                                                <span className="text-[10px] font-bold text-foreground">{event.timestamp}</span>
                                            </div>
                                            <div className="h-10 w-10 rounded-full bg-accent/10 border border-border flex items-center justify-center text-foreground group-hover:bg-indigo-500 group-hover:text-white transition-all">
                                                <ChevronRight className="h-5 w-5" />
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                            <button
                                onClick={() => setViewMode('CALM')}
                                className="mt-12 text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors flex items-center gap-2"
                            >
                                <History className="h-3 w-3" /> Restore Zen
                            </button>
                        </motion.div>
                    )}

                    {viewMode === 'DRILLDOWN' && activeEvent && (
                        <motion.div
                            key="drilldown"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-5xl bg-card border border-border rounded-[48px] p-8 md:p-12 shadow-2xl relative"
                        >
                            <button
                                onClick={() => setViewMode('INTERACTIVE')}
                                className="absolute top-8 right-8 h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center hover:bg-accent/20 transition-colors"
                            >
                                <ChevronRight className="h-4 w-4 rotate-180" />
                            </button>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                {/* Left: Context */}
                                <div>
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="h-14 w-14 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500 shadow-xl">
                                            <Zap className="h-8 w-8" />
                                        </div>
                                        <div>
                                            <h2 className="text-3xl font-black text-foreground uppercase tracking-tighter leading-none italic">{activeEvent.title}</h2>
                                            <p className="text-muted-foreground font-bold text-xs uppercase tracking-widest mt-2">{activeEvent.agent} is asking for guidance</p>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="p-6 rounded-3xl bg-accent/5 border border-border/40">
                                            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                                                <AlertCircle className="h-3 w-3" /> Agent Assessment
                                            </h4>
                                            <p className="text-sm text-foreground leading-relaxed italic">
                                                "{activeEvent.description}"
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 rounded-2xl bg-accent/5 border border-border/40">
                                                <span className="text-[9px] font-black text-muted-foreground uppercase block mb-1">Impact Radius</span>
                                                <div className="text-xl font-black text-red-500 italic uppercase">Critical</div>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-accent/5 border border-border/40">
                                                <span className="text-[9px] font-black text-muted-foreground uppercase block mb-1">EASL Logic</span>
                                                <div className="text-xl font-black text-foreground italic uppercase flex items-center gap-2">
                                                    HDO-Policy <Lock className="h-3 w-3" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Knobs and Dials (THE DISCLOSURE) */}
                                <div className="space-y-8 bg-accent/5 rounded-[32px] p-8 border border-border/40">
                                    <div className="flex items-center justify-between mb-4">
                                        <h4 className="text-xs font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                                            <Sliders className="h-4 w-4 text-indigo-500" /> Resolution Tuning
                                        </h4>
                                        <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500 text-white rounded-full text-[9px] font-black uppercase shadow-lg shadow-indigo-500/20">
                                            Manual Overlap
                                        </div>
                                    </div>

                                    <div className="space-y-10">
                                        {/* Knob 1 */}
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Anonymization Strength</label>
                                                <span className="text-xs font-black text-indigo-500 italic">{knobValues.anonymization}%</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0" max="100"
                                                value={knobValues.anonymization}
                                                onChange={(e) => setKnobValues({ ...knobValues, anonymization: parseInt(e.target.value) })}
                                                className="w-full h-1.5 bg-accent rounded-full appearance-none cursor-pointer accent-indigo-500"
                                            />
                                            <div className="flex justify-between text-[8px] font-black text-muted-foreground uppercase tracking-tighter">
                                                <span>MASKED (SHA-256)</span>
                                                <span>CLEAR TEXT (RISKY)</span>
                                            </div>
                                        </div>

                                        {/* Knob 2 */}
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Temporal Buffer</label>
                                                <span className="text-xs font-black text-emerald-500 italic">{knobValues.latency} HOURS</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0" max="48"
                                                value={knobValues.latency}
                                                onChange={(e) => setKnobValues({ ...knobValues, latency: parseInt(e.target.value) })}
                                                className="w-full h-1.5 bg-accent rounded-full appearance-none cursor-pointer accent-emerald-500"
                                            />
                                            <div className="flex justify-between text-[8px] font-black text-muted-foreground uppercase tracking-tighter">
                                                <span>REAL-TIME</span>
                                                <span>BATCH-48H</span>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="pt-6 grid grid-cols-2 gap-4">
                                            <button
                                                onClick={() => setViewMode('CALM')}
                                                className="h-14 rounded-2xl border border-border bg-card font-black text-[10px] uppercase tracking-widest hover:bg-accent transition-colors"
                                            >
                                                Ignore Risk
                                            </button>
                                            <button
                                                onClick={() => setViewMode('CALM')}
                                                className="h-14 rounded-2xl bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all"
                                            >
                                                Commit Tuning
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Bottom Swarm Visualization */}
            <div className="absolute bottom-12 w-full max-w-lg px-8 flex justify-between items-end opacity-40 grayscale group-hover:grayscale-0 transition-all z-0">
                <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Active Nodes</span>
                    <div className="flex gap-1">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div key={i} className="h-1 w-4 bg-emerald-500/30 rounded-full" />
                        ))}
                    </div>
                </div>
                <div className="flex flex-col items-end gap-1 text-right">
                    <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Agent Heartrate</span>
                    <span className="text-xs font-black text-foreground italic">72 <span className="text-[8px] text-muted-foreground not-italic uppercase">E/S</span></span>
                </div>
            </div>
        </div>
    )
}
