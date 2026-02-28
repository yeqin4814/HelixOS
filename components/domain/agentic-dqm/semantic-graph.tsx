"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Database, FileText, Shield, Layers, ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";

// Types
interface Node {
    id: string;
    type: 'ASSET' | 'CONCEPT' | 'POLICY' | 'TAG';
    label: string;
    x: number;
    y: number;
    description?: string;
}

interface Edge {
    source: string;
    target: string;
    type: 'LINEAGE' | 'SEMANTIC' | 'GOVERNANCE';
    label?: string;
}

// Mock Data representing a "Churn Analysis" Knowledge Graph
const INITIAL_NODES: Node[] = [
    // Business Concepts (High Level)
    { id: 'c1', type: 'CONCEPT', label: 'Customer Churn', x: 400, y: 100, description: "Metric: % of customers stopping service." },
    { id: 'c2', type: 'CONCEPT', label: 'Retention Strategy', x: 600, y: 100, description: "Strategic Initiative Q3." },

    // Logical/Business Data Entites
    { id: 'e1', type: 'TAG', label: 'Sales Domain', x: 200, y: 300, description: "Commercial Sales Data" },
    { id: 'e2', type: 'TAG', label: 'Customer 360', x: 600, y: 300, description: "Unified Customer View" },

    // Physical Assets
    { id: 'a1', type: 'ASSET', label: 'POS_TRANSACTIONS_RAW', x: 150, y: 500, description: "Raw Point of Sale logs." },
    { id: 'a2', type: 'ASSET', label: 'CUST_MASTER_GOLD', x: 400, y: 500, description: "Golden Record of Customers." },
    { id: 'a3', type: 'ASSET', label: 'CHURN_PREDICTION_MODEL', x: 650, y: 500, description: "Python ML Model v2.1" },

    // Policies
    { id: 'p1', type: 'POLICY', label: 'PII Protection Policy', x: 400, y: 650, description: "Must encrypt SSN/Email." },
];

const INITIAL_EDGES: Edge[] = [
    { source: 'c1', target: 'c2', type: 'SEMANTIC', label: 'Informs' },
    { source: 'a3', target: 'c1', type: 'SEMANTIC', label: 'Predicts' },
    { source: 'a2', target: 'e2', type: 'SEMANTIC', label: 'Implements' },
    { source: 'a1', target: 'e1', type: 'SEMANTIC', label: 'Belongs To' },
    { source: 'a1', target: 'a2', type: 'LINEAGE', label: 'Feeds' },
    { source: 'a2', target: 'a3', type: 'LINEAGE', label: 'Training Data' },
    { source: 'p1', target: 'a2', type: 'GOVERNANCE', label: 'Governs' },
];

