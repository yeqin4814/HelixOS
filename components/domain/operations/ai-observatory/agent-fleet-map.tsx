"use client"

import { Network, Server, Play, Pause, Activity } from "lucide-react"

export function AgentFleetMap() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <Network className="h-5 w-5 text-indigo-500" />
                    Autonomous Fleet Topology
                </h2>
                <p className="text-sm text-slate-500 font-medium">Live monitoring and kill-switches for the multi-agent system.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4 overflow-y-auto">
                <FleetAgentCard
                    name="Watchman"
                    role="Data Quality Monitor"
                    status="Online"
                    uptime="14d 2h"
                    tasks={142}
                    cpu={12}
                    color="emerald"
                />
                <FleetAgentCard
                    name="Sentinel"
                    role="Schema Drift Detector"
                    status="Online"
                    uptime="4d 11h"
                    tasks={38}
                    cpu={89}
                    color="emerald"
                />
                <FleetAgentCard
                    name="Broker"
                    role="Marketplace Approvals"
                    status="Paused"
                    uptime="0d 0h"
                    tasks={0}
                    cpu={0}
                    color="slate"
                />
                <FleetAgentCard
                    name="Auditor"
                    role="Compliance Analyzer"
                    status="Online"
                    uptime="22d 4h"
                    tasks={8}
                    cpu={45}
                    color="indigo"
                />
            </div>
        </div>
    )
}

interface FleetAgentProps {
    name: string;
    role: string;
    status: "Online" | "Paused" | "Offline";
    uptime: string;
    tasks: number;
    cpu: number;
    color: string;
}

function FleetAgentCard({ name, role, status, uptime, tasks, cpu, color }: FleetAgentProps) {
    const isOnline = status === "Online"

    return (
        <div className={`p-5 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col relative overflow-hidden`}>
            {/* Background Pattern */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-${color}-50 rounded-full opacity-50 blur-2xl pointer-events-none`} />

            <div className="flex items-center justify-between mb-2 z-10">
                <h3 className="text-base font-black font-heading text-slate-900 flex items-center gap-2">
                    <Server className={`h-4 w-4 text-${color}-500`} />
                    {name}
                </h3>
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${isOnline ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                    {isOnline && <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                    {status}
                </div>
            </div>

            <p className="text-xs text-slate-500 font-medium mb-6 z-10">{role}</p>

            <div className="grid grid-cols-3 gap-2 mb-6 z-10">
                <div className="bg-slate-50 rounded-lg p-2 flex flex-col items-center justify-center border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Uptime</span>
                    <span className="text-xs font-mono font-semibold text-slate-700 mt-1">{uptime}</span>
                </div>
                <div className="bg-slate-50 rounded-lg p-2 flex flex-col items-center justify-center border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Tasks</span>
                    <span className="text-xs font-mono font-semibold text-slate-700 mt-1">{tasks}/hr</span>
                </div>
                <div className="bg-slate-50 rounded-lg p-2 flex flex-col items-center justify-center border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">CPU Load</span>
                    <span className={`text-xs font-mono font-bold mt-1 ${cpu > 80 ? 'text-rose-500' : 'text-slate-700'}`}>{cpu}%</span>
                </div>
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2 z-10">
                <button className="flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
                    <Activity className="h-3.5 w-3.5" />
                    View Logs
                </button>
                {isOnline ? (
                    <button className="flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 hover:border-rose-300 transition-colors shadow-sm">
                        <Pause className="h-3.5 w-3.5" />
                        Kill Switch
                    </button>
                ) : (
                    <button className="flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold bg-emerald-500 border border-emerald-600 text-white hover:bg-emerald-600 transition-colors shadow-sm">
                        <Play className="h-3.5 w-3.5" />
                        Start Agent
                    </button>
                )}
            </div>
        </div>
    )
}
