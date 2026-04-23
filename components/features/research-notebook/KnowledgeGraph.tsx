"use client"

import React, { useMemo, useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BrainCircuit, Info, Maximize2, X, Microscope, Database, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FindingCard, GraphEdge as GraphEdgeType } from '@/types/research'

interface GraphNode {
  id: string;
  label: string;
  type: 'finding' | 'entity' | 'hub';
  vault?: 'personal' | 'foundry';
  size: number;
  color: string;
  x: number;
  y: number;
  details?: string;
}

interface GraphEdge {
  source: string;
  target: string;
  strength: number;
  type?: string;
}

interface KnowledgeGraphProps {
  data: FindingCard[];
  edges?: GraphEdgeType[];
  title?: string;
  className?: string;
}

export function KnowledgeGraph({ data, edges: externalEdges = [], title = "Knowledge Cluster", className }: KnowledgeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 })
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null)

  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight || 600
      })
    }
    
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight || 600
        })
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [data])

  const graph = useMemo(() => {
    if (!data || data.length === 0) return { nodes: [], edges: [] };

    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];
    const entityMap = new Map<string, { count: number; sources: string[] }>();
    
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;
    const radius = Math.min(dimensions.width, dimensions.height) * 0.4;

    // 1. Create Finding Nodes
    data.forEach((item, i) => {
      const angle = (i / data.length) * 2 * Math.PI;
      const r = item.vault === 'foundry' ? radius : radius * 0.6;
      
      nodes.push({
        id: item.id,
        label: item.title,
        type: 'finding',
        vault: item.vault,
        size: 12,
        color: item.vault === 'foundry' ? '#f43f5e' : '#10b981', // Rose for Foundry, Emerald for Personal
        x: centerX + Math.cos(angle) * r,
        y: centerY + Math.sin(angle) * r,
        details: item.findings
      });

      // Track Entities
      item.entities?.forEach(entity => {
        const entry = entityMap.get(entity) || { count: 0, sources: [] };
        entry.count += 1;
        if (!entry.sources.includes(item.id)) entry.sources.push(item.id);
        entityMap.set(entity, entry);
      });
    });

    // 2. Create Entity Nodes (Clusters)
    const sortedEntities = Array.from(entityMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 15);

    sortedEntities.forEach(([entity, info], i) => {
      // Find average position of sources to place entity near them
      let avgX = 0;
      let avgY = 0;
      let validSources = 0;
      
      info.sources.forEach(srcId => {
        const srcNode = nodes.find(n => n.id === srcId);
        if (srcNode) {
          avgX += srcNode.x;
          avgY += srcNode.y;
          validSources++;
        }
      });

      const x = validSources > 0 ? avgX / validSources : centerX;
      const y = validSources > 0 ? avgY / validSources : centerY;

      nodes.push({
        id: `entity-${entity}`,
        label: entity,
        type: 'entity',
        size: 6 + Math.min(info.count * 2, 10),
        color: '#6366f1', // Indigo
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 40
      });

      // Connect Finding to Entity
      info.sources.forEach(srcId => {
        edges.push({ source: srcId, target: `entity-${entity}`, strength: 0.8 });
      });
    });

    // 3. Add External Semantic Edges
    externalEdges.forEach(edge => {
        const sourceExists = nodes.some(n => n.id === edge.source);
        const targetExists = nodes.some(n => n.id === edge.target);
        if (sourceExists && targetExists) {
            edges.push({ 
                source: edge.source, 
                target: edge.target, 
                strength: edge.weight || 0.5,
                type: edge.type 
            });
        }
    });

    return { nodes, edges };
  }, [data, externalEdges, dimensions]);

  const handleNodeClick = (node: GraphNode) => {
      setSelectedNode(node);
  }

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden w-full h-full bg-slate-950/20", className)}>
      <svg className="w-full h-full cursor-grab active:cursor-grabbing">
        {/* Gradients */}
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="white" stopOpacity="0.2" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Edges */}
        <g>
          {graph.edges.map((edge, i) => {
            const start = graph.nodes.find(n => n.id === edge.source);
            const end = graph.nodes.find(n => n.id === edge.target);
            if (!start || !end) return null;
            
            const isHighlighted = hoveredNode === edge.source || hoveredNode === edge.target;
            const isSemantic = edge.type === 'SEMANTIC_LATENT';
            
            return (
              <motion.line 
                key={`${edge.source}-${edge.target}-${i}`}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: isHighlighted ? 0.6 : 0.15 }}
                x1={start.x} y1={start.y}
                x2={end.x} y2={end.y}
                stroke={isHighlighted ? (isSemantic ? '#a855f7' : '#0ea5e9') : '#94a3b8'}
                strokeWidth={isHighlighted ? 2 : 1}
                strokeDasharray={isSemantic ? "4 2" : "0"}
                className="transition-all duration-500"
              />
            )
          })}
        </g>

        {/* Nodes */}
        {graph.nodes.map((node) => {
          const isHighlighted = hoveredNode === node.id || graph.edges.some(e => 
            (e.source === node.id && e.target === hoveredNode) || 
            (e.target === node.id && e.source === hoveredNode)
          );

          return (
            <motion.g 
              key={node.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => handleNodeClick(node)}
              className="cursor-pointer"
            >
              {/* Glow for highlighted */}
              {isHighlighted && (
                <circle 
                  cx={node.x} cy={node.y}
                  r={node.size * 2}
                  fill="url(#glow)"
                  className="animate-pulse"
                />
              )}
              
              <circle 
                cx={node.x} cy={node.y}
                r={node.size}
                fill={node.color}
                className={cn(
                  "transition-all duration-300",
                  isHighlighted ? "filter drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]" : "opacity-70"
                )}
              />
              
              {/* Node Icons/Labels */}
              {node.type === 'finding' && (
                  <text 
                    x={node.x} y={node.y + 4}
                    textAnchor="middle"
                    className="fill-white text-[8px] font-bold pointer-events-none"
                  >
                    {node.vault === 'foundry' ? 'F' : 'P'}
                  </text>
              )}

              {(node.size > 15 || hoveredNode === node.id) && (
                  <text 
                    x={node.x} y={node.y + node.size + 12}
                    textAnchor="middle"
                    className={cn(
                      "text-[9px] font-black uppercase tracking-widest transition-all drop-shadow-md",
                      hoveredNode === node.id ? "fill-white" : "fill-muted-foreground/60"
                    )}
                  >
                    {node.label.length > 20 ? node.label.substring(0, 20) + '...' : node.label}
                  </text>
              )}
            </motion.g>
          )
        })}
      </svg>
      
      {/* Legend & Details Overlay */}
      <AnimatePresence>
          {selectedNode ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute top-4 right-4 w-72 bg-slate-900/90 border border-border/60 rounded-3xl p-6 backdrop-blur-xl shadow-2xl z-20"
              >
                  <div className="flex justify-between items-start mb-4">
                      <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center border",
                          selectedNode.type === 'finding' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-indigo-500/10 border-indigo-500/20 text-indigo-500"
                      )}>
                          {selectedNode.type === 'finding' ? <Microscope className="w-5 h-5" /> : <Database className="w-5 h-5" />}
                      </div>
                      <button onClick={() => setSelectedNode(null)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                          <X className="w-4 h-4 text-muted-foreground" />
                      </button>
                  </div>
                  <h4 className="text-sm font-black text-white font-fira leading-tight mb-2 uppercase tracking-wide">
                      {selectedNode.label}
                  </h4>
                  <div className="flex items-center gap-2 mb-4">
                      <span className={cn(
                          "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border",
                          selectedNode.vault === 'foundry' ? "bg-rose-500/10 text-rose-500 border-rose-500/20" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                      )}>
                          {selectedNode.vault || selectedNode.type}
                      </span>
                  </div>
                  {selectedNode.details && (
                      <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-6 bg-white/5 p-3 rounded-xl border border-white/5">
                          {selectedNode.details}
                      </p>
                  )}
              </motion.div>
          ) : (
            <div className="absolute top-4 left-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/60 border border-border/40 rounded-full shadow-premium backdrop-blur-md">
                    <BrainCircuit className="w-3.5 h-3.5 text-primary" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-foreground/80">Cross-Vault Evidence Map</span>
                </div>
                <div className="flex gap-4 px-4 py-2 bg-slate-900/40 rounded-2xl border border-border/20 backdrop-blur-sm mt-2">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[8px] font-black text-muted-foreground uppercase">Personal</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" />
                        <span className="text-[8px] font-black text-muted-foreground uppercase">Foundry</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                        <span className="text-[8px] font-black text-muted-foreground uppercase">Entity</span>
                    </div>
                </div>
            </div>
          )}
      </AnimatePresence>
    </div>
  )
}

