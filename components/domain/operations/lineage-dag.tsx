import React, { useState, useCallback, useMemo } from 'react';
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
import { X, Database, User, Calendar, ShieldCheck, Info } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { cn } from "@/lib/utils";

interface GraphData {
    nodes: Node[]
    edges: Edge[]
    metadata: Record<string, any>
}

const GLOBAL_GRAPH: GraphData = {
    nodes: [
        { id: '1', position: { x: 250, y: 0 }, data: { label: 'Patient_EMR_Source', status: 'healthy' }, type: 'input' },
        { id: '2', position: { x: 250, y: 150 }, data: { label: 'Oncology_Gold_Standard', status: 'warning' } },
        { id: '3', position: { x: 100, y: 300 }, data: { label: 'Clinics_Master_Index', status: 'healthy' } },
        { id: '4', position: { x: 400, y: 300 }, data: { label: 'Claims_Aggregator', status: 'failed' } },
        { id: '5', position: { x: 250, y: 450 }, data: { label: 'Sales_Master_Ref', status: 'healthy' } },
    ],
    edges: [
        { id: 'e1-2', source: '1', target: '2', animated: true },
        { id: 'e2-3', source: '2', target: '3' },
        { id: 'e2-4', source: '2', target: '4' },
        { id: 'e4-5', source: '4', target: '5' },
    ],
    metadata: {
        '1': { schema: 'clinical_core', owner: 'Dr. Sarah Chen', lastRun: '2 mins ago', trustScore: '98%', incidents: 0 },
        '2': { schema: 'oncology_v2', owner: 'Mike Ross', lastRun: '15 mins ago', trustScore: '94%', incidents: 1 },
        '3': { schema: 'master_data', owner: 'Harvey Specter', lastRun: '1 hour ago', trustScore: '92%', incidents: 0 },
        '4': { schema: 'financials', owner: 'Rachel Zane', lastRun: '4 hours ago', trustScore: '45%', incidents: 1 },
        '5': { schema: 'commercial', owner: 'Louis Litt', lastRun: '5 hours ago', trustScore: '90%', incidents: 0 },
    }
}

const SAP_COMMERCIAL_GRAPH: GraphData = {
    nodes: [
        { id: 's1', position: { x: 250, y: 0 }, data: { label: 'SAP_Commercial_Raw', status: 'healthy' }, type: 'input' },
        { id: 't1', position: { x: 250, y: 150 }, data: { label: 'Commercial_Cleaner', status: 'healthy' } },
        { id: 't2', position: { x: 250, y: 300 }, data: { label: 'Global_Sales_Cube', status: 'healthy' } },
        { id: 's9', position: { x: 250, y: 450 }, data: { label: 'Commercial_Optim_v1', status: 'healthy' }, type: 'output' },
    ],
    edges: [
        { id: 'es1-t1', source: 's1', target: 't1', animated: true },
        { id: 'et1-t2', source: 't1', target: 't2' },
        { id: 'et2-s9', source: 't2', target: 's9' },
    ],
    metadata: {
        's1': { schema: 'sap_raw', owner: 'Finance IT', lastRun: '10 mins ago', trustScore: '99%', incidents: 0 },
        't1': { schema: 'clean_v1', owner: 'Data Eng', lastRun: '8 mins ago', trustScore: '100%', incidents: 0 },
        't2': { schema: 'agg_cube', owner: 'Sales Ops', lastRun: '5 mins ago', trustScore: '98%', incidents: 0 },
        's9': { schema: 'prod_v1', owner: 'Operations', lastRun: '2 mins ago', trustScore: '99%', incidents: 0 },
    }
}