export function SemanticGraph() {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        async function loadGraphData() {
            try {
                const [contextRes, modelsRes] = await Promise.all([
                    fetch('/api/agents/semantic/context'),
                    fetch('/api/agents/semantic/models')
                ]);

                const contextData = await contextRes.json();
                const modelsData = await modelsRes.json();

                const newNodes: Node[] = [];
                const newEdges: Edge[] = [];

                // 1. Map Context Nodes
                contextData.nodes.forEach((node: any, index: number) => {
                    newNodes.push({
                        id: node.id,
                        type: node.type === 'Collection' ? 'ASSET' : 'TAG',
                        label: node.name,
                        x: 100 + (index * 200) % 600,
                        y: node.type === 'Collection' ? 500 : 300,
                        description: node.description
                    });
                });

                // 2. Map Semantic Models
                modelsData.models.forEach((model: any, index: number) => {
                    const modelId = model.id;
                    newNodes.push({
                        id: modelId,
                        type: 'CONCEPT',
                        label: model.name,
                        x: 200 + (index * 250) % 500,
                        y: 100,
                        description: `Ontology: ${model.ontologyStandard} | Logic: ${model.definition}`
                    });

                    // Infer edges based on HDO_CURIE or tags (mocking logic)
                    if (model.hdo_curie) {
                        // Link models to relevant collections if we have a match (simplified)
                        const relatedCollection = contextData.nodes.find((n: any) => n.id.includes('oncology') && model.id.includes('oncology'));
                        if (relatedCollection) {
                            newEdges.push({
                                source: modelId,
                                target: relatedCollection.id,
                                type: 'SEMANTIC',
                                label: 'Refines'
                            });
                        }
                    }
                });

                setNodes(newNodes);
                setEdges(newEdges);
            } catch (error) {
                console.error("Failed to load graph data:", error);
            } finally {
                setLoading(false);
            }
        }

        loadGraphData();
    }, []);

    const onNodeDrag = (id: string, newX: number, newY: number) => {
        setNodes(prev => prev.map(n => n.id === id ? { ...n, x: newX, y: newY } : n));
    }

    const getNodeColor = (type: string) => {
        switch (type) {
            case 'CONCEPT': return 'bg-purple-100 border-purple-500 text-purple-900 dark:bg-purple-900/30 dark:border-purple-400 dark:text-purple-100';
            case 'ASSET': return 'bg-blue-100 border-blue-500 text-blue-900 dark:bg-blue-900/30 dark:border-blue-400 dark:text-blue-100';
            case 'POLICY': return 'bg-emerald-100 border-emerald-500 text-emerald-900 dark:bg-emerald-900/30 dark:border-emerald-400 dark:text-emerald-100';
            case 'TAG': return 'bg-amber-100 border-amber-500 text-amber-900 dark:bg-amber-900/30 dark:border-amber-400 dark:text-amber-100';
            default: return 'bg-slate-100 border-slate-500';
        }
    };

    const getNodeIcon = (type: string) => {
        switch (type) {
            case 'CONCEPT': return <BrainCircuitIcon className="w-5 h-5" />;
            case 'ASSET': return <Database className="w-5 h-5" />;
            case 'POLICY': return <Shield className="w-5 h-5" />;
            case 'TAG': return <Tag className="w-5 h-5" />;
            default: return <FileText className="w-5 h-5" />;
        }
    };

    if (loading) {
        return (
            <div className="w-full h-[700px] flex items-center justify-center bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-300 dark:border-slate-800">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Synchronizing Semantic Substrate...</p>
                </div>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="relative w-full h-[700px] bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-300 dark:border-slate-800 overflow-hidden shadow-inner">
            <div className="absolute top-4 left-4 z-10 bg-white/90 dark:bg-slate-900/90 p-3 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="text-sm font-semibold mb-2">EASL Graph Legend</h3>
                <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-purple-500"></span> Semantic Model</div>
                    <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-500"></span> Data Collection</div>
                    <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500"></span> Workspace/Team</div>
                    <div className="flex items-center gap-2"><div className="w-8 h-px bg-slate-400 border-t border-slate-400"></div> Semantic Link</div>
                </div>
            </div>

            {/* SVG Layer for Edges */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none text-slate-400">
                <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
                    </marker>
                </defs>
                {edges.map((edge, i) => {
                    const source = nodes.find(n => n.id === edge.source);
                    const target = nodes.find(n => n.id === edge.target);
                    if (!source || !target) return null;

                    return (
                        <g key={i}>
                            <line
                                x1={source.x + 80} y1={source.y + 25}
                                x2={target.x + 80} y2={target.y + 25}
                                stroke="currentColor"
                                strokeWidth={1}
                                strokeDasharray="5,5"
                                markerEnd="url(#arrowhead)"
                            />
                            {edge.label && (
                                <text
                                    x={(source.x + target.x) / 2 + 80}
                                    y={(source.y + target.y) / 2 + 25}
                                    fill="currentColor"
                                    fontSize="10"
                                    textAnchor="middle"
                                    dy="-5"
                                >
                                    {edge.label}
                                </text>
                            )}
                        </g>
                    );
                })}
            </svg>

            {/* Nodes Layer */}
            {nodes.map((node) => (
                <motion.div
                    key={node.id}
                    drag
                    dragMomentum={false}
                    onDragEnd={(e, info) => {
                        const rect = (e.target as Element).getBoundingClientRect();
                        const containerRect = containerRef.current?.getBoundingClientRect();
                        if (containerRect) {
                            onNodeDrag(node.id, rect.left - containerRect.left, rect.top - containerRect.top);
                        }
                    }}
                    initial={{ x: node.x, y: node.y }}
                    style={{ position: 'absolute', top: 0, left: 0, x: node.x, y: node.y }}
                    onClick={() => setSelectedNode(node)}
                    className={`
                        w-44 p-3 rounded-lg border shadow-md cursor-grab active:cursor-grabbing hover:shadow-lg transition-shadow
                        flex items-center gap-3 select-none
                        ${getNodeColor(node.type)}
                    `}
                >
                    <div className="p-1.5 bg-white/50 dark:bg-black/20 rounded-md">
                        {getNodeIcon(node.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold truncate">{node.label}</div>
                        <div className="text-[10px] opacity-80 truncate">{node.type}</div>
                    </div>
                </motion.div>
            ))}

            {/* Node Detail Panel (Slide over) */}
            {selectedNode && (
                <motion.div
                    initial={{ x: 300, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="absolute top-4 right-4 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl p-4 z-20"
                >
                    <div className="flex justify-between items-start mb-2">
                        <div className={`text-xs font-bold px-2 py-0.5 rounded ${getNodeColor(selectedNode.type)}`}>
                            {selectedNode.type}
                        </div>
                        <button onClick={() => setSelectedNode(null)} className="text-slate-400 hover:text-slate-600 p-1">×</button>
                    </div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-1 line-clamp-2">{selectedNode.label}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{selectedNode.description}</p>

                    <div className="space-y-3">
                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Semantic Connections</div>
                        <div className="space-y-2">
                            {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).map((e, i) => {
                                const otherId = e.source === selectedNode.id ? e.target : e.source;
                                const otherNode = nodes.find(n => n.id === otherId);
                                return (
                                    <div key={i} className="text-xs flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                                            <ArrowRight className="w-3 h-3" />
                                            <span>{e.label}</span>
                                        </div>
                                        <span className="font-medium text-slate-900 dark:text-slate-200 truncate ml-2 max-w-[120px]">{otherNode?.label}</span>
                                    </div>
                                )
                            })}
                            {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).length === 0 && (
                                <p className="text-[10px] text-slate-400 italic">No explicit semantic links detected.</p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <Button className="w-full text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white">
                            View Lineage Detail
                        </Button>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

// Icon helper
function BrainCircuitIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
            <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
            <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
            <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" />
            <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" />
            <path d="M3.477 10.896a4 4 0 0 1 .585-.396" />
            <path d="M19.938 10.5a4 4 0 0 1 .585.396" />
            <path d="M6 18a4 4 0 0 1-1.97-1.375" />
            <path d="M17.97 16.625A4 4 0 0 1 16 18" />
        </svg>
    )
}
