"use client";

import React, { useRef, useState, useMemo, useEffect } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { GraphData, GraphNode, GraphEdge } from '@/types/research';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { Separator } from '@/components/atomic/separator';

interface ResearchGraphSurfaceProps {
  data: GraphData;
  onNodeClick?: (nodeId: string, type: 'SECTION' | 'FINDING') => void;
}

export default function ResearchGraphSurface({ data, onNodeClick }: ResearchGraphSurfaceProps) {
  const fgRef = useRef<any>(null);
  const [focusNode, setFocusNode] = useState<string | null>(null);
  const { theme } = useTheme();

  // Filter data for focus mode
  const displayData = useMemo(() => {
    if (!focusNode) return data;

    const connectedNodes = new Set<string>([focusNode]);
    const connectedLinks = data.links.filter(link => {
      const s = typeof link.source === 'string' ? link.source : (link.source as any).id;
      const t = typeof link.target === 'string' ? link.target : (link.target as any).id;
      
      if (s === focusNode || t === focusNode) {
        connectedNodes.add(s);
        connectedNodes.add(t);
        return true;
      }
      return false;
    });

    return {
      nodes: data.nodes.filter(n => connectedNodes.has(n.id)),
      links: connectedLinks
    };
  }, [data, focusNode]);

  const handleNodeClick = (node: any) => {
    if (focusNode === node.id) {
        setFocusNode(null);
    } else {
        setFocusNode(node.id);
        if (onNodeClick) onNodeClick(node.id, node.type);
    }
  };

  useEffect(() => {
      // Zoom to fit on load
      if (fgRef.current) {
          fgRef.current.zoomToFit(400);
      }
  }, [data.nodes.length]);

  const isDark = theme === 'dark';

  return (
    <div className="relative w-full h-full min-h-[600px] border border-border/10 rounded-[2.5rem] overflow-hidden bg-[#0A0A0A] shadow-2xl group">
      {/* Decorative Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-primary/5 pointer-events-none opacity-50" />
      
      {/* Graph UI Controls */}
      <div className="absolute top-8 left-8 z-10 flex flex-col gap-3">
        <div className="flex items-center gap-3 bg-background/40 backdrop-blur-3xl border border-border/20 p-2 rounded-2xl shadow-premium">
           <div className={`w-2 h-2 rounded-full ${focusNode ? 'bg-primary animate-pulse' : 'bg-emerald-500'}`} />
           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/80 font-fira">
             {focusNode ? 'Neural Focus Active' : 'Global Knowledge Map'}
           </span>
        </div>
        
        {focusNode && (
          <motion.button 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => setFocusNode(null)}
            className="flex items-center gap-2 text-[9px] bg-primary/10 border border-primary/20 text-primary px-4 py-2 rounded-xl uppercase tracking-widest font-black font-fira hover:bg-primary transition-all shadow-lg"
          >
            Reset Perspective
          </motion.button>
        )}
      </div>

      {/* Legend Cluster */}
      <div className="absolute top-8 right-8 z-10 flex flex-col gap-2 p-4 rounded-2xl bg-background/20 backdrop-blur-md border border-border/10">
         <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-foreground/60 font-fira">Wiki Concepts</span>
         </div>
         <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-indigo-500/50 border border-indigo-500/50" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-foreground/60 font-fira">Grounded Evidence</span>
         </div>
         <Separator className="bg-border/10 my-1" />
         <div className="flex items-center gap-3">
            <div className="w-4 h-0.5 border-t border-border/40" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-foreground/40 font-fira">Direct Evidence</span>
         </div>
         <div className="flex items-center gap-3">
            <div className="w-4 h-0.5 border-t border-dashed border-primary/40" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-foreground/40 font-fira">Latent Semantic Link</span>
         </div>
      </div>

      <ForceGraph2D
        ref={fgRef}
        graphData={displayData}
        nodeLabel="label"
        nodeRelSize={7}
        nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
            const isSection = node.type === 'SECTION';
            const isFocus = node.id === focusNode;
            const label = node.label || 'Unknown';
            const size = node.id === focusNode ? 8 : 6;
            
            // Draw Glow
            if (isSection || isFocus) {
                const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, size * 2.5);
                gradient.addColorStop(0, isSection ? 'rgba(235, 92, 60, 0.4)' : 'rgba(99, 102, 241, 0.4)');
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(node.x, node.y, size * 2.5, 0, 2 * Math.PI);
                ctx.fill();
            }

            // Draw Core
            ctx.fillStyle = isFocus 
                ? '#fff' 
                : isSection 
                    ? '#EB5C3C' 
                    : 'rgba(99, 102, 241, 0.6)';
            
            ctx.beginPath();
            ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
            ctx.fill();

            // Draw Border
            ctx.strokeStyle = isFocus ? '#primary' : 'rgba(255,255,255,0.1)';
            ctx.lineWidth = 1 / globalScale;
            ctx.stroke();

            // Text Label (Dynamic Scale)
            if (globalScale > 1.2 || isFocus) {
                const fontSize = Math.max(10 / globalScale, 2);
                ctx.font = `${isFocus ? 'bold ' : ''}${fontSize}px Fira Code, monospace`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = isFocus ? '#fff' : 'rgba(255, 255, 255, 0.5)';
                ctx.fillText(label.toUpperCase(), node.x, node.y + size + fontSize + 2);
            }
        }}
        linkColor={(link: any) => {
            if (link.type === 'SEMANTIC_LATENT') return 'rgba(235, 92, 60, 0.3)';
            return 'rgba(255, 255, 255, 0.1)';
        }}
        linkWidth={1}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={(d: any) => d.weight * 0.01}
        linkDirectionalParticleWidth={2}
        linkCanvasObjectMode={() => 'after'}
        linkCanvasObject={(link: any, ctx: CanvasRenderingContext2D) => {
            if (link.type === 'SEMANTIC_LATENT') {
                ctx.setLineDash([5, 5]);
            } else {
                ctx.setLineDash([]);
            }
        }}
        onNodeClick={handleNodeClick}
        backgroundColor="#0A0A0A"
        cooldownTicks={100}
        d3VelocityDecay={0.3}
      />
    </div>
  );
}
