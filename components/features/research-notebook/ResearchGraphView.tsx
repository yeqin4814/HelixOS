"use client"

import React, { useCallback, useMemo } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  MarkerType,
  ConnectionLineType,
  Panel,
  Handle,
  Position,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { motion } from 'framer-motion'
import { useResearchGraph } from '@/context/research-graph-context'
import { SemanticRole } from '@/types/research-kg'
import { Beaker, BrainCircuit, AlertCircle, TrendingUp, FlaskConical, MessageSquareOff, ArrowRight, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'

// ── Custom Node Component ──
const FindingNode = ({ data, selected }: { data: any, selected: boolean }) => {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "px-4 py-3 rounded-2xl border-2 bg-card shadow-premium w-64 transition-all duration-300",
        selected ? "border-primary ring-2 ring-primary/20 scale-105" : "border-border hover:border-primary/40"
      )}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
          <FlaskConical className="w-3.5 h-3.5 text-primary" />
        </div>
        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 truncate">
          {data.source || 'Finding'} • {data.year || '2024'}
        </span>
      </div>
      <h4 className="text-[11px] font-black leading-tight mb-2 line-clamp-2">
        {data.label}
      </h4>
      <div className="flex flex-wrap gap-1">
        {data.entities?.slice(0, 2).map((e: string) => (
          <span key={e} className="text-[7px] font-black uppercase px-2 py-0.5 rounded-md bg-muted text-muted-foreground/50 border border-border/50">
            {e}
          </span>
        ))}
      </div>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </motion.div>
  )
}

const nodeTypes = {
  finding: FindingNode,
}

// ── Role Configs ──
const ROLE_STYLES: Record<SemanticRole, { color: string, icon: any, label: string, dash?: boolean }> = {
  baseline: { color: '#94a3b8', icon: FlaskConical, label: 'Baseline' },
  extension: { color: '#34d399', icon: TrendingUp, label: 'Extension' },
  critique: { color: '#fbbf24', icon: BrainCircuit, label: 'Critique' },
  contrast: { color: '#8b5cf6', icon: MessageSquareOff, label: 'Contrast' },
  support: { color: '#10b981', icon: Beaker, label: 'Support' },
  prerequisite: { color: '#f59e0b', icon: ArrowRight, label: 'Prerequisite' },
  implementation: { color: '#3b82f6', icon: Layers, label: 'Implementation' },
  contradiction: { color: '#f43f5e', icon: AlertCircle, label: 'Contradiction', dash: true },
}

export function ResearchGraphView() {
  const { nodes: graphNodes, edges: graphEdges } = useResearchGraph()

  // Transform internal state into ReactFlow format
  const { nodes, edges } = useMemo(() => {
    const rfNodes: Node[] = graphNodes.map((node, idx: number) => ({
      id: node.id,
      type: 'finding',
      data: { 
        label: node.title,
        source: node.source,
        year: node.year,
        entities: node.entities
      },
      // Simple layout: circular or grid if no coords
      position: { 
        x: 400 + Math.cos((idx / graphNodes.length || 1) * 2 * Math.PI) * 400, 
        y: 400 + Math.sin((idx / graphNodes.length || 1) * 2 * Math.PI) * 400 
      },
    }))

    const rfEdges: Edge[] = graphEdges.map((edge) => {
      const style = ROLE_STYLES[edge.role] || ROLE_STYLES.baseline
      return {
        id: edge.id,
        source: edge.fromId,
        target: edge.toId,
        label: edge.role.toUpperCase(),
        animated: edge.role === 'extension' || edge.role === 'critique',
        style: { 
          stroke: style.color, 
          strokeWidth: 2,
          strokeDasharray: style.dash ? '5,5' : undefined 
        },
        labelStyle: { 
          fill: style.color, 
          fontSize: 8, 
          fontWeight: 900,
          textTransform: 'uppercase'
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: style.color,
        },
      }
    })

    return { nodes: rfNodes, edges: rfEdges }
  }, [graphNodes, graphEdges])

  if (graphNodes.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-6">
        <div className="p-8 bg-muted/40 rounded-[3rem] border border-border/50 shadow-inner">
          <MessageSquareOff className="w-12 h-12 text-muted-foreground/20" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-sm font-black uppercase tracking-widest text-foreground/70">Graph Empty</h3>
          <p className="text-[10px] text-muted-foreground/50 uppercase font-black">Collect findings to build the knowledge topology</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full relative group">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        connectionLineType={ConnectionLineType.SmoothStep}
        className="bg-transparent"
      >
        <Background gap={24} size={1} color="rgba(0,0,0,0.05)" />
        <Controls className="!bg-background !border-border !shadow-premium !rounded-xl overflow-hidden" />
        <MiniMap 
          className="!bg-background/80 !border-border !shadow-premium !rounded-2xl"
          maskColor="rgba(0,0,0,0.05)"
          nodeColor="#0460A9"
        />
        
        <Panel position="top-right">
          <div className="bg-background/80 backdrop-blur-md border border-border/50 p-4 rounded-2xl shadow-premium space-y-3">
            <h5 className="text-[9px] font-black uppercase tracking-widest text-primary mb-2">Synthesis Legend</h5>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(ROLE_STYLES).map(([role, config]) => (
                <div key={role} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: config.color }} />
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/70">
                    {config.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  )
}
