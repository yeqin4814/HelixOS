"use client"

import { useState, useCallback } from "react"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { ResearchNotebook, GraphData } from "@/types/research"
import { loadNotebookGraph } from "@/lib/actions/notebook-kg"
import { discoverLatentRelationships } from "@/lib/actions/research/wiki-actions"

interface UseNotebookViewProps {
  activeNotebook: ResearchNotebook | undefined
  isThinking: boolean
}

export function useNotebookView({ activeNotebook, isThinking }: UseNotebookViewProps) {
  const [viewMode, setViewMode] = useState<'WIKI' | 'GRAPH'>('WIKI')
  const [graphData, setGraphData] = useState<GraphData | null>(null)
  const [isLoadingGraph, setIsLoadingGraph] = useState(false)
  const feedback = useFeedback()
  const { setError, setLoading, setSuccess } = feedback

  const handleModeToggle = useCallback(async () => {
    const nextMode = viewMode === 'WIKI' ? 'GRAPH' : 'WIKI'
    setViewMode(nextMode)
    
    if (nextMode === 'GRAPH' && activeNotebook) {
      setIsLoadingGraph(true)
      try {
        const result = await loadNotebookGraph()
        if (result && result.nodes && result.links) {
          setGraphData(result as GraphData)
        } else {
          setError("Failed to load map data")
        }
      } catch (err) {
        console.error("[NOTEBOOK-VIEW] Fetch Graph Error:", err)
        setError("Graph Engine Offline")
      } finally {
        setIsLoadingGraph(false)
      }
    }
  }, [viewMode, activeNotebook, setError])

  const handleLatentDiscovery = useCallback(async () => {
    if (!activeNotebook || isThinking) return
    
    setLoading("Graph-Mason: Scouting latent relationships...")
    try {
      const res = await discoverLatentRelationships(activeNotebook.id)
      if (res.success && res.connections > 0) {
        setSuccess(`Discovered ${res.connections} hidden semantic links!`)
        // Refresh graph if in graph mode
        if (viewMode === 'GRAPH') {
          const gRes = await loadNotebookGraph()
          if (gRes && gRes.nodes && gRes.links) {
            setGraphData(gRes as GraphData)
          }
        }
      } else {
        setSuccess("No new latent links discovered in this cycle.")
      }
    } catch (err) {
      console.error("[NOTEBOOK-VIEW] Latent Discovery Error:", err)
      setError("Latent discovery failed")
    }
  }, [activeNotebook, isThinking, viewMode, setError, setLoading, setSuccess])

  return {
    viewMode,
    setViewMode,
    graphData,
    isLoadingGraph,
    handleModeToggle,
    handleLatentDiscovery
  }
}