const PATIENT_EVENTS_GRAPH: GraphData = {
    nodes: [
        { id: 's2', position: { x: 250, y: 0 }, data: { label: 'Patient_App_Events', status: 'error' }, type: 'input' },
        { id: 't3', position: { x: 250, y: 150 }, data: { label: 'Event_Normalizer', status: 'error' } },
        { id: 't4', position: { x: 250, y: 300 }, data: { label: 'Patient_Behavior_Model', status: 'warning' } },
        { id: 's10', position: { x: 250, y: 450 }, data: { label: 'Outcomes_Explorer', status: 'warning' }, type: 'output' },
    ],
    edges: [
        { id: 'es2-t3', source: 's2', target: 't3', animated: true, style: { stroke: '#ef4444' } },
        { id: 'et3-t4', source: 't3', target: 't4', style: { stroke: '#ef4444' } },
        { id: 'et4-s10', source: 't4', target: 's10' },
    ],
    metadata: {
        's2': { schema: 'json_raw', owner: 'Mobile Team', lastRun: '1 min ago', trustScore: '12%', incidents: 5 },
        't3': { schema: 'clean_v2', owner: 'Data Eng', lastRun: 'Failed', trustScore: '0%', incidents: 1 },
        't4': { schema: 'ml_model', owner: 'Data Science', lastRun: 'Stale', trustScore: '45%', incidents: 0 },
        's10': { schema: 'ui_store', owner: 'Product', lastRun: '1 hour ago', trustScore: '60%', incidents: 0 },
    }
}

const MOCK_REGISTRY: Record<string, GraphData> = {
    'global': GLOBAL_GRAPH,
    's1': SAP_COMMERCIAL_GRAPH,
    's2': PATIENT_EVENTS_GRAPH,
    's9': SAP_COMMERCIAL_GRAPH, // Same lineage path for the product
    's10': PATIENT_EVENTS_GRAPH,
}

