"use client"

import React, { useEffect, useMemo, useState } from 'react';
import ReactFlow, {
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    Node,
    Edge,
    Handle,
    Position,
    useReactFlow,
    ReactFlowProvider
} from 'reactflow';
import 'reactflow/dist/style.css';
import { cn } from "@/lib/utils";
import {
    ShieldCheck, Database, Zap, Binary, BrainCircuit,
    ShieldAlert, Lock, Activity, AlertCircle, TrendingUp,
    Info, Radio, Cpu, Workflow, MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { useTheme } from "@/components/theme-provider";

// --- Mock Data for Charts ---
const ROI_DATA = [
    { value: 10 }, { value: 15 }, { value: 12 }, { value: 20 },
    { value: 18 }, { value: 25 }, { value: 22 }, { value: 31 }
];

// --- Custom Node Components ---

const StrategicPillarNode = ({ data, selected }: { data: any, selected: boolean }) => {
    const isSim = data.isSimulation;
    return (
        <motion.div
            animate={{ scale: isSim ? 1.05 : 1 }}
            className={cn(
                "relative p-1 rounded-[40px] bg-gradient-to-b backdrop-blur-3xl border transition-all duration-700 w-[350px]",
                "from-white/10 to-transparent dark:from-white/5",
                selected ? "border-indigo-500 shadow-[0_0_50px_rgba(99,102,241,0.3)]" : "border-border/40 shadow-2xl",
                isSim ? "border-amber-500/50 shadow-[0_0_60px_rgba(245,158,11,0.3)]" : ""
            )}
        >
            <div className="bg-card/80 dark:bg-black/40 rounded-[38px] p-6 h-full border border-border/20 dark:border-white/5 overflow-hidden relative">
                {/* Background Aura */}
                <div className={cn(
                    "absolute top-0 right-0 w-32 h-32 blur-[60px] -mr-10 -mt-10 rounded-full transition-colors duration-1000",
                    isSim ? "bg-amber-500/20" : "bg-indigo-500/10"
                )} />

                <div className="flex justify-between items-start mb-6">
                    <div>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] mb-2 block">
                            {isSim ? "Projected State" : "Strategic Pillar"}
                        </span>
                        <h3 className="text-xl font-black text-foreground uppercase italic tracking-tighter leading-none">{data.label}</h3>
                    </div>
                    <div className={cn(
                        "p-3 rounded-2xl border transition-colors",
                        isSim ? "bg-amber-500/10 border-amber-500/30 text-amber-500" : "bg-accent/10 border-border/40 text-indigo-500 dark:text-indigo-400"
                    )}>
                        <TrendingUp className="h-5 w-5" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
                            {isSim ? "Projected ROI" : "Current ROI"}
                        </span>
                        <span className={cn(
                            "text-2xl font-black italic transition-colors",
                            isSim ? "text-amber-500" : "text-emerald-500"
                        )}>
                            +{isSim ? (data.value + 2.8).toFixed(1) : data.value}%
                        </span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Target Gap</span>
                        <span className="text-2xl font-black text-foreground italic opacity-40">
                            {isSim ? "0.0%" : "2.1%"}
                        </span>
                    </div>
                </div>

                {/* Mini ROI Chart */}
                <div className="h-24 w-full -mx-2 opacity-60">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={ROI_DATA}>
                            <defs>
                                <linearGradient id="colorRoi" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={isSim ? "#f59e0b" : "#6366f1"} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={isSim ? "#f59e0b" : "#6366f1"} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke={isSim ? "#f59e0b" : "#6366f1"}
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorRoi)"
                                animationDuration={2000}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="flex items-center gap-2 mt-4 px-3 py-2 bg-accent/5 rounded-xl border border-border/20 text-[9px] font-bold text-muted-foreground">
                    <Info className="h-3 w-3 text-indigo-500 dark:text-indigo-400" />
                    <span>Click to expand tactical backbone</span>
                </div>
            </div>
            <Handle type="source" position={Position.Bottom} className="!opacity-0" />
            <Handle type="target" position={Position.Top} className="!opacity-0" />
        </motion.div>
    );
};

