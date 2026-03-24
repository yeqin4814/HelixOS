"use client"

import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Activity, Zap, ShieldCheck, Filter, Download, Maximize2, RefreshCw, AlertTriangle, ShieldAlert } from 'lucide-react'
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"
import { useMissions } from "./dashboard/missions-context"

// --- Mock ECG Data Generator ---
const generateECGData = (points = 100) => {
    return Array.from({ length: points }, (_, i) => {
        const x = i * 0.1
        // Simulating a basic QRS-like wave + noise
        let y = 0
        const period = 5
        const t = x % period
        
        if (t < 0.2) y = t * 10 // P wave start
        else if (t < 0.4) y = (0.4 - t) * 10 
        else if (t < 0.6) y = 0
        else if (t < 0.7) y = (t - 0.6) * -10 // Q
        else if (t < 0.8) y = (t - 0.7) * 40 // R (spike)
        else if (t < 0.9) y = (0.9 - t) * 40 + (t - 0.8) * -20 // S
        else if (t < 1.1) y = (t - 0.9) * 10 // T wave
        else if (t < 1.4) y = (1.4 - t) * 10
        
        y += (Math.random() - 0.5) * 0.5 // Noise
        
        return { time: i, value: y + 20 }
    })
}

export function SignalFluxDisplay() {
    const { addMission, activeDeviceId, isSimulating } = useMissions()
    const [data, setData] = useState(generateECGData())
    const [isStreaming, setIsStreaming] = useState(true)
    const [threshold, setThreshold] = useState(85)
    const [drift, setDrift] = useState(42)

    useEffect(() => {
        if (!isStreaming) return
        
        const interval = setInterval(() => {
            setDrift(prev => {
                // Random walk for drift simulation
                const change = (Math.random() - 0.48) * 4 
                return Math.max(20, Math.min(100, prev + change))
            })
            
            setData(prev => {
                const newData = [...prev.slice(1)]
                const lastPoint = prev[prev.length - 1]
                const nextDataPoint = generateECGData(1)[0]
                newData.push({ ...nextDataPoint, time: lastPoint.time + 1 })
                return newData
            })
        }, 100)
        
        return () => clearInterval(interval)
    }, [isStreaming])

    const isBreached = drift > threshold

    return (
        <Card className={cn(
            "bg-slate-950/40 border-border/40 p-10 flex flex-col gap-8 shadow-2xl overflow-hidden relative group transition-all duration-500",
            drift > threshold ? "ring-2 ring-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)]" : "",
            isSimulating ? "ring-2 ring-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.2)]" : ""
        )}>
            <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-6">
                    <div className={cn(
                        "h-16 w-16 rounded-3xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 shadow-lg shadow-emerald-500/5 rotate-3 group-hover:rotate-12 transition-transform duration-700",
                        isSimulating && "animate-pulse"
                    )}>
                        <Activity className="h-8 w-8" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-sm font-black uppercase tracking-[0.25em] text-white">Signal Flux Display</h3>
                            {isSimulating && (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 animate-pulse">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">HIL Sim Active</span>
                                </div>
                            )}
                        </div>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1.5">
                            Real-time Multimodal Telemetry • {activeDeviceId || 'DVC-8491'} Core
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex flex-col gap-2 w-32">
                        <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                            <span>Drift Guard</span>
                            <span className={cn(isBreached ? "text-red-500" : "text-indigo-400")}>{threshold}%</span>
                        </div>
                        <Slider 
                            value={[threshold]} 
                            onValueChange={([v]) => setThreshold(v)} 
                            max={100} 
                            step={1}
                            className="w-full"
                        />
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setIsStreaming(!isStreaming)}
                            className={cn(
                                "h-8 px-3 rounded-xl border transition-all text-[9px] font-black uppercase tracking-widest",
                                isStreaming ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20" : "bg-slate-800 border-border/40 text-muted-foreground"
                            )}
                        >
                            <RefreshCw className={cn("h-3 w-3 mr-1.5", isStreaming && "animate-spin-slow")} />
                            {isStreaming ? "Streaming" : "Paused"}
                        </Button>
                        <div className="h-8 w-px bg-border/20 mx-1" />
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl bg-white/5 text-muted-foreground border border-border/20">
                            <Maximize2 className="h-3 w-3" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex-1 p-6 relative min-h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: '#0f172a', 
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                fontSize: '10px',
                                textTransform: 'uppercase',
                                fontWeight: '900',
                                letterSpacing: '0.1em'
                            }}
                            labelClassName="hidden"
                        />
                        <Line 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#818cf8" 
                            strokeWidth={3} 
                            dot={false}
                            isAnimationActive={false}
                            className="drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]"
                        />
                    </LineChart>
                </ResponsiveContainer>

                {/* Grid Overlay */}
                <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px]" />
            </div>

            <div className="p-4 bg-slate-900/60 border-t border-border/20 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="flex flex-col gap-1">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest leading-none">Heart Rate</span>
                        <span className="text-xl font-black text-white tabular-nums">72 BPM</span>
                    </div>
                    <div className="h-8 w-px bg-border/20" />
                    <div className="flex flex-col gap-1">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest leading-none">SpO2 Stability</span>
                        <span className="text-xl font-black text-emerald-400 tabular-nums">98.4%</span>
                    </div>
                    <div className="h-8 w-px bg-border/20" />
                    <div className="flex flex-col gap-1">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest leading-none">Lead Impendence</span>
                        <span className="text-xl font-black text-amber-500 tabular-nums">420 Ω</span>
                    </div>
                    <div className="h-8 w-px bg-border/20" />
                    <div className="flex flex-col gap-1">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest leading-none">Signal Drift</span>
                        <span className={cn("text-xl font-black tabular-nums transition-colors duration-500", isBreached ? "text-red-500" : "text-indigo-400")}>
                            {drift.toFixed(1)}%
                        </span>
                    </div>
                </div>

                <div className="flex items-center bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-2 gap-3">
                    <ShieldCheck className="h-4 w-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none">Signal Secure Enclave Encryption: AES-256</span>
                </div>
            </div>
        </Card>
    )
}
