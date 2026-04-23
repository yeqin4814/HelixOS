import { useState, useCallback, useTransition } from "react"
import { getFoundryResults, addDiscoveryResultToNotebook } from "@/lib/actions/research/notebook-actions"
import { promoteFoundryFinding } from "@/lib/actions/research/native-notebook-actions"
import { DiscoverySearchResults } from "@/types/research"

export function useFoundry(notebookId?: string) {
  const [foundryResults, setFoundryResults] = useState<DiscoverySearchResults | null>(null)
  const [isPending, startTransition] = useTransition()
  const [isLoading, setIsLoading] = useState(false)

  const fetchFoundryResults = useCallback(async () => {
    if (!notebookId) return
    setIsLoading(true)
    try {
      const results = await getFoundryResults(notebookId)
      setFoundryResults(results)
    } catch (err) {
      console.error('[FOUNDRY_HOOK] Failed to fetch:', err)
    } finally {
      setIsLoading(false)
    }
  }, [notebookId])

  const promoteFinding = useCallback(async (documentId: string) => {
    if (!notebookId) return { success: false, error: 'No notebook selected' }
    
    return new Promise<{ success: boolean; error?: string }>((resolve) => {
      startTransition(async () => {
        try {
          const result = await promoteFoundryFinding(notebookId, documentId)
          if (result.success) {
            await fetchFoundryResults()
          }
          resolve(result)
        } catch (err) {
          resolve({ success: false, error: 'Promotion failed' })
        }
      })
    })
  }, [notebookId, fetchFoundryResults])

  return {
    foundryResults,
    isLoading,
    isPending,
    fetchFoundryResults,
    promoteFinding
  }
}

export function useDiscovery() {
  const [searchResults, setSearchResults] = useState<DiscoverySearchResults | null>(null)
  const [isPending, startTransition] = useTransition()
  const [isLoading, setIsLoading] = useState(false)

  const addResultToNotebook = useCallback(async (documentId: string, source: string, targetNotebookId: string) => {
    return new Promise<{ success: boolean; error?: string }>((resolve) => {
      startTransition(async () => {
        try {
          const result = await addDiscoveryResultToNotebook(
            documentId, 
            source as 'pubmed' | 'clinical-trials' | 'cochrane', 
            targetNotebookId
          )
          resolve(result)
        } catch (err) {
          resolve({ success: false, error: 'Addition failed' })
        }
      })
    })
  }, [])

  return {
    searchResults,
    setSearchResults,
    isLoading,
    setIsLoading,
    isPending,
    addResultToNotebook
  }
}
