"use client"

import React, { useState } from 'react'
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Brain, Users, Activity, BarChart3, ChevronRight, Binary, Fingerprint, Zap } from 'lucide-react'
import { cn } from "@/lib/utils"
import { useMissions } from "./dashboard/missions-context"

interface SimulatorState {
    isRunning: boolean
    progress: number
    result: number | null
}

export function DigitalTwinSimulator() {
    const { activeDeviceId, activeCohortId, addMission, updateMissionStatus, setActiveCohortId, setIsSimulating } = useMissions()
    const [state, setState] = useState<SimulatorState>({
        isRunning: false,
        progress: 0,
        result: null
    })

    const runSimulation = () => {
        setIsSimulating(true)
        const missionId = addMission({
            label: `HIL: ${activeDeviceId || 'Unknown'} x ${activeCohortId || 'Unknown'}`,
            status: "in_progress",
            type: "Digital Twin"
        })
        
        setState(prev => ({ ...prev, isRunning: true, progress: 0 }))
        
        const interval = setInterval(() => {
            setState(prev => {
                if (prev.progress >= 100) {
                    clearInterval(interval)
                    updateMissionStatus(missionId, "completed")
                    setIsSimulating(false)
                    return { ...prev, isRunning: false, result: Math.random() * 20 + 75 }
                }
                return { ...prev, progress: prev.progress + 2 }
            })
        }, 50)
    }

    return (
        <Card className="bg-slate-950/40 border-border/40 p-8 flex flex-col h-full gap-8 shadow-2xl overflow-hidden relative group">
            <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-3xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 shadow-lg shadow-emerald-500/5 rotate-3 group-hover:rotate-12 transition-transform duration-700">
                        <Brain className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Digital Twin Sandbox</h3>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Cohort-to-Device Interactivity Simulator</p>
                    </div>
                </div>

                {state.result && (
                    <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-2xl animate-in zoom-in-95 duration-500">
                        <div className="flex flex-col text-right">
                            <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400">Survival Reliability Score</span>
                            <span className="text-xl font-black text-white">{state.result.toFixed(1)}%</span>
                        </div>
                        <Activity className="h-6 w-6 text-emerald-400 opacity-50" />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-2 gap-6 z-10">
                {/* Cohort Selection */}
                <div 
                    onClick={() => setActiveCohortId(activeCohortId ? null : "HF-CLASS-III")}
                    className={cn(
                        "p-5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-4 group/item",
                        activeCohortId 
                            ? "bg-white/5 border-emerald-500/40 shadow-xl shadow-emerald-500/5 ring-1 ring-emerald-500/20" 
                            : "bg-slate-900/60 border-border/20 hover:bg-white/5 hover:border-border/40"
                    )}
                >
                    <div className="flex items-center justify-between">
                        <Users className={cn("h-4 w-4", activeCohortId ? "text-emerald-400" : "text-muted-foreground/40")} />
                        <span className={cn(
                            "text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full",
                            activeCohortId ? "bg-emerald-500/10 text-emerald-400" : "bg-muted text-muted-foreground/40"
                        )}>
                            {activeCohortId ? "Selected" : "Unset"}
                        </span>
                    </div>
                    <div>
                        <p className="text-[11px] font-black text-foreground mb-1 uppercase tracking-wider">OMOP Cohort</p>
                        <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest italic">
                            {activeCohortId ? (activeCohortId === "HF-CLASS-III" ? "Heart Failure (Class III) • 14,202 Members" : activeCohortId) : "Select Source Cohort From Registry"}
                        </p>
                    </div>
                </div>

                {/* Device Selection (Read-only as it follows Fleet Selection) */}
                <div 
                    className={cn(
                        "p-5 rounded-2xl border transition-all flex flex-col gap-4 group/item opacity-80",
                        activeDeviceId 
                            ? "bg-white/5 border-emerald-500/40 shadow-xl shadow-emerald-500/5 ring-1 ring-emerald-500/20" 
                            : "bg-slate-900/60 border-border/20"
                    )}
                >
                    <div className="flex items-center justify-between">
                        <Fingerprint className={cn("h-4 w-4", activeDeviceId ? "text-emerald-400" : "text-muted-foreground/40")} />
                        <span className={cn(
                            "text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full",
                            activeDeviceId ? "bg-emerald-500/10 text-emerald-400" : "bg-muted text-muted-foreground/40"
                        )}>
                            {activeDeviceId ? "Dynamic Lead" : "Follows Fleet Select"}
                        </span>
                    </div>
                    <div>
                        <p className="text-[11px] font-black text-foreground mb-1 uppercase tracking-wider">Hardware Twin</p>
                        <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest italic">
                            {activeDeviceId || "Select Hardware in Fleet Registry"}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-auto z-10">
                {state.isRunning ? (
                    <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-[0.3em] text-emerald-400/60 font-mono">
                            <span>Simulating anatomical interaction: {state.progress}%</span>
                            <div className="flex items-center gap-1.5">
                                <span className={cn("h-1.5 w-1.5 rounded-full bg-emerald-500", state.progress > 30 ? "animate-pulse" : "opacity-20")} />
                                <span className={cn("h-1.5 w-1.5 rounded-full bg-emerald-500", state.progress > 60 ? "animate-pulse" : "opacity-20")} />
                                <span className={cn("h-1.5 w-1.5 rounded-full bg-emerald-500", state.progress > 90 ? "animate-pulse" : "opacity-20")} />
                            </div>
                        </div>
                        <div className="h-2 w-full bg-emerald-500/10 rounded-full overflow-hidden border border-emerald-500/10 p-[1px]">
                            <div 
                                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-300 relative shadow-[0_0_15px_rgba(16,185,129,0.3)] shadow-emerald-500/50"
                                style={{ width: `${state.progress}%` }}
                            >
                                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] animate-shimmer" />
                            </div>
                        </div>
                    </div>
                ) : (
                    <Button 
                        onClick={runSimulation}
                        disabled={!activeCohortId || !activeDeviceId}
                        className={cn(
                            "w-full h-14 rounded-2xl flex items-center justify-center gap-4 transition-all duration-500 group/btn",
                            activeCohortId && activeDeviceId 
                                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-premium-emerald hover:shadow-2xl hover:scale-[1.01]" 
                                : "bg-slate-900 border border-border/20 text-muted-foreground/40 opacity-50"
                        )}
                    >
                        <Zap className={cn("h-4 w-4", activeCohortId && activeDeviceId && "animate-pulse")} />
                        <span className="text-[11px] font-black uppercase tracking-[0.3em] font-mono">Run HIL Simulation (EASL-1)</span>
                        <ChevronRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                )}
            </div>

            {/* Background Aesthetic */}
            <div className="absolute top-0 right-0 p-8 flex items-center gap-2 opacity-5 pointer-events-none">
                <BarChart3 className="h-32 w-32 text-emerald-500" />
                <Binary className="h-32 w-32 text-emerald-500" />
            </div>
            
            <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-emerald-500/[0.03] to-transparent pointer-events-none" />
        </Card>
    )
}
