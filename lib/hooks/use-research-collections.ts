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

  const refreshCollections = useCallback(async () => {
    try {
      const response = await listResearchNotebooksAction()
      if (response.success && response.data) {
        setCollections(response.data as ResearchCollection[])
      }
    } catch (error) {
      console.error("Failed to list collections:", error)
    }
  }, [])

  useEffect(() => {
    refreshCollections()
  }, [refreshCollections])

  const createCollection = useCallback(async (name: string) => {
    setIsCreating(true)
    try {
      const response = await createResearchNotebook(name)
      if (response.success && response.data) {
        await refreshCollections()
        setActiveCollectionId(response.data.id)
        toast.success(`Created collection: ${name}`)
        return response.data
      }
    } catch (error) {
      toast.error("Failed to create collection")
    } finally {
      setIsCreating(false)
    }
  }, [refreshCollections])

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
