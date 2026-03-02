"use client"

import React, { useState, useCallback, useMemo } from 'react';
import ReactFlow, {
    addEdge,
    Background,
    Controls,
    Connection,
    Edge,
    Node,
    ReactFlowProvider,
    useNodesState,
    useEdgesState,
    MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Sparkles, Save, Share2, Plus, BrainCircuit, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { proposeCanvasNodeAction, autoExpandPlanAction } from '@/lib/actions/canvas-actions';
import { useToast } from '@/components/ui/toast';

// --- Custom Node Types ---

const ResearchNode = ({ data }: { data: { isSuggestion?: boolean, icon: any, label: string, title: string, description: string } }) => {
    return (
        <div className={`p-4 rounded-xl border ${data.isSuggestion ? 'border-primary shadow-[0_0_15px_rgba(var(--primary),0.3)] bg-primary/5 animate-pulse' : 'border-border bg-card shadow-sm'} min-w-[180px] group transition-all`}>
            <div className="flex items-center gap-2 mb-2">
                <div className={`p-1.5 rounded-lg ${data.isSuggestion ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    <data.icon className="h-4 w-4" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{data.label}</span>
            </div>
            <h3 className="text-xs font-bold mb-1 truncate">{data.title}</h3>
            <p className="text-[10px] text-muted-foreground leading-tight italic">{data.description}</p>

            {data.isSuggestion && (
                <div className="mt-3 pt-3 border-t border-primary/20 flex gap-2">
                    <button className="flex-1 px-2 py-1 rounded bg-primary text-primary-foreground text-[9px] font-bold uppercase tracking-wider hover:bg-primary/90 transition-all">Accept</button>
                    <button className="flex-1 px-2 py-1 rounded border border-border bg-background text-[9px] font-bold uppercase tracking-wider hover:bg-accent transition-all">Dismiss</button>
                </div>
            )}
        </div>
    );
};

const nodeTypes = {
    research: ResearchNode,
};

// --- Main Canvas Component ---

const initialNodes: Node[] = [
    {
        id: 'node-1',
        type: 'research',
        position: { x: 100, y: 100 },
        data: {
            label: 'Evidence Gap',
            title: 'Post-Market Safety Gap',
            description: 'Lack of long-term cardiovascular outcomes for cohort B.',
            icon: Activity
        },
    },
];

const initialEdges: Edge[] = [];

export function ResearchCanvas() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [planName, setPlanName] = useState("Oncology RWE Strategy 2026");
    const { showToast } = useToast();

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge({
            ...params,
            animated: true,
            style: { stroke: 'hsl(var(--primary))' },
            markerEnd: { type: MarkerType.ArrowClosed, color: 'hsl(var(--primary))' }
        }, eds)),
        [setEdges]
    );

    const handleAgentSuggest = async () => {
        showToast({
            title: "Agent Thinking",
            description: "Agent Alpha is analyzing the canvas state...",
            type: "info"
        });

        const res = await proposeCanvasNodeAction('plan-3301', 'StudyProtocol', 'Fill the gap for cohort B long-term safety');

        if (res.success) {
            const newNode: Node = {
                id: res.nodeId,
                type: 'research',
                position: { x: 400, y: 150 },
                data: {
                    label: 'Suggested Protocol',
                    title: 'Extended Safety Audit',
                    description: res.suggestion,
                    icon: BrainCircuit,
                    isSuggestion: true
                }
            };
            setNodes((nds) => nds.concat(newNode));

            showToast({
                title: "Suggestion Ready",
                description: "Agent Alpha has proposed a new protocol node.",
                type: "success"
            });
        }
    };

    return (
        <div className="h-[calc(100vh-12rem)] rounded-3xl border border-border bg-muted/10 overflow-hidden relative shadow-inner">
            {/* Canvas Toolbar */}
            <div className="absolute top-6 left-6 right-6 z-10 flex items-center justify-between">
                <div className="flex items-center gap-4 bg-background/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-border shadow-lg">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <input
                        value={planName}
                        onChange={(e) => setPlanName(e.target.value)}
                        className="bg-transparent border-none focus:outline-none text-sm font-bold w-64"
                    />
                    <div className="h-4 w-px bg-border mx-2" />
                    <div className="flex -space-x-2">
                        {[1, 2].map((u) => (
                            <div key={u} className="h-6 w-6 rounded-full bg-primary/20 border-2 border-background flex items-center justify-center text-[8px] font-bold">U{u}</div>
                        ))}
                        <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground border-2 border-background flex items-center justify-center text-[8px] font-bold">A</div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleAgentSuggest}
                        className="h-10 px-6 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg hover:shadow-primary/20 active:scale-95"
                    >
                        <Sparkles className="h-4 w-4" />
                        Agent Alpha Suggest
                    </button>

                    <div className="flex items-center gap-1 bg-background/80 backdrop-blur-md p-1 rounded-xl border border-border shadow-lg">
                        <button className="p-2 rounded-lg hover:bg-accent transition-colors"><Save className="h-4 w-4" /></button>
                        <button className="p-2 rounded-lg hover:bg-accent transition-colors"><Share2 className="h-4 w-4" /></button>
                        <div className="w-px h-4 bg-border mx-1" />
                        <button className="p-2 rounded-lg hover:bg-accent transition-colors text-primary font-bold"><Plus className="h-4 w-4" /></button>
                    </div>
                </div>
            </div>

            <ReactFlowProvider>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    nodeTypes={nodeTypes}
                    fitView
                    className="bg-transparent"
                >
                    <Background color="hsl(var(--primary))" gap={20} size={1} />
                    <Controls className="!bg-background/80 !backdrop-blur-md !border-border !rounded-xl !overflow-hidden translate-x-2 translate-y--2" />
                </ReactFlow>
            </ReactFlowProvider>

            {/* Floating Agent Status */}
            <div className="absolute bottom-6 right-6 z-10 p-4 rounded-2xl bg-background/80 backdrop-blur-md border border-border shadow-xl min-w-[200px]">
                <div className="flex items-center gap-3 mb-2">
                    <BrainCircuit className="h-4 w-4 text-primary" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Agent Status</span>
                </div>
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground">Orchestrator</span>
                        <span className="text-[10px] font-mono text-emerald-500">Idle</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground">Discovery Alpha</span>
                        <span className="text-[10px] font-mono text-primary animate-pulse">Scanning..</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
