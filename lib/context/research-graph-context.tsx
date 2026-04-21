"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import { FindingCard } from "@/types/research"
import { KnowledgeRelationship, ResearchGraph } from "@/types/research-kg"

interface ResearchGraphContextType {
  nodes: FindingCard[]
  edges: KnowledgeRelationship[]
  addNode: (node: FindingCard) => void
  removeNode: (id: string) => void
  addEdge: (edge: KnowledgeRelationship) => void
  removeEdge: (id: string) => void
  clearGraph: () => void
  isExtracting: boolean
  setExtracting: (val: boolean) => void
}

const ResearchGraphContext = createContext<ResearchGraphContextType | undefined>(undefined)

export function ResearchGraphProvider({ children }: { children: React.ReactNode }) {
  const [nodes, setNodes] = useState<FindingCard[]>([])
  const [edges, setEdges] = useState<KnowledgeRelationship[]>([])
  const [isExtracting, setIsExtracting] = useState(false)

  // Persistence (local for now, eventually Open Notebook MCP)
  useEffect(() => {
    const saved = localStorage.getItem("helix_research_graph")
    if (saved) {
      try {
        const parsed: ResearchGraph = JSON.parse(saved)
        setNodes(parsed.nodes || [])
        setEdges(parsed.edges || [])
      } catch (e) {
        console.error("Failed to parse research graph", e)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("helix_research_graph", JSON.stringify({ 
      nodes, 
      edges, 
      lastExtractionAt: new Date() 
    }))
  }, [nodes, edges])

  const addNode = useCallback((node: FindingCard) => {
    setNodes((prev) => {
      if (prev.find((n) => n.id === node.id)) return prev
      return [...prev, node]
    })
  }, [])

  const removeNode = useCallback((id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id))
    setEdges((prev) => prev.filter((e) => e.fromId !== id && e.toId !== id))
  }, [])

  const addEdge = useCallback((edge: KnowledgeRelationship) => {
    setEdges((prev) => {
      if (prev.find((e) => e.id === edge.id)) return prev
      return [...prev, edge]
    })
  }, [])

  const removeEdge = useCallback((id: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const clearGraph = useCallback(() => {
    setNodes([])
    setEdges([])
  }, [])

  return (
    <ResearchGraphContext.Provider
      value={{
        nodes,
        edges,
        addNode,
        removeNode,
        addEdge,
        removeEdge,
        clearGraph,
        isExtracting,
        setExtracting: setIsExtracting
      }}
    >
      {children}
    </ResearchGraphContext.Provider>
  )
}

export function useResearchGraph() {
  const context = useContext(ResearchGraphContext)
  if (!context) {
    throw new Error("useResearchGraph must be used within a ResearchGraphProvider")
  }
  return context
}
