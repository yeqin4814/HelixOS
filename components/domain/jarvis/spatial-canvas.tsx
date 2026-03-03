"use client"

import React, { useState, useCallback, useMemo } from 'react';
import ReactFlow, {
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    Node,
    Edge,
    Handle,
    Position
} from 'reactflow';
import 'reactflow/dist/style.css';
import { cn } from "@/lib/utils";
import { ShieldCheck, Database, Zap, Binary, BrainCircuit } from "lucide-react";

// --- Custom Node Components ---

const JarvisAssetNode = ({ data }: { data: any }) => {
    const isCertified = data.status === 'Certified';
    const isBlessed = data.status === 'Blessed';

    return (
        <div className={cn(
            "relative px-4 py-3 rounded-2xl border bg-black/60 transition-all duration-500 min-w-[180px]",
            isCertified ? "border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]" : "border-white/10 shadow-xl",
            isBlessed ? "border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.1)]" : ""
        )}>
            {/* Background Glow for Certified */}
            {isCertified && <div className="absolute inset-0 rounded-2xl bg-emerald-500/5 blur-xl pointer-events-none" />}
            {isBlessed && <div className="absolute inset-0 rounded-2xl bg-indigo-500/5 blur-xl pointer-events-none" />}

            <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-white/20 !border-white/30" />

            <div className="flex items-center gap-3 mb-2">
                <div className={cn(
                    "p-2 rounded-xl",
                    isCertified ? "bg-emerald-500/10 text-emerald-400" :
                        isBlessed ? "bg-indigo-500/10 text-indigo-400" : "bg-white/5 text-slate-400"
                )}>
                    {data.type === 'Collection' ? <Database className="h-4 w-4" /> : <Binary className="h-4 w-4" />}
                </div>
                <div>
                    <h3 className="text-xs font-black text-white leading-none mb-1 uppercase tracking-tight">{data.label}</h3>
                    <div className="flex items-center gap-1.5">
                        <span className={cn(
                            "text-[8px] font-bold uppercase tracking-widest",
                            isCertified ? "text-emerald-500" : isBlessed ? "text-indigo-400" : "text-slate-500"
                        )}>
                            {data.status}
                        </span>
                        {isCertified && <ShieldCheck className="h-2.5 w-2.5 text-emerald-500" />}
                    </div>
                </div>
            </div>

            <div className="text-[10px] text-slate-500 leading-snug font-medium line-clamp-2 mb-2">
                {data.description}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <div className="flex -space-x-1.5">
                    {[1, 2].map(i => (
                        <div key={i} className="h-4 w-4 rounded-full border border-black bg-slate-800" />
                    ))}
                </div>
                <div className="text-[9px] font-black tabular-nums text-slate-600">
                    Q{data.quality}%
                </div>
            </div>

            <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-white/20 !border-white/30" />
        </div>
    );
};

const AgentNode = ({ data }: { data: any }) => {
    return (
        <div className="relative px-5 py-4 rounded-full border border-indigo-500/50 bg-indigo-500/10 shadow-[0_0_30px_rgba(79,70,229,0.2)] backdrop-blur-xl transition-all duration-300 group hover:bg-indigo-500/20">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <div className="absolute inset-0 bg-indigo-400 blur-lg opacity-50 animate-pulse" />
                    <BrainCircuit className="h-5 w-5 text-indigo-300 relative z-10" />
                </div>
                <div>
                    <h3 className="text-xs font-black text-white leading-none mb-1 uppercase tracking-tight">{data.label}</h3>
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">ACTIVE AGENT</span>
                </div>
            </div>

            <Handle type="source" position={Position.Bottom} className="!opacity-0" />
            <Handle type="target" position={Position.Top} className="!opacity-0" />
        </div>
    );
};

const nodeTypes = {
    asset: JarvisAssetNode,
    agent: AgentNode
};

const initialNodes: Node[] = [
    {
        id: '1',
        type: 'asset',
        position: { x: 400, y: 100 },
        data: {
            label: 'Oncology Gold Standard',
            status: 'Certified',
            type: 'Collection',
            description: 'Primary clinical repository for global oncology programs.',
            quality: 99
        }
    },
    {
        id: '2',
        type: 'asset',
        position: { x: 200, y: 300 },
        data: {
            label: 'Market Share Apex',
            status: 'Blessed',
            type: 'Fact',
            description: 'Commercial market performance and molecule tracking.',
            quality: 94
        }
    },
    {
        id: '3',
        type: 'asset',
        position: { x: 600, y: 300 },
        data: {
            label: 'Patient Genomic Core',
            status: 'Certified',
            description: 'De-identified genomic variant datasets (DOID:3908).',
            quality: 92
        }
    },
    {
        id: 'agent-master',
        type: 'agent',
        position: { x: 400, y: 500 },
        data: { label: 'JARVIS Orchestrator' }
    }
];

const initialEdges: Edge[] = [
    {
        id: 'e1-2',
        source: '1',
        target: '2',
        animated: true,
        style: { stroke: '#4F46E5', strokeWidth: 2, opacity: 0.4 }
    },
    {
        id: 'e1-3',
        source: '1',
        target: '3',
        animated: true,
        style: { stroke: '#10B981', strokeWidth: 2, opacity: 0.4 }
    },
    {
        id: 'e2-agent',
        source: '2',
        target: 'agent-master',
        style: { stroke: '#4F46E5', strokeWidth: 1, strokeDasharray: '4,4', opacity: 0.2 }
    },
    {
        id: 'e3-agent',
        source: '3',
        target: 'agent-master',
        style: { stroke: '#10B981', strokeWidth: 1, strokeDasharray: '4,4', opacity: 0.2 }
    }
];

export function SpatialCanvas() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

    return (
        <div className="h-full w-full">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                fitView
                className="bg-transparent"
                minZoom={0.2}
                maxZoom={2}
            >
                <Background color="#1E293B" gap={40} size={1} />
                <Controls className="!bg-black/60 !border-white/10 !fill-white" shadow-none />
            </ReactFlow>
        </div>
    );
}