export function LineageDAG({ mode = "MONITOR", focusedAssetId }: { mode?: string; focusedAssetId?: string | null }) {
    const activeGraph = useMemo(() =>
        MOCK_REGISTRY[focusedAssetId || 'global'] || GLOBAL_GRAPH
        , [focusedAssetId]);

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const searchParams = useSearchParams();
    const focusId = focusedAssetId || searchParams.get('focus');

    const [isChanging, setIsChanging] = useState(false);

    // Track graph changes for transition effect
    useEffect(() => {
        setIsChanging(true);
        const timer = setTimeout(() => setIsChanging(false), 300);
        return () => clearTimeout(timer);
    }, [activeGraph]);

    // Unified effect to handle graph data building, mode switching, and focusing visuals
    useEffect(() => {
        // Build nodes from active graph + mode logic
        const updatedNodes = activeGraph.nodes.map(node => {
            const style: any = {
                background: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '10px',
                fontSize: '10px',
                fontWeight: 'bold',
                transition: 'border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease'
            };

            if (focusId === node.id) {
                style.border = '2px solid #6366f1';
                style.background = '#f5f3ff';
            }

            if (mode === "MONITOR") {
                const status = node.data.status;
                if (status === 'failed' || status === 'error') style.border = '2px solid #ef4444';
                if (status === 'warning') style.border = '2px solid #f59e0b';
                if (status === 'healthy') style.border = '2px solid #10b981';
            }

            if (mode === "RCA") {
                if (node.id === '4' || node.id === 's2' || node.id === 't3') {
                    style.background = '#fef2f2';
                    style.border = '2px solid #ef4444';
                }
                if (node.id === '1' || node.id === 's1') style.border = '2px dashed #6366f1';
            }

            if (mode === "PREDICTIVE") {
                if (node.id === '2' || node.id === 't2') {
                    style.background = '#fffbeb';
                    style.border = '2px solid #f59e0b';
                }
                const downstream = ['3', '4', '5', 's9'];
                if (downstream.includes(node.id)) {
                    style.background = '#fef2f2';
                    style.border = '2px solid #ef4444';
                }
            }

            if (mode === "VERIFY") {
                if (node.id === '5' || node.id === '4' || node.id === 's9') style.border = '2px solid #10b981';
            }

            return { ...node, style };
        });

        // Build edges
        const updatedEdges = activeGraph.edges.map(edge => {
            let animated = edge.animated;
            let stroke = (edge.style as any)?.stroke || '#94a3b8';

            if (mode === "RCA" && (edge.id === 'e1-2' || edge.id === 'e2-4' || edge.id === 'es2-t3')) {
                stroke = '#ef4444';
                animated = true;
            }

            if (mode === "PREDICTIVE" && (edge.source === '2' || edge.source === '4' || edge.source === 't2')) {
                stroke = '#f59e0b';
                animated = true;
            }

            return { ...edge, animated, style: { stroke, strokeWidth: mode === "MONITOR" ? 1 : 2 } };
        });

        // Verification mode inferred link
        if (mode === "VERIFY" && !focusedAssetId) {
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
    }, [mode, focusId, activeGraph, focusedAssetId, setNodes, setEdges]);

    const onNodeDoubleClick = useCallback((event: React.MouseEvent, node: Node) => {
        setSelectedNode(node);
    }, []);

    return (
        <div className="h-full w-full bg-slate-50/50 rounded-xl overflow-hidden relative">
            {/* Active Graph Indicator */}
            <div className="absolute top-4 left-4 z-40 flex flex-col gap-2">
                <div
                    data-testid="graph-indicator"
                    className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl border border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-widest shadow-sm flex items-center gap-2.5"
                >
                    <div className={cn("h-2 w-2 rounded-full transition-colors duration-500 shadow-sm", focusedAssetId ? "bg-indigo-500 animate-pulse" : "bg-emerald-500")} />
                    Graph: <span className="text-slate-900">{focusedAssetId || 'global'}</span>
                </div>

                <div className="bg-slate-900/5 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-slate-900/5 flex items-center gap-2 w-fit animate-in fade-in slide-in-from-left-2 duration-700 delay-300">
                    <Info className="h-3 w-3 text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-500 italic lowercase tracking-tight">Double-click nodes for metadata details</span>
                </div>
            </div>

            <div className={cn("h-full w-full transition-all duration-300", isChanging ? "opacity-40 blur-sm scale-[0.98]" : "opacity-100 blur-0 scale-100")}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onNodeDoubleClick={onNodeDoubleClick}
                    fitView
                >
                    <Background color="#cbd5e1" gap={20} />
                    <Controls />
                </ReactFlow>
            </div>

            {/* Metadata Dialog */}
            <Dialog.Root open={!!selectedNode} onOpenChange={(open) => !open && setSelectedNode(null)}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[10000] animate-in fade-in duration-200" />
                    <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-6 w-[400px] z-[10000] animate-in zoom-in-95 duration-200 border border-slate-200">
                        <Dialog.Description className="sr-only">
                            Detailed metadata and status information for the selected data asset.
                        </Dialog.Description>
                        <div className="flex items-center justify-between mb-6">
                            <Dialog.Title className="text-xl font-heading font-bold text-slate-900 leading-none">
                                {selectedNode?.data.label}
                            </Dialog.Title>
                            <Dialog.Close
                                type="button"
                                aria-label="Close"
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 outline-none"
                            >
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
                                            <p className="text-xs font-bold text-slate-900 leading-none">{activeGraph.metadata[selectedNode.id]?.schema}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <User className="h-4 w-4 text-emerald-500 mt-0.5" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">Owner</p>
                                            <p className="text-xs font-bold text-slate-900 leading-none">{activeGraph.metadata[selectedNode.id]?.owner}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <Calendar className="h-4 w-4 text-amber-500 mt-0.5" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">Last Run</p>
                                            <p className="text-xs font-bold text-slate-900 leading-none tabular-nums">{activeGraph.metadata[selectedNode.id]?.lastRun}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <ShieldCheck className="h-4 w-4 text-rose-500 mt-0.5" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">Health Score</p>
                                            <p className="text-xs font-black text-slate-900 leading-none tabular-nums">{activeGraph.metadata[selectedNode.id]?.trustScore}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                                    <h4 className="text-[10px] font-bold text-indigo-600 uppercase mb-2">Operational Insight</h4>
                                    <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                                        {mode === 'RCA' ? "Potential cause detection active in upstream joins." :
                                            mode === 'PREDICTIVE' ? "Change impact detected in downstream clinical reports." :
                                                "Data quality within normal tolerances. Verified by Agent fleet."}
                                    </p>
                                </div>

                                <div className="pt-2">
                                    <Link href={`/lineage/assets/${selectedNode.id}`}>
                                        <button
                                            type="button"
                                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 active:scale-95 text-xs focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500 outline-none"
                                        >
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

