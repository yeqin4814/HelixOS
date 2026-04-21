"use client"

import React, { useState } from "react"
import { GitBranch, Database, Cpu, BarChart3, Zap, AlertTriangle, Play, Pause, ShieldAlert, Clock, Activity } from "lucide-react"
import { cn } from "@/lib/utils"
import { Switch } from "@/components/atomic/switch"
import { Label } from "@/components/atomic/label"
import { type DagNode, BLAST_RADIUS_SCENARIOS } from "../lineage-data"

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
    const [simulationMode, setSimulationMode] = useState(false)
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

    const nodesByType = (type: DagNode["type"]) => nodes.filter(n => n.type === type)

    // Determine if a node should be highlighted, dimmed, or normal based on simulation mode and selection
    const getNodeStyles = (nodeId: string, baseColor: string) => {
        if (!simulationMode) {
            return {
                border: `border-${baseColor}-500/20 bg-${baseColor}-500/5 hover:bg-${baseColor}-500/10 cursor-default`,
                text: `text-${baseColor}-700 dark:text-${baseColor}-400`,
                icon: `text-${baseColor}-600 dark:text-${baseColor}-500`
            }
        }

        // Active Simulation, no selection yet -> All nodes look normal but are clickable
        if (!selectedNodeId) {
            return {
                border: `border-${baseColor}-500/20 bg-${baseColor}-500/5 hover:bg-${baseColor}-500/10 ring-1 ring-primary/20 cursor-pointer shadow-sm`,
                text: `text-${baseColor}-700 dark:text-${baseColor}-400`,
                icon: `text-${baseColor}-600 dark:text-${baseColor}-500 animate-pulse`
            }
        }

        const scenario = BLAST_RADIUS_SCENARIOS[selectedNodeId]

        // This node is part of the blast radius
        if (scenario?.affectedNodes.includes(nodeId)) {
            const isSource = nodeId === selectedNodeId
            return {
                border: cn(
                    "cursor-pointer shadow-md transform scale-105 transition-all ring-2 ring-red-500/40",
                    isSource ? "border-red-500 bg-red-500/10" : "border-amber-500 bg-amber-500/10"
                ),
                text: isSource ? "text-red-700 dark:text-red-400 font-black" : "text-amber-700 dark:text-amber-400 font-bold",
                icon: isSource ? "text-red-600 dark:text-red-500 animate-bounce" : "text-amber-600 dark:text-warning"
            }
        }

        // Active Simulation, node string selected, but this node is NOT affected -> Dim it severely
        return {
            border: `border-border bg-muted/20 opacity-30 cursor-pointer scale-95 transition-all`,
            text: `text-muted-foreground`,
            icon: `text-muted-foreground`
        }
    }

    const handleNodeClick = (nodeId: string) => {
        if (!simulationMode) return

        // Only allow clicking sources for the scope of the simulation
        if (BLAST_RADIUS_SCENARIOS[nodeId]) {
            setSelectedNodeId(nodeId === selectedNodeId ? null : nodeId)
        }
    }

    const activeScenario = selectedNodeId ? BLAST_RADIUS_SCENARIOS[selectedNodeId] : null

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-border/50 bg-card/70 backdrop-blur-xl overflow-hidden shadow-premium transition-all duration-500">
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
                    <div className="flex items-center gap-6">
                        <div className="flex items-center space-x-2 bg-muted/30 p-1.5 rounded-lg border border-border/50">
                            <Switch
                                id="simulation-mode"
                                checked={simulationMode}
                                onCheckedChange={(checked) => {
                                    setSimulationMode(checked)
                                    if (!checked) setSelectedNodeId(null)
                                }}
                                className="data-[state=checked]:bg-red-500"
                            />
                            <Label htmlFor="simulation-mode" className={cn("text-[10px] uppercase tracking-widest font-black cursor-pointer flex items-center gap-2", simulationMode ? "text-red-500" : "text-muted-foreground/60")}>
                                {simulationMode ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                                Simulate Blast Radius
                            </Label>
                        </div>
                        {!simulationMode && (
                            <div className="flex items-center gap-3">
                                {LEGEND.map(l => (
                                    <div key={l.label} className="flex items-center gap-1.5">
                                        <div className={cn("h-2 w-2 rounded-full", l.color)} />
                                        <span className="text-[10px] text-muted-foreground">{l.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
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

                                    // Override broken hardcoding during simulation
                                    const isBroken = !simulationMode && col.type === "consume" && row === 2

                                    const styles = isBroken
                                        ? { border: "border-red-500/30 bg-red-500/5 ring-1 ring-red-500/20", text: "text-red-700 dark:text-red-400", icon: "text-red-600 dark:text-red-500" }
                                        : getNodeStyles(node.id, col.color)

                                    return (
                                        <div key={`${col.type}-${row}`} className="flex items-center justify-center">
                                            <div
                                                onClick={() => handleNodeClick(node.id)}
                                                className={cn("flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-300", styles.border)}
                                            >
                                                <col.icon className={cn("h-3.5 w-3.5 transition-colors", styles.icon)} />
                                                <span className={cn("text-[11px] font-bold transition-colors", styles.text)}>{node.label}</span>
                                                {isBroken && <AlertTriangle className="h-3 w-3 text-red-500 animate-pulse" />}
                                                {simulationMode && activeScenario?.affectedNodes.includes(node.id) && (
                                                    <AlertTriangle className="h-3 w-3 text-red-500 animate-pulse ml-1" />
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>

            {/* Dynamic Impact Summary Panel */}
            {simulationMode && (
                <div className={cn(
                    "rounded-2xl border border-red-500/30 bg-red-500/5 backdrop-blur-md overflow-hidden transition-all duration-500 p-6 shadow-premium",
                    activeScenario ? "opacity-100 translate-y-0" : "opacity-50 blur-[2px] pointer-events-none"
                )}>
                    <div className="flex items-start gap-6">
                        <div className="h-12 w-12 rounded-2xl bg-red-500/10 flex items-center justify-center flex-shrink-0 border border-red-500/20">
                            <ShieldAlert className="h-6 w-6 text-red-600 dark:text-red-500" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-lg font-bold font-heading text-red-700 dark:text-red-400">Blast Radius Summary</h4>
                            <p className="text-sm text-red-600/80 dark:text-red-400/80 mt-1 max-w-3xl leading-relaxed font-medium capitalize">
                                {activeScenario ? activeScenario.summary : "Select a source node in the graph above to simulate the downstream impact of a complete failure or breaking schema change."}
                            </p>

                            {activeScenario && (
                                <div className="grid grid-cols-4 gap-4 mt-6">
                                    <div className="bg-background/40 backdrop-blur-sm border border-border/50 rounded-xl p-3 text-center transition-all hover:border-red-500/40">
                                        <div className="text-xl font-black text-red-600 dark:text-red-400 font-mono">{activeScenario.impactMetrics.financialRisk}</div>
                                        <div className="text-[9px] text-muted-foreground/60 uppercase mt-1 font-bold tracking-widest">Financial Risk</div>
                                    </div>
                                    <div className="bg-background/40 backdrop-blur-sm border border-border/50 rounded-xl p-3 text-center transition-all hover:border-amber-500/40">
                                        <div className="text-xl font-black text-amber-600 dark:text-amber-400 flex items-center justify-center gap-2">
                                            {activeScenario.impactMetrics.modelsOffline}
                                            <Zap className="h-4 w-4" />
                                        </div>
                                        <div className="text-[9px] text-muted-foreground/60 uppercase mt-1 font-bold tracking-widest">Models Broken</div>
                                    </div>
                                    <div className="bg-background/40 backdrop-blur-sm border border-border/50 rounded-xl p-3 text-center transition-all hover:border-blue-500/40">
                                        <div className="text-xl font-black text-blue-600 dark:text-blue-400 flex items-center justify-center gap-2">
                                            {activeScenario.impactMetrics.policiesViolated}
                                            <Activity className="h-4 w-4" />
                                        </div>
                                        <div className="text-[9px] text-muted-foreground/60 uppercase mt-1 font-bold tracking-widest">Policies Breached</div>
                                    </div>
                                    <div className="bg-background/40 backdrop-blur-sm border border-border/50 rounded-xl p-3 text-center transition-all hover:border-foreground/40">
                                        <div className="text-xl font-black text-foreground flex items-center justify-center gap-2">
                                            {activeScenario.impactMetrics.downtimeEst}
                                            <Clock className="h-4 w-4 text-muted-foreground/40" />
                                        </div>
                                        <div className="text-[9px] text-muted-foreground/60 uppercase mt-1 font-bold tracking-widest">Est. MTTR</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
