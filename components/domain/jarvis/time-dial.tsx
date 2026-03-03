"use client"

import { useState } from "react"
import { Slider } from "@/components/ui/slider"
import { Clock, History, Play, Pause, ChevronLeft, ChevronRight, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

export function TimeDial() {
    const [value, setValue] = useState([85])
    const [isPlaying, setIsPlaying] = useState(true)

    return (
        <div className="flex flex-col gap-6 w-full p-8 rounded-3xl bg-black/40 backdrop-blur-3xl border border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.5)] z-50">
            {/* Header / Legend */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 border border-indigo-500/30">
                        <Clock className="h-5 w-5" />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-tighter italic">Temporal Dial <span className="text-indigo-500">v1.2</span></h4>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">HTAP STREAMING</span>
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6 px-6 py-2 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex flex-col items-center">
                        <span className="text-[9px] font-black text-slate-500 uppercase leading-none mb-1">AGGREGATION</span>
                        <span className="text-xs font-black text-white tabular-nums leading-none">SNAPSHOT: 24h</span>
                    </div>
                    <div className="h-8 w-px bg-white/10" />
                    <div className="flex flex-col items-center">
                        <span className="text-[9px] font-black text-slate-500 uppercase leading-none mb-1">REFRESH RATE</span>
                        <span className="text-xs font-black text-emerald-400 tabular-nums leading-none">MICROBATCH: 4s</span>
                    </div>
                </div>
            </div>

            {/* Scrubber Area */}
            <div className="flex items-center gap-8 group">
                <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 hover:bg-indigo-500/20 hover:text-white transition-all shadow-lg active:scale-95 group-hover:shadow-[0_0_30px_rgba(79,70,229,0.3)]"
                >
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </button>

                <div className="flex-1 relative flex flex-col gap-3">
                    {/* Tick Marks */}
                    <div className="absolute -top-1 left-0 right-0 flex justify-between px-1 pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity">
                        {Array.from({ length: 13 }).map((_, i) => (
                            <div key={i} className={cn("h-4 w-px bg-white", i % 4 === 0 ? "h-6 w-0.5 opacity-60" : "opacity-30")} />
                        ))}
                    </div>

                    <Slider
                        defaultValue={[85]}
                        max={100}
                        step={1}
                        className="py-4 cursor-pointer"
                        onValueChange={setValue}
                    />

                    {/* Timeline labels */}
                    <div className="flex justify-between px-1">
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">T-24H</span>
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">T-12H</span>
                        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest animate-pulse">REAL-TIME NOW</span>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button className="h-10 w-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-colors">
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button className="h-10 w-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-colors">
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Sliding Window Info */}
            <div className="grid grid-cols-4 gap-4 pt-4 border-t border-white/5">
                {[
                    { label: "EVENT SLICE", value: "2026-03-03 10:21", color: "text-slate-200", icon: History },
                    { label: "BATCH STATUS", value: "FINALIZING", color: "text-amber-500", icon: Zap },
                    { label: "LATENCY", value: "14ms", color: "text-emerald-500", icon: Activity },
                    { label: "THROUGHPUT", value: "1.2M e/s", color: "text-indigo-400", icon: Binary }
                ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 transition-all cursor-default">
                        <div className="p-2 rounded-lg bg-white/5 text-slate-500 group-hover:text-indigo-400">
                            <item.icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black text-slate-500 uppercase leading-none mb-1">{item.label}</span>
                            <span className={cn("text-xs font-black tabular-nums leading-none uppercase italic", item.color)}>{item.value}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function HistoryIcon({ className }: { className?: string }) {
    return <History className={className} />
}

function Activity({ className }: { className?: string }) {
    return <Activity className={className} />
}

function Binary({ className }: { className?: string }) {
    return <Binary className={className} />
}
