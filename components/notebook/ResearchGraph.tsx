"use client"

import React, { useRef, useCallback, useEffect } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { useTheme } from 'next-themes'

interface GraphData {
  nodes: any[]
  links: any[]
}

interface ResearchGraphProps {
  data: GraphData
  onNodeClick: (node: any) => void
}

export default function ResearchGraph({ data, onNodeClick }: ResearchGraphProps) {
  const fgRef = useRef<any>(null)
  const { theme } = useTheme()
  const isDark = theme === 'dark' || theme === 'system' // Approximation

  // Adjust graph on resize
  useEffect(() => {
    const handleResize = () => {
      if (fgRef.current) {
        fgRef.current.width = window.innerWidth - 64 - 384 // Sidebar + sidecar
        fgRef.current.height = window.innerHeight - 44 // Top bar
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const getLinkColor = useCallback((link: any) => {
    switch (link.type) {
      case 'EXTENDS': return '#10b981' // emerald
      case 'CONTRADICTS': return '#f43f5e' // rose
      case 'SUPPORTED_BY': return '#3b82f6' // blue
      case 'WIKILINK': return '#94a3b8' // slate
      default: return isDark ? '#334155' : '#cbd5e1'
    }
  }, [isDark])

  const getNodeColor = useCallback((node: any) => {
    switch (node.type) {
        case 'PAPER': return '#3b82f6'
        case 'CLAIM': return '#f59e0b'
        case 'IDEA': return '#8b5cf6'
        case 'CONCEPT': return '#10b981'
        default: return '#64748b'
    }
  }, [])

  return (
    <div className="w-full h-full bg-background/50 cursor-grab active:cursor-grabbing">
      <ForceGraph2D
        ref={fgRef}
        graphData={data}
        nodeLabel={(node: any) => node.title || node.id}
        nodeColor={getNodeColor}
        nodeRelSize={6}
        linkDirectionalArrowLength={3.5}
        linkDirectionalArrowRelPos={1}
        linkCurvature={0.25}
        linkColor={getLinkColor}
        linkLabel={(link: any) => link.type}
        onNodeClick={onNodeClick}
        cooldownTicks={100}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
      />
    </div>
  )
}
