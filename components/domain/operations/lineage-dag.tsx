import React, { useState, useCallback } from 'react';
import ReactFlow, {
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    Node,
    Edge,
    MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Database, User, Calendar, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const initialNodes: Node[] = [
    { id: '1', position: { x: 250, y: 0 }, data: { label: 'Patient_EMR_Source', status: 'healthy' }, type: 'input' },
    { id: '2', position: { x: 250, y: 150 }, data: { label: 'Oncology_Gold_Standard', status: 'warning' } },
    { id: '3', position: { x: 100, y: 300 }, data: { label: 'Clinics_Master_Index', status: 'healthy' } },
    { id: '4', position: { x: 400, y: 300 }, data: { label: 'Claims_Aggregator', status: 'failed' } },
    { id: '5', position: { x: 250, y: 450 }, data: { label: 'Sales_Master_Ref', status: 'healthy' } },
];

const initialEdges: Edge[] = [
    { id: 'e1-2', source: '1', target: '2', animated: true },
    { id: 'e2-3', source: '2', target: '3' },
    { id: 'e2-4', source: '2', target: '4' },
    { id: 'e4-5', source: '4', target: '5' },
];

const nodeMetadata: Record<string, any> = {
    '1': { schema: 'clinical_core', owner: 'Dr. Sarah Chen', lastRun: '2 mins ago', trustScore: '98%', incidents: 0 },
    '2': { schema: 'oncology_v2', owner: 'Mike Ross', lastRun: '15 mins ago', trustScore: '94%', incidents: 1 },
    '3': { schema: 'master_data', owner: 'Harvey Specter', lastRun: '1 hour ago', trustScore: '92%', incidents: 0 },
    '4': { schema: 'financials', owner: 'Rachel Zane', lastRun: '4 hours ago', trustScore: '45%', incidents: 1 },
    '5': { schema: 'commercial', owner: 'Louis Litt', lastRun: '5 hours ago', trustScore: '90%', incidents: 0 },
};

export function LineageDAG({ mode = "MONITOR" }: { mode?: string }) {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const searchParams = useSearchParams();
    const focusId = searchParams.get('focus');

    // Effect to handle mode switching visuals
    useEffect(() => {
        let updatedNodes = initialNodes.map(node => {
            let style = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px', fontSize: '10px', fontWeight: 'bold' };

            if (mode === "MONITOR") {
                const status = node.data.status;
                if (status === 'failed') style.border = '2px solid #ef4444';
                if (status === 'warning') style.border = '2px solid #f59e0b';
                if (status === 'healthy') style.border = '2px solid #10b981';
            }

            if (mode === "RCA") {
                if (node.id === '4') style.background = '#fef2f2', style.border = '2px solid #ef4444';
                if (node.id === '1') style.border = '2px dashed #6366f1'; // Root cause candidate
            }

            if (mode === "PREDICTIVE") {
                if (node.id === '2') style.background = '#fffbeb', style.border = '2px solid #f59e0b'; // Simulated Change
                const downstream = ['3', '4', '5'];
                if (downstream.includes(node.id)) style.background = '#fef2f2', style.border = '2px solid #ef4444'; // Impact
            }

            if (mode === "VERIFY") {
                if (node.id === '5' || node.id === '4') style.border = '2px solid #10b981';
            }

            return { ...node, style };
        });

        const updatedEdges = initialEdges.map(edge => {
            let animated = edge.animated;
            let stroke = '#94a3b8';

            if (mode === "RCA" && (edge.id === 'e1-2' || edge.id === 'e2-4')) {
                stroke = '#ef4444';
                animated = true;
            }

            if (mode === "PREDICTIVE" && (edge.source === '2' || edge.source === '4')) {
                stroke = '#f59e0b';
                animated = true;
            }

            return { ...edge, animated, style: { stroke, strokeWidth: mode === "MONITOR" ? 1 : 2 } };
        });

        // Add special "Inferred Link" for VERIFY mode
        if (mode === "VERIFY") {
            updatedEdges.push({
                id: 'inferred-1',
                source: '4',
                target: '3',
                label: '92% Inferred',
                labelStyle: { fontSize: '8px', fontWeight: 'bold', fill: '#10b981' },
                style: { stroke: '#10b981', strokeDasharray: '5,5', strokeWidth: 2 } as any,
                animated: true
            });
        }

        setNodes(updatedNodes);
        setEdges(updatedEdges);
    }, [mode, setNodes, setEdges]);

    const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
        setSelectedNode(node);
    }, []);

    useEffect(() => {
        if (focusId) {
            const node = initialNodes.find(n => n.id === focusId);
            if (node) {
                onNodeClick({} as React.MouseEvent, node);
            }
        }
    }, [focusId, onNodeClick]);

    return (
        <div className="h-full w-full bg-slate-50/50 rounded-xl overflow-hidden relative">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeClick={onNodeClick}
                fitView
            >
                <Background color="#cbd5e1" gap={20} />
                <Controls />
            </ReactFlow>

            {/* Metadata Dialog */}
            <Dialog.Root open={!!selectedNode} onOpenChange={(open) => !open && setSelectedNode(null)}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 animate-in fade-in duration-200" />
                    <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-6 w-[400px] z-50 animate-in zoom-in-95 duration-200 border border-slate-200">
                        <div className="flex items-center justify-between mb-6">
                            <Dialog.Title className="text-xl font-heading font-bold text-slate-900 leading-none">
                                {selectedNode?.data.label}
                            </Dialog.Title>
                            <Dialog.Close aria-label="Close" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <X className="h-5 w-5 text-slate-500" />
                            </Dialog.Close>
                        </div>

                        {selectedNode && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <Database className="h-4 w-4 text-indigo-500 mt-0.5" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">Schema</p>
                                            <p className="text-xs font-bold text-slate-900 leading-none">{nodeMetadata[selectedNode.id]?.schema}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <User className="h-4 w-4 text-emerald-500 mt-0.5" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">Owner</p>
                                            <p className="text-xs font-bold text-slate-900 leading-none">{nodeMetadata[selectedNode.id]?.owner}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <Calendar className="h-4 w-4 text-amber-500 mt-0.5" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">Last Run</p>
                                            <p className="text-xs font-bold text-slate-900 leading-none">{nodeMetadata[selectedNode.id]?.lastRun}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <ShieldCheck className="h-4 w-4 text-rose-500 mt-0.5" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">Health Score</p>
                                            <p className="text-xs font-bold text-slate-900 leading-none">{nodeMetadata[selectedNode.id]?.trustScore}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                                    <h4 className="text-[10px] font-bold text-indigo-600 uppercase mb-2">Operational Insight</h4>
                                    <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                                        {mode === 'RCA' ? "Potential cause of Patient_EMR drift detected in upstream joins." :
                                            mode === 'PREDICTIVE' ? "Change impact detected in 12 downstream clinical reports." :
                                                "Data quality within normal tolerances. Refreshing in 12 seconds."}
                                    </p>
                                </div>

                                <div className="pt-2">
                                    <Link href={`/lineage/assets/${selectedNode.id}`}>
                                        <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 active:scale-95 text-xs">
                                            Open Full Asset Detail
                                        </button>
                                    </Link>
                                </div>
                            </div>
                        )}
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    );
}