const TacticalPodNode = ({ data, selected }: { data: any, selected: boolean }) => {
    const isCertified = data.status === 'Certified';
    const isWarning = data.status === 'Warning';
    const isTactic = data.type === 'tactic';

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            className={cn(
                "relative h-[120px] w-[210px] group transition-all duration-500",
                selected ? "scale-105" : "",
                isTactic ? "cursor-grab active:cursor-grabbing" : ""
            )}
        >
            {/* Hexagonal Masking Effect with Clips */}
            <div className={cn(
                "absolute inset-0 bg-card/80 dark:bg-black/60 backdrop-blur-xl border-2 transition-all duration-300 overflow-hidden",
                isCertified ? "border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]" : "border-border/40 dark:border-white/10",
                isWarning ? "border-amber-500/40" : "",
                isTactic ? "border-amber-500/60 border-dashed animate-[pulse_2s_infinite] bg-amber-500/5 shadow-[0_0_30px_rgba(245,158,11,0.2)]" : "",
                "rounded-[18px] rotate-0 group-hover:bg-card dark:group-hover:bg-black/80"
            )}>
                {/* Agentic Pulse Background */}
                <div className="absolute inset-0 overflow-hidden opacity-10 dark:opacity-20 group-hover:opacity-40 transition-opacity">
                    <div className="h-px w-full bg-indigo-500/50 absolute top-1/4 animate-[shimmer_2s_infinite]" />
                    <div className="h-px w-full bg-indigo-500/50 absolute top-3/4 animate-[shimmer_3s_infinite]" />
                </div>

                <div className="relative z-10 p-4 h-full flex flex-col justify-between">
                    <div className="flex items-center gap-3">
                        <div className={cn(
                            "p-2 rounded-lg",
                            isCertified ? "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400" : (isTactic ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-accent/10 dark:bg-white/5 text-muted-foreground")
                        )}>
                            {isTactic ? <Zap className="h-4 w-4" /> : <Database className="h-4 w-4" />}
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black text-foreground uppercase tracking-tight leading-none mb-1">{data.label}</h4>
                            <div className="flex items-center gap-1">
                                <span className={cn(
                                    "text-[7px] font-bold uppercase tracking-widest",
                                    isCertified ? "text-emerald-500" : (isTactic ? "text-amber-500 animate-pulse" : "text-muted-foreground")
                                )}>
                                    {isTactic ? 'Proposed Tactic' : data.status}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        {isTactic ? (
                            <span className="text-[8px] font-black text-amber-500/60 tracking-widest uppercase animate-bounce">Drag to Pillar</span>
                        ) : (
                            <>
                                <div className="flex gap-1">
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500/40 animate-pulse" />
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500/20" />
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500/10" />
                                </div>
                                <span className="text-[8px] font-black text-muted-foreground tracking-widest uppercase">Agentic Pulse</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <Handle type="target" position={Position.Top} className="!opacity-0" />
            <Handle type="source" position={Position.Bottom} className="!opacity-0" />
        </motion.div>
    );
};

const AgentMoteNode = ({ data }: { data: any }) => {
    return (
        <div className="relative group">
            {/* Spinning Orbital light */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-12 w-12 rounded-full border border-indigo-500/20 border-dashed animate-[spin_4s_linear_infinite]" />
                <div className="h-16 w-16 rounded-full border border-indigo-400/10 border-dashed animate-[spin_8s_linear_reverse_infinite]" />
            </div>

            <div className="relative px-6 py-4 rounded-full border border-indigo-500/50 bg-card/60 dark:bg-indigo-500/10 shadow-[0_0_30px_rgba(79,70,229,0.1)] backdrop-blur-3xl transition-all duration-300 group hover:bg-card dark:hover:bg-indigo-500/20">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-20 animate-pulse" />
                        <BrainCircuit className="h-6 w-6 text-indigo-500 dark:text-indigo-300 relative z-10" />
                    </div>
                    <div>
                        <h3 className="text-xs font-black text-foreground leading-none mb-1 uppercase tracking-tight">{data.label}</h3>
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest">Autonomous Syncing</span>
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                    </div>
                </div>
            </div>
            <Handle type="target" position={Position.Top} className="!opacity-0" />
        </div>
    );
};

const MetricNode = ({ data }: { data: any }) => {
    return (
        <div className="px-6 py-4 rounded-3xl border border-border/40 bg-card/60 dark:bg-white/5 backdrop-blur-3xl shadow-2xl min-w-[200px]">
            <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{data.label}</span>
                <div className="flex items-end gap-2">
                    <span className={cn("text-2xl font-black italic uppercase text-emerald-500 dark:text-emerald-400")}>{data.value}</span>
                    <span className="text-[10px] font-bold text-muted-foreground mb-1">{data.unit}</span>
                </div>
                <div className="h-1 w-full bg-muted shadow-inner rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${data.progress}%` }} />
                </div>
            </div>
        </div>
    );
};

const nodeTypes = {
    pillar: StrategicPillarNode,
    pod: TacticalPodNode,
    mote: AgentMoteNode,
    metric: MetricNode
};

const CDO_DATA = {
    nodes: [
        // --- Layer 1: Strategic Vision ---
        { id: 'p-oncology', type: 'pillar', position: { x: 325, y: -200 }, data: { label: 'Oncology Growth Apex', value: 31.4 } },

        // --- Layer 2: Tactical Backbone (reveals on zoom/interaction) ---
        { id: 'pod-rd', type: 'pod', position: { x: 100, y: 300 }, data: { label: 'Genomics Core', status: 'Certified' } },
        { id: 'pod-clin', type: 'pod', position: { x: 425, y: 300 }, data: { label: 'Phase III Feed', status: 'Warning' } },
        { id: 'pod-comm', type: 'pod', position: { x: 750, y: 300 }, data: { label: 'Market Share Fact', status: 'Blessed' } },

        // --- Ghost Tactic (Simulation Only) ---
        { id: 'ghost-tactic', type: 'pod', position: { x: 600, y: -100 }, data: { label: 'Capacity Drift Tactic', type: 'tactic' }, hidden: true },

        // --- Layer 3: Agentic Swarm ---
        { id: 'mote-jarvis', type: 'mote', position: { x: 425, y: 600 }, data: { label: 'JARVIS Orchestrator' } },

        // --- Top HUD Metrics ---
        { id: 'hud-roi', type: 'metric', position: { x: -300, y: -300 }, data: { label: 'Total ROI', value: '+24.8', unit: '% YTD', progress: 82 } },
        { id: 'hud-risk', type: 'metric', position: { x: 950, y: -300 }, data: { label: 'Asset Health', value: '98.4', unit: '% IDEAL', progress: 98 } }
    ],
    edges: [
        // Connect Pillar down to Pipeline
        { id: 'e-p-rd', source: 'p-oncology', target: 'pod-rd', animated: true, style: { strokeWidth: 2, stroke: 'rgba(99,102,241,0.2)' } },
        { id: 'e-p-clin', source: 'p-oncology', target: 'pod-clin', animated: true, style: { strokeWidth: 2, stroke: 'rgba(245,158,11,0.2)' } },
        { id: 'e-p-comm', source: 'p-oncology', target: 'pod-comm', animated: true, style: { strokeWidth: 2, stroke: 'rgba(16,185,129,0.2)' } },

        // Connect Pipeline horizontally
        { id: 'e-rd-clin', source: 'pod-rd', target: 'pod-clin', animated: true, style: { strokeWidth: 1, strokeDasharray: '5,5', stroke: 'rgba(255,255,255,0.1)' } },
        { id: 'e-clin-comm', source: 'pod-clin', target: 'pod-comm', animated: true, style: { strokeWidth: 1, strokeDasharray: '5,5', stroke: 'rgba(255,255,255,0.1)' } },

        // Connect Pipeline down to Agent
        { id: 'e-clin-mote', source: 'pod-clin', target: 'mote-jarvis', animated: true, style: { strokeWidth: 3, stroke: 'rgba(99,102,241,0.4)' } }
    ]
};

// --- Container Component ---

export function SpatialCanvas({ persona = 'CDO' }: { persona?: 'CDO' | 'GOV' | 'QUAL' }) {
    const { theme } = useTheme();
    const [nodes, setNodes, onNodesChange] = useNodesState(CDO_DATA.nodes as Node<any>[]);
    const [edges, setEdges, onEdgesChange] = useEdgesState(CDO_DATA.edges);
    const { zoomIn, zoomOut } = useReactFlow();
    const [activeRipples, setActiveRipples] = useState<{ id: number, x: number, y: number }[]>([]);
    const [isSimulationMode, setIsSimulationMode] = useState(false);

    // Sync isSimulationMode into node data
    useEffect(() => {
        setNodes(nds => nds.map(node => {
            const isGhost = node.id === 'ghost-tactic';
            return {
                ...node,
                hidden: isGhost ? !isSimulationMode : false,
                data: { ...node.data, isSimulation: isSimulationMode }
            };
        }));
        setEdges(eds => eds.map(edge => ({
            ...edge,
            animated: true,
            style: { ...edge.style, stroke: isSimulationMode ? 'rgba(245,158,11,0.4)' : edge.style?.stroke }
        })));
    }, [isSimulationMode, setNodes, setEdges]);

    const onNodeDragStop = (event: any, node: Node) => {
        if (node.id === 'ghost-tactic' && isSimulationMode) {
            // Check intersection with p-oncology
            const pillarNode = nodes.find(n => n.id === 'p-oncology');
            if (pillarNode) {
                const dx = Math.abs(node.position.x - pillarNode.position.x);
                const dy = Math.abs(node.position.y - pillarNode.position.y);

                if (dx < 150 && dy < 150) {
                    // Blessing Gesture Triggered!
                    alert("COMMAND ENDORSED: Crystallizing Strategic Pivot...");
                    setIsSimulationMode(false);
                }
            }
        }
    };

    return (
        <div className={cn(
            "h-full w-full relative overflow-hidden transition-colors duration-1000",
            isSimulationMode ? "bg-amber-950/20" : "bg-transparent"
        )}>
            {/* Visual Nervous System (Ripples) */}
            {!isSimulationMode && (
                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                    <AnimatePresence>
                        {activeRipples.map(ripple => (
                            <motion.div
                                key={ripple.id}
                                initial={{ scale: 0, opacity: 0.4 }}
                                animate={{ scale: 4, opacity: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 6, ease: "easeOut" }}
                                style={{
                                    left: `${ripple.x}%`,
                                    top: `${ripple.y}%`,
                                    transform: 'translate(-50%, -50%)'
                                }}
                                className="absolute w-64 h-64 rounded-full border border-indigo-500/20 shadow-[0_0_100px_rgba(99,102,241,0.1)]"
                            />
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* JARVIS Thread Mote - Proactive Alerting */}
            {!isSimulationMode && (
                <div className="absolute top-[45%] left-[55%] z-50">
                    <motion.div
                        onClick={() => setIsSimulationMode(true)}
                        animate={{
                            boxShadow: theme === 'dark'
                                ? ["0 0 20px rgba(99,102,241,0.2)", "0 0 60px rgba(99,102,241,0.5)", "0 0 20px rgba(99,102,241,0.2)"]
                                : ["0 0 10px rgba(99,102,241,0.1)", "0 0 30px rgba(99,102,241,0.3)", "0 0 10px rgba(99,102,241,0.1)"]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="relative p-2 rounded-full bg-indigo-500/20 border border-indigo-500/50 backdrop-blur-xl cursor-pointer hover:bg-indigo-500/40 transition-colors group"
                    >
                        <MessageSquare className="h-4 w-4 text-indigo-500 dark:text-indigo-300" />
                        <div className="absolute left-full ml-4 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-card/90 dark:bg-black/80 backdrop-blur-3xl px-3 py-2 rounded-xl border border-border/40 dark:border-white/10">
                                <span className="text-[10px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest block mb-1">JARVIS Alert</span>
                                <p className="text-[10px] text-foreground/60 leading-tight">Phase III Clinical Feed is lagging.<br />Tap to launch simulation.</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Simulation HUD Controls */}
            <AnimatePresence>
                {isSimulationMode && (
                    <motion.div
                        initial={{ y: -50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -50, opacity: 0 }}
                        className="absolute top-32 left-1/2 -translate-x-1/2 z-[60] bg-amber-500/10 backdrop-blur-3xl px-6 py-2 rounded-full border border-amber-500/30 flex items-center gap-4 shadow-xl"
                    >
                        <AlertCircle className="h-4 w-4 text-amber-500 dark:text-amber-400 animate-pulse" />
                        <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-[0.3em]">Simulation Active: Projected ROI Yield</span>
                        <div className="h-4 w-px bg-amber-500/20" />
                        <button
                            onClick={() => setIsSimulationMode(false)}
                            className="text-[10px] font-black text-foreground px-3 py-1 bg-accent/20 rounded-lg hover:bg-accent/30 uppercase tracking-widest transition-colors"
                        >
                            Exit
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="absolute top-32 left-8 z-50 pointer-events-none">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.4em] mb-4 block">Spatial Feed</span>
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 group pointer-events-auto cursor-pointer" onClick={() => zoomIn()}>
                        <div className="h-6 w-6 rounded-lg bg-accent/10 border border-border/40 flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:bg-accent/20 transition-all">+</div>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Deep Context</span>
                    </div>
                    <div className="flex items-center gap-2 group pointer-events-auto cursor-pointer" onClick={() => zoomOut()}>
                        <div className="h-6 w-6 rounded-lg bg-accent/10 border border-border/40 flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:bg-accent/20 transition-all">-</div>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Macro View</span>
                    </div>
                </div>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeDragStop={onNodeDragStop}
                nodeTypes={nodeTypes}
                fitView
                className="bg-transparent"
                minZoom={0.1}
                maxZoom={2.5}
            >
                <Background color={theme === 'dark' ? "#1E293B" : "#E2E8F0"} gap={80} size={1} />
                <Controls
                    className={cn(
                        "!border-border/20 transition-colors",
                        theme === 'dark' ? "!bg-black/60 !fill-white" : "!bg-white/60 !fill-black"
                    )}
                    show-none
                />
            </ReactFlow>
        </div>
    );
}

// Wrap with ReactFlowProvider to use hooks internally
export function SpatialCanvasWrapper(props: any) {
    return (
        <ReactFlowProvider>
            <SpatialCanvas {...props} />
        </ReactFlowProvider>
    );
}
