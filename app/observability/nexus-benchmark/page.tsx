"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { 
    Activity, 
    Play, 
    RefreshCcw, 
    Gauge, 
    Layers, 
    Cpu, 
    Zap, 
    ShieldAlert, 
    CheckCircle2, 
    AlertCircle,
    BrainCircuit,
    Terminal,
    Network,
    Timer
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { NexusBenchmark, type BenchmarkMetrics, type AggregatedStats } from "@/lib/agent/nexus-benchmark"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/atomic/page-header"

export default function NexusBenchmarkPage() {
    const [isMock, setIsMock] = useState(false)
    const benchmark = useMemo(() => new NexusBenchmark({ mock: isMock }), [isMock])
    const [metricsHistory, setMetricsHistory] = useState<BenchmarkMetrics[]>([])
    const [stats, setStats] = useState<AggregatedStats | null>(null)
    const [isRunning, setIsRunning] = useState(false)
    const [lastError, setLastError] = useState<string | null>(null)
    const [fps, setFps] = useState(60)

    // FPS / Responsiveness Tracker
    useEffect(() => {
        let frameCount = 0
        let lastTime = performance.now()
        let rafId: number

        const updateFps = () => {
            frameCount++
            const now = performance.now()
            if (now - lastTime >= 1000) {
                setFps(Math.round((frameCount * 1000) / (now - lastTime)))
                frameCount = 0
                lastTime = now
            }
            rafId = requestAnimationFrame(updateFps)
        }
        rafId = requestAnimationFrame(updateFps)
        return () => cancelAnimationFrame(rafId)
    }, [])

    const handleRunBenchmark = async (stress: boolean = false) => {
        setIsRunning(true)
        setLastError(null)
        try {
            if (stress) {
                await benchmark.runStressTest("scientific-screener-v1", 3)
            } else {
                await benchmark.runSingleTest("scientific-screener-v1")
            }
            setMetricsHistory(benchmark.getHistory())
            setStats(benchmark.getStats())
        } catch (error: any) {
            setLastError(error.message || "Benchmark failed")
        } finally {
            setIsRunning(false)
        }
    }

    const clearHistory = () => {
        benchmark.clear()
        setMetricsHistory([])
        setStats(null)
    }

    const latest = metricsHistory[metricsHistory.length - 1]

    return (
        <div className="flex flex-col h-screen max-h-[calc(100vh-4rem)] p-8 overflow-hidden bg-background relative animate-in fade-in duration-700">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[120px] -mr-32 -mt-32 pointer-events-none" />
            
            <PageHeader
                title="NeMo-Claw"
                secondaryTitle="Benchmark"
                description="Live performance and responsiveness analyzer for the Nexus agent orchestration bridge."
                badge="Performance Suite"
                badgeVariant="indigo"
                icon={Gauge}
                className="pb-6"
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0 overflow-hidden">
                {/* Latency Timeline */}
                <div className="col-span-2 flex flex-col gap-6 overflow-hidden">
                    <section className="bg-card/40 border border-border/50 rounded-3xl p-8 backdrop-blur-xl flex flex-col gap-6 flex-1 min-h-0">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <h3 className="text-xl font-black tracking-tight text-foreground flex items-center gap-2">
                                    <Activity className="h-5 w-5 text-indigo-500" />
                                    Latency Timeline
                                </h3>
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">Real-time RPC provision timing metrics</p>
                            </div>
                            <div className="flex gap-2">
                                <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className={cn(
                                        "rounded-xl h-9 px-4 gap-2 text-[10px] uppercase font-bold transition-all",
                                        isMock ? "bg-amber-500/10 text-amber-600 border-amber-500/30 shadow-sm" : "bg-background/50 border-border/50"
                                    )} 
                                    onClick={() => {
                                        setIsMock(!isMock)
                                        clearHistory()
                                    }}
                                >
                                    <BrainCircuit className={cn("h-3.5 w-3.5", isMock && "animate-pulse")} />
                                    {isMock ? "Mock Mode" : "Real Mode"}
                                </Button>
                                <Button size="sm" variant="outline" className="rounded-xl h-9 px-4 gap-2 text-[10px] uppercase font-bold border-border/50" onClick={clearHistory}>
                                    <RefreshCcw className="h-3.5 w-3.5" />
                                    Reset
                                </Button>
                                <Button 
                                    size="sm" 
                                    className="rounded-xl h-9 px-6 gap-2 bg-indigo-600 hover:bg-indigo-700 text-[10px] uppercase font-bold shadow-lg shadow-indigo-500/20" 
                                    onClick={() => handleRunBenchmark(false)}
                                    disabled={isRunning}
                                >
                                    {isRunning ? <RefreshCcw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                                    Single Probe
                                </Button>
                                <Button 
                                    size="sm" 
                                    className="rounded-xl h-9 px-6 gap-2 bg-rose-600 hover:bg-rose-700 text-[10px] uppercase font-bold shadow-lg shadow-rose-500/20" 
                                    onClick={() => handleRunBenchmark(true)}
                                    disabled={isRunning}
                                >
                                    <Zap className="h-3.5 w-3.5" />
                                    Stress Test
                                </Button>
                            </div>
                        </div>

                        {/* Graph Placeholder / Historical List */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                            <AnimatePresence mode="popLayout">
                                {metricsHistory.length === 0 ? (
                                    <motion.div 
                                        initial={{ opacity: 0 }} 
                                        animate={{ opacity: 1 }} 
                                        className="h-full flex flex-col items-center justify-center text-muted-foreground/40 italic gap-4"
                                    >
                                        <Layers className="h-12 w-12 opacity-10" />
                                        <p className="text-sm font-medium">No telemetry data recorded.</p>
                                    </motion.div>
                                ) : (
                                    metricsHistory.slice().reverse().map((m, i) => (
                                        <motion.div
                                            key={m.timestamp + i}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="p-5 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between group hover:border-indigo-500/30 transition-all hover:bg-background/80"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={cn(
                                                    "h-10 w-10 rounded-xl flex items-center justify-center",
                                                    m.isSuccessful ? "bg-emerald-500/10 text-success" : "bg-rose-500/10 text-destructive"
                                                )}>
                                                    {m.isSuccessful ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-foreground tracking-tight">Provisioning v1-screener</p>
                                                    <p className="text-[10px] text-muted-foreground/60 font-medium">{new Date(m.timestamp).toLocaleTimeString()}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="text-right">
                                                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 mb-1 leading-none">Latency</div>
                                                    <div className={cn(
                                                        "text-lg font-black font-mono tracking-tighter tabular-nums",
                                                        m.provisionLatency > 1500 ? "text-destructive" : m.provisionLatency > 800 ? "text-warning" : "text-success"
                                                    )}>
                                                        {m.provisionLatency}ms
                                                    </div>
                                                </div>
                                                <div className="text-right min-w-[60px]">
                                                    <Badge variant="outline" className={cn(
                                                        "text-[8px] font-black uppercase tracking-widest border-transparent bg-background/50",
                                                        m.isSuccessful ? "text-success" : "text-destructive"
                                                    )}>
                                                        {m.isSuccessful ? "PASS" : "FAIL"}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </AnimatePresence>
                        </div>
                    </section>
                </div>

                {/* Performance HUD */}
                <div className="flex flex-col gap-6 overflow-hidden">
                    {/* Responsiveness Indicator */}
                    <HUDCard 
                        title="Main-Thread Heat" 
                        value={`${fps} FPS`} 
                        icon={Cpu} 
                        color={fps > 55 ? "emerald" : fps > 30 ? "amber" : "rose"}
                        sub="UI Fluidity Index"
                    >
                        <div className="h-1 flex-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-4">
                            <motion.div 
                                className={cn("h-full", fps > 55 ? "bg-emerald-500" : fps > 30 ? "bg-amber-500" : "bg-rose-500")}
                                animate={{ width: `${(fps / 60) * 100}%` }}
                                transition={{ type: "spring", stiffness: 100 }}
                            />
                        </div>
                    </HUDCard>

                    {/* Latency Stats */}
                    <HUDCard 
                        title="Median Latency" 
                        value={stats ? `${stats.mean}ms` : "---"} 
                        icon={Timer} 
                        color="indigo"
                        sub="End-to-end Provisioning"
                    />

                    <HUDCard 
                        title="95th Percentile" 
                        value={stats ? `${stats.p95}ms` : "---"} 
                        icon={Network} 
                        color="violet"
                        sub="Tail-end Performance"
                    />

                    <HUDCard 
                        title="Health Factor" 
                        value={stats ? `${stats.successRate}%` : "---"} 
                        icon={ShieldAlert} 
                        color={stats && stats.successRate > 90 ? "emerald" : "rose"}
                        sub="Sandbox Success Rate"
                    />

                    {lastError && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 text-rose-600 text-[10px] font-black uppercase tracking-widest mt-auto mb-2"
                        >
                            <AlertCircle className="h-4 w-4" />
                            {lastError}
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    )
}

function HUDCard({ title, value, icon: Icon, color, sub, children }: { title: string, value: string, icon: React.ComponentType<{ className?: string }>, color: "emerald" | "amber" | "rose" | "indigo" | "violet", sub: string, children?: React.ReactNode }) {
    const colors = {
        emerald: "text-success bg-emerald-500/10 border-emerald-500/20",
        amber: "text-warning bg-amber-500/10 border-amber-500/20",
        rose: "text-destructive bg-rose-500/10 border-rose-500/20",
        indigo: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
        violet: "text-violet-500 bg-violet-500/10 border-violet-500/20",
    }
    return (
        <div className="bg-card/40 border border-border/50 rounded-3xl p-6 backdrop-blur-xl shadow-sm hover:translate-x-1 transition-all">
            <div className="flex items-center justify-between mb-4">
                <div className={cn("p-2 rounded-xl border shadow-premium-sm", colors[color])}>
                    <Icon className="h-4 w-4" />
                </div>
                <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">{title}</div>
            </div>
            <div className="flex items-end justify-between gap-1 mt-2">
                <div className="text-4xl font-black tracking-tighter tabular-nums flex items-baseline gap-1">
                    {value}
                </div>
                <div className="text-[9px] font-bold text-muted-foreground/40 italic pb-1 uppercase tracking-widest">{sub}</div>
            </div>
            {children}
        </div>
    )
}
