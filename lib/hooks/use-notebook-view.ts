"use client"

import { useState, useCallback } from "react"
import { toast } from "sonner"
import { ResearchNotebook, GraphData } from "@/types/research"
import { fetchNotebookGraph } from "@/lib/actions/research/native-notebook-actions"
import { discoverLatentRelationships } from "@/lib/actions/research/wiki-actions"

interface UseNotebookViewProps {
  activeNotebook: ResearchNotebook | undefined
  isThinking: boolean
}

export function useNotebookView({ activeNotebook, isThinking }: UseNotebookViewProps) {
  const [viewMode, setViewMode] = useState<'WIKI' | 'GRAPH'>('WIKI')
  const [graphData, setGraphData] = useState<GraphData | null>(null)
  const [isLoadingGraph, setIsLoadingGraph] = useState(false)

  const handleModeToggle = useCallback(async () => {
    const nextMode = viewMode === 'WIKI' ? 'GRAPH' : 'WIKI'
    setViewMode(nextMode)
    
    if (nextMode === 'GRAPH' && activeNotebook) {
      setIsLoadingGraph(true)
      try {
        const result = await fetchNotebookGraph(activeNotebook.id)
        if (result.success && result.data) {
          setGraphData(result.data as GraphData)
        } else {
          toast.error("Failed to load map data")
        }
      } catch (err) {
        console.error("[NOTEBOOK-VIEW] Fetch Graph Error:", err)
        toast.error("Graph Engine Offline")
      } finally {
        setIsLoadingGraph(false)
      }
    }
  }, [viewMode, activeNotebook])

  const handleLatentDiscovery = useCallback(async () => {
    if (!activeNotebook || isThinking) return
    
    toast.info("Graph-Mason: Scouting latent relationships...")
    try {
      const res = await discoverLatentRelationships(activeNotebook.id)
      if (res.success && res.connections > 0) {
        toast.success(`Discovered ${res.connections} hidden semantic links!`)
        // Refresh graph if in graph mode
        if (viewMode === 'GRAPH') {
          const gRes = await fetchNotebookGraph(activeNotebook.id)
          if (gRes.success && gRes.data) {
            setGraphData(gRes.data as GraphData)
          }
        }
      } else {
        toast.info("No new latent links discovered in this cycle.")
      }
    } catch (err) {
      console.error("[NOTEBOOK-VIEW] Latent Discovery Error:", err)
      toast.error("Latent discovery failed")
    }
  }, [activeNotebook, isThinking, viewMode])

  return {
    viewMode,
    setViewMode,
    graphData,
    isLoadingGraph,
    handleModeToggle,
    handleLatentDiscovery
  }
}
