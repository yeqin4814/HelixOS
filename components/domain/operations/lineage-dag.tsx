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

const initialNodes: Node[] = [
    { id: '1', position: { x: 250, y: 0 }, data: { label: 'Patient_EMR_Source' }, type: 'input' },
    { id: '2', position: { x: 250, y: 150 }, data: { label: 'Oncology_Gold_Standard' } },
    { id: '3', position: { x: 100, y: 300 }, data: { label: 'Clinics_Master_Index' } },
    { id: '4', position: { x: 400, y: 300 }, data: { label: 'Claims_Aggregator' } },
];

const initialEdges: Edge[] = [
    { id: 'e1-2', source: '1', target: '2', animated: true },
    { id: 'e2-3', source: '2', target: '3' },
    { id: 'e2-4', source: '2', target: '4' },
];

const nodeMetadata: Record<string, any> = {
    '1': { schema: 'clinical_core', owner: 'Dr. Sarah Chen', lastRun: '2 mins ago', trustScore: '98%' },
    '2': { schema: 'oncology_v2', owner: 'Mike Ross', lastRun: '15 mins ago', trustScore: '94%' },
    '3': { schema: 'master_data', owner: 'Harvey Specter', lastRun: '1 hour ago', trustScore: '92%' },
    '4': { schema: 'financials', owner: 'Rachel Zane', lastRun: '4 hours ago', trustScore: '89%' },
};

export function LineageDAG() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);

    const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
        setSelectedNode(node);

        // Reset highlights
        const resetNodes = initialNodes.map((n) => ({
            ...n,
            style: { ...n.style, background: '#fff', border: '1px solid #ddd' },
        }));

        const resetEdges = initialEdges.map((e) => ({
            ...e,
            style: { stroke: '#ddd' },
            animated: false,
        }));

        // Identify downstream
        const downstreamNodeIds = new Set<string>();
        const getDownstream = (nodeId: string) => {
            initialEdges.forEach((edge) => {
                if (edge.source === nodeId) {
                    downstreamNodeIds.add(edge.target);
                    getDownstream(edge.target);
                }
            });
        };
        getDownstream(node.id);

        // Apply highlights
        const highlightedNodes = resetNodes.map((n) => {
            if (n.id === node.id) {
                return { ...n, style: { background: '#ebf5ff', border: '2px solid #3b82f6' } };
            }
            if (downstreamNodeIds.has(n.id)) {
                return { ...n, style: { background: '#fff1f2', border: '2px solid #f43f5e' } };
            }
            return n;
        });

        const highlightedEdges = resetEdges.map((e) => {
            if (e.source === node.id || (downstreamNodeIds.has(e.source) && downstreamNodeIds.has(e.target))) {
                return { ...e, style: { stroke: '#f43f5e', strokeWidth: 2 }, animated: true };
            }
            return e;
        });

        setNodes(highlightedNodes);
        setEdges(highlightedEdges);
    }, [setNodes, setEdges]);

    return (
        <div className="h-full w-full bg-slate-50 rounded-xl border border-slate-200 shadow-inner overflow-hidden relative">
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
                            <Dialog.Title className="text-xl font-heading font-bold text-slate-900">
                                Asset Metadata
                            </Dialog.Title>
                            <Dialog.Close className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <X className="h-5 w-5 text-slate-500" />
                            </Dialog.Close>
                        </div>

                        {selectedNode && (
                            <div className="space-y-4">
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Asset Name</h3>
                                    <p className="text-lg font-bold text-slate-900">{selectedNode.data.label}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                            <Database className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Schema</p>
                                            <p className="text-sm font-bold text-indigo-950">{nodeMetadata[selectedNode.id].schema}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                                            <User className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Owner</p>
                                            <p className="text-sm font-bold text-emerald-950">{nodeMetadata[selectedNode.id].owner}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                                            <Calendar className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Last Run</p>
                                            <p className="text-sm font-bold text-amber-950">{nodeMetadata[selectedNode.id].lastRun}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
                                            <ShieldCheck className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Trust Score</p>
                                            <p className="text-sm font-bold text-rose-950">{nodeMetadata[selectedNode.id].trustScore}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 active:scale-95">
                                        Investigate Root Cause
                                    </button>
                                </div>
                            </div>
                        )}
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    );
}
