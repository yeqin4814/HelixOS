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
import { Beaker, BrainCircuit, AlertCircle, TrendingUp, FlaskConical, MessageSquareOff, ArrowRight, Layers, FileText, Sparkles, Network } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ResearchNotebook, WikiSection } from '@/types/research'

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

const WikiNode = ({ data, selected }: { data: any, selected: boolean }) => {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "px-6 py-5 rounded-[2rem] border-2 bg-primary/5 shadow-2xl w-80 transition-all duration-500 backdrop-blur-xl",
        selected ? "border-primary ring-4 ring-primary/10 scale-110" : "border-primary/20 hover:border-primary/40"
      )}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/20">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary block">
            Synthesized {data.type || 'Insight'}
          </span>
          <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 font-fira">
             {data.confidence}% Reliability
          </span>
        </div>
      </div>
      <h4 className="text-sm font-black leading-tight text-foreground font-fira">
        {data.label}
      </h4>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </motion.div>
  )
}

const nodeTypes = {
  finding: FindingNode,
  wiki: WikiNode,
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

export function ResearchGraphView({ notebook }: { notebook?: ResearchNotebook }) {
  const { nodes: graphNodes, edges: graphEdges } = useResearchGraph()

  // Transform internal state into ReactFlow format
  const { nodes, edges } = useMemo(() => {
    // 1. Findings (Grounding Nodes)
    const findNodes: Node[] = (notebook?.findings || graphNodes).map((node, idx: number) => ({
      id: node.id,
      type: 'finding',
      data: { 
        label: node.title,
        source: node.source,
        year: node.year,
        entities: node.entities
      },
      position: { 
        x: 400 + Math.cos((idx / (notebook?.findings?.length || graphNodes.length || 1)) * 2 * Math.PI) * 500, 
        y: 400 + Math.sin((idx / (notebook?.findings?.length || graphNodes.length || 1)) * 2 * Math.PI) * 500 
      },
    }))

    // 2. Wiki Sections (Synthesized Nodes)
    const wikiNodes: Node[] = (notebook?.wikiSections || []).map((section, idx: number) => ({
      id: section.id,
      type: 'wiki',
      data: {
        label: section.title,
        type: section.sectionType,
        confidence: section.confidenceScore || 90
      },
      position: { x: 400, y: 100 + (idx * 150) },
    }))

    // 3. Knowledge Base Edges (Semantic + Provenance)
    const semanticEdges: Edge[] = graphEdges.map((edge) => {
      const style = ROLE_STYLES[edge.role] || ROLE_STYLES.baseline
      return {
        id: edge.id,
        source: edge.fromId,
        target: edge.toId,
        label: edge.role.toUpperCase(),
        animated: true,
        style: { stroke: style.color, strokeWidth: 2, opacity: 0.4 },
        labelStyle: { fill: style.color, fontSize: 8, fontWeight: 900 },
      }
    })

    const provenanceEdges: Edge[] = (notebook?.wikiSections || []).flatMap((section) => 
      (section.sourceIds || []).map((sid) => ({
        id: `provenance-${section.id}-${sid}`,
        source: section.id,
        target: sid,
        animated: true,
        style: { stroke: 'var(--primary)', strokeWidth: 1.5, opacity: 0.2, strokeDasharray: '4,4' },
      }))
    )

    return { 
      nodes: [...findNodes, ...wikiNodes], 
      edges: [...semanticEdges, ...provenanceEdges] 
    }
  }, [graphNodes, graphEdges, notebook])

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
