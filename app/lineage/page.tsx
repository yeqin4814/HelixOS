"use client"

import { Network, Sparkles, ShieldAlert, CheckCircle2 } from "lucide-react"
import { LineageDAG } from "@/components/domain/operations/lineage-dag"

export default function LineagePage() {
    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900">
                        <Network className="h-8 w-8 text-indigo-500" />
                        Autonomous Lineage Engine
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Monitor agentic root cause analysis, impact propagation, and dependency mapping.</p>
                </div>

                {/* Rollup Metrics */}
                <div className="flex gap-4">
                    <div className="bg-indigo-50 border border-indigo-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <Network className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-indigo-950 font-mono leading-none">12</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600/80 mt-1">Active Agents</div>
                        </div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-emerald-950 font-mono leading-none">94%</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600/80 mt-1">Auto-Resolved RCA</div>
                        </div>
                    </div>
                    <div className="bg-rose-50 border border-rose-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-rose-100 rounded-lg text-rose-600">
                            <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-rose-950 font-mono leading-none">8</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600/80 mt-1">Anomalies Blocked</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Workspace (DAG) */}
            <div className="flex-1 overflow-hidden">
                <LineageDAG />
            </div>
        </div>
    )
}
