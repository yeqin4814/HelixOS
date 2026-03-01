"use client"

import React from "react"
import { Layers, Activity, AlertTriangle, Clock, Database } from "lucide-react"
import { cn } from "@/lib/utils"

export function DataTwinMap() {
    return (
        <div className="aspect-video xl:h-[500px] border border-slate-200 bg-white rounded-3xl p-6 flex flex-col relative overflow-hidden group shadow-sm">
            <div className="flex items-center justify-between mb-4 z-10">
                <div>
                    <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Layers className="h-5 w-5 text-blue-600" />
                        Self-Healing Data Twin
                    </h2>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-1">
                        Real-time ecosystem friction heatmap
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100 text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        99.8% Core Health
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-100 text-[10px] font-bold text-amber-600 uppercase tracking-widest">
                        <Activity className="h-3 w-3" />
                        1 Friction Zone
                    </div>
                </div>
            </div>

            {/* Abstract Digital Twin Viz */}
            <div className="flex-1 border border-slate-100 rounded-2xl bg-slate-50/50 relative flex items-center justify-center overflow-hidden shadow-inner">
                <div className="absolute inset-0 flex items-center justify-center opacity-80">
                    <svg className="w-full h-full" viewBox="0 0 800 400">
                        <path d="M 100 200 C 300 200, 300 100, 500 100" fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_20s_linear_infinite]" />
                        <path d="M 100 200 C 300 200, 300 300, 500 300" fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_20s_linear_infinite]" />
                        <path d="M 500 300 C 600 300, 600 200, 700 200" fill="none" stroke="#dc2626" strokeWidth="2" className="opacity-30" />
                        <path d="M 500 300 C 550 400, 650 400, 700 200" fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_15s_linear_infinite]" />
                    </svg>
                </div>

                <Node x="15%" y="50%" label="APAC Source" status="healthy" />
                <Node x="45%" y="25%" label="Analytics Engine" status="healthy" />
                <Node x="45%" y="75%" label="EU Master DB" status="healthy" />
                <Node x="85%" y="50%" label="Global Marketing" status="healing" />

                <div className="absolute bottom-6 left-6 p-4 rounded-xl bg-white/90 border border-slate-200 max-w-sm shadow-xl shadow-slate-200/50 backdrop-blur-md animate-in slide-in-from-left-5 duration-700">
                    <div className="flex items-start gap-2 text-orange-600 mb-1">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span className="text-xs font-bold uppercase tracking-widest">Self-Healing Event</span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 leading-relaxed">
                        Agent auto-rerouted flow from EU Master DB to Global Marketing via secondary replica due to latency spike. Re-syncing flows.
                    </p>
                </div>
            </div>

            {/* Temporal Navigation (Time Machine) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-2/3 h-14 bg-white/80 backdrop-blur-2xl rounded-2xl border border-slate-200 flex items-center px-6 gap-6 z-20 shadow-lg shadow-slate-200/30">
                <Clock className="h-5 w-5 text-slate-400" />
                <div className="flex-1 flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">T-6 Months</span>
                    <input type="range" className="flex-1 accent-blue-600 h-1 bg-slate-200 rounded-full appearance-none cursor-ew-resize" defaultValue={50} />
                    <span className="text-[10px] font-bold text-blue-600 uppercase">Real-Time</span>
                    <input type="range" className="flex-1 accent-fuchsia-600 h-1 bg-slate-200 rounded-full appearance-none cursor-ew-resize opacity-50" defaultValue={0} />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">T+12M Predict</span>
                </div>
            </div>
        </div>
    )
}

function Node({ x, y, label, status }: { x: string, y: string, label: string, status: "healthy" | "healing" | "warning" }) {
    return (
        <div className="absolute flex flex-col items-center gap-2 -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
            <div className={cn(
                "h-8 w-8 rounded-xl flex items-center justify-center border-2 shadow-lg transition-all duration-1000",
                status === "healthy" ? "bg-white border-blue-200 shadow-blue-500/10" :
                    status === "healing" ? "bg-orange-50 border-orange-200 animate-pulse shadow-orange-500/10" :
                        "bg-rose-50 border-rose-200"
            )}>
                <Database className={cn("h-4 w-4", status === "healing" ? "text-orange-600" : "text-slate-600")} />
            </div>
            <div className="px-2 py-1 rounded bg-white shadow-md border border-slate-200 text-[10px] font-bold text-slate-700 whitespace-nowrap">
                {label}
            </div>
        </div>
    )
}
