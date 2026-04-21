"use client"

import React, { useMemo, useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BrainCircuit, Info, Maximize2, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface GraphNode {
  id: string;
  label: string;
  type: 'finding' | 'entity' | 'hub';
  size: number;
  color: string;
  x: number;
  y: number;
}

interface GraphEdge {
  source: string;
  target: string;
  strength: number;
}

interface KnowledgeGraphProps {
  data: {
    id: string;
    title: string;
    entities: string[];
  }[];
  title?: string;
  className?: string;
}

export function KnowledgeGraph({ data, title = "Knowledge Cluster", className }: KnowledgeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 500, height: 500 })
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight || 500
      })
    }
  }, [data])

  const graph = useMemo(() => {
    if (!data || data.length === 0) return { nodes: [], edges: [] };

    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];
    const entityMap = new Map<string, { count: number; sources: string[] }>();
    
    // Scale factors
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;
    const radius = Math.min(dimensions.width, dimensions.height) * 0.35;

    // 1. Extract Entities & Track Co-occurrence
    data.forEach(item => {
      item.entities?.forEach(entity => {
        const entry = entityMap.get(entity) || { count: 0, sources: [] };
        entry.count += 1;
        if (!entry.sources.includes(item.id)) entry.sources.push(item.id);
        entityMap.set(entity, entry);
      });
    });

    // 2. Create Entity Nodes (Sorted by frequency)
    const sortedEntities = Array.from(entityMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 12);

    sortedEntities.forEach(([entity, data], i) => {
      const angle = (i / sortedEntities.length) * 2 * Math.PI;
      nodes.push({
        id: entity,
        label: entity,
        type: 'entity',
        size: 8 + data.count * 3,
        color: i % 4 === 0 ? '#fb7185' : i % 4 === 1 ? '#34d399' : i % 4 === 2 ? '#fbbf24' : '#38bdf8',
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius
      });
    });

    // 3. Create Hub Node (Central)
    nodes.push({
      id: 'hub',
      label: title,
      type: 'hub',
      size: 35,
      color: '#0460A9', // Helix Blue
      x: centerX,
      y: centerY
    });

    // 4. Create Edges
    sortedEntities.forEach(([entity]) => {
      edges.push({ source: 'hub', target: entity, strength: 1 });
      
      // Secondary links
      sortedEntities.forEach(([otherEntity]) => {
        if (entity === otherEntity) return;
        const shared = entityMap.get(entity)!.sources.filter(s => 
          entityMap.get(otherEntity)!.sources.includes(s)
        );
        if (shared.length > 0) {
          edges.push({ source: entity, target: otherEntity, strength: 0.4 });
        }
      });
    });

    return { nodes, edges };
  }, [data, dimensions, title]);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden", className)}>
      <svg className="w-full h-full cursor-crosshair">
        {/* Edges */}
        <g opacity="0.15">
          {graph.edges.map((edge, i) => {
            const start = graph.nodes.find(n => n.id === edge.source);
            const end = graph.nodes.find(n => n.id === edge.target);
            if (!start || !end) return null;
            
            const isHighlighted = hoveredNode === edge.source || hoveredNode === edge.target;
            
            return (
              <line 
                key={i}
                x1={start.x} y1={start.y}
                x2={end.x} y2={end.y}
                stroke={isHighlighted ? '#0460A9' : '#e2e8f0'}
                strokeWidth={isHighlighted ? 2 : 1}
                strokeDasharray={edge.strength < 1 ? "4 2" : "0"}
                className="transition-all duration-300 opacity-20"
              />
            )
          })}
        </g>

        {/* Nodes */}
        {graph.nodes.map((node) => (
          <motion.g 
            key={node.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            onMouseEnter={() => setHoveredNode(node.id)}
            onMouseLeave={() => setHoveredNode(null)}
            className="cursor-pointer"
          >
            <circle 
              cx={node.x} cy={node.y}
              r={node.size}
              fill={node.color}
              className={cn(
                "transition-all duration-300",
                hoveredNode === node.id ? "filter drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : "opacity-80"
              )}
            />
            {node.size > 12 && (
                <text 
                  x={node.x} y={node.y + node.size + 15}
                  textAnchor="middle"
                  className={cn(
                    "text-[8px] font-black uppercase tracking-widest transition-all",
                    hoveredNode === node.id ? "fill-primary" : "fill-muted-foreground"
                  )}
                >
                  {node.label}
                </text>
            )}
          </motion.g>
        ))}
      </svg>
      
      {/* Legend */}
      <div className="absolute top-4 left-4 flex flex-col gap-2">
           <div className="flex items-center gap-2 px-3 py-1.5 bg-card/80 border border-border rounded-full shadow-premium backdrop-blur-sm">
                <BrainCircuit className="w-3 h-3 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/80">Semantic Linkages</span>
           </div>
      </div>
    </div>
  )
}
