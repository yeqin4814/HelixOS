"use client"

import { BrainCircuit, Activity, Zap, ShieldCheck, Binary, Sparkles, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"

const AGENTS = [
    { name: "Context", status: "Active", icon: BrainCircuit, color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20" },
    { name: "Notebook", status: "Active", icon: Binary, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
    { name: "DataOps", status: "Sleep", icon: Activity, color: "text-slate-500", bg: "bg-white/5", border: "border-white/10" },
    { name: "Partner", status: "Active", icon: Zap, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
]

export function AgentSwarmOverlay() {
    return (
        <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
                {AGENTS.map((agent, i) => (
                    <div
                        key={i}
                        className={cn(
                            "h-10 w-10 rounded-2xl flex items-center justify-center border transition-all duration-300 hover:z-50 hover:scale-110 cursor-pointer shadow-lg",
                            agent.bg,
                            agent.border,
                            agent.color
                        )}
                        title={`${agent.name} Agent: ${agent.status}`}
                    >
                        <agent.icon className="h-5 w-5" />
                        {agent.status === 'Active' && (
                            <div className="absolute top-1 right-1 h-2 w-2 rounded-full bg-emerald-500 border border-black animate-pulse" />
                        )}
                    </div>
                ))}
            </div>

            <div className="flex flex-col pl-2">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Swarm Capacity</span>
                <span className="text-xs font-black text-white leading-none">4/12 <span className="text-slate-600 font-bold ml-1 italic italic">Allocated</span></span>
            </div>
        </div>
    )
}
