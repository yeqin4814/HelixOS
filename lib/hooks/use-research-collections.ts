"use client"

import { useState, useCallback, useEffect } from "react"
import { FindingCard, ResearchCollection } from "@/types/research"
import { 
  createResearchNotebook, 
  addResearchNoteAction, 
  listResearchNotebooksAction 
} from "@/lib/actions/research/notebook-actions"
import { toast } from "sonner"

export function useResearchCollections() {
  const [collections, setCollections] = useState<ResearchCollection[]>([])
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const refreshCollections = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await listResearchNotebooksAction()
      if (response.success && 'data' in response && response.data) {
        // Ensure every notebook has a clear 'id' even if it comes back as '_id'
        const datasets = response.data.map((nb: any) => ({
          ...nb,
          id: nb.id || nb._id || 'unknown'
        }))
        setCollections(datasets)

        // Robust active selection: if none set, take the first one with a valid ID
        if (!activeCollectionId && datasets.length > 0) {
          const firstValidId = datasets.find((d: any) => d.id !== 'unknown')?.id
          if (firstValidId) {
            setActiveCollectionId(firstValidId)
          }
        }
      }
    } catch (error) {
      console.error('Failed to refresh collections:', error)
      toast.error('Failed to load collections')
    } finally {
      setIsLoading(false)
    }
  }, [activeCollectionId])

  useEffect(() => {
    refreshCollections()
  }, [refreshCollections])

    const createCollection = useCallback(async (name: string) => {
        setIsCreating(true)
        try {
            const response = await createResearchNotebook(name)
            if (response.success && 'data' in response) {
                const data = response.data
                // Support both 'id' and '_id' from the server
                const newId = data.id || data._id
                
                if (!newId) {
                    console.error('Notebook created but no ID returned:', data)
                    toast.error('Notebook created but ID missing')
                    return
                }

                const newCollection: ResearchCollection = {
                    id: newId,
                    name: data.name || name,
                    findings: [],
                    createdAt: new Date()
                }
                
                setCollections(prev => [...prev, newCollection])
                setActiveCollectionId(newId)
                toast.success(`Collection "${name}" created`)
                return newCollection
            }
            throw new Error(response.error || 'Failed to create collection')
        } catch (error: any) {
            console.error('Create collection error:', error)
            toast.error('Failed to create collection')
        } finally {
            setIsCreating(false)
        }
    }, [])

  const addFindingToCollection = useCallback(async (finding: FindingCard, collectionId?: string) => {
    const targetId = collectionId || activeCollectionId
    if (!targetId) {
      toast.error("No active collection selected")
      return false
    }

    try {
      const response = await addResearchNoteAction(
        targetId,
        finding.title,
        finding.findings
      )
      if (response.success) {
        toast.success("Finding captured in collection")
        await refreshCollections()
        return true
      }
    } catch (error) {
      toast.error("Failed to capture finding")
    }
    return false
  }, [activeCollectionId, refreshCollections])

  return {
    collections,
    activeCollectionId,
    setActiveCollectionId,
    createCollection,
    addFindingToCollection,
    isCreating,
    refreshCollections
  }
}
