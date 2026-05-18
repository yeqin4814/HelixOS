import { useCallback } from "react"
import { useResearchGraph } from "@/context/research-graph-context"
import { useResearchData } from "./use-research-data"
import { FindingCard } from "@/types/research"
import { extractRelationships } from "@/packages/core/agents/src/discovery/kg-extractor"
import { useFeedback } from "@/lib/hooks/use-feedback"

/**
 * Hook to coordinate Research Notebook search data with Knowledge Graph synthesis.
 * Implements "Synthesis via Knowledge Graphs" by triggering extraction on save.
 */
export function useResearchGraphActions() {
  const researchData = useResearchData()
  const feedback = useFeedback()
  const { setSuccess } = feedback
  const {
    nodes,
    edges, // Expose edges for synthesis
    addNode,
    addEdge,
    setExtracting
  } = useResearchGraph()

  const addFindingWithKG = useCallback(async (notebookId: string, finding: FindingCard) => {
    // 1. Core Native Save
    const success = await researchData.addFindingToNotebook(notebookId, finding)
    
    if (success) {
      // 2. Local KG Update
      addNode(finding)
      
      // 3. Trigger Async KG Extraction
      setExtracting(true)
      
      // We don't await this to keep the UI snappy, but we trigger it
      extractRelationships(finding, nodes)
        .then(newRels => {
          newRels.forEach(rel => addEdge(rel))
          if (newRels.length > 0) {
            setSuccess(`Knowledge Graph: Discovered ${newRels.length} new semantic connections.`)
          }
        })
        .catch(err => console.error("KG Extraction failed:", err))
        .finally(() => setExtracting(false))
    }
    
    return success
  }, [researchData, nodes, addNode, addEdge, setExtracting, setSuccess])

  return {
    ...researchData,
    edges, // Expose semantic relationships for synthesis
    addFindingToNotebook: addFindingWithKG // Overriding the native call with KG-enhanced version
  }
}
