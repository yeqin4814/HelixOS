"use client"

import React from "react"
import { GitBranch, Database, Cpu, BarChart3, Zap, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"
import { type DagNode } from "../lineage-data"

interface LineageDAGProps {
    nodes: DagNode[]
}

const COLUMN_CONFIG = [
    { header: "Sources", type: "source" as const, icon: Database, color: "blue" },
    { header: "Transforms", type: "transform" as const, icon: Cpu, color: "violet" },
    { header: "Assets", type: "consume" as const, icon: BarChart3, color: "emerald" },
    { header: "AI Models", type: "model" as const, icon: Zap, color: "amber" },
] as const

const LEGEND = [
    { label: "Source", color: "bg-blue-500" },
    { label: "Transform", color: "bg-violet-500" },
    { label: "Asset", color: "bg-emerald-500" },
    { label: "Model", color: "bg-amber-500" },
]

export function LineageDAG({ nodes }: LineageDAGProps) {
    const nodesByType = (type: DagNode["type"]) => nodes.filter(n => n.type === type)

    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                        <GitBranch className="h-4 w-4 text-cyan-600" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold font-heading">Lineage DAG</h3>
                        <p className="text-[10px] text-muted-foreground">Source → Transform → Consume → Model</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {LEGEND.map(l => (
                        <div key={l.label} className="flex items-center gap-1.5">
                            <div className={cn("h-2 w-2 rounded-full", l.color)} />
                            <span className="text-[10px] text-muted-foreground">{l.label}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="p-6">
                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                    {COLUMN_CONFIG.map(col => (
                        <div key={col.header} className="text-center">
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">{col.header}</span>
                        </div>
                    ))}

                    {[0, 1, 2].map(row => (
                        <React.Fragment key={`row-${row}`}>
                            {COLUMN_CONFIG.map(col => {
                                const node = nodesByType(col.type)[row]
                                if (!node) return <div key={`${col.type}-${row}`} className="flex items-center justify-center" />

                                const isBroken = col.type === "consume" && row === 2
                                const borderColor = isBroken ? "border-red-500/30 bg-red-500/5 hover:bg-red-500/10 ring-1 ring-red-500/20"
                                    : `border-${col.color}-500/20 bg-${col.color}-500/5 hover:bg-${col.color}-500/10`
                                const textColor = isBroken ? "text-red-700" : `text-${col.color}-700`
                                const iconColor = isBroken ? "text-red-600" : `text-${col.color}-600`

                                return (
                                    <div key={`${col.type}-${row}`} className="flex items-center justify-center">
                                        <div className={cn("flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors cursor-pointer", borderColor)}>
                                            <col.icon className={cn("h-3.5 w-3.5", iconColor)} />
                                            <span className={cn("text-[11px] font-bold", textColor)}>{node.label}</span>
                                            {isBroken && <AlertTriangle className="h-3 w-3 text-red-500 animate-pulse" />}
                                        </div>
                                    </div>
                                )
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </div>
    )
}
