"use client"

import React, { useMemo } from "react"
import { motion } from "framer-motion"
import { BrainCircuit, Microscope, Pill, Activity } from "lucide-react"

interface GraphNode {
  id: string
  label: string
  type: 'finding' | 'entity'
  size: number
  color: string
  x: number
  y: number
}

interface GraphEdge {
  source: string
  target: string
  strength: number
}

interface EntityGraphProps {
  findings: {
    id: string
    title: string
    type: string
    entities?: string[]
    source?: string
  }[]
  notebookName: string
}

export function EntityGraph({ findings, notebookName }: EntityGraphProps) {
  const graphResult = useMemo(() => {
    if (!findings || findings.length === 0) return { nodes: [] as GraphNode[], edges: [] as GraphEdge[] }

    const nodes: GraphNode[] = []
    const edges: GraphEdge[] = []
    const entityMap = new Map<string, { count: number; sources: string[] }>()

    findings.forEach(finding => {
      finding.entities?.forEach(entity => {
        const entry = entityMap.get(entity) || { count: 0, sources: [] }
        entry.count += 1
        if (!entry.sources.includes(finding.id)) entry.sources.push(finding.id)
        entityMap.set(entity, entry)
      })
    })

    const sortedEntities = Array.from(entityMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 15)

    sortedEntities.forEach(([entity, data], i) => {
      const angle = (i / sortedEntities.length) * 2 * Math.PI
      const radius = 140
      nodes.push({
        id: entity,
        label: entity,
        type: 'entity',
        size: 10 + data.count * 4,
        color: i % 4 === 0 ? '#fb7185' : i % 4 === 1 ? '#34d399' : i % 4 === 2 ? '#fbbf24' : '#38bdf8',
        x: 250 + Math.cos(angle) * radius,
        y: 250 + Math.sin(angle) * radius
      })
    })

    nodes.push({
      id: 'center',
      label: notebookName,
      type: 'finding',
      size: 40,
      color: '#0460A9',
      x: 250,
      y: 250
    })

    sortedEntities.forEach(([entity]) => {
      edges.push({ source: 'center', target: entity, strength: 1 })

      sortedEntities.forEach(([otherEntity]) => {
        if (entity === otherEntity) return
        const shared = entityMap.get(entity)!.sources.filter(s =>
          entityMap.get(otherEntity)!.sources.includes(s)
        )
        if (shared.length > 0) {
          edges.push({ source: entity, target: otherEntity, strength: 0.5 })
        }
      })
    })

    return { nodes, edges }
  }, [findings, notebookName])

  if (!findings || findings.length === 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 opacity-30">
        <div className="w-20 h-20 rounded-full border-2 border-dashed border-border animate-spin-slow" />
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Initializing Neural Lattice...</p>
      </div>
    )
  }

  return (
    <svg className="w-full h-full" viewBox="0 0 500 500">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {graphResult.edges.map((edge, i) => {
        const source = graphResult.nodes.find(n => n.id === edge.source)
        const target = graphResult.nodes.find(n => n.id === edge.target)
        if (!source || !target) return null

        return (
          <motion.line
            key={`edge-${i}`}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.1 }}
            transition={{ duration: 1.5, delay: i * 0.02 }}
            x1={source.x} y1={source.y}
            x2={target.x} y2={target.y}
            stroke={edge.strength === 1 ? "#0460A9" : "#45a2d1"}
            strokeWidth={edge.strength}
            strokeDasharray={edge.strength < 1 ? "4 4" : "0"}
          />
        )
      })}

      {graphResult.nodes.map((node, i) => (
        <g key={`node-${i}`} className="group/node cursor-pointer">
          <motion.circle
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20, delay: i * 0.05 }}
            cx={node.x} cy={node.y}
            r={node.size / 2}
            fill={node.color}
            className="opacity-80 group-hover/node:opacity-100 transition-opacity"
            filter="url(#glow)"
          />

          <foreignObject x={node.x - 8} y={node.y - 8} width="16" height="16" className="pointer-events-none opacity-50 group-hover/node:opacity-100">
            <div className="text-white flex items-center justify-center">
              {node.id === 'center' ? <BrainCircuit className="w-3.5 h-3.5" /> :
                i % 4 === 0 ? <Microscope className="w-3 h-3" /> :
                  i % 4 === 1 ? <Pill className="w-3 h-3" /> :
                    <Activity className="w-3 h-3" />}
            </div>
          </foreignObject>

          {node.type === 'entity' && (
            <motion.text
              initial={{ opacity: 0 }}
              animate={{ opacity: node.size > 14 ? 1 : 0 }}
              x={node.x} y={node.y + node.size / 2 + 12}
              textAnchor="middle"
              className="text-[8px] font-black fill-muted-foreground uppercase tracking-tighter pointer-events-none"
            >
              {node.label.length > 12 ? node.label.slice(0, 10) + '...' : node.label}
            </motion.text>
          )}
        </g>
      ))}
    </svg>
  )
}
